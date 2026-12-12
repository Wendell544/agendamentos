# Arquitetura do site-modelo (catálogo + agendamento)

Este documento explica **como o projeto é organizado** e **por que** cada
decisão foi tomada. É o mapa para quem for mexer no código. Para instalar e
publicar, veja o [README](../README.md).

---

## 1. A ideia em uma frase

Um site pronto que serve para qualquer negócio (barbearia, clínica, pet shop,
loja...). **Cada empresa tem o seu próprio site**, totalmente separado:

| Peça     | O que guarda                                  | Um por cliente |
| -------- | --------------------------------------------- | -------------- |
| GitHub   | o código (igual para todos os clientes)       | 1 repositório  |
| Supabase | banco de dados, login do painel e fotos       | 1 projeto      |
| Vercel   | hospedagem do site e domínio (www.empresa...) | 1 projeto      |

O código **não tem nada fixo** da empresa: textos, cores, fontes, fotos,
contatos e horários ficam no banco e são editados pelo dono no painel
`/admin`. O código só guarda **valores padrão**, usados quando o banco está
vazio ou fora do ar.

---

## 2. Visão geral (como as peças conversam)

```
   Visitante (celular ou computador)          Dono / equipe
              │                                     │
              ▼                                     ▼
  ┌──────────────────────── VERCEL (Next.js) ─────────────────────────┐
  │  SITE PÚBLICO  app/(site)            PAINEL  app/admin            │
  │  /  /catalogo  /agendar ...          login, agenda, aparência...  │
  │  • páginas em cache (etiqueta        • só entra quem está na      │
  │    "site")                             tabela "admins"            │
  │  • atualizam NA HORA quando o        • salva com Server Actions   │
  │    painel salva algo                   validadas com zod          │
  └───────────┬───────────────────────────────────┬───────────────────┘
              │ chave PÚBLICA (anon)               │ sessão do usuário logado
              │ + funções do banco (RPC)           │ (+ chave secreta só na tela Usuários)
              ▼                                    ▼
  ┌──────────────────────────── SUPABASE ─────────────────────────────┐
  │  Postgres: tabelas + regras de segurança (RLS) + funções          │
  │  Auth: e-mail e senha do painel     Storage: bucket "media" (fotos)│
  └───────────────────────────────────────────────────────────────────┘
```

### Quem pode o quê (segurança em 3 camadas)

1. **Banco (RLS + permissões)**: a proteção principal. Mesmo que alguém use a
   chave pública direto no Supabase, só consegue:
   - **visitante (anon)**: ler o conteúdo **ativo** (textos, catálogo,
     equipe, horários...). Não lê agendamentos nem a lista de admins. A
     agenda só é acessada por **funções** (`get_available_slots`,
     `create_appointment`, `get_appointment_by_code`...) que validam tudo.
   - **editor**: conteúdo, agenda e clientes. Um gatilho
     (`settings_guard`) impede que ele mude tipo do negócio, fuso,
     agendamento ligado e “usar profissionais”.
   - **dono (owner)**: tudo, inclusive aparência e usuários.
2. **Servidor (Next.js)**: o layout do painel e cada Server Action conferem
   a sessão e o papel (`lib/admin/session.ts`) antes de mostrar ou salvar.
3. **`proxy.ts`**: porteiro rápido. Quem não está logado e abre `/admin` é
   mandado para `/admin/login`.

A **chave secreta** (service_role / secret) só existe no servidor, em
`lib/supabase/admin.ts` (marcado com `server-only`, sem `NEXT_PUBLIC_`), e
só é usada na tela **Usuários** (criar/convidar contas, trocar senha, apagar
conta e ver o último acesso).

---

## 3. Como cada parte funciona

### 3.1 Site público

- Páginas são **Server Components**: o HTML sai pronto do servidor (rápido e
  bom para o Google).
- Os dados vêm do Supabase com a **chave pública** (`lib/supabase/public.ts`)
  e ficam em **cache** com a etiqueta `site` (`lib/data/*`).
- Quando algo é salvo no painel, a ação chama `revalidateSite()`
  (`lib/admin/revalidate.ts` → `updateTag("site")` + `revalidatePath`) e o
  site **se atualiza na hora**, sem publicar de novo.
