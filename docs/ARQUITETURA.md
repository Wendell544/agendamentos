# Arquitetura do site-modelo (catálogo + agendamento)

Este documento explica **como o projeto é organizado** e **por que** cada
decisão foi tomada. Serve de mapa para todas as etapas.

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
vazio.

---

## 2. Visão geral (como as peças conversam)

```
   Visitante (celular ou computador)          Dono da empresa
              │                                     │
              ▼                                     ▼
  ┌──────────────────────── VERCEL (Next.js) ─────────────────────────┐
  │  SITE PÚBLICO                       PAINEL /admin                 │
  │  /  /catalogo  /agendar ...         login, agenda, aparência...   │
  │  • páginas prontas em cache         • só entra quem está na       │
  │  • atualizam NA HORA quando o         tabela "admins"             │
  │    painel salva algo                • salva com Server Actions    │
  └───────────┬───────────────────────────────────┬───────────────────┘
              │ chave PÚBLICA (anon)               │ sessão do usuário logado
              │                                    │ (+ chave secreta só p/ convites)
              ▼                                    ▼
  ┌──────────────────────────── SUPABASE ─────────────────────────────┐
  │  Postgres: tabelas + regras de segurança (RLS) + funções          │
  │  Auth: e-mail e senha do painel     Storage: bucket "media" (fotos)│
  └───────────────────────────────────────────────────────────────────┘
```

### Quem pode o quê (segurança em 3 camadas)

1. **Banco (RLS)** — a proteção principal. Mesmo que alguém tente acessar o
   Supabase direto com a chave pública, as regras só deixam:
   - **visitante**: ler conteúdo ativo (textos, catálogo, equipe...). Nunca lê
     agendamentos nem a lista de admins; a agenda só é usada por **funções**
     (`get_available_slots`, `create_appointment`...) que validam tudo.
   - **admin (editor)**: conteúdo e agenda.
   - **dono (owner)**: tudo, inclusive aparência, configurações sensíveis e
     usuários.
2. **Servidor (Next.js)** — o layout do painel confere se a pessoa está na
   tabela `admins` antes de mostrar qualquer tela.
3. **`proxy.ts`** — porteiro rápido: quem não está logado e tenta abrir
   `/admin` é mandado para `/admin/login`.

A **chave secreta** (service_role / secret) só existe no servidor, em
`lib/supabase/admin.ts` (marcado como `server-only`), e só é usada para
convidar usuários.

---

## 3. Como cada parte funciona

### 3.1 Site público

- Páginas são **Server Components**: o HTML já sai pronto do servidor
  (rápido e ótimo para o Google).
- Os dados vêm do Supabase com a **chave pública** e ficam em **cache**
  com a etiqueta `site`.
- Quando o dono salva algo no painel, a ação chama `revalidateTag` /
  `revalidatePath` e o site **se atualiza na hora**, sem publicar de novo.
- Se o banco estiver vazio ou fora do ar, os componentes usam os
  **valores padrão** (o site nunca quebra).

### 3.2 Agendamento (sem login para o cliente)

- O navegador chama **funções do banco** (RPC):
  `get_available_slots` → horários livres;
  `create_appointment` → valida tudo de novo e devolve o código;
  `get_appointment_by_code` / `cancel_appointment_by_code` → consulta e
  cancelamento em `/meu-agendamento`.
- O banco tem uma **trava (constraint de exclusão)** que impede dois
  agendamentos no mesmo horário para o mesmo profissional, mesmo que duas
  pessoas cliquem ao mesmo tempo.

### 3.3 Painel `/admin`

- Login do Supabase Auth (e-mail e senha). Cadastro público desligado.
- Cada tela salva com **Server Actions** validadas com **zod**, mostra
  "Salvo com sucesso" (sonner) e atualiza o site.
- Papéis: **owner** (dono, tudo) e **editor** (não mexe em aparência nem em
  usuários).

### 3.4 Tema (cores, fontes, cantos)

```
tabela theme ──► lib/theme/css.ts ──► variáveis CSS no <html> do site
                                      (--primary, --background, --radius...)
                                              │
app/globals.css (@theme inline) ◄─────────────┘
   └─► classes do Tailwind: bg-primary, text-foreground, font-heading...
```

