# O menu do celular: a lista de páginas rola, e o pé fica fixo

**Nascido em:** 1/12/2026, sobre a `main` em `8db45bf`.
**Decisões do Victor, pela caixa, em 1/12:** "Primeiro o menu do celular", antes do desenho do baixar de outras
contas; e, no desenho, "Só a lista rola, o pé fixo".
**Achados:** o 386 (a barra lateral não rola) e o 393 (os botões do cabeçalho de Publicações abaixo de 44 px), os
dois medidos hoje.
**Emenda de 2/12:** a barra de rolagem fina e o "Baixar pelo link" no menu (a seção "A emenda de 2/12", no fim).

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

---

## A emenda de 2/12: a barra de rolagem fina e o "Baixar pelo link" no menu

**Nascida em:** 2/12/2026, sobre o ramo `menu-celular`, na `990ae8c` (as duas fases de 1/12, já provadas na prévia).
**Decisões do Victor, pela caixa, em 2/12:**
- a barra de rolagem: "Junto, neste PR" e, no visual, "Fina e apagada";
- o item novo no menu: "Junto, neste PR" e, no nome, "Baixar pelo link".
**Achados:** o 446 (na emulação de celular, a barra já é fina e sobreposta), o 448 (a regra dos nomes do menu), o 443
(a conta dos links no celular deitado, abaixo), o 450 (a cor da barra parada), o 451 (a mutação do segmento inteiro)
e o 452 (os dois prints da barra).

As linhas citadas nesta emenda são da `990ae8c`, medidas com `git show 990ae8c:<arquivo>`.

### O que foi visto e medido (2/12)

- **A barra de rolagem.** A prova na prévia de 2/12 passou nos 31 critérios. Depois dela, o Victor mandou um print da
  barra lateral da prévia, no computador e no tema escuro. Nele aparece a barra de rolagem clássica do Chrome no
  Windows, cinza, larga e com setas em cima e embaixo. Nas palavras dele: "Temos que arrumar a barra lateral de delize
  pois está feia estéticamente, deixa mais sutil e minimalista".
  - A barra nasce deste conserto. Na `main` (`8db45bf`), o `app-shell.tsx` não tem overflow nenhum, e nada rola. Na
    `990ae8c`, ela vem do `overflow-y-auto` da área dos links (`app/app-shell.tsx:237`). O `ul` da lista de contas
    (`app/account-switcher.tsx:77`) já rolava antes, com o `max-h-64`.
  - **Quando ela aparece no computador:** na prova, em 1280x600, a área dos links tinha 325 px para 543 px de links, e
    o resto da barra lateral ocupava 275 px. Então ela aparece com a janela abaixo de uns 818 px de altura útil, o que
    é comum em notebook. O print `p4-computador` da prova mostra a barra cinza com as setas.
  - **Na emulação de celular, ela já é fina e sobreposta (o 446).** Nos prints `p2-gaveta-390x664` e
    `p2-gaveta-844x390`, a faixa da barra tem 4 px de CSS e não tem setas. A emulação não é um celular de verdade.
  - **O app não tem estilo de barra de rolagem.** O `git grep -i scrollbar` fora de `docs/` dá 0. O que existe é o
    `color-scheme` (`app/globals.css:211-216`), que já deixa a barra escura no tema escuro (o comentário da `:206`).
- **O "Baixar pelo link" no menu.** O Victor pediu: "quero que fique na barra na parte de gerenciar, para que o
  usuario tenha facil acesso essa ferramenta", sem tirar o botão de Publicações.
  - O `NAV_GROUPS` vai de `app/app-shell.tsx:29` a `:60`. O grupo "Gerenciar" tem 8 itens, com Publicações na `:47`. O
    menu do administrador tem 12 links (o `grep -c '{ href: "…", label:'` do arquivo dá 12).
  - **O item aceso** vem do `itemDoMenuAtivo` (`lib/bonus/menu-ativo.ts:11-15`). Fora do "/" e do carrossel de bônus,
    ele usa o `pathname.startsWith(href)`. Com um item "/publicar/baixar", a página `/publicar/baixar` acenderia DOIS
    itens: Publicações e Baixar pelo link.
  - **A regra dos nomes (o 448).** O comentário do `app/app-shell.tsx:41-46` diz que os itens nomeiam um LUGAR, e não
    uma AÇÃO ("Item de navegação diz onde você está; botão diz o que acontece"). Foi por ela que "Publicar" virou
    "Publicações". "Baixar pelo link" é uma ação, e é também o título da página (`app/publicar/baixar/page.tsx:32`) e
    o nome do botão de Publicações (`app/publicar/page.tsx:340`). O Victor escolheu esse nome pela caixa, com a regra
    escrita na pergunta e com o custo escrito na opção.
  - O `app/icons.tsx` não tem um desenho de baixar.
