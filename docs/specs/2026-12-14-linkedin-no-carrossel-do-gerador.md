# O LinkedIn no carrossel do gerador (a parte 3c do LinkedIn)

**Nascido em:** 14/12/2026, sobre a `main` em `c8b9a6c`, como o item 1 de "O que vem a seguir" (COMECE-AQUI.md:216).
**De onde vem:** a spec do LinkedIn (`docs/specs/2026-11-06-linkedin-no-perfil.md`) já previa "a caixinha do LinkedIn
no carrossel do gerador" (:22 e :248). Pela caixa de 11/11, a parte 3 foi dividida em 3-0, 3a, 3b e 3c
(`docs/plans/2026-11-13-linkedin-carrossel-pdf.md:44`), e esta é a 3c
(`docs/plans/2026-11-16-linkedin-video.md:4811`). As outras três estão em produção.

**Decisões do Victor em 14/12/2026, pelas caixas** (horas em UTC, do registro da conversa do DEV):
- às 13:02:03, "Próximo": "LinkedIn no carrossel (Recomendado)";
- às 13:06:28, "Onde": "No cartão Publicar (Recomendado)". Uma caixinha "LinkedIn" no cartão Publicar do carrossel,
  como já previa o desenho de 06/11;
- às 13:08:01, "Redes": "Instagram sempre (Recomendado)". O Instagram continua saindo sempre, e o LinkedIn é uma rede a
  mais;
- às 13:09:46, "Palavra": "Só o sem palavra (Recomendado)". A caixinha só liga no carrossel sem palavra-chave;
- às 13:11:47, "Texto": "Legenda e campo opcional (Recomendado)". O LinkedIn leva a legenda, ou o texto do campo
  opcional "Texto para o LinkedIn", como em Publicações.

---

## O que a entrega faz

Hoje o cartão Publicar do carrossel do gerador só publica no Instagram (COMECE-AQUI.md:32). As duas páginas do
carrossel (`/bonus/[id]/carrossel/[cid]` e `/carrosseis/[cid]`) usam o mesmo cartão
(`app/bonus/[id]/carrossel/[cid]/card-publicar.tsx`).

Depois desta entrega, o cartão ganha a caixinha "LinkedIn". Marcada, o mesmo clique de "Publicar" põe na fila dois
posts: o do Instagram, como hoje, e o do LinkedIn, com os mesmos slides num PDF, uma página por slide. Cada rede tem o
seu andamento, as suas tentativas e o seu erro: se uma falhar ao publicar, a outra segue.

---

## O que não virou caixa, e por quê

- **O formato é o PDF de Publicações.** É o carrossel do LinkedIn que já está em produção (a parte 3a;
  `lib/linkedin-publicacao.ts:566`: "uma página por foto: só fotos"), com o mesmo teto de 15 MB somando as fotos
  (`:544`) e o mesmo título do documento, "o começo do texto" (`tituloDoDocumento`, `:529`). A alternativa da spec de
  06/11 (várias imagens) nunca foi medida: a sonda de 09/11 provou só o documento.
- **O caminho é a fila normal, e o clique não drena o LinkedIn.** O post do LinkedIn é uma linha
  `publicacao_linkedin`, como a de Publicações. O dreno do clique do gerador não pega o LinkedIn
  (`lib/bonus/publicar-processo.ts:201` e `:363`), e em Publicações o documento do carrossel nunca começa no clique: a
  passada da mídia pede 52 s dos 55 do orçamento (`app/publicar/actions.ts:317`). O clique só arma o tique da linha,
  como no vídeo de Publicações (`app/publicar/actions.ts:454`), e o post do LinkedIn sai pelo tique, depois do
  Instagram. A página do gerador tem `maxDuration = 300` (`app/bonus/[id]/carrossel/[cid]/page.tsx:28`), e a de
  Publicações 60 (`app/publicar/novo/page.tsx:49`); o plano mede o efeito disso, mas o caminho fica o de Publicações.
- **O post de um slide também vai ao LinkedIn, como imagem.** As caixas falaram do carrossel, mas o gerador também faz
  o post de um slide (ele o chama de "post", e a forma é "imagem", `lib/bonus/publicar-regras.ts:223`), e ele sai pelo
  mesmo cartão Publicar. No LinkedIn, ele vai como imagem, a forma que Publicações já manda, pelas mesmas regras (a
  palavra-chave e a validade). Se o Victor não quiser, ele sai na leitura desta spec.

---

## O cartão Publicar