- Se o banco estiver vazio ou fora do ar, os componentes usam os **valores
  padrão** (`lib/settings.ts`, `lib/theme/defaults.ts`,
  `lib/sections/fallback.ts`): o site nunca quebra.

### 3.2 Agendamento (sem login para o cliente)

- O navegador chama **funções do banco** (RPC):
  `get_available_dates` / `get_available_slots` → dias e horários livres;
  `create_appointment` → valida tudo de novo e devolve o código;
  `get_appointment_by_code` / `cancel_appointment_by_code` → consulta e
  cancelamento em `/meu-agendamento`.
- O cálculo fica em `private.available_slots` e considera: duração do
  serviço, intervalo entre atendimentos, horário de funcionamento (o horário
  próprio do profissional substitui o geral), pausas, folgas/bloqueios,
  agendamentos existentes, antecedência mínima e dias à frente.
- Uma **trava do banco (exclusion constraint)** impede dois agendamentos ao
  mesmo tempo na mesma agenda, mesmo com dois cliques simultâneos.
- Proteção contra abuso: no máximo 3 agendamentos futuros em aberto por
  telefone.

### 3.3 Painel `/admin`

- Login do Supabase Auth (e-mail e senha). Cadastro público desligado.
- Cada tela salva com **Server Actions** (`app/admin/(painel)/*/actions.ts`)
  que usam `authorize()`, validam com **zod** (`lib/validations/*`) e
  devolvem `ActionResult` (`lib/admin/action.ts`). O hook `useAction`
  mostra o aviso (sonner) e marca os erros nos campos.
- Erros do banco viram mensagens em português em `lib/admin/errors.ts`.
- Leituras do painel não usam cache (`lib/admin/data.ts`).
- Menu do painel: `lib/admin/navigation.ts` (um item por tela, com
  `ownerOnly` e `needsServices`).

### 3.4 Agenda do painel

- A tela é controlada pela URL (`lib/admin/agenda.ts`):
  `/admin/agenda?dia=2026-12-14&visao=semana&profissional=...&situacao=pendente`.
- Visões em `components/admin/agenda/`: `day-view.tsx` (grade com uma coluna
  por profissional, pausas, bloqueios e linha de “agora”), `week-view.tsx`
  e `list-view.tsx`. Os detalhes abrem em `appointment-sheet.tsx`.
- Remarcar e agendar pelo painel usam `admin_get_available_slots`, que
  ignora antecedência e limite de dias, e permitem **encaixe** em qualquer
  horário (a trava do banco continua impedindo sobreposição).
- Todas as datas são tratadas no **fuso da empresa** (`lib/admin/dates.ts`).

### 3.5 Tema (cores, fontes, cantos)

```
tabela theme ──► lib/theme/css.ts ──► variáveis CSS no <html> do site
                                      (--primary, --background, --radius...)
                                              │
app/globals.css (@theme inline) ◄─────────────┘
   └─► classes do Tailwind: bg-primary, text-foreground, font-heading...
```

- O dono escolhe as cores principais; as outras (bordas, fundos suaves,
  texto sobre botões) são **calculadas** para ficarem legíveis
  (`lib/theme/colors.ts`).
- 18 fontes do Google carregadas com `next/font` (`lib/theme/fonts.ts`):
  nada é baixado do Google pelo navegador e só a fonte usada é carregada.
- **Prévia ao vivo**: a tela Aparência mostra o próprio site num `<iframe>`
  e envia as cores por `postMessage` (`lib/theme/preview.ts`), sem salvar.
- Cada mudança fica no histórico (`theme_history`) para o botão
  **Desfazer**.

### 3.6 Seções da página inicial

- Tabela `sections`: página, tipo, posição, ativa, conteúdo (JSON) e estilo
  (JSON).
- **Registro único** em `lib/sections/registry.tsx`. Para cada tipo:
  nome e descrição, campos do formulário, conteúdo padrão, de onde vêm os
  dados (`dataSources`) e o componente do site.
- Tipos atuais: banner principal (`hero`), sobre (`about`), categorias,
  destaques (`featured`), galeria, depoimentos, equipe, perguntas (`faq`),
  números (`stats`), chamada (`cta`), localização e contato.