- O dono escolhe só as cores principais; as outras (bordas, fundos suaves,
  texto sobre botões) são **calculadas automaticamente** para ficar legível.
- Fontes: ~15 fontes do Google carregadas com `next/font` (sem depender do
  servidor do Google no navegador). Só a fonte escolhida é baixada.
- **Prévia ao vivo**: a tela Aparência mostra o próprio site num `<iframe>`
  e envia as cores novas por `postMessage`, sem salvar.

### 3.5 Seções da página inicial

- Tabela `sections`: tipo, posição, ligada/desligada, conteúdo (JSON) e
  estilo (JSON).
- **Registro único** em `lib/sections/registry.ts`. Para cada tipo de seção:
  - componente público (como aparece no site);
  - campos do formulário do painel;
  - conteúdo padrão (usado ao adicionar a seção).
- Criar um tipo novo = criar o componente e **adicionar uma entrada no
  registro**. Nada mais precisa mudar (nem o banco).

### 3.6 Fotos

```
celular/computador ──► comprime (WebP, máx. 1600px) ──► corta/enquadra
        ──► envia direto ao Storage (bucket "media") ──► registra na tabela media
```

- Toda foto fica na **biblioteca** e pode ser reutilizada em qualquer campo
  de imagem (seletor de mídia).
- No site, as fotos aparecem com `next/image` (tamanho certo para cada tela).

### 3.7 Dois "layouts raiz"

O site público e o painel têm visuais independentes:

- `app/(site)/layout.tsx` → `<html>` com o **tema do banco**.
- `app/admin/layout.tsx` → `<html>` com visual **neutro e fixo** (o painel
  continua legível mesmo se o dono escolher um tema escuro e vibrante).

---

## 4. Árvore de pastas

`[n]` = etapa em que o arquivo é criado. `✅` = já existe.

```
.
├── app/
│   ├── globals.css                      ✅ [1] Tailwind + tokens do tema
│   ├── sitemap.ts                          [5] sitemap.xml automático
│   ├── robots.ts                           [5] robots.txt automático
│   ├── auth/confirm/route.ts               [7] links de e-mail (convite/senha)
│   ├── (site)/                             SITE PÚBLICO
│   │   ├── layout.tsx                   ✅ [1→3] tema, cabeçalho, rodapé, WhatsApp
│   │   ├── page.tsx                     ✅ [1→4] página inicial (seções)
│   │   ├── not-found.tsx                   [5] página 404 bonita
│   │   ├── [...rota]/page.tsx              [5] endereços inexistentes → 404
│   │   ├── catalogo/page.tsx               [5] lista, busca, filtros
│   │   ├── catalogo/[slug]/page.tsx        [5] página do item
│   │   ├── agendar/page.tsx                [6] fluxo de agendamento
│   │   └── meu-agendamento/page.tsx        [6] consultar/cancelar
│   └── admin/                              PAINEL
│       ├── layout.tsx                      [7] <html> neutro do painel
│       ├── login/page.tsx                  [7]
│       ├── esqueci-senha/page.tsx          [7]
│       ├── redefinir-senha/page.tsx        [7]
│       └── (painel)/                       telas protegidas (menu lateral)
│           ├── layout.tsx                  [7] confere login + tabela admins
│           ├── page.tsx                    [7] Início
│           ├── configuracoes/              [7] dados da empresa, SEO
│           ├── aparencia/                  [8] tema com prévia ao vivo
│           ├── fotos/                      [9] biblioteca de mídia
│           ├── paginas/                    [10] seções, menu, rodapé, textos
│           ├── catalogo/                   [11] categorias e itens
│           ├── equipe/                     [11]
│           ├── depoimentos/                [11]
│           ├── perguntas/                  [11]
│           ├── horarios/                   [12]
│           ├── agenda/                     [12]
│           ├── clientes/                   [12] lista + exportar CSV
│           └── usuarios/                   [12] só dono
├── components/
│   ├── ui/                              ✅ [1] shadcn/ui (botões, campos, janelas...)
│   ├── icons/                              [3] ícones de redes sociais
│   ├── site/                               [3] cabeçalho, rodapé, WhatsApp flutuante
│   ├── sections/                           [4] um componente por tipo de seção
│   ├── catalog/                            [5] cards, filtros, galeria
│   ├── booking/                            [6] passos do agendamento
│   └── admin/                              [7–12] peças do painel
├── lib/
│   ├── utils.ts                         ✅ [1] cn() para juntar classes
│   ├── env.ts                              [3] leitura segura das variáveis
│   ├── supabase/
│   │   ├── server.ts                       [3] cliente com sessão (painel)
│   │   ├── client.ts                       [3] cliente do navegador
│   │   ├── public.ts                       [3] cliente anônimo com cache (site)
│   │   ├── proxy.ts                        [3] renova a sessão de login
│   │   └── admin.ts                        [3] chave secreta (só servidor)
│   ├── data/                               [3–5] consultas do site público
│   ├── theme/                              [3, 8] padrão, temas prontos, fontes, CSS
│   ├── sections/registry.ts                [3] REGISTRO ÚNICO de seções
│   ├── booking/                            [6] datas, fuso e regras
│   ├── validations/                        [7+] regras zod compartilhadas
│   ├── format.ts                           [3] preço, telefone, datas
│   ├── whatsapp.ts                         [3] links wa.me com mensagem
│   └── revalidate.ts                       [7] atualiza o site após salvar
├── types/database.ts                       [2–3] tipos TypeScript das tabelas
├── supabase/schema.sql                     [2] banco completo (colar e rodar)
├── public/                                 imagens padrão (ex.: "sem foto")
├── docs/ARQUITETURA.md                  ✅ [1] este arquivo
├── proxy.ts                                [3] protege /admin
├── .env.example                         ✅ [1] modelo das variáveis
├── components.json                      ✅ [1] configuração do shadcn/ui
├── eslint.config.mjs                    ✅ [1] regras de qualidade
├── next.config.ts                       ✅ [1] imagens do Supabase, cabeçalhos
├── package.json                         ✅ [1] dependências e comandos
├── postcss.config.mjs                   ✅ [1] liga o Tailwind
├── tsconfig.json                        ✅ [1] TypeScript estrito
└── README.md                            ✅ [1→13] guia completo na Etapa 13
```

