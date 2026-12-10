# A prospecção por ramo: a busca de Contatos acha pelo ramo, e um botão novo exporta só o que a pessoa escreveu

**Nascido em:** 8/12/2026. Medido na `d13ba10` e na `fc2414c` (o ramo do #47, mesclado na `8294833`), sem diff nos
arquivos desta entrega.
**O pedido do Victor (8/12, 10:51):** uma barra de busca de perfis do Instagram, a lista de seguidores filtrada pelo
ramo e a exportação, para prospecção. Ele pôs isto à frente do acesso de leitura (o 276), que continua depois.
**Decisões do Victor, pela caixa, em 8/12 (hora de Brasília):** "Contatos por ramo" (11:07); "A pessoa escreve"
(11:11); "Botão novo, sem o @" (11:14); o desenho inteiro, "Aprovo, pode escrever" (11:18); e, depois da leitura da
v1 desta spec, "Tirar o @ e o nome" dos dois botões de hoje (11:32).
**Achados:** o 588 (a regra da Meta sobre os dados das mensagens), o 590 (a revisão do app), o 591 (o @ nos botões de
hoje), o 593 e o 594 (a caixa do ramo), o 595 (a política de privacidade), o 596 (a caixa do desenho), o 598 (a
política nova contra os botões de hoje), o 599 (a pergunta na DM), o 600 (as cópias exportadas), o 601 (a leitura
jurídica), o 604 (a barreira do contexto sem mutação própria), o 605 (a categoria nas planilhas) e o 607 (o que se
sabe da revisão do app).

---

## O que a documentação oficial permite

A pesquisa foi feita só nas páginas oficiais da Meta e conferida pela auditoria. O que ela mediu:

- **Não existe lista de seguidores.** O nó do usuário do Instagram tem só as contagens: `followers_count` ("Total
  number of Instagram users following the user.") e `follows_count`. Nenhum dos edges é de seguidores, e nenhum campo
  dá a categoria ou o ramo do perfil
  (https://developers.facebook.com/docs/instagram-platform/instagram-graph-api/reference/ig-user).
- **A busca de outro perfil é só pelo @ exato e só em outro login.** O Business Discovery diz "Available for the
  Instagram API with Facebook Login." e pede o `username` exato de uma conta comercial ou de criador
  (https://developers.facebook.com/docs/instagram-platform/instagram-graph-api/reference/ig-user/business_discovery).
  Ele existe também no "Unified Login", que não pede Página, mas pede o portfólio empresarial
  (https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-unified-login). O painel usa o
  login do Instagram (`lib/ig.ts:9`, `graph.instagram.com`). E a busca não traz a lista de seguidores.
- **Ler a lista pelo site, com robô, é proibido sem autorização escrita da Meta:** "You will not engage in Automated
  Data Collection without first obtaining Meta's express written permission", e a definição cita "web scrapers, bots,
  robots, spiders, crawlers" (https://www.facebook.com/legal/automated_data_collection_terms, "Effective October 7,
  2024"). Além disso, o painel usa só as ferramentas oficiais (`COMECE-AQUI.md:21`).
- **O perfil de quem manda DM não tem ramo.** Os campos são `name`, `profile_pic`, `is_verified_user`,
  `follower_count`, `is_user_follow_business`, `is_business_follow_user` e `username`
  (https://developers.facebook.com/docs/messenger-platform/instagram/features/user-profile).

Por isso, o Victor escolheu organizar quem já fala com as contas conectadas, com o ramo dito pela própria pessoa.

## As regras da Meta que valem aqui

- **O que vem da Meta sobre a pessoa só serve às mensagens; o que ela escreve, não.** A Developer Policy, seção 5,
  item "Data:": "Don't use any data obtained from us about the people you reach in Messenger and/or Instagram
  Messaging, other than the content of message threads or calls, for any purpose other than as reasonably necessary
  to support the message or calling types you elect to use." (https://developers.facebook.com/devpolicy/, "Last
  updated December 1, 2026"). O "other than" é uma exceção: o conteúdo da conversa (o ramo, o e-mail, o telefone e o
  nome que a pessoa digitou) fica fora da regra. O @, o nome e a foto do perfil, que vêm da Meta, só servem às
  mensagens (o 588).
- **O uso tem de estar na política de privacidade:** "c. You may only Process Platform Data as clearly described in
  your privacy policy and in accordance with all applicable law and regulations, these Terms, and all other applicable
  terms and policies." (https://developers.facebook.com/terms/, seção 4, "Last updated February 3, 2026"). A página
  de hoje não descreve nem o que já existe (o 595, abaixo).
- **Mudar o uso pode pedir revisão:** "vii. Changing your App's core functionality or data Processing so that Users
  would view it as an unfamiliar or different App, or materially changing the scope of Processing of previously
  collected Platform Data, unless in each case you first re-submit your App and receive our approval through App
  Review." (mesma página, seção 3.a). O que isso quer dizer para nós está na seção "A revisão do app (o 590)".
- **Mandar mensagem continua preso ao opt-in e à janela.** A seção 5 da Developer Policy pede consentimento ("a.
  Opt-in: Don't contact people in Messenger or Instagram Messaging unless…") e limita o envio à janela padrão de 24
  horas e às exceções da documentação ("Acceptable message types", a.). Esta entrega não manda mensagem nenhuma. Se um
  dia o Victor quiser mandar DM à lista filtrada, isso é outra entrega.
- Nada aqui é parecer jurídico. A LGPD vale para a planilha inteira, e o dono da conta decide como faz o contato.

## O que já existe, medido

- **A pergunta do ramo já dá para fazer.** O editor tem o bloco "Pedir outro dado" ("você escolhe a pergunta",
  `app/automacoes/editor/modelos.ts:97`), que cria um `pedir_dado` com `campo: "livre"` (`:265`). O motor guarda a
  resposta em `contacts.campos`, sob a chave que o dono deu ao campo. A chave sai de `formaDaChave`
  (`lib/campos.ts:533-570`): "Ramo", "RAMO" e "Ramo." viram `ramo`; "Ramo de atuação" vira `ramo_de_atuacao`.
- **O valor de um campo coletado tem um dono só:** `valorDaVariavel` (`lib/variables.ts:224-227`). Para uma chave que
  não é variável fixa, ele devolve `valorColetado` (`:79-81`), que é o valor do registro, aparado.
- **A busca da tela Contatos** procura só no @, no nome e no e-mail: `ContatoBuscavel`
  (`lib/busca-de-contatos.ts:67-71`) e `casaComBusca` (`:84-90`), sem acento dos dois lados e por "contém". O e-mail
  chega resolvido por `emailDoContato` (`lib/exportacao-de-contatos.ts:271-273`), dentro de `peneirar` (`:326-333`).
- **O recorte da tela é `{ filtro, busca }`** (`lib/exportacao-de-contatos.ts:193`). A tela o escreve no link por
  `urlDaExportacao` (`:292-300`), e as rotas o leem por `recorteDaUrl` (`:196-204`). A página carrega `c.*`
  (`app/contatos/page.tsx:415-425`) e deriva tudo por `recortarTela` (`lib/exportacao-de-contatos.ts:444-477`).
- **O envio em lote ignora a busca** (`app/contatos/page.tsx:447-458`): a busca só muda a tabela e os arquivos.
- **Os dois botões de hoje:**
  - "Exportar CSV" (`app/contatos/page.tsx:833`) é a lista de e-mail: `["Nome", "E-mail"]`
    (`lib/exportacao-de-contatos.ts:524`), com o Nome vindo de `coalesce(nullif(c.name, ''), c.username)`
    (`app/api/contatos/csv/route.ts:161`). O conteúdo dele "não muda nem um byte", por decisão do dono
    (`lib/exportacao-de-contatos.ts:18-22`).
  - "Exportar todos os dados" (`app/contatos/faixa-da-exportacao.tsx:117-123`) leva o perfil (`:712`, "Nome completo"
    e "Username (@)"), a categoria, o catálogo pelo `rotulo` e as chaves livres em ordem alfabética
    (`lib/exportacao-de-contatos.ts:870-880`).
- **A rota do arquivo completo é uma casca fina** (`app/api/contatos/csv-completo/route.ts`): autentica, acha a
  conta, consulta, peneira e devolve. Tudo o que decide o arquivo mora no módulo puro, que tem teste.
- **A Política de Privacidade** (`app/privacidade/page.tsx`, pública por `app/app-shell.tsx:89`, e a URL que vai para
  a Meta por `app/setup/page.tsx:452`) diz, nas `:21-26`, que "Nenhum outro dado do Instagram é coletado. Não
  coletamos senhas, e-mails, telefones nem dados de navegação.", e nas `:43-47`, que os dados são usados
  "exclusivamente para enviar as respostas automáticas". Desde a coleta de dados (a spec de 21/09), o app guarda
  e-mail e telefone, e as duas exportações já são outro uso. A página também não diz que o app guarda o nome e a foto
  do perfil (`lib/ig.ts:440`, `fields=username,name,profile_pic`, gravados em `lib/engine.ts:2017-2018`). É o 595.

## O que muda

### 1. A busca acha também pelo ramo

- Em `lib/exportacao-de-contatos.ts`:
  - uma constante `CHAVE_DO_RAMO = "ramo"`, com um caso que prende `formaDaChave("Ramo") === CHAVE_DO_RAMO` e
    `normalizarChaveLivre("Ramo") === CHAVE_DO_RAMO`. É o que liga a instrução "o nome do campo é Ramo" à chave que a
    busca lê;
  - uma função `ramoDoContato(contato)`, irmã de `emailDoContato`: `valorDaVariavel(CHAVE_DO_RAMO,
    contextoDoContato(contato))`. Ela não acrescenta regra: o valor é o do registro, aparado, e vazio quando não há;
  - `peneirar` passa também `ramo: ramoDoContato(c)` a `casaComBusca`.
- Em `lib/busca-de-contatos.ts`: `ContatoBuscavel` ganha `ramo: string | null`, e `casaComBusca` procura nos quatro
  campos. O módulo continua sem import: quem resolve o ramo é `peneirar`, como já faz com o e-mail.
- Em `app/contatos/page.tsx:607`, o texto da barra vira "Buscar por @, nome, e-mail ou ramo…".
- Só a chave `ramo` entra na busca, e não as outras respostas. É o que a caixa "Ramo" prometeu, e não espalha a busca
  por respostas que o dono não pediu para achar.
- O efeito colateral, dito ao Victor na caixa do desenho: "advo" acha também quem tem "advo" no @ ou no nome.
- Como as três rotas leem o mesmo recorte, os três arquivos seguem a busca, sem parâmetro novo na URL.

### 2. O botão "Exportar para prospecção"

- Em `lib/exportacao-de-contatos.ts`, uma função pura `csvDaProspeccao(contatos: { campos: unknown }[])`:
  - quatro colunas, nesta ordem, como a caixa "Planilha" listou: "Nome informado", "E-mail" e "Telefone / WhatsApp"
    (os `rotulo` do catálogo, lidos de `CAMPOS`, com o valor de `VARIABLES`, pela mesma `colunasDoCatalogo`), e
    "Ramo" (a chave `ramo`, com o valor de `colunaDeCampoLivre`, `:851-856`, e o cabeçalho escrito à mão, como a
    "Categoria" em `:731-734`);
  - o contexto de cada linha é montado SÓ com `campos` (`contextoDoContato({ campos })`). O @ e o nome do perfil não
    entram no contexto, então nenhuma coluna consegue lê-los, mesmo que o contato chegue com eles. Essa barreira é
    defesa a mais, e não tem teste que a acuse sozinha: sem uma coluna do perfil, nenhuma coluna lê o @, e o contexto
    inteiro passaria calado (o 604). O comentário do código diz isso;
  - a célula passa pela mesma `cell`, com a neutralização de fórmula;
  - todo contato do recorte vira uma linha, como no "Exportar todos os dados". **A minha escolha, e o porquê:** a
    frase da faixa conta o recorte inteiro, e os dois botões ao lado dela têm de baixar o mesmo número de pessoas (a
    regra de 11/09, `lib/exportacao-de-contatos.ts:180-185`). Uma linha sem nome, e-mail nem telefone sai só com o
    ramo; na planilha, ela se filtra pela célula vazia.
- O nome do arquivo usa `nomeDoArquivo("prospeccao", …)` (`:169-177`).
- A rota nova `app/api/contatos/csv-prospeccao/route.ts` é a mesma casca da do arquivo completo: `sessaoDoCookie`,
  `getSelectedAccount`, `recorteDaUrl`, a mesma consulta (`username`, `name`, `categoria` e `campos`, porque a busca e
  a categoria precisam deles), `contatoExportavelDaLinha`, `peneirar` e `csvDaProspeccao`.
- Em `app/contatos/faixa-da-exportacao.tsx`, o botão novo fica ao lado do "Exportar todos os dados", com o link de
  `urlDaExportacao("/api/contatos/csv-prospeccao", recorte)` e o atributo `download`. Embaixo, uma linha:
  "A planilha de prospecção leva só o que a pessoa escreveu: nome informado, e-mail, telefone e ramo."
- Em `COMECE-AQUI.md:30`, a linha de Contatos ganha a busca pelo ramo e a planilha de prospecção, e diz que as
  planilhas saem sem o @ e o nome do perfil.

### 3. Os dois botões de hoje sem o @ e o nome do perfil (o 591 e o 598)

A v1 desta spec deixava os dois botões como estão. A auditoria achou o 598: a política nova diria que o @ e o nome do
perfil só servem às mensagens e ao painel, e os dois arquivos os levam. Pela caixa "Botões" (11:32), o Victor escolheu
tirá-los nesta entrega. Isso desfaz o combinado de setembro (`lib/exportacao-de-contatos.ts:18-22`), e o comentário
de lá passa a dizer a decisão nova, com a data e o porquê (a regra "Data:" da Meta). O 591 fecha aqui.

- **"Exportar CSV" (a lista de e-mail):** a MONTAGEM não muda. O cabeçalho continua `["Nome", "E-mail"]` (`:524`), e o
  caso byte a byte de `csvDaListaDeEmail` (`tests/exportacao-de-contatos.test.ts:148-193`) continua igual. Muda DE ONDE
  vem o Nome:
  - uma função `nomeInformadoDoContato(contato)`, irmã de `emailDoContato`: `valorDaVariavel("nome_informado",
    contextoDoContato(contato))`, com a chave lida do catálogo (`lib/campos.ts:244`), e não escrita à mão;
  - `listaDeEmailDaTela` (`:559-563`) passa a montar `{ nome: nomeInformadoDoContato(c), email: emailDoContato(c) }`,
    e o tipo dela deixa de pedir o `nome` da consulta;
  - `LinhaDaListaDeEmail` (`:566`) e `COLUNAS_DA_LISTA_DE_EMAIL` (`:572`) perdem o `nome`; o `username` e o `name`
    ficam, porque a busca precisa deles;
  - a consulta da rota (`app/api/contatos/csv/route.ts:161`) perde o `coalesce(nullif(c.name, ''), c.username) as
    nome`;
  - quem não informou o nome sai com a célula Nome vazia, como a caixa disse.
- **"Exportar todos os dados":** `colunasDoCsvCompleto` (`:870-880`) perde o `...COLUNAS_DO_PERFIL` (`:875`), e a lista
  `CHAVES_DO_PERFIL_NA_PLANILHA` (`:712`) e as `COLUNAS_DO_PERFIL` saem. O arquivo começa na "Categoria". Em
  `csvCompletoDeContatos` (`:893-905`), o contexto passa a ser montado só com `campos`, como no botão novo: nenhuma
  coluna consegue ler o perfil (a mesma defesa a mais, sem teste próprio: o 604). O `ContatoExportavel` (`:636-641`)
  continua com o `username` e o `name`, porque a busca precisa deles, e a consulta da rota não muda. A "Categoria",
  que a equipe marca no painel, continua nele (o 605).
- A frase da faixa ("com e-mail ou sem, com tudo que as automações já coletaram") continua certa.
- Com isso, nenhum dos três arquivos leva o @ nem o nome do perfil, e a política nova diz a verdade sobre os três.

### 4. A Política de Privacidade

O texto inteiro da página nova vai abaixo. Mudam três trechos; o resto fica como está. Ele é público e jurídico, então
o Victor lê este texto antes de aprovar a spec.

> **Política de Privacidade**
>
> Este aplicativo é uma ferramenta de automação para contas profissionais do Instagram conectadas a este painel:
> quando alguém comenta uma palavra-chave em um post, responde a um story ou envia uma mensagem, o aplicativo envia
> uma mensagem direta automática em nome da conta conectada.
>
> **Dados coletados**
>
> Para funcionar, o aplicativo recebe da API oficial do Instagram (Meta Platforms) e armazena, de quem interage com a
> conta conectada: o identificador, o nome de usuário, o nome e a foto do perfil; o texto de comentários e mensagens
> recebidos; e os horários dessas interações. Quando a automação pede para seguir a conta, o aplicativo também
> consulta se a pessoa já segue. Quando uma automação faz uma pergunta na conversa, o aplicativo guarda a resposta que
> a pessoa escreve, como o nome, o e-mail, o telefone, a data de nascimento ou o ramo de atuação. Não coletamos senhas
> nem dados de navegação.
>
> **LinkedIn** (igual ao de hoje, `:30-40`)
>
> **Uso dos dados**
>
> Os dados são usados para enviar as respostas automáticas configuradas pelo administrador e para mostrar o
> histórico e a lista de contatos no painel privado. O que a pessoa escreve quando a automação pergunta (como o nome,
> o e-mail, o telefone e o ramo de atuação) pode ser exportado pelo titular da conta conectada para entrar em contato
> com ela, inclusive com ofertas, pelos canais que ela informou. As planilhas podem levar também a categoria que a
> equipe marca em cada contato no painel. O nome de usuário, o nome e a foto do perfil do Instagram servem só para as
> mensagens e para o painel. As planilhas exportadas ficam sob a responsabilidade do titular da conta conectada: o
> pedido de exclusão apaga os dados deste aplicativo, mas não as cópias que ele já tenha baixado. Os dados não são
> vendidos.
>
> **Armazenamento**, **Exclusão de dados** e **Contato** (iguais aos de hoje, `:49-65`)

O que muda, trecho por trecho:
- o primeiro parágrafo (`:14-18`): sai "de uso pessoal, operada pelo titular de {owner}". O painel atende várias
  contas (`COMECE-AQUI.md:39`), e a frase de hoje descreve uma só. O `{owner}` continua na seção "Contato";
- "Dados coletados" (`:21-26`): entram o nome e a foto do perfil, a consulta de quem segue e as respostas às
  perguntas; sai a frase que negava e-mail e telefone;
- "Uso dos dados" (`:43-47`): entram a lista de contatos, a exportação das respostas para contato comercial, a
  categoria nas planilhas (o 605), a regra do perfil e as planilhas exportadas (o 600: a exclusão não alcança as
  cópias já baixadas); sai "exclusivamente". Sai também "compartilhados nem usados para publicidade", porque a
  exportação é exatamente um uso comercial; fica "Os dados não são vendidos" (os terms, 3.a.iv).
- A frase "O nome de usuário, o nome e a foto do perfil do Instagram servem só para as mensagens e para o painel" só é
  verdade porque a parte 3 tira o @ e o nome dos dois botões de hoje (o 598). As duas mudanças entram no mesmo PR.
- Nenhum de nós dá parecer jurídico (o 601): antes do merge, o Victor pede a alguém da área jurídica que leia este
  texto.

### A pergunta na DM

O código não muda a automação, mas a spec deixa a recomendação para quem monta: o bloco "Pedir outro dado" com o
nome do campo "Ramo" (com outro nome, a busca não acha) e uma pergunta que diga para que serve, por exemplo: "Qual é
o seu ramo? (ex.: advocacia, saúde, beleza) Assim eu te mando conteúdos e ofertas do seu ramo pelo contato que você
me passar." Os exemplos deixam as respostas parecidas, e a finalidade dita na pergunta é o que a política nova
descreve. A frase fala do contato que a pessoa passar (o e-mail, o telefone), e não da DM (o 599): mandar DM fora da
janela de 24 horas não é livre (a seção 5 da Developer Policy). Vale para quem responder daqui em diante.

## A revisão do app (o 590)

- **Medido, pelo que está escrito no projeto:** o app da Meta ainda não passou pela revisão (a spec de 03/11 diz que
  ela era um processo do painel da Meta, ainda não feito; o painel da Meta não foi medido daqui). As contas entram
  como testadoras: a spec de 03/11
  (`docs/specs/2026-11-03-link-de-convite.md:16-18` e `:170-171`) e o código de hoje, que ainda manda aceitar o
  convite de testador (`app/convite/[codigo]/page.tsx:94-98` e `app/setup/page.tsx:458`).
- **Medido:** os dados que o botão novo leva já saem hoje, e com mais coisa, pelo "Exportar todos os dados", desde a
  coleta de dados de 09/2026. O botão novo leva menos que ele.
- **DEDUÇÃO, e não parecer:** o 3.a.vii fala em reenviar o app à revisão ("re-submit your App"), e, pelo que está
  escrito no projeto, este app ainda não foi enviado. O que esta entrega acrescenta é escrever o uso na política (o
  4.c). A pergunta da revisão é do app
  inteiro, e não desta entrega: ela pesa no dia em que o app pedir o acesso avançado, e a política nova é o texto que
  essa revisão vai ler. Por isso o 590 não segura o código. Ele fica escrito aqui e vai ao relatório.
- O estado do app no painel da Meta (o modo e o nível de acesso) não foi medido daqui. Se o Victor quiser, ele confere
  no painel do app; isso não muda o código desta entrega.

## O que fica de fora

- **Os botões de ramo na DM** (a opção 2 da caixa "Ramo"): mexem no motor.
- **A equipe marcar o ramo à mão** (a opção 3): é outra tela.
- **A busca nas outras respostas**, como cidade ou profissão.
- **Mandar mensagem à lista filtrada:** preso ao opt-in e à janela de 24 horas (a seção 5 da Developer Policy).
- **As cópias já exportadas:** o pedido de exclusão (`app/exclusao-de-dados/page.tsx:22-23`) apaga o banco desta
  instância, e não as planilhas que alguém já baixou. A página de exclusão não muda nesta entrega.
- **O acesso de leitura (o 276):** continua pausado no passo do Victor no Supabase, e volta depois desta entrega.

## Os testes

O teste vem antes, e a falha dele é medida com o código ausente.

**F1, a busca pelo ramo:**
- `tests/busca-de-contatos.test.ts`: o ajudante `quem` ganha o `ramo` (com `null` por padrão); `casaComBusca` acha
  pelo ramo; "advo" acha "Advocacia" e "advogado"; o acento sai dos dois lados também no ramo; ramo nulo não quebra
  nem casa.
- `tests/exportacao-de-contatos.test.ts`: `CHAVE_DO_RAMO` é o que "Ramo" vira em `formaDaChave` e em
  `normalizarChaveLivre`; `ramoDoContato` lê só a chave `ramo`, aparada, e devolve vazio sem ela; `peneirar` acha pelo
  ramo do registro; uma resposta em OUTRA chave livre (por exemplo, `cidade`) não entra na busca; ramo só de espaço
  não casa; a ida e volta do link (`urlDaExportacao` e `recorteDaUrl`) continua a mesma.

**F2, o botão novo:**
- `tests/exportacao-de-contatos.test.ts`: os cabeçalhos de `csvDaProspeccao` são exatamente
  `["Nome informado", "E-mail", "Telefone / WhatsApp", "Ramo"]`; cada célula sai do registro; um contato que chega
  COM `username` e `name` não deixa nenhum dos dois no arquivo; uma resposta em outra chave livre não vira coluna; o
  número de linhas é o de contatos recebidos; a fórmula é neutralizada; sem ninguém, sobra o cabeçalho; o nome do
  arquivo começa com `prospeccao-`.
- `testes-dom/faixa-da-exportacao.dom.tsx`: o botão "Exportar para prospecção" aponta para
  `/api/contatos/csv-prospeccao`; o link dele, lido pela rota (`recorteDaUrl` e `peneirar`), traz as mesmas pessoas
  que a frase contou, nos quatro recortes; ele tem `download`; a linha que explica as colunas está na faixa. Os casos
  de hoje continuam iguais (eles acham o outro botão pelo nome, `:93`, e usam o `username` só para dizer quem é cada
  linha do teste, `:117`, e não para ler coluna).

**F3, os dois botões de hoje sem o @ e o nome:**
- `tests/exportacao-de-contatos.test.ts`, a lista de e-mail: o caso byte a byte de `csvDaListaDeEmail` (`:148-193`)
  não muda; os casos de `listaDeEmailDaTela` (a partir da `:969`) passam a semear o `nome_informado` no registro, e
  ganham dois: quem tem `username` e `name` mas não informou o nome sai com a célula Nome VAZIA; e o nome que sai é o
  informado, mesmo quando o perfil tem outro; `linhaDaListaDeEmail` deixa de exigir o `nome`.
- `tests/exportacao-de-contatos.test.ts`, o arquivo completo: os casos que esperam "Nome completo" e "Username (@)"
  (`:620-680`, `:699`, `:743`, `:768`, `:787` e `:799`) passam a esperar o arquivo começando na "Categoria", com a
  decisão do Victor escrita neles; e um caso novo: um contato que chega COM `username` e `name` não deixa nenhum dos
  dois em célula nenhuma.

**F4, a política:**
- `testes-integracao/privacidade-dados-coletados.integracao.ts`, no padrão de
  `testes-integracao/privacidade-linkedin.integracao.ts` (a página desenhada em HTML contra o banco descartável): a
  página diz o nome e a foto do perfil, as respostas às perguntas, a categoria nas planilhas, as cópias exportadas e
  o uso para contato comercial; e NÃO diz mais "Não coletamos senhas, e-mails, telefones", nem "exclusivamente", nem
  "de uso pessoal". Os casos do LinkedIn continuam iguais.

**As rotas** começam em `sessaoDoCookie`, e nenhum teste desta base entra nelas. A rota nova é casca, e tudo o que
decide o arquivo fica no módulo puro. A prova na prévia cobre a rota.

O ensaio roda o `npm run verify` inteiro, a integração só com a `DATABASE_URL_TESTES` apontando para o banco de teste
e a guarda do diff, fase por fase.

## As mutações

Cada uma estraga uma proteção, uma por vez, e algum teste tem de cair:
1. `casaComBusca` sem o ramo na lista;
2. `peneirar` passando `ramo: null`;
3. `CHAVE_DO_RAMO` trocada por `"ramo_de_atuacao"`;
4. `ramoDoContato` lendo a chave errada ou sem aparar;
5. `csvDaProspeccao` montando o contexto com o contato inteiro e com a coluna "Nome completo" do perfil;
6. `csvDaProspeccao` com as colunas fora de ordem;
7. `csvDaProspeccao` sem a neutralização (a célula montada sem `cell`);
8. o botão novo apontando para `/api/contatos/csv-completo`;
9. o botão novo sem `download`;
10. o link do botão novo montado sem a busca;
11. a política com a frase antiga "Não coletamos senhas, e-mails, telefones" de volta;
12. a política sem a frase do uso para contato comercial;
13. `listaDeEmailDaTela` com o nome do perfil de volta (o `name`, ou o `username` quando não há nome);
14. `colunasDoCsvCompleto` com o `...COLUNAS_DO_PERFIL` de volta;
15. `csvCompletoDeContatos` montando o contexto com o contato inteiro e com uma coluna do perfil.

A barreira do contexto só com `campos` (nas partes 2 e 3) não tem mutação própria: a 5 e a 15 morrem pela coluna do
perfil que põem de volta, e não pela barreira. Ela fica como defesa a mais, e ninguém a conta como provada (o 604).

## A prova na prévia

A prova é só leitura, e quem clica é o Victor, com os passos de tela lidos pela auditoria antes:
1. na prévia, abrir `/contatos` e ver a barra "Buscar por @, nome, e-mail ou ramo…" e o botão "Exportar para
   prospecção", ao lado do "Exportar todos os dados";
2. clicar em "Exportar para prospecção", com e sem uma busca;
3. a auditoria lê SÓ a primeira linha do arquivo baixado (o cabeçalho), que tem de ser `Nome informado;E-mail;Telefone
   / WhatsApp;Ramo` depois do BOM. As outras linhas têm dados de pessoas e não são lidas nem copiadas. Depois, o Victor
   apaga o arquivo, se não for usá-lo;
4. o mesmo com os dois botões de hoje: o cabeçalho do "Exportar CSV" continua `Nome;E-mail`, e o do "Exportar todos os
   dados" começa em `Categoria;E-mail;`, sem "Nome completo" nem "Username (@)";
5. abrir `/privacidade` e ver o texto novo.

Hoje nenhum contato tem a chave `ramo` (HIPÓTESE: sem o acesso de leitura, não dá para medir o banco). Por isso, a
busca que acha pelo ramo se prova nos testes. Uma prova com um ramo de verdade grava na produção (uma automação de
teste e uma DM de outra conta), e só entra se o Victor pedir, com caixa, hora e "pode".

## O caminho

O processo de sempre (`COMECE-AQUI.md`, seção 5):
1. esta spec, lida pela auditoria e aprovada pelo Victor;
2. o ensaio numa cópia isolada, sobre a `origin/main` do merge do #47, fase por fase (F0 a spec, F1, F2, F3 e F4);
3. o plano, aplicado do zero pela auditoria;
4. o "Li, pode executar" do Victor;
5. a execução, no ramo `prospeccao`;
6. o push, com a caixa, e a prova na prévia;
7. o PR, com o corpo lido pela auditoria;
8. a leitura jurídica da política nova, pedida pelo Victor a quem ele escolher (o 601), antes do merge;
9. o merge, feito pelo Victor, a primeira hora no ar e a limpeza.