- O painel monta o formulário sozinho a partir dos campos
  (`components/admin/sections/content-field.tsx`).

**Para criar um tipo novo:**

1. Crie o componente em `components/sections/novo-section.tsx`.
2. Adicione uma entrada em `SECTION_REGISTRY` com os campos e o conteúdo
   padrão.

Nada mais precisa mudar: nem o banco, nem o painel.

### 3.7 Fotos

```
celular/computador ──► comprime (WebP, máx. 1600px) ──► recorta/enquadra
        ──► envia direto ao Storage (bucket "media") ──► registra na tabela media
```

- Toda foto fica na **biblioteca** e pode ser reutilizada em qualquer campo
  de imagem (seletor de mídia). A tela avisa onde cada foto é usada antes de
  excluir (`get_media_usage`).
- No site, as fotos aparecem com `next/image` (tamanho certo para cada tela).

### 3.8 Dois “layouts raiz”

- `app/(site)/layout.tsx` → `<html>` com o **tema do banco**.
- `app/admin/layout.tsx` → `<html>` com visual **neutro e fixo** (o painel
  continua legível mesmo se o dono escolher um tema escuro e vibrante).

---

## 4. Árvore de pastas

```
.
├── app/
│   ├── globals.css                 Tailwind + tokens do tema
│   ├── sitemap.ts / robots.ts      SEO automático
│   ├── (site)/                     SITE PÚBLICO
│   │   ├── layout.tsx              tema, cabeçalho, rodapé, WhatsApp
│   │   ├── page.tsx                página inicial (seções)
│   │   ├── catalogo/               lista e página de cada item
│   │   ├── agendar/                fluxo de agendamento
│   │   ├── meu-agendamento/        consultar/cancelar
│   │   ├── not-found.tsx           página 404
│   │   └── [...rota]/              endereços inexistentes → 404
│   └── admin/                      PAINEL
│       ├── layout.tsx              <html> neutro do painel
│       ├── (acesso)/               login, esqueci-senha, redefinir-senha
│       └── (painel)/               telas protegidas (menu lateral)
│           ├── layout.tsx          confere login + tabela admins
│           ├── page.tsx            Início
│           ├── agenda/             dia, semana, lista, detalhes
│           ├── aparencia/          tema com prévia ao vivo (dono)
│           ├── paginas/            seções, menu, rodapé, textos
│           ├── fotos/              biblioteca de mídia
│           ├── catalogo/           itens e categorias
│           ├── equipe/             profissionais
│           ├── horarios/           funcionamento, bloqueios, regras
│           ├── depoimentos/        depoimentos e perguntas
│           ├── clientes/           lista + exportar/route.ts (CSV)
│           ├── configuracoes/      dados da empresa e SEO
│           ├── usuarios/           acessos ao painel (dono)
│           ├── conta/              minha conta
│           └── reorder-actions.ts  ordenar (arrastar) qualquer lista
├── components/
│   ├── ui/                         shadcn/ui (botões, campos, janelas...)
│   ├── icons/                      ícones de redes sociais
│   ├── site/                       cabeçalho, rodapé, menu, WhatsApp, JSON-LD
│   ├── sections/                   um componente por tipo de seção
│   ├── catalog/                    cards, filtros, galeria, preço
│   ├── booking/                    passos do agendamento
│   └── admin/                      peças do painel, uma pasta por tela
├── lib/
│   ├── supabase/                   server, client, public (cache), proxy, admin (secreta)
│   ├── data/                       consultas do site público (com cache)
│   ├── admin/                      sessão, ações, erros, datas, agenda, clientes...
│   ├── validations/                regras zod (as mesmas no navegador e no servidor)
│   ├── sections/                   registro, tipos, normalização e padrão das seções
│   ├── theme/                      padrão, temas prontos, cores, fontes, CSS, prévia
│   ├── booking/                    situações, mensagens e arquivo .ics
│   ├── settings.ts                 dados da empresa + valores padrão
│   ├── format.ts / whatsapp.ts     preço, telefone, datas, links wa.me
│   ├── media.ts / media-upload.ts  fotos (compressão e envio)
│   └── env.ts                      leitura segura das variáveis públicas
├── types/database.ts               tipos TypeScript das tabelas
├── supabase/schema.sql             banco completo (colar e rodar; pode repetir)
├── docs/                           este arquivo e o checklist de testes
├── proxy.ts                        protege /admin
├── .env.example                    modelo das variáveis
└── next.config.ts                  imagens do Supabase e cabeçalhos de segurança
```