---

## 5. Versões e decisões técnicas

| Ferramenta     | Versão | Observação                                                       |
| -------------- | ------ | ---------------------------------------------------------------- |
| Next.js        | 16.5   | App Router. O antigo `middleware.ts` agora se chama `proxy.ts`.  |
| React          | 19.3   |                                                                  |
| TypeScript     | 5.9    | Modo estrito. (A 7.x ainda não é suportada pelo ESLint do Next.) |
| Tailwind CSS   | 4.3    | Não existe mais `tailwind.config.ts`: tudo fica no `globals.css`. |
| shadcn/ui      | v4     | Estilo "new-york"; componentes copiados para `components/ui`.    |
| Supabase       | js 2.120 + ssr 0.12 | Funciona com as chaves novas (publishable/secret) e antigas (anon/service_role). |
| zod            | 4.6    | Com `@hookform/resolvers` 7 e `react-hook-form` 7.             |
| lucide-react   | 1.x    | A versão 1 removeu ícones de marcas (Instagram etc.); usamos SVGs próprios. |
| date-fns       | 4 + date-fns-tz 3 | Fuso padrão `America/Sao_Paulo` (configurável).        |

Convenções:

- **Endereços e textos em português** (`/catalogo`, `/agendar`, `/admin/aparencia`).
- **Código em inglês** (nomes de variáveis, funções e colunas do banco), com
  **comentários em português**.
- Componentes pequenos e reutilizáveis; nada de bibliotecas desnecessárias.

---

## 6. Novo cliente (resumo — guia completo na Etapa 13)

1. Copiar o repositório (novo repositório no GitHub).
2. Criar um projeto novo no Supabase e rodar `supabase/schema.sql`.
3. Criar o usuário do dono e colocá-lo na tabela `admins`.
4. Importar o repositório na Vercel e preencher as 4 variáveis do `.env.example`.
5. Ligar o domínio. Entregar o login: o dono personaliza o resto sozinho.
