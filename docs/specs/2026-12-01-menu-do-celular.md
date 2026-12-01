# O menu do celular: a lista de páginas rola, e o pé fica fixo

**Nascido em:** 1/12/2026, sobre a `main` em `8db45bf`.
**Decisões do Victor, pela caixa, em 1/12:** "Primeiro o menu do celular", antes do desenho do baixar de outras
contas; e, no desenho, "Só a lista rola, o pé fixo".
**Achados:** o 386 (a barra lateral não rola) e o 393 (os botões do cabeçalho de Publicações abaixo de 44 px), os
dois medidos hoje.

---

## O que foi medido (1/12)

A medida foi feita no Chrome do Victor, na produção (o `dpl_FRiHbrgtg3yDK9fCy4Zg2evqfyAv`, na `8db45bf`), com a tela
de celular emulada (390 de largura, `mobile`, toque ligado), das 10:57:06 às 10:57:24. O roteiro foi lido pela
auditoria antes de rodar. A medida só leu: foram 49 pedidos, todos GET, e nenhuma server action.

Com o menu (☰) aberto:

| | 390x844 | 390x664 |
|---|---|---|
| o painel da gaveta | 844 de altura, `overflow-y: visible`, não rola | 664, igual |
| o conteúdo da gaveta | 886 px | 886 px |
| o seletor de conta (topo e pé) | 732 e 776: inteiro na tela | 732 e 776: fora da tela |
| o nome do login com o Sair | 784 e 816 (32 de altura): na tela | fora |
| o tema | 820 e 856 (36 de altura): metade fora | fora |
| o crédito | 860 e 886 | fora |
| quanto passa da tela | 42 px | 222 px |

- O menu tem 12 links, porque o login é administrador. Desde o PR #43, cada link tem 44 px de altura no celular (o
  `min-h-11` de `app/app-shell.tsx:149`). Na Fase 0, eles tinham 36 (`docs/specs/2026-11-24-celular-onda-1.md:127`).
  Pela conta (e não pela medida), o #43 empurrou o pé uns 96 px para baixo (12 vezes 8).
- **A conclusão:** numa tela com menos de 776 px de altura útil, a troca de conta fica fora da tela, e não há como
  rolar até ela. Num Android com a barra do Chrome, isso é comum.
- O "Baixar pelo link" e o "Criar post" do cabeçalho de Publicações (`app/publicar/page.tsx:339` e `:342`) têm 42 px
  de altura, com 135 e 95 de largura. O "Abrir menu" tem 44x44.

## O código hoje

- O `SidebarBody` (`app/app-shell.tsx:218-261`) é o miolo das duas barras: a `<aside>` do computador (`:331-333`) e a
  gaveta do celular (`:363-369`).
- Ele é um `flex h-full flex-col gap-6 py-5` (`:232`), com três partes:
  - a marca (`:233`);
  - o `div` dos links, com `flex-1 px-2` (`:234-236`);
  - o pé, `space-y-1 px-2` (`:237-257`): o seletor de conta, o login com o Sair, o tema e o crédito.
- O painel da gaveta é `absolute inset-y-0 left-0 w-64` (`:354`), e a `<aside>` é `fixed inset-y-0 left-0 … lg:block`
  (`:331`). Nenhum deles tem overflow. O que passa da altura da tela fica fora, e nada rola.
- A lista de contas abre PARA CIMA (`app/account-switcher.tsx:73`: `absolute bottom-full … mb-2`). O `ul` dela tem
  `max-h-64 overflow-y-auto` (`:74`), e o "+ Conectar outra conta" do administrador fica embaixo dele (`:102-111`).

## O que muda

### 1. Só o meio da barra rola (o 386)

Em `app/app-shell.tsx:234`, o `div` dos links passa de `flex-1 px-2` a `min-h-0 flex-1 overflow-y-auto px-2 py-1`.

- **O `min-h-0`** deixa o `flex-1` encolher abaixo da altura dos links. Sem ele, um item flex não fica menor que o
  próprio conteúdo, e nada rola.
- **O `overflow-y-auto`** faz a lista de links rolar quando não cabe. Quando cabe, nada muda na tela.
- **O `py-1`:** a área que rola corta o que passa da borda dela. O anel de foco dos links (`ring-4`, `:149`) tem 4 px
  e passaria da borda no primeiro e no último link. Os 4 px de cima e de baixo guardam o anel inteiro (os lados já têm
  o `px-2`, de 8 px). O `1` é um degrau da escala (`app/escala.ts:126`). O efeito na tela: 4 px a mais antes do
  "Início" e depois do último link.
- **A marca fica no topo, e o pé fica sempre embaixo, inteiro na tela.** A troca de conta, o login com o Sair e o
  tema ficam sempre à vista.
- **Vale para o computador também:** a `<aside>` usa o mesmo `SidebarBody`. Assim, fecha também a metade do 386 que é
  do computador, numa janela baixa ou com zoom.
- O painel da gaveta (`:354`) e a `<aside>` (`:331`) não mudam.

