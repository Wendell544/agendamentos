# Checklist de testes (antes de entregar um site)

Use este roteiro sempre que publicar o site de um cliente novo ou uma
atualização grande. Marque cada item com **[x]** quando conferir.

**Dicas:**

- Teste no **computador** e no **celular**.
- Para agir como **visitante**, use uma **janela anônima** do navegador (sem
  estar logado no painel).
- Use dados de teste (ex.: cliente “Teste da Silva”) e apague ou cancele
  depois.
- Se algo falhar, anote **o que fez**, **o que esperava** e **o que
  aconteceu** (um print ajuda muito).

---

## 0. Preparação

- [ ] O `supabase/schema.sql` rodou sem erro no SQL Editor (rodar uma segunda
      vez também não dá erro).
- [ ] O usuário do dono foi criado e está na tabela `admins` como `owner`.
- [ ] As 3 variáveis do Supabase estão na Vercel, com os nomes exatos, e o
      último deploy terminou sem erro.
- [ ] Com domínio próprio: `NEXT_PUBLIC_SITE_URL` está na Vercel com o
      endereço certo, sem barra no final.
- [ ] No Supabase: cadastro público desligado, **Site URL** e **Redirect
      URLs** certos, modelos de e-mail salvos e SMTP configurado (se for
      usar convites e “esqueci minha senha”).

---

## 1. Site público (visitante)

**Página inicial**

- [ ] Abre rápido e todas as seções **ativas** aparecem na ordem definida
      no painel. Seções desligadas não aparecem.
- [ ] Logo, cores e fontes são as escolhidas em **Aparência**.
- [ ] Botões das seções levam aos lugares certos (página, seção da própria
      página, WhatsApp).

**Menu, rodapé e WhatsApp**

- [ ] Todos os links do menu funcionam. Links para seções rolam até elas.
- [ ] No celular, o menu abre, fecha e fecha sozinho ao escolher um item.
- [ ] O botão flutuante do WhatsApp abre a conversa com a mensagem
      configurada. Ao desligá-lo em Configurações, ele some.
- [ ] O rodapé mostra contatos, redes sociais, horários e o ano atual.

**Catálogo**

- [ ] A busca encontra itens pelo nome (com ou sem acento).
- [ ] O filtro por categoria funciona.
- [ ] Itens e categorias **desativados** não aparecem.
- [ ] Preço normal, promoção (preço antigo riscado), “A partir de” e “Sob
      consulta” aparecem certos.
- [ ] A página do item mostra as fotos (galeria), a descrição e o botão
      certo: **Agendar** (serviço) ou **Pedir pelo WhatsApp** (produto).

**Tipo do negócio** (mude em Configurações e confira)

- [ ] **Produtos:** some tudo de agendamento (menu, botões, `/agendar`).
- [ ] **Serviços:** catálogo só com serviços.
- [ ] **Serviços e produtos:** as duas coisas aparecem.

**Outros**

- [ ] Um endereço que não existe (ex.: `/qualquer-coisa`) mostra a página
      “não encontrada” com os textos do painel.
- [ ] `/sitemap.xml` lista as páginas e os itens do catálogo.
- [ ] `/robots.txt` existe e bloqueia o `/admin`.
- [ ] Ao colar o link do site no WhatsApp, aparecem título, descrição e
      imagem.