- **A conta do celular deitado (o 443).** A seção "O que fica de fora", mais acima, estima "dois links e meio de cada
  vez". A medida da prova de 2/12 diz outra coisa: a área tem 115 px, e o print `p2-gaveta-844x390` mostra o Início
  inteiro, o título "GERENCIAR" e só o começo do link seguinte. A conta deixou de fora o título do grupo e o espaço
  entre os grupos. Vale a medida: pouco mais de um link de cada vez.

### O que muda

#### 4. A barra de rolagem fina e apagada

Uma utilidade nova, a `rolagem-fina`, no `app/globals.css`, logo depois da `@utility titulo` (`:275`). Ela entra nos
dois lugares que rolam:
- `app/app-shell.tsx:237`: a área dos links ganha a classe `rolagem-fina`;
- `app/account-switcher.tsx:77`: o `ul` da lista de contas ganha a classe `rolagem-fina`.

```css
@utility rolagem-fina {
  @media (hover: hover) and (pointer: fine) {
    &::-webkit-scrollbar {
      width: 6px;
    }
    &::-webkit-scrollbar-track {
      background: transparent;
    }
    &::-webkit-scrollbar-thumb {
      border-radius: 9999px;
      background-color: color-mix(in oklab, var(--color-quieto) 60%, transparent);
    }
    &:hover::-webkit-scrollbar-thumb {
      background-color: var(--color-quieto);
    }
    .dark &::-webkit-scrollbar-thumb {
      background-color: color-mix(in oklab, var(--color-quieto-escuro) 60%, transparent);
    }
    .dark &:hover::-webkit-scrollbar-thumb {
      background-color: var(--color-quieto-escuro);
    }
  }
  @supports not selector(::-webkit-scrollbar) {
    scrollbar-width: thin;
    scrollbar-color: color-mix(in oklab, var(--color-quieto) 60%, transparent) transparent;
    &:hover {
      scrollbar-color: var(--color-quieto) transparent;
    }
    .dark & {
      scrollbar-color: color-mix(in oklab, var(--color-quieto-escuro) 60%, transparent) transparent;
    }
    .dark &:hover {
      scrollbar-color: var(--color-quieto-escuro) transparent;
    }
  }
}
```

- **A forma:** 6 px de largura, sem setas e sem trilho, com a alça arredondada. Com o `::-webkit-scrollbar` estilizado,
  o Chrome não desenha as setas, a menos que o `::-webkit-scrollbar-button` ganhe tamanho. Isso é leitura, e não
  medida: a prova confere pelo print.
- **As cores vêm de um tom só do app, o `quieto`** (`#6b6862`, e `#a3a09a` no escuro), que é o tom do texto quieto.
  Nenhuma cor nova entra. **O critério: a barra é visível parada e fica mais forte com o mouse em cima**, porque a
  opção escolhida diz "Continua mostrando que há mais links embaixo".
  - Parada, a alça usa o `quieto` a 60%, pelo `color-mix(in oklab, … 60%, transparent)`, que é o jeito do `/60` do
    Tailwind 4.
  - Com o mouse em cima da área que rola, ela usa o `quieto` cheio. "Com o mouse em cima" quer dizer em cima da área
    que rola, e não só da alça: assim, quem passa o mouse pelo menu vê que ele rola.
  - **O contraste**, pela fórmula do WCAG 2, com a cor misturada sobre o fundo. Os fundos são a `<aside>` (o
    `bg-zinc-50/50` sobre o papel, que dá `#fafaf9`, e o `zinc-950`, `#09090b`, no escuro) e a gaveta (`white` e
    `black`):

    | | `<aside>` claro | `<aside>` escuro | gaveta clara | gaveta escura |
    |---|---|---|---|---|
    | parada (60%) | 2,43:1 | 3,35:1 | 2,48:1 | 3,35:1 |
    | com o mouse (100%) | 5,32:1 | 7,63:1 | 5,55:1 | 8,05:1 |

    A conta da auditoria dá os mesmos números, a menos de 0,01 a 0,02 no arredondamento.
  - **Por que não o `traco`, a cor dos fios (o 450):** parado, ele daria 1,26:1 no claro e 1,48:1 no escuro, e uma
    linha de 6 px com esse contraste quase não aparece. A barra viraria, na prática, a opção "Só com o mouse em cima",
    que o Victor não escolheu.
  - **Parada e no tema claro, a barra fica abaixo de 3:1.** É a escolha "apagada" do Victor. O menu rola também pela
    roda do mouse e pelo teclado. Com o mouse em cima, ela passa de 5:1 nos dois temas. Se um dia quiserem 3:1 com a
    barra parada também no claro, a conta da auditoria já está feita: 75% dá 3,20:1 na `<aside>` e 3,27:1 na gaveta,
    e 80% dá 3,52:1 e 3,63:1. Isso fica como informação, e a escolha não muda.