### 2. A lista de contas cabe na tela

Em `app/account-switcher.tsx:74`, o `ul` passa de `max-h-64` a `max-h-[min(16rem,calc(100dvh-15rem))]`.

- **Por quê:** com o pé fixo embaixo, nada rola para mostrar o que a lista passar do topo da tela. No celular deitado
  (844x390, ainda abaixo do `lg`, então com a gaveta), o topo do seletor fica perto de 216 px. Com mais de 4 contas, o
  topo da lista sairia da tela. O número de contas muda toda vez que alguém conecta uma, então o limite vale sempre, e
  não só acima de um número.
- **A conta, pelas medidas de hoje:**
  - o pé tem 163 px (de 723 a 886). O seletor começa 9 px depois do topo do pé (a borda e o `pt-2`, `:238`), e o
    `py-5` deixa 20 px embaixo. Então o topo do seletor fica a 163 − 9 + 20 = 174 px do fim da tela;
  - a lista abre 8 px acima dele (o `mb-2`, `account-switcher.tsx:73`);
  - o "Conectar outra conta" e as bordas somam uns 39 px (o `py-2` com `text-sm` dá 36, mais as 3 bordas de 1 px);
  - para o topo da lista ficar 8 px abaixo do topo da tela: o `ul` cabe em altura − 174 − 8 − 39 − 8 = altura − 229.
    Os 15rem (240 px) deixam 11 px de folga.
- **O resultado:** em 844x390, o `ul` fica com até 150 px (umas 3 contas e meia), e o resto rola dentro dele, como já
  faz hoje. De 496 px de altura para cima (256 + 240), o teto continua 256 px (o `max-h-64` de hoje). Para o login
  comum, sem o "Conectar", sobram mais 39 px de folga.
- **O pé tem a mesma altura no celular e no computador:** nenhuma classe dele muda com a largura. São o bloco do pé
  (`app/app-shell.tsx:237-257`), o seletor (`app/account-switcher.tsx:118`), o login com o Sair
  (`app/app-shell.tsx:195-212`), o tema (`app/app-shell.tsx:111`) e o crédito (`app/app-shell.tsx:253`). Então a conta
  vale para as duas barras.
- **O `dvh`** é a altura da tela que se vê. Ela muda quando a barra do navegador aparece ou some. O Chrome tem o `dvh`
  desde a versão 108, e o Safari desde a 15.4.
- **A classe só vale se o CSS sair com espaços em volta do "-" do `calc`.** Sem eles, o `calc` é CSS inválido: o
  navegador descarta a regra sem avisar, e a lista fica SEM teto nenhum. O Tailwind 4 desta máquina tem a lista das
  funções matemáticas que ele normaliza, com o `calc` e o `min`, mas isso é leitura do código dele, e não medida. Por
  isso:
  - o ensaio confere, no CSS do build (`.next/static/css/*.css`, só lendo, com `grep`), que a regra saiu como
    `max-height:min(16rem,calc(100dvh - 15rem))`, com os espaços;
  - a prova na prévia lê o `getComputedStyle(ul).maxHeight` em cada tela.

### 3. Os dois botões do cabeçalho de Publicações com 44 px no celular (o 393)

Em `app/publicar/page.tsx:339` e `:342`, o "Baixar pelo link" e o "Criar post" ganham `min-h-11 sm:min-h-[auto]`.

- É o mesmo padrão dos botões do baixador (`app/publicar/baixar/baixador.tsx:254`, `:286`, `:294`, `:318`, `:359` e
  `:369`).
- O `btnSecondary` e o `btnPrimary` são `inline-flex` (`app/ui.ts:177-181`), e o `min-h` funciona neles.
- O `btnPrimary` e o `btnSecondary` globais NÃO mudam: isso mudaria todos os botões do app, fora do escopo.

## O que fica de fora

- **O nome do login com o Sair (32 px) e o tema (36 px)**, no pé, também ficam abaixo de 44 no celular (medido hoje).
  Subir os dois a 44 aumentaria o pé uns 20 px e tiraria esse espaço da lista de links. Ficam anotados para a onda 2 do
  celular.
- Os outros `btnPrimary` e `btnSecondary` do app, com 42 px.
- A gaveta não fecha depois da troca de conta, porque o `AccountSwitcher` não recebe o `onNavigate`. Isso já era assim
  e não muda.
- **No celular deitado,** o pé (163 px) ocupa quase metade dos 390. A lista de links fica com uns 115 px (390 − 40 do
  `py-5` − 24 da marca − 48 dos dois `gap-6` − 163 do pé), o que dá dois links e meio de cada vez. Ela rola, e todos
  os links continuam alcançáveis.
- **A prova no celular de verdade** dos 3 pontos do baixar pelo link continua para depois, com os passos curtos (a
  caixa de 1/12).