---

## 5. Banco de dados (resumo)

| Tabela                         | Para que serve                                            |
| ------------------------------ | --------------------------------------------------------- |
| `settings`                     | dados da empresa, regras do agendamento, textos, rodapé   |
| `theme`, `theme_presets`, `theme_history` | aparência, temas prontos e histórico (desfazer) |
| `sections`, `menu_items`       | página inicial e menu                                     |
| `media`                        | biblioteca de fotos (arquivo no bucket `media`)           |
| `categories`, `items`, `item_images` | catálogo                                            |
| `professionals`, `professional_items` | equipe e serviços de cada um (nenhum = todos)      |
| `business_hours`               | horário geral e horário próprio de profissionais          |
| `blocked_periods`              | folgas, feriados e bloqueios                              |
| `appointments`                 | agendamentos (com trava contra horários sobrepostos)      |
| `testimonials`, `faqs`         | depoimentos e perguntas frequentes                        |
| `admins`                       | quem entra no painel (dono ou editor)                     |
| `customers` (visão)            | clientes calculados a partir dos agendamentos             |

O `schema.sql` é **idempotente**: pode ser rodado de novo para aplicar
atualizações sem apagar dados.

---

## 6. Versões e decisões técnicas

| Ferramenta     | Versão | Observação                                                       |
| -------------- | ------ | ---------------------------------------------------------------- |
| Next.js        | 16.5   | App Router. O antigo `middleware.ts` agora se chama `proxy.ts`. `params` e `searchParams` são assíncronos. |
| React          | 19.3   | Regras de pureza do React Compiler ativas no lint.               |
| TypeScript     | 5.9    | Modo estrito.                                                    |
| Tailwind CSS   | 4.3    | Não existe `tailwind.config.ts`: tudo fica no `globals.css`.     |
| shadcn/ui      | v4     | Componentes copiados para `components/ui` (Radix).               |
| Supabase       | js 2.120 + ssr 0.12 | Funciona com as chaves novas (publishable/secret) e antigas (anon/service_role). |
| zod            | 4.6    | Com `@hookform/resolvers` 7 e `react-hook-form` 7.             |
| lucide-react   | 1.x    | Sem ícones de marcas; os das redes sociais são SVGs próprios.    |
| date-fns       | 4 + date-fns-tz 3 | Fuso padrão `America/Sao_Paulo` (configurável).        |
| @dnd-kit       | 6 / 10 | Arrastar para ordenar listas.                                    |

Convenções:

- **Endereços e textos em português** (`/catalogo`, `/agendar`,
  `/admin/aparencia`).
- **Código em inglês** (variáveis, funções e colunas do banco), com
  **comentários em português**.
- Componentes pequenos e reutilizáveis; nada de bibliotecas desnecessárias.

---

## 7. Receitas rápidas

**Adicionar uma tela no painel**

1. Crie `app/admin/(painel)/minha-tela/page.tsx` chamando
   `requireAdminPage()` (ou `requireOwnerPage()`).
2. Se salvar algo, crie `actions.ts` com `"use server"`, `authorize()`,
   validação zod e `revalidateSite()` quando afetar o site.
3. Adicione o item em `lib/admin/navigation.ts`.

**Adicionar um campo nas configurações**

1. Crie a coluna no `schema.sql` com `alter table ... add column if not
   exists` e rode no Supabase.
2. Atualize `types/database.ts`, o padrão em `lib/settings.ts`, a validação
   em `lib/validations/settings.ts` e o formulário em
   `components/admin/settings/settings-form.tsx`.

**Adicionar uma fonte**

Inclua a fonte em `lib/theme/fonts.ts` (carregamento) e em
`lib/theme/font-list.ts` (nome exibido no painel).
