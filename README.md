# Site-modelo: catálogo + agendamento

Site profissional para qualquer tipo de negócio (barbearia, salão, clínica,
pet shop, loja, restaurante...), com **catálogo**, **agendamento online** e
**painel administrativo** onde o dono da empresa personaliza tudo sozinho.

Feito com Next.js, TypeScript, Tailwind CSS, shadcn/ui e Supabase.

> 🚧 Em construção. O guia completo para iniciantes (Supabase, Vercel,
> domínio próprio e como criar o site de um novo cliente) chega na Etapa 13.
> Enquanto isso, veja a arquitetura em [`docs/ARQUITETURA.md`](docs/ARQUITETURA.md).

## Rodar no seu computador

Pré-requisitos: [Node.js 22 LTS ou mais novo](https://nodejs.org) e
[Git](https://git-scm.com).

```bash
git clone https://github.com/Wendell544/agendamentos.git
```

```bash
cd agendamentos
```

```bash
npm install
```

```bash
cp .env.example .env.local
```

Preencha o `.env.local` (as instruções estão dentro do arquivo) e rode:

```bash
npm run dev
```

Abra http://localhost:3000 no navegador.

## Comandos

| Comando             | O que faz                                    |
| ------------------- | -------------------------------------------- |
| `npm run dev`       | Roda o site em modo desenvolvimento          |
| `npm run build`     | Gera a versão de produção (igual à Vercel)   |
| `npm run start`     | Roda a versão de produção gerada pelo build  |
| `npm run lint`      | Procura problemas no código                  |
| `npm run typecheck` | Confere os tipos do TypeScript               |