- **A emulação não tem a barra do navegador (o achado 424).** No emulador, o `100dvh` é igual ao `innerHeight`, e a
  gaveta (`fixed inset-0`) tem a mesma altura. Num Android de verdade, a barra do Chrome aparece e some, e a diferença
  entre a altura da gaveta e o `dvh` não se mede daqui. A folga de 11 px foi calculada com as duas iguais. Por isso, os
  passos curtos da prova no celular de verdade ganham três: abrir o menu, ver a troca de conta inteira e abrir a lista
  de contas, sem tocar em nenhuma.
- O banco não muda, e não há migração.

## Os testes

O layout não se mede no jsdom. O precedente está em `docs/specs/2026-11-24-celular-onda-1.md:382`: "os testes cobrem o
que é lógica, e a prova na prévia mede o resto". Esta entrega só troca classes, e um teste que lesse a classe seria um
eco do código. Por isso, nenhum teste novo.

Os testes que montam ou leem a casca têm de continuar passando, sem mudança:
- os quatro de tela que montam o `AppShell`: `testes-dom/convite-sem-menu.dom.tsx`, `logins-no-menu.dom.tsx`,
  `menu-do-login-comum.dom.tsx` e `sair-no-menu.dom.tsx`;
- os que leem o `app-shell.tsx` como texto: `tests/bonus-menu-ativo.test.ts:12` (que lê os itens pelo formato
  `{ href: …, label:`), `tests/bonus-avulso-paginas.test.ts:111` e `:122`, e `tests/escala.test.ts:87`. O formato do
  `NAV_GROUPS` não muda;
- a varredura da escala (`tests/escala.test.ts`) confere o tamanho do texto, o raio e o espaçamento
  (`app/escala.ts:182`). O `max-h` e o `min-h` não são dessas famílias, e o `py-1` é um degrau.

O ensaio roda, como manda o `COMECE-AQUI.md:101-103`:
- o `npm run verify` inteiro: o lint, o tsc, os testes puros, os de tela, a varredura de segredos e o build;
- a integração (`npm run test:integracao`), só com a `DATABASE_URL_TESTES` apontando para o banco de teste;
- a guarda do diff;
- e a conferência da regra do `max-height` no CSS do build (a parte 2, acima).

## A prova na prévia

A prova é uma medida no navegador, na PRÉVIA, só lendo, pelo browser-harness, no Chrome do Victor. A base é o roteiro
de 1/12 (o `prova-celular.py`, sha `8213f3db…`), com o achado 420 resolvido: o fechar procura a aba da prova pelo id e
espera o Chrome tirá-la da lista.

- **Em 390x844, 390x664 e 844x390, com a gaveta aberta:**
  - o seletor de conta e o pé inteiros na tela;
  - a área dos links com `overflow-y: auto`, e rolando (`scrollHeight` maior que `clientHeight`) onde não couber.
- **A lista de contas aberta, nas mesmas três telas:**
  - ela abre com um clique no seletor, pelo `clicar()` que confere o ponto do clique (o achado 417), e fecha pelo
    mesmo botão;
  - o roteiro nunca clica numa conta: a troca só acontece nesse clique (`account-switcher.tsx:55-68`);
  - mede o número de contas, o topo da lista (que tem de ser 0 ou mais) e o `max-height` calculado do `ul`;
  - mede também onde ficaria o topo da lista com o `ul` no teto (o pior caso, com muitas contas), que também tem de
    ser 0 ou mais.
- **No computador, em 1280x600 (a `<aside>`):** o pé inteiro na tela, e a área dos links rolando.
- **Os dois botões do cabeçalho de Publicações:** 44 px em 390, e a altura de hoje em 1280.

**O papel da mutação:** cada parte tem a sua contraprova.
- **A parte 1 (a barra que rola):** a medida de 1/12, na produção e sem o conserto. Nela, em 390x664, o seletor ficou
  fora da tela (pé em 776). Sem o `overflow-y-auto` e o `min-h-0`, a mesma medida na prévia volta a dar "fora".
- **A parte 2 (o teto da lista):** a medida de 1/12 não abriu a lista. A contraprova é uma conta no mesmo roteiro: em
  844x390, além do topo da lista com o `max-height` de agora, o roteiro calcula o topo com o `ul` em 256 px (o
  `max-h-64` de antes). O esperado é que ele dê NEGATIVO. Assim, a medida mostra que é o limite novo que faz a lista
  caber.
- **A parte 3 (os botões):** a medida de 1/12, com 42 px nos dois botões.

## O caminho

Mesmo pequena, a entrega segue o processo de sempre (`COMECE-AQUI.md`, seção 5):
1. esta spec, lida pelo auditor e aprovada pelo Victor;
2. o ensaio numa cópia isolada, com o `npm run verify`, a integração no banco de teste, a guarda do diff e a regra do
   `max-height` no CSS do build;
3. o plano, aplicado do zero pelo auditor;
4. o "Li, pode executar" do Victor;
5. a execução;
6. a prova na prévia, com a medida;
7. o PR;
8. o merge, feito pelo Victor, e a primeira hora no ar.