- **O tema escuro é o `.dark`**, como o resto do `globals.css` (`:260-263` e `:264-266`), e não uma consulta de mídia.
- **Só no computador (`hover: hover` e `pointer: fine`).** Numa tela de toque, o navegador já usa uma barra fina e
  sobreposta (o 446, na emulação), que não ocupa a largura dos links. Um `::-webkit-scrollbar` próprio pode trocá-la
  por uma barra que ocupa espaço e estreita os links. Fora do computador, a barra continua a do navegador.
- **O Firefox:** ele não tem o `::-webkit-scrollbar`, e lê o `scrollbar-width` e o `scrollbar-color`. Esses dois
  ficam dentro do `@supports not selector(::-webkit-scrollbar)`, porque no Chrome, desde a versão 121, eles desligam o
  `::-webkit-scrollbar`. Isso é leitura, e não medida: o ensaio mede no Chrome que o `@supports` dá falso (o
  `CSS.supports("selector(::-webkit-scrollbar)")`), e a prova mede a largura da barra.
- **O `var(--color-…)` no CSS** já é usado no `globals.css` (o `accent-color: var(--color-acao)`, `:257`). O ensaio
  confere no CSS do build que as duas variáveis (`--color-quieto` e `--color-quieto-escuro`) estão definidas e que o
  `color-mix` saiu como está escrito acima.

#### 5. O "Baixar pelo link" no menu

- **O item:** no grupo "Gerenciar", logo abaixo de Publicações, entra
  `{ href: "/publicar/baixar", label: "Baixar pelo link", icon: IconBaixar }`. O botão de Publicações continua como
  está. O menu do administrador passa a 13 links.
- **O ícone:** o `app/icons.tsx` ganha o `IconBaixar`, no mesmo estilo de traço dos outros (o `Svg` da `:3`): uma seta
  para baixo sobre uma bandeja. Os traços são os do ícone "download" do lucide:
  `M12 15V3`, `M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4` e `m7 10 5 5 5-5`.
- **O comentário da regra dos nomes** (`app/app-shell.tsx:41-46`) ganha a exceção e o porquê: o "Baixar pelo link" é
  o único item que nomeia uma ação, por escolha do Victor em 2/12, porque é o nome da página e do botão, e o item diz
  onde a pessoa chega. A frase "todos os outros oito itens desta barra nomeiam um LUGAR" deixa de ser verdade e sai.
- **O item aceso** (`lib/bonus/menu-ativo.ts`): a página do baixar é do item dele, e não de Publicações. A regra nova
  segue o jeito da regra do carrossel de bônus (`:9`), pelo segmento inteiro:
  ```ts
  const BAIXAR_PELO_LINK = /^\/publicar\/baixar(\/|$)/;
  // dentro do itemDoMenuAtivo, depois do carrossel de bônus:
  const naPaginaDoBaixar = BAIXAR_PELO_LINK.test(pathname);
  if (href === "/publicar/baixar") return naPaginaDoBaixar;
  if (naPaginaDoBaixar) return false;
  ```
  O resultado:
  - `/publicar/baixar` acende só o "Baixar pelo link";
  - `/publicar`, `/publicar/novo` e o resto de Publicações continuam em Publicações;
  - um caminho que só começa igual, como `/publicar/baixarX`, continua em Publicações, pelo segmento inteiro.
  O comentário do arquivo ganha a regra nova, com a data e a decisão.

### Os testes da emenda

- **A barra (a parte 4):** nenhum teste novo, pelo mesmo motivo da spec: o jsdom não desenha barra de rolagem, e um
  teste que lesse a classe seria um eco do código. A prova é a medida na prévia.