- [ ] O teste de [Resultados avançados do Google](https://search.google.com/test/rich-results)
      reconhece os dados da empresa (LocalBusiness).
- [ ] Dá para navegar só com o teclado (Tab) e o foco aparece.

---

## 2. Agendamento (cliente, sem login)

- [ ] Fluxo completo: serviço → profissional (ou “qualquer um”) → dia →
      horário → dados → tela de confirmação com o **código**.
- [ ] Só aparecem dias e horários dentro do funcionamento, sem as pausas,
      folgas, feriados e bloqueios.
- [ ] A **antecedência mínima** e o limite de **dias à frente** são
      respeitados.
- [ ] O **intervalo entre atendimentos** é respeitado.
- [ ] Um horário reservado some para o próximo cliente.
- [ ] Em **dois navegadores**, tente reservar o mesmo horário ao mesmo tempo:
      só um consegue, o outro recebe uma mensagem pedindo outro horário e
      volta para a lista de horários, já sem o horário ocupado.
- [ ] No campo **WhatsApp**, digite ou cole o número com +55 ou com 0 na
      frente (ex.: `+55 11 99999-8888`, `011 99999-8888`): o campo mostra
      `(11) 99999-8888`.
- [ ] Um profissional que **não faz** o serviço não aparece para ele.
- [ ] Com **confirmação automática** ligada, o agendamento já nasce
      “Confirmado”; desligada, nasce “Pendente”.
- [ ] Na confirmação, o botão do WhatsApp abre a mensagem preenchida e o
      “adicionar à agenda” baixa o arquivo do calendário.
- [ ] O mesmo telefone não consegue ter mais de 3 agendamentos futuros em
      aberto.
- [ ] **Meu agendamento:** com o código e o WhatsApp, mostra o agendamento;
      dados errados mostram uma mensagem clara.
- [ ] O cancelamento pelo cliente respeita a antecedência configurada e o
      horário volta a ficar livre.
- [ ] Com o agendamento online **desligado**, `/agendar` mostra um aviso.

---

## 3. Painel: acesso

- [ ] Abrir `/admin` sem login leva para a tela de entrada e, depois de
      entrar, volta para a página pedida.
- [ ] Senha errada mostra “E-mail ou senha incorretos”.
- [ ] Um usuário que não está em `admins` não entra (mensagem de sem acesso).
- [ ] **Esqueci minha senha:** o e-mail chega, o link abre “Criar nova
      senha” (inclusive em outro aparelho) e a nova senha funciona.
- [ ] **Minha conta:** trocar a senha funciona.
- [ ] **Sair** volta para a tela de entrada.

---

## 4. Painel: cada tela (como dono)

**Início**

- [ ] Os números (hoje, semana, pendentes, clientes) batem com a Agenda.
- [ ] O checklist marca o que já foi feito e os atalhos funcionam.

**Configurações**

- [ ] Salvar e ver a mudança no site na hora (nome, WhatsApp, endereço,
      redes sociais, SEO).
- [ ] Mudar o fuso horário muda os horários exibidos.

**Aparência**

- [ ] Cores, fontes e cantos mudam a prévia ao vivo antes de salvar.
- [ ] Temas prontos e paletas funcionam; o aviso de contraste aparece com
      cores difíceis de ler.
- [ ] Logo (clara e escura) e ícone do site aparecem.
- [ ] **Desfazer** volta à aparência anterior.

**Páginas e seções**

- [ ] Adicionar cada tipo de seção, editar, arrastar para reordenar,
      duplicar, esconder e excluir.
- [ ] Links inválidos e âncoras repetidas mostram aviso.
- [ ] Menu: criar, reordenar, abrir em nova aba e esconder itens.
- [ ] Rodapé e textos das páginas salvam; “Restaurar textos padrão” funciona.
- [ ] Sair de uma tela com mudanças não salvas mostra um aviso.

**Fotos**

- [ ] Enviar foto grande do celular (é reduzida), recortar e escrever o
      texto alternativo.
- [ ] Ao tentar excluir uma foto em uso, aparece o aviso de onde ela é usada.

**Catálogo**

- [ ] Categorias: criar, reordenar, desativar e excluir.
- [ ] Serviço (com duração), produto, promoção, “sob consulta”,
      “a partir de”, várias fotos, destaque, duplicar e ordenar.
- [ ] Não deixa excluir um serviço com agendamentos futuros.

**Equipe**

- [ ] Criar profissional com foto, escolher serviços e horário próprio.
- [ ] Desativar tira o profissional do site e do agendamento.
- [ ] Não deixa excluir quem tem agendamentos futuros.

**Horários**

- [ ] Funcionamento da semana com pausa; “Copiar para os outros dias”; dia
      fechado.
- [ ] Bloqueio de dia inteiro, de algumas horas e só de um profissional. O
      aviso mostra quantos agendamentos existem no período.
- [ ] Regras do agendamento salvam e mudam os horários do site.

**Depoimentos e perguntas**

- [ ] Criar, dar nota, reordenar, desativar e excluir.

**Agenda**

- [ ] Visões **Dia** (uma coluna por profissional), **Semana** e **Lista**.
- [ ] Filtros por profissional e por situação.
- [ ] Clicar em um agendamento abre os detalhes; o link da tela Início abre
      direto o agendamento.
- [ ] Confirmar, concluir, “não compareceu”, cancelar e reativar.
- [ ] Remarcar com horário livre e com encaixe; horário ocupado mostra
      mensagem clara.
- [ ] Anotações internas salvam.
- [ ] O botão do WhatsApp abre a mensagem de contato preenchida.
- [ ] **Novo agendamento** pelo painel aparece no site como horário ocupado.

**Clientes**

- [ ] Busca por nome, telefone e e-mail; ordenação e páginas.
- [ ] “Ver agendamentos” abre o histórico do cliente na Agenda.
- [ ] **Exportar planilha (CSV)** abre no Excel/Google Planilhas com os
      acentos certos.

**Usuários**

- [ ] Convidar por e-mail (o convite chega e a pessoa cria a senha).
- [ ] Criar com senha definida por você.
- [ ] Mudar papel, enviar link de nova senha, definir senha e remover acesso
      (com e sem apagar a conta).
- [ ] Você não consegue mudar o próprio papel nem remover o próprio acesso.
- [ ] O site nunca fica sem nenhum dono.

---

## 5. Permissões (entrando como editor)

- [ ] O menu não mostra **Aparência** nem **Usuários**. Abrindo esses
      endereços direto, volta para o Início com aviso.
- [ ] Em Configurações, tipo do negócio, fuso, agendamento ligado e “usar
      profissionais” ficam travados.
- [ ] Agenda, catálogo, fotos, páginas, equipe, horários e clientes
      funcionam normalmente.

---

## 6. Segurança (conferência técnica)

- [ ] A chave secreta **não aparece** no navegador: abra o site, aperte F12,
      procure por `sb_secret` e `service_role` em **Sources** e **Network**.
      Não pode encontrar nada.
- [ ] Sem login, a chave pública **não lê agendamentos**. No terminal (troque
      o endereço e a chave pública), o resultado deve ser um erro
      `permission denied for table appointments`, nunca a lista:

```bash
curl "https://SEU-PROJETO.supabase.co/rest/v1/appointments?select=*" -H "apikey: SUA-CHAVE-PUBLICA"
```

- [ ] Sem login, a chave pública **não altera** nada. O resultado deve ser o
      erro `permission denied for table settings`:

```bash
curl -X PATCH "https://SEU-PROJETO.supabase.co/rest/v1/settings?singleton=eq.true" -H "apikey: SUA-CHAVE-PUBLICA" -H "Content-Type: application/json" -d '{"business_name":"invadido"}'
```

- [ ] O arquivo `.env.local` **não está** no GitHub.
- [ ] O cadastro público (**Allow new users to sign up**) está desligado.

---

## 7. Celulares e navegadores

- [ ] iPhone (Safari) e Android (Chrome): menu, catálogo, agendamento
      completo e seleção de data.
- [ ] Painel no celular: menu lateral, agenda (arrastar as colunas para o
      lado), formulários e envio de fotos pela câmera.
- [ ] Computador: Chrome, Edge, Firefox e Safari.

---

## 8. Desempenho

- [ ] [PageSpeed Insights](https://pagespeed.web.dev) da página inicial no
      celular com nota boa (verde ou perto disso).
- [ ] As fotos aparecem nítidas e carregam rápido.

---

# Ideias para a versão 2

Melhorias que fazem sentido para as próximas versões, por ordem de valor
para o cliente:

**Agendamento**

1. **Lembretes automáticos** por WhatsApp ou e-mail (ex.: 24 horas antes),
   com agendador (Vercel Cron ou `pg_cron` no Supabase).
2. **E-mail de confirmação** para o cliente e **aviso para o dono** quando
   chega um agendamento novo.
3. **Sinal ou pagamento online** (Pix, Mercado Pago ou Stripe) para reduzir
   faltas.
4. **Vários serviços no mesmo agendamento** (combo) com a soma das durações.
5. **Lista de espera** quando o dia estiver cheio.
6. **Sincronizar com o Google Agenda** do profissional.
7. **Proteção extra contra robôs** no agendamento (Cloudflare Turnstile).

**Gestão**

8. **Relatórios**: faturamento por período, serviços mais pedidos, taxa de
   faltas e desempenho por profissional, com gráficos no Início.
9. **Login do profissional** com acesso só à própria agenda.
10. **Comissões** dos profissionais.
11. **Pacotes e assinaturas** (ex.: 4 cortes por mês).
12. **Cupons de desconto**.
13. **Pedido de avaliação** depois do atendimento (vira depoimento ou
    avaliação no Google).

**Loja**

14. **Carrinho**: vários produtos em um único pedido pelo WhatsApp.
15. **Controle de estoque** simples.

**Conteúdo e site**

16. **Páginas livres** criadas pelo painel (além da página inicial) e
    **blog/novidades**.
17. Deixar editáveis os poucos textos que ainda são padrão do código: “Sob
    consulta”, “A partir de”, nomes das situações do agendamento e títulos
    dos passos do agendamento.
18. **Google Analytics / Meta Pixel** configuráveis no painel.
19. **QR Code** do site e do agendamento para imprimir.
20. **Modo escuro automático** no site (segue o celular do visitante).
21. **Vários idiomas**.

**Para você (quem cria os sites)**

22. **Exportar e importar o conteúdo** (cores, seções, textos) para começar o
    site de um cliente novo a partir de outro parecido.
23. **Testes automáticos** (Playwright) rodando no GitHub Actions a cada
    mudança, usando um Supabase local.
24. **Backup automático** do banco de cada cliente.
