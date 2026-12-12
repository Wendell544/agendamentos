# Site-modelo: catálogo + agendamento

Site profissional para **qualquer tipo de negócio** (barbearia, salão, clínica,
pet shop, estética, loja...), com **catálogo**, **agendamento online** e um
**painel administrativo** onde o dono da empresa personaliza tudo sozinho,
sem mexer no código.

Feito com Next.js, TypeScript, Tailwind CSS, shadcn/ui e Supabase.

---

## Sumário

1. [O que o site faz](#1-o-que-o-site-faz)
2. [Como funciona (um site por cliente)](#2-como-funciona-um-site-por-cliente)
3. [Antes de começar](#3-antes-de-começar)
4. [Passo 1: criar o repositório do cliente no GitHub](#4-passo-1-criar-o-repositório-do-cliente-no-github)
5. [Passo 2: criar o banco de dados no Supabase](#5-passo-2-criar-o-banco-de-dados-no-supabase)
6. [Passo 3: testar no seu computador (opcional)](#6-passo-3-testar-no-seu-computador-opcional)
7. [Passo 4: publicar na Vercel](#7-passo-4-publicar-na-vercel)
8. [Passo 5: domínio próprio](#8-passo-5-domínio-próprio)
9. [Passo 6: entregar para o cliente](#9-passo-6-entregar-para-o-cliente)
10. [O que tem em cada tela do painel](#10-o-que-tem-em-cada-tela-do-painel)
11. [Atualizar o site de um cliente com melhorias do modelo](#11-atualizar-o-site-de-um-cliente-com-melhorias-do-modelo)
12. [Problemas comuns](#12-problemas-comuns)
13. [Segurança: o que nunca fazer](#13-segurança-o-que-nunca-fazer)
14. [Comandos e documentos](#14-comandos-e-documentos)

---

## 1. O que o site faz

**Site público**

- Página inicial montada por **seções** (destaque, sobre, serviços, galeria,
  equipe, depoimentos, perguntas, localização, contato...). O dono escolhe
  quais aparecem, em que ordem e edita os textos e fotos.
- **Catálogo** com busca, filtros por categoria e página de cada item.
- **Agendamento online sem login**: o cliente escolhe o serviço, o
  profissional, o dia e o horário livre. Recebe um código para consultar ou
  cancelar em **Meu agendamento**.
- Botão flutuante do **WhatsApp**, menu e rodapé editáveis, página 404.
- **SEO pronto**: sitemap, robots, dados estruturados (JSON-LD) e imagem de
  compartilhamento.

**Tipo do negócio** (escolhido no painel):

| Tipo                | O que aparece no site                                   |
| ------------------- | ------------------------------------------------------- |
| Serviços            | Agendamento online (catálogo só de serviços)            |
| Produtos            | Catálogo com pedido pelo WhatsApp (sem agendamento)     |
| Serviços e produtos | As duas coisas                                          |

**Painel `/admin`**: agenda do dia e da semana, aparência (cores, fontes,
logo), páginas e seções, fotos, catálogo, equipe, horários e folgas,
depoimentos, perguntas frequentes, clientes (com exportação para planilha),
configurações e usuários. Veja a lista completa na
[seção 10](#10-o-que-tem-em-cada-tela-do-painel).

> **Regra de ouro do projeto:** nenhum texto, cor, foto, contato ou horário
> fica fixo no código. Tudo vem do banco de dados e é editado no painel. O
> código só tem **valores padrão**, usados enquanto o banco está vazio.

---

## 2. Como funciona (um site por cliente)

Cada cliente (empresa) tem o **seu próprio site**, totalmente separado dos
outros:

| Peça         | O que guarda                                 | Quantos           |
| ------------ | -------------------------------------------- | ----------------- |
| **GitHub**   | o código do site                             | 1 repositório     |
| **Supabase** | banco de dados, login do painel e fotos      | 1 projeto         |
| **Vercel**   | hospedagem do site e o domínio               | 1 projeto         |

Não é um sistema “multiempresa”: se um cliente sair, você apaga só o que é
dele, sem afetar os outros.

> 💰 **Sobre custos:** Supabase e Vercel têm planos gratuitos, ótimos para
> testar. Atenção a duas regras (confira sempre os preços atuais nos sites):
> o projeto **gratuito do Supabase é pausado** depois de alguns dias sem uso,
> e o plano **gratuito da Vercel (Hobby) é para uso não comercial**. Para o
> site de um cliente em produção, o recomendado são os planos pagos.

---

## 3. Antes de começar

**Contas (todas gratuitas para começar):**

- [GitHub](https://github.com) (guarda o código)
- [Supabase](https://supabase.com) (banco de dados)
- [Vercel](https://vercel.com) (hospedagem). Entre com a conta do GitHub.

**Programas no seu computador** (só se for testar localmente ou atualizar
sites de clientes):

- [Node.js 22 LTS ou mais novo](https://nodejs.org)
- [Git](https://git-scm.com)
- Um editor de código, como o [VS Code](https://code.visualstudio.com)
  (opcional)

> **O código-modelo precisa estar na branch `main`** do repositório modelo:
> é dela que os comandos deste guia copiam o site.
>
> - **Se o repositório ainda não tem a branch `main`:** no GitHub, abra o
>   repositório, clique no seletor de branch (o botão com o nome da branch,
>   acima da lista de arquivos), digite `main` e clique em
>   **Create branch main from ...**. Depois vá em
>   **Settings → General → Default branch**, clique no botão de trocar
>   (⇄), escolha `main`, clique em **Update** e confirme.
> - **Se a `main` já existe e as mudanças vieram em outra branch:** abra
>   **Pull requests → New pull request**, escolha a outra branch em
>   **compare**, clique em **Create pull request** e depois em
>   **Merge pull request**.

---

## 4. Passo 1: criar o repositório do cliente no GitHub

Para cada cliente você cria **uma cópia** do repositório modelo. Fazendo pelo
terminal, a cópia fica ligada ao modelo e depois dá para receber melhorias
([seção 11](#11-atualizar-o-site-de-um-cliente-com-melhorias-do-modelo)).

1. No GitHub, clique em **+ → New repository**.
2. Dê um nome (ex.: `site-barbearia-joao`), marque **Private** e **não**
   marque nenhuma opção de README, .gitignore ou licença. Clique em
   **Create repository**.
3. No terminal do seu computador, rode um comando por vez (troque
   `site-barbearia-joao` e `SEU-USUARIO` pelos seus):

```bash
git clone https://github.com/Wendell544/agendamentos.git site-barbearia-joao
```

```bash
cd site-barbearia-joao
```

```bash
git remote rename origin modelo
```

```bash
git remote add origin https://github.com/SEU-USUARIO/site-barbearia-joao.git
```

```bash
git push -u origin main
```

Pronto: o repositório do cliente tem uma cópia completa do site.

> **Sem terminal?** No GitHub você também pode usar **Import repository**
> (botão **+**), colando o endereço do repositório modelo. Funciona, mas
> para receber atualizações depois será preciso fazer o passo da seção 11
> no terminal.

---

## 5. Passo 2: criar o banco de dados no Supabase

### 5.1 Criar o projeto

1. Entre no [Supabase](https://supabase.com/dashboard) e clique em
   **New project**.
2. Preencha:
   - **Name:** nome do cliente (ex.: `barbearia-joao`).
   - **Database Password:** clique em **Generate a password** e guarde em
     um lugar seguro (você quase nunca vai precisar dela).
   - **Region:** **South America (São Paulo)**, para o site ficar mais
     rápido no Brasil.
3. Clique em **Create new project** e espere uns 2 minutos.

### 5.2 Criar as tabelas (rodar o `schema.sql`)

1. No menu da esquerda, abra **SQL Editor** e clique em **New query**.
2. Abra o arquivo [`supabase/schema.sql`](supabase/schema.sql) deste
   repositório, copie **todo** o conteúdo e cole no editor.
3. Clique em **Run** (ou Ctrl + Enter). Deve aparecer **Success. No rows
   returned**.

Esse arquivo cria tudo de uma vez: tabelas, regras de segurança (RLS),
funções do agendamento, o local das fotos (bucket `media`) e um conteúdo
inicial de exemplo. Ele pode ser rodado de novo quando quiser: **não apaga
nada** do que já existe.

### 5.3 Configurar o login do painel

No menu **Authentication**:

1. **Sign In / Providers**
   - Deixe o provedor **Email** ligado.
   - **Desligue** a opção **Allow new users to sign up**. Assim ninguém cria
     conta sozinho: só você (ou o dono, na tela Usuários) dá acesso.
2. **URL Configuration**
   - **Site URL:** o endereço do site. Se ainda não tem, use
     `http://localhost:3000` por enquanto e troque depois do passo 4.
   - **Redirect URLs:** clique em **Add URL** e adicione (troque pelo
     endereço real quando tiver):
     - `http://localhost:3000/admin/redefinir-senha`
     - `https://www.seudominio.com.br/admin/redefinir-senha`
3. **Emails → Templates** (recomendado). Faz o link de “criar nova senha” e
   o de convite funcionarem em qualquer celular ou computador:
   - Abra o modelo **Reset Password**, troque o assunto para
     `Criar nova senha do painel` e o corpo por:

     ```html
     <h2>Criar nova senha</h2>
     <p>Recebemos um pedido para criar uma nova senha de acesso ao painel do site.</p>
     <p><a href="{{ .SiteURL }}/admin/redefinir-senha?token_hash={{ .TokenHash }}&type=recovery">Criar nova senha</a></p>
     <p>Se não foi você, é só ignorar este e-mail.</p>
     ```

   - Abra o modelo **Invite user**, troque o assunto para
     `Convite para o painel do site` e o corpo por:

     ```html
     <h2>Você foi convidado para o painel do site</h2>
     <p>Clique no link abaixo para criar a sua senha e entrar no painel.</p>
     <p><a href="{{ .SiteURL }}/admin/redefinir-senha?token_hash={{ .TokenHash }}&type=invite">Aceitar convite e criar senha</a></p>
     ```

   - Clique em **Save** em cada um. O `{{ .SiteURL }}` usa o **Site URL** do
     item anterior, então ele precisa estar com o endereço certo.
4. **Emails → SMTP Settings** (recomendado). O envio de e-mails padrão do
   Supabase é só para testes: manda poucos e-mails por hora e pode enviar
   apenas para os e-mails da sua equipe no Supabase. Para os convites e o
   “esqueci minha senha” chegarem para qualquer pessoa, ligue
   **Enable Custom SMTP** e preencha com os dados de um serviço de e-mail,
   como [Resend](https://resend.com) ou [Brevo](https://www.brevo.com)
   (ambos têm plano gratuito). Sem SMTP próprio, use a opção
   **“Eu defino uma senha agora”** ao adicionar pessoas no painel.

### 5.4 Criar o usuário do dono

1. Em **Authentication → Users**, clique em **Add user → Create new user**.
2. Preencha o **e-mail** e uma **senha** para o dono, marque
   **Auto Confirm User** e clique em **Create user**.
3. Volte ao **SQL Editor**, abra uma **New query**, cole o comando abaixo
   trocando `dono@empresa.com.br` pelo e-mail do item 2 (mantenha as aspas
   simples) e clique em **Run**:

```sql
insert into public.admins (user_id, role)
select id, 'owner' from auth.users
where lower(email) = lower('dono@empresa.com.br')
on conflict (user_id) do update set role = 'owner'
returning email, role;
```

Deu certo se aparecer embaixo uma tabela com o e-mail e a palavra
**owner**: esse usuário agora é o **dono** do site. Se aparecer
**No rows returned**, nenhum usuário tem esse e-mail: confira se o usuário
foi criado neste mesmo projeto do Supabase e se o e-mail está igual ao da
lista em **Authentication → Users**. Pode rodar o comando quantas vezes
precisar.

### 5.5 Copiar as chaves

O site precisa de **3 valores** do Supabase. Abra o Bloco de Notas e vá
colando cada um lá, ao lado do nome da variável: você vai usá-los na Vercel
([passo 4](#7-passo-4-publicar-na-vercel)). No fim, feche o Bloco de Notas
**sem salvar**.

No Supabase, clique em **Project Settings** (ícone de engrenagem, no fim do
menu da esquerda):

| Nome da variável                | Onde achar                                           | Como é o valor                             |
| ------------------------------- | ---------------------------------------------------- | ------------------------------------------ |
| `NEXT_PUBLIC_SUPABASE_URL`      | **Data API → Project URL**                           | `https://abcdefghijklmnopqrst.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | **API Keys → Publishable key**                       | começa com `sb_publishable_`               |
| `SUPABASE_SERVICE_ROLE_KEY`     | **API Keys → Secret keys** (clique no olho para ver) | começa com `sb_secret_`                    |

Cuidados:

- Use o **botão de copiar** ao lado de cada valor: assim não sobra espaço
  nem falta letra. A URL termina em `.supabase.co`, **sem barra** no final.
- O nome da variável é sempre o da tabela. A **Publishable key** vai mesmo
  em `NEXT_PUBLIC_SUPABASE_ANON_KEY` (ela é a substituta da antiga “anon”).
- Se aparecer a aba **Legacy API Keys**, as chaves antigas também
  funcionam: a **anon public** no lugar da Publishable key e a
  **service_role** no lugar da Secret key. Elas são bem longas e começam
  com `eyJ`.
- Se não aparecer nenhuma **Secret key**, crie uma ali mesmo (dê um nome
  qualquer, como `site`).
- O botão **Connect** do Supabase mostra esses valores com **outros nomes**
  de variável. Se usar ele, copie só os valores.

A 4ª variável, `NEXT_PUBLIC_SITE_URL`, é o endereço do site. Ela não vem do
Supabase e só é preciso cadastrá-la quando o site tiver domínio próprio
([passo 5](#8-passo-5-domínio-próprio)).

> 🔒 A **Secret key** dá acesso total ao banco. Ela só é usada no servidor
> (na tela Usuários do painel) e **nunca** pode ir para o navegador, para o
> GitHub ou para mensagens. Veja a [seção 13](#13-segurança-o-que-nunca-fazer).

---

## 6. Passo 3: testar no seu computador (opcional)

Dentro da pasta do repositório do cliente (a do passo 1), rode:

```bash
npm install
```

```bash
cp .env.example .env.local
```

Abra o arquivo `.env.local` no editor e preencha as 4 variáveis (as
explicações estão dentro do arquivo). Para testar no computador, deixe
`NEXT_PUBLIC_SITE_URL=http://localhost:3000`. Depois rode:

```bash
npm run dev
```

- Site: http://localhost:3000
- Painel: http://localhost:3000/admin (entre com o e-mail e a senha do dono)

Para parar, aperte **Ctrl + C** no terminal.

> O `.env.local` **não vai para o GitHub** (está no `.gitignore`). Na Vercel
> as variáveis são cadastradas no site dela (próximo passo).

---

## 7. Passo 4: publicar na Vercel

1. Entre na [Vercel](https://vercel.com) com a sua conta do GitHub.
2. Clique em **Add New… → Project**.
3. Em **Import Git Repository**, encontre o repositório do cliente e clique
   em **Import**. Se ele não aparecer, clique em
   **Adjust GitHub App Permissions** e libere o acesso a ele.
4. Na tela **Configure Project**:
   - **Project Name:** vira o endereço provisório do site (ex.:
     `barbearia-joao` → `https://barbearia-joao.vercel.app`).
   - **Framework Preset** já vem como **Next.js**. Não mude nada em
     **Root Directory** nem em **Build and Output Settings**.
5. Abra **Environment Variables** e cadastre as 3 variáveis da
   [seção 5.5](#55-copiar-as-chaves), uma por linha. Em **Key** vai o nome
   e em **Value** o valor que você copiou:

   | Key                             | Value (exemplo)                            | Tipo (se a Vercel perguntar) |
   | ------------------------------- | ------------------------------------------ | ---------------------------- |
   | `NEXT_PUBLIC_SUPABASE_URL`      | `https://abcdefghijklmnopqrst.supabase.co` | **Config**                   |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `sb_publishable_...`                       | **Config**                   |
   | `SUPABASE_SERVICE_ROLE_KEY`     | `sb_secret_...`                            | secreta (**Sensitive**)      |

   Confira se cada nome ficou **exatamente igual** (letras maiúsculas,
   sublinhados e nenhum espaço). Atalho: dá para colar as 3 linhas de uma
   vez no primeiro campo **Key**, no formato `NOME=valor`, que a Vercel
   separa sozinha.

   > Se a Vercel mostrar em vermelho **“Remova o prefixo do framework
   > público…”**, **não** apague o `NEXT_PUBLIC_`: mude o tipo da variável
   > para **Config**. As duas que começam com `NEXT_PUBLIC_` são públicas de
   > propósito (quem protege os dados são as regras de segurança do banco).
   > Esse aviso só seria um problema de verdade na chave secreta, que nunca
   > leva `NEXT_PUBLIC_` no nome.
   >
   > Deixe marcada a opção **Habilitar acesso a Variáveis de Ambiente do
   > Sistema** (*Automatically expose System Environment Variables*): o site
   > usa essas variáveis para descobrir o próprio endereço.
6. Clique em **Deploy** e espere de 1 a 3 minutos.
7. Na tela de parabéns, clique em **Continue to Dashboard**. O endereço do
   site aparece em **Domains** (ex.: `https://barbearia-joao.vercel.app`).

Agora informe ao Supabase o endereço do site. Sem isso, os e-mails de nova
senha e de convite apontam para o lugar errado:

1. No Supabase, abra **Authentication → URL Configuration**.
2. Em **Site URL**, coloque o endereço do site, **sem barra no final**, e
   clique em **Save**.
3. Em **Redirect URLs**, clique em **Add URL**, coloque o endereço com
   `/admin/redefinir-senha` no fim (ex.:
   `https://barbearia-joao.vercel.app/admin/redefinir-senha`) e salve.

Pronto: o site está no ar. Para testar, abra o endereço do site e depois o
painel, colocando `/admin` no final (ex.:
`https://barbearia-joao.vercel.app/admin`). Entre com o e-mail e a senha do
dono.

> Não precisa cadastrar `NEXT_PUBLIC_SITE_URL` agora: sem ela, o site usa
> sozinho o endereço da Vercel. Ela só é necessária com domínio próprio.
>
> Sempre que mudar uma variável na Vercel, faça um **Redeploy**
> (**Deployments**, ou **Implantações** com a Vercel em português → no
> deploy mais recente, **⋯ → Redeploy**): as variáveis só passam a valer
> em uma publicação nova.
>
> Cada `git push` na branch `main` do repositório do cliente publica o site
> de novo automaticamente.

---

## 8. Passo 5: domínio próprio

1. Compre o domínio (ex.: no [Registro.br](https://registro.br) para
   `.com.br`).
2. Na Vercel: projeto → **Settings → Domains** → digite
   `www.empresa.com.br` → **Add**. Aceite a sugestão de também adicionar
   `empresa.com.br` redirecionando para o `www`.
3. A Vercel mostra os **registros de DNS** que precisam ser criados
   (normalmente um registro **A** para `empresa.com.br` e um **CNAME** para
   `www`). No site onde você comprou o domínio, abra a configuração de
   **DNS** e crie exatamente os registros que a Vercel mostrou.
4. Espere a Vercel mostrar **Valid Configuration** (de alguns minutos até
   algumas horas). O cadeado (HTTPS) é ativado sozinho.
5. Atualize os endereços para o domínio novo:
   - Vercel: **Settings → Environment Variables** → cadastre a variável
     `NEXT_PUBLIC_SITE_URL` com o valor `https://www.empresa.com.br` (sem
     barra no final) e salve. Depois, **Deployments** → no deploy mais
     recente, **⋯ → Redeploy**.
   - Supabase: **Authentication → URL Configuration** → em **Site URL**
     coloque `https://www.empresa.com.br` e, em **Redirect URLs**, adicione
     `https://www.empresa.com.br/admin/redefinir-senha`.
6. (Opcional) Cadastre o site no
   [Google Search Console](https://search.google.com/search-console) e envie
   o sitemap: `https://www.empresa.com.br/sitemap.xml`.

---

## 9. Passo 6: entregar para o cliente

Entre no painel (`https://www.empresa.com.br/admin`) e faça (ou ensine o
dono a fazer) o que aparece no **checklist da tela Início**:

1. **Configurações:** nome da empresa, tipo do negócio, WhatsApp, endereço,
   redes sociais, fuso horário e textos do Google (SEO).
2. **Aparência:** logo, cores e fontes (com prévia ao vivo).
3. **Catálogo:** categorias, serviços (com duração) e produtos.
4. **Equipe:** profissionais, quais serviços cada um faz e horários
   próprios (se houver).
5. **Horários:** funcionamento da semana, pausas, feriados e regras do
   agendamento (intervalo entre atendimentos, antecedência mínima...).
6. **Fotos e Páginas e seções:** troque as fotos e os textos de exemplo da
   página inicial.
7. **Usuários:** se o dono tiver funcionários, dê acesso como **Editor**.
8. Faça um **agendamento de teste** pelo site e confira se ele aparece na
   **Agenda**.

Por fim, entregue ao dono o **endereço do painel**, o **e-mail** e a
**senha**, e peça para ele trocar a senha em **Minha conta**.

---

## 10. O que tem em cada tela do painel

| Tela                        | Quem vê         | Para que serve                                                                                                   |
| --------------------------- | --------------- | ---------------------------------------------------------------------------------------------------------------- |
| **Início**                  | todos           | Resumo de hoje e da semana, pedidos aguardando confirmação, próximos horários, checklist e atalhos.             |
| **Agenda**                  | todos           | Dia (uma coluna por profissional), semana e lista. Confirmar, remarcar, cancelar, concluir, “não compareceu”, chamar no WhatsApp, anotações e novo agendamento. |
| **Aparência**               | só o dono       | Logo, cores, fontes, cantos e temas prontos, com prévia ao vivo e “desfazer”.                                   |
| **Páginas e seções**        | todos           | Monta a página inicial (adicionar, ordenar, editar, duplicar, esconder seções), menu, rodapé e textos das páginas. |
| **Fotos**                   | todos           | Biblioteca de imagens: enviar (já comprime e recorta), descrever e reutilizar em qualquer lugar.               |
| **Catálogo**                | todos           | Categorias, serviços e produtos: preço, promoção, “a partir de”, fotos, destaque e ordem.                     |
| **Equipe**                  | todos           | Profissionais, foto, serviços que cada um faz e horário próprio.                                                |
| **Horários**                | todos           | Funcionamento da semana, folgas/feriados/bloqueios e regras do agendamento.                                     |
| **Depoimentos e perguntas** | todos           | Depoimentos de clientes e perguntas frequentes.                                                                 |
| **Clientes**                | todos           | Lista montada a partir dos agendamentos: busca, histórico, WhatsApp e exportação para planilha (CSV).          |
| **Configurações**           | todos           | Dados da empresa, contatos, WhatsApp, redes sociais, endereço e SEO. Tipo do negócio, fuso e ligar/desligar o agendamento são **só do dono**. |
| **Usuários**                | só o dono       | Dar acesso a funcionários (convite ou senha), mudar papel, trocar senha e remover acesso.                       |
| **Minha conta**             | todos           | Trocar a própria senha e sair.                                                                                  |

**Papéis:** o **Dono** pode tudo. O **Editor** cuida do dia a dia (agenda,
catálogo, fotos, páginas, textos, horários), mas não mexe em Aparência,
Usuários nem nas configurações principais. Essas regras valem também no
banco de dados (RLS), não só nas telas.

---

## 11. Atualizar o site de um cliente com melhorias do modelo

Quando o repositório modelo receber melhorias, você pode levá-las para o
site de um cliente. Na pasta do repositório do cliente (criado no passo 1):

```bash
git pull modelo main
```

```bash
git push
```

A Vercel publica a nova versão sozinha. Se a atualização mexeu no banco
(arquivo `supabase/schema.sql`), rode o `schema.sql` de novo no **SQL
Editor** do Supabase daquele cliente: ele atualiza as regras do banco e
acrescenta o que falta, sem apagar nenhum dado (agendamentos, catálogo,
textos e fotos continuam lá).

> Se o repositório do cliente foi criado pelo **Import repository**, baixe-o
> no computador com `git clone` e, dentro da pasta dele, rode uma única vez
> `git remote add modelo https://github.com/Wendell544/agendamentos.git`.
> Depois é só usar os dois comandos acima.
>
> Se o Git avisar de **conflito**, é porque o mesmo arquivo foi mudado nos
> dois lados: abra os arquivos indicados, escolha o que fica, salve e rode
> `git add .` e `git commit`.

---

## 12. Problemas comuns

**O site mostra “Falta configurar o Supabase”.**
As variáveis não foram encontradas. Confira se os nomes estão exatamente
iguais aos da [seção 5.5](#55-copiar-as-chaves). No computador, confira o
`.env.local` (e reinicie o `npm run dev`). Na Vercel, confira em
**Settings → Environment Variables** e faça um **Redeploy**.

**A Vercel mostra “Remova o prefixo do framework público…”.**
Nas variáveis que começam com `NEXT_PUBLIC_`, mude o tipo para **Config**
(veja o aviso no [passo 4](#7-passo-4-publicar-na-vercel), item 5). Não
apague o prefixo: sem ele o site não acha a variável.

**O login não funciona mesmo com a senha certa.**
Confira se o usuário existe em **Authentication → Users** no Supabase deste
cliente. Se existir, provavelmente uma chave foi copiada errada (faltando
letra, com espaço ou de outro projeto). Copie os valores de novo
([seção 5.5](#55-copiar-as-chaves)), corrija na Vercel em
**Settings → Environment Variables** e faça um **Redeploy**. Se em **Logs**,
no projeto da Vercel, aparecer “Invalid API key”, o problema é esse.

**No login aparece “Este usuário não tem acesso ao painel”.**
O e-mail e a senha estão certos (então as variáveis do Supabase estão
funcionando), mas esse usuário não está na tabela `admins`. Para conferir,
rode no **SQL Editor**:

```sql
select u.email, a.role as acesso
from auth.users u
left join public.admins a on a.user_id = u.id;
```

Se a coluna **acesso** do seu e-mail estiver vazia (`NULL`), rode o comando
do [passo 5.4](#54-criar-o-usuário-do-dono) com o e-mail exatamente como
aparece nessa lista. Depois é só entrar de novo (não precisa de Redeploy).

**Esqueci a senha do dono e o e-mail não chega.**
Confira o spam e o [passo 5.3](#53-configurar-o-login-do-painel) (SMTP). Dá
para mandar um link novo direto do Supabase: **Authentication → Users** →
nos três pontinhos (**⋯**) do usuário → **Send password recovery**. Outro
dono também pode usar **Usuários → Definir nova senha** no painel.

**O link de “criar nova senha” diz que é inválido ou expirou.**
Cada link funciona uma vez e por tempo limitado: peça outro. Confira também
se o **Site URL** e as **Redirect URLs** estão com o endereço certo e se os
modelos de e-mail do passo 5.3 foram salvos.

**Na tela Usuários aparece “Falta a chave secreta”.**
Cadastre `SUPABASE_SERVICE_ROLE_KEY` na Vercel (com a **Secret key**) e faça
um **Redeploy**.

**O agendamento não mostra nenhum horário.**
Confira, nesta ordem: em **Configurações**, o agendamento online está ligado
e o tipo do negócio inclui serviços; em **Horários**, o dia está aberto (e
não há bloqueio); o serviço está ativo e tem duração; em **Equipe**, há
profissional ativo que faz esse serviço; as regras de **antecedência mínima**
e **dias à frente** não estão escondendo o dia escolhido.

**Mudei algo no painel e o site não mudou.**
O site atualiza na hora ao salvar. Recarregue a página (Ctrl + F5) e confira
se o item/seção está **ativo** (visível).

**A foto não envia.**
São aceitas imagens JPG, PNG, WebP, GIF e SVG. Fotos grandes são reduzidas
automaticamente; GIF e SVG precisam ter até 5 MB.

**A Vercel deu erro no deploy.**
Abra o deploy com erro e leia o **Build Log**. Na maioria das vezes falta uma
variável ou há um erro de digitação em uma mudança feita no código. Antes de
enviar mudanças, rode `npm run build` no computador para ver o mesmo erro.

---

## 13. Segurança: o que nunca fazer

- **Nunca** coloque `NEXT_PUBLIC_` no nome da chave secreta: tudo que começa
  com `NEXT_PUBLIC_` vai para o navegador de qualquer visitante.
- **Nunca** envie o `.env.local` para o GitHub nem mande a chave secreta por
  WhatsApp ou e-mail. Se ela vazar, gere outra no Supabase
  (**Project Settings → API Keys**) e atualize na Vercel.
- A chave pública (anon/publishable) pode aparecer no navegador: quem protege
  os dados são as regras de segurança do banco (RLS), criadas pelo
  `schema.sql`.
- Deixe **desligado** o cadastro público (**Allow new users to sign up**).
- Dê aos funcionários o papel **Editor**. Mantenha pelo menos **dois donos**
  (por exemplo, você e o cliente) para ninguém ficar trancado para fora.

---

## 14. Comandos e documentos

| Comando             | O que faz                                    |
| ------------------- | -------------------------------------------- |
| `npm run dev`       | Roda o site em modo desenvolvimento          |
| `npm run build`     | Gera a versão de produção (igual à Vercel)   |
| `npm run start`     | Roda a versão de produção gerada pelo build  |
| `npm run lint`      | Procura problemas no código                  |
| `npm run typecheck` | Confere os tipos do TypeScript               |

Documentos:

- [`docs/ARQUITETURA.md`](docs/ARQUITETURA.md): como o código é organizado
  e por quê (para quem for mexer no código).
- [`docs/CHECKLIST-DE-TESTES.md`](docs/CHECKLIST-DE-TESTES.md): roteiro para
  testar tudo antes de entregar um site, e ideias para a próxima versão.
- [`supabase/schema.sql`](supabase/schema.sql): o banco de dados completo,
  com comentários.