- **"Instagram"** aparece sempre marcado e travado, porque ele sempre sai (a caixa "Redes").
- **A caixinha "LinkedIn"** liga só quando as três condições valem, nesta ordem, e senão aparece desligada com o
  motivo escrito embaixo dela:
  1. **o carrossel não tem palavra-chave** (`palavra` nula, `lib/bonus/carrossel-linha.ts:19`). Com palavra, a frase é:
     "Este carrossel tem palavra-chave, e no LinkedIn o painel não responde o comentário da palavra. Só o carrossel sem
     palavra vai ao LinkedIn." O motivo: o último slide e a legenda pedem para comentar a palavra
     (`lib/bonus/carrossel-texto.ts:132` e `:133`), e no LinkedIn o painel não tem automação (a spec de 06/11:284);
  2. **a conta tem o LinkedIn conectado;**
  3. **a conexão está dentro da validade.**
  As duas últimas são a regra de Publicações, pela mesma função e com as mesmas frases (`disponibilidadeDoLinkedin`,
  `lib/linkedin-publicacao.ts:248`, chamada em `app/publicar/novo/page.tsx:74-80`): "Esta conta não tem LinkedIn
  conectado…" (`:255`) e "O LinkedIn de <nome> venceu…" (`:261`).
- **Com o LinkedIn marcado:**
  - aparece a nota do carrossel (`NOTA_DO_CARROSSEL_NO_LINKEDIN`, `lib/linkedin-publicacao.ts:566`);
  - aparece o campo opcional **"Texto para o LinkedIn"**, com o contador de 3.000, como em Publicações. Vazio, vai a
    legenda (`textoQueVaiAoLinkedin`, `lib/redes-do-post.ts:98`). O campo não fica guardado no carrossel: ele vai
    junto com o clique, e se a página recarregar antes, ele volta vazio;
  - o botão diz as duas redes, como a caixa de 11/11 decidiu para Publicações ("O botão diz as redes").
- **O "Agora" e o "Agendar"** valem para as duas redes, com o mesmo horário.
- **Depois do clique**, o estado que hoje toma o lugar do botão mostra as duas redes, cada uma com o seu andamento,
  como previa a spec de 06/11 (:248). O do LinkedIn é lido pela chave da linha dele, que sai da conta, da forma e dos
  caminhos que a reserva do carrossel já guarda (`lib/bonus/publicar-repositorio.ts:170`). No "Agora", o aviso diz que
  o post do LinkedIn vai sair em instantes. O cancelar e o remarcar seguem na página do post, em Publicações, que já
  leem os dois tipos.

---

## Por dentro: o publicar do gerador

O `publicarNaFila` (`lib/bonus/publicar-processo.ts:203`) ganha o LinkedIn, na ordem de Publicações (o achado 192 e o
199; `app/publicar/actions.ts:299-309`), encaixada no fluxo de hoje do gerador:

1. **As conferências, sem gravar nada**, de novo no servidor: o carrossel sem palavra, a conexão na validade, a forma e
   o texto do LinkedIn (`recusaDoPedidoNoLinkedin`). Uma recusa aqui não grava nada, e o cartão diz o motivo.
2. **O que já existe hoje**, sem mudança: as artes, a legenda, as cópias do Instagram (`:298`) e a reserva (`:309`).
3. **As cópias do LinkedIn**, uma por slide. Elas são necessárias porque o dreno do Instagram apaga a mídia dele
   depois do `sent` (a spec de 06/11:208). O caminho proposto é o mais simples: chamar de novo a cópia do próprio
   gerador, o `copiarTodasParaAFila` (`lib/bonus/publicar-bucket.ts:51`), sobre as mesmas origens das cópias do
   Instagram, e não sobre as cópias do Instagram: a imagem guardada de cada slide pronto e, nos slides que saem com a
   arte do Chat, a arte que o navegador subiu nesta tentativa. Ele já baixa pelo endereço público, sobe em `bonus-fila`
   na pasta da conta e apaga as que fez se uma falhar. Assim, o `lib/linkedin-copia.ts` não muda. O plano mede isso.
   As alternativas, se a medida pedir, são uma irmã da cópia de Publicações no `lib/bonus` ou alargar a guarda dela,
   que hoje recusa de propósito a origem fora da forma dos caminhos do /publicar (`lib/linkedin-copia.ts:53`); as duas
   mexem em código de fora do gerador. A frase de erro do `copiarParaAFila` fala do Instagram
   (`lib/bonus/publicar-bucket.ts:39`), e o plano decide se ela muda.
4. **A linha do LinkedIn** (`enqueuePublicacaoNoLinkedin`, `lib/linkedin-fila.ts:74`), com as cópias, e a chave pelos
   caminhos do Instagram (`caminhosDaChave`), como em Publicações.
5. **A linha do Instagram**, pelo `enqueuePublicacao` de hoje (`:337`).
6. **Se o LinkedIn falha** (a cópia ou a linha), nada entra: a reserva é desfeita como hoje (`:344`), as artes e as
   cópias saem do bucket, e o cartão diz o motivo. **Se o Instagram falha**, a linha do LinkedIn é desfeita se ainda
   estiver pendente (`desfazerLinhaDoLinkedin`, `lib/linkedin-fila.ts:135`), as cópias dela saem, e a reserva é
   desfeita como hoje.
7. **O "Agora":** o clique arma o tique da linha do LinkedIn e drena o Instagram como hoje (`:361-367`).