- **O item (a parte 5):** a regra do item aceso é lógica pura, e tem teste.
  - O teste que segura a regra já existe: o `tests/bonus-menu-ativo.test.ts:58-60` ("nunca dois itens marcados ao
    mesmo tempo") lê os itens do próprio `app-shell.tsx` (`:12`). Com o item novo e sem a regra, ele cai em
    `/publicar/baixar`, com 2 marcados.
  - Um caso novo entra no mesmo arquivo: o `/publicar/baixar` marca só o "/publicar/baixar"; o `/publicar`, o
    `/publicar/novo` e o `/publicar/baixarX` marcam só o "/publicar".
  - A ordem no ensaio: o caso novo entra primeiro e cai (o item ainda não existe, então o `/publicar/baixar` marca
    Publicações). Depois entram o ícone e o item, e caem o caso novo e o `:58-60` (2 marcados). Por fim, entra a
    regra, e os dois passam.
  - O `:50-56` ("pelo começo do endereço") tem de continuar passando com o item novo. Pela leitura, ele passa, porque
    ele só testa cada item contra o próprio endereço. Isso se mede no ensaio.
  - **As mutações, uma por proteção:**
    - sem a regra nova, caem o caso novo e o `:58-60`;
    - sem o `(\/|$)` do `BAIXAR_PELO_LINK` (o segmento inteiro, o 451), o `/publicar/baixarX` acende o item novo, e
      cai o caso novo.
- **Os que leem o menu como texto** continuam passando sem mudança: o `tests/bonus-avulso-paginas.test.ts:110-117`
  (o Carrosséis logo depois do Bônus) e o `:121-126` (o menu pergunta à regra pura). Nenhum teste depende da posição
  de Publicações (o `git grep` de `href: "/publicar"` e de `"Publicações"` em `tests/` e em `testes-dom/` deu 0).
- **A varredura da escala:** a `rolagem-fina` não é de nenhuma das três famílias (`app/escala.ts:156`: tamanho, raio e
  espaçamento).
- **O ensaio roda** o `npm run verify` inteiro, a integração no banco de teste e a guarda do diff (uma v3, com as fases
  3 e 4). Ele também confere no CSS do build:
  - a regra `.rolagem-fina::-webkit-scrollbar` com o `width:6px`, dentro do `@media (hover:hover) and (pointer:fine)`;
  - as regras do `.dark`;
  - o bloco `@supports not selector(::-webkit-scrollbar)`;
  - as variáveis `--color-quieto` e `--color-quieto-escuro` definidas, e o `color-mix` das duas a 60%.
  Como o Tailwind lê os `docs/` (o 428), e esta emenda cita a classe, o CSS do build não prova que o código a usa.
  Quem prova é a guarda do diff e, na tela, a largura da barra.

### A prova na prévia, de novo

A prova de 2/12 é refeita inteira na prévia nova (os 31 critérios, com 13 links no menu do administrador), com um
roteiro v2 que vai à auditoria com o diff contra a v1. A mais:
- **a largura da barra:** o `offsetWidth − clientWidth` da área dos links:
  - em 1280x600, sem a emulação de celular (`mobile=False`): o esperado é 6;
  - nas três telas de celular: o roteiro grava o `matchMedia("(hover: hover) and (pointer: fine)").matches` e a
    largura. O esperado é 0, com a consulta dando falso. Se a emulação der a consulta como verdadeira, a largura de 6
    ali não diz nada sobre um celular de verdade, e isso fica escrito na saída;
- **a contraprova da barra:** a mesma largura em 1280x600 na prévia de 2/12 (o `dpl_75j6YU5N…`, na `990ae8c`), que tem
  a barra clássica. O esperado é maior que 6;
- **o item novo:** em `/publicar/baixar`, um só item aceso (o `aria-current="page"`), o "Baixar pelo link";
- **o `initiator` de cada pedido** que não seja GET (o 440), para a origem sair medida;
- **dois prints recortados da barra lateral** em 1280x600 (o 452): um com a barra PARADA, sem o mouse em cima, e um
  com o mouse em cima da área dos links (um `mouseMoved`, sem clique). O `getComputedStyle` não lê a cor do
  `::-webkit-scrollbar-thumb` no Chrome, e só o print mostra a barra parada. O Victor vê os dois antes do PR.

### O que fica de fora da emenda

- O Firefox e o Safari não se medem daqui: a prova é no Chrome do Victor.
- O celular de verdade continua para a prova curta, com os três passos do 424. A eles se soma ver a barra do menu.
- As outras áreas que rolam no app continuam com a barra do navegador. A `rolagem-fina` fica pronta para outras, se
  um dia for o caso.
- O título da página do baixar e o botão de Publicações não mudam.

### O caminho da emenda

No ramo `menu-celular`, depois da `990ae8c`:
1. esta emenda, num commit próprio, lida pela auditoria e aprovada pelo Victor;
2. o ensaio das fases 3 (a barra) e 4 (o item), numa cópia isolada;
3. o plano da emenda, num commit próprio, aplicado do zero pela auditoria;
4. o "Li, pode executar" do Victor;
5. a execução das fases 3 e 4;
6. o push, com a caixa, e a prova refeita na prévia nova;
7. o PR, com o corpo atualizado, e o merge com a primeira hora.