O apagar do carrossel já protege os arquivos que estão em qualquer linha de publicação da fila (`caminhosNaFila`,
`lib/bonus/publicar-repositorio.ts:109`, pelas duas redes). As cópias do LinkedIn ficam no payload da linha dele, e
saem do bucket pelo próprio dreno, depois do `sent`.

**O que não muda:** o dreno (`lib/queue-drain.ts`), o motor (`lib/engine.ts`), a lista de tipos (`lib/fila-tipos.ts`),
o envio ao LinkedIn (`publicarNoLinkedinDaFila`, `lib/linkedin-fila.ts:566`), a cópia de Publicações
(`lib/linkedin-copia.ts`) e a tela de Publicações. A guarda do diff
prende isso. Se o plano precisar mexer no dreno, no motor ou na lista de tipos, a mudança passa a ser do motor, e entra
o agente independente (COMECE-AQUI.md:63).

---

## O que fica de fora, e por quê

- **Publicar só no LinkedIn, sem o Instagram:** o Victor escolheu "Instagram sempre".
- **O carrossel com palavra-chave no LinkedIn:** o Victor escolheu "Só o sem palavra".
- **Um texto escrito pela IA para o LinkedIn:** o Victor escolheu a legenda com o campo opcional.
- **Um último slide diferente no LinkedIn:** o slide é a arte já desenhada; seria outra entrega.
- **Guardar o "Texto para o LinkedIn" no carrossel:** ele vai com o clique, como em Publicações.
- **A página de empresa, os comentários e os números do LinkedIn no painel:** como na spec de 06/11 (:280-288).
- **As outras redes:** são o item 2 de "O que vem a seguir" (COMECE-AQUI.md:217).

---

## O guia

No mesmo PR (COMECE-AQUI.md:5), o `COMECE-AQUI.md` muda em dois pontos: o gerador publica o carrossel no Instagram e,
sem palavra-chave, também no LinkedIn (:32); e o item 1 de "O que vem a seguir" sai (:216).

---

## Como vamos provar

- **O ensaio**, numa cópia isolada (worktree de nome curto, `npm ci` próprio, `.env.local` vazio), fase por fase: o
  teste antes, a falha medida sem o código, o código, as três suítes inteiras e a guarda do diff.
- **Os testes:**
  - de tela (`testes-dom/`): a caixinha ligada e desligada, com cada um dos três motivos; o "Instagram" travado; a nota
    e o campo com o contador só com o LinkedIn marcado; o botão que diz as redes; o estado das duas redes depois do
    clique;
  - de integração (`testes-integracao/`, contra o banco de teste e o LinkedIn falso no loopback): as duas linhas; a
    linha do LinkedIn com as cópias e a chave pelos caminhos do Instagram; o texto próprio e a legenda; o carrossel com
    palavra recusado no servidor; a conexão ausente e a vencida recusadas; a falha da cópia, a da linha do LinkedIn e a
    do Instagram, cada uma com o que sobra no banco e no bucket; o clique repetido, que não cria uma segunda linha; o
    "Agora", que arma o tique e não drena o LinkedIn; o apagar do carrossel com a linha do LinkedIn na fila; o post de
    um slide como imagem;
  - a regressão: o carrossel sem o LinkedIn marcado sai igual a hoje.
- **As mutações**, uma por trava, cada uma morta por um caso nomeado: a palavra-chave no cartão e no servidor; a
  validade; a cópia própria (usar o original); o desfazer do LinkedIn quando o Instagram falha; o clique que drena o
  LinkedIn; o campo vazio que não cai na legenda; o estado que ignora a linha do LinkedIn.
- **O plano**, em `docs/plans/`, com o código de cada fase por inteiro. A auditoria aplica do zero, numa cópia limpa, e
  confere que sai igual ao ensaio. Depois, o "Li, pode executar" do Victor, a execução numa branch e o push, com a
  caixa dele.
- **A prova na prévia.** A prévia grava no banco de produção e publica de verdade (COMECE-AQUI.md:160). Por isso, antes
  dela, uma caixa do Victor decide se ela roda, em qual LinkedIn e em qual Instagram os posts saem, e que eles são
  apagados à mão logo depois. Em 11/12, ele encerrou o teste do vídeo do LinkedIn, e esta prova é outra, desta
  entrega: ela só roda com o OK novo. A prova leva:
  - um carrossel sem palavra, publicado nas duas redes, com o LinkedIn movido pelo "Remarcar" (na prévia não há tique);
  - um carrossel com palavra, só para ver a caixinha desligada com a frase, sem publicar;
  - a auditoria lê o banco antes e depois de cada clique, só lendo.
- **Na produção, nenhum teste próprio.** O que a prévia não alcança é o tique do QStash, e o tique drena a linha do
  LinkedIn pelo mesmo código de Publicações, que esta entrega não muda (a guarda do diff prende o dreno e o envio). O
  primeiro carrossel real com o LinkedIn marcado é acompanhado pela auditoria, só lendo, como a primeira hora do
  merge.
