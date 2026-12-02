# A emenda de 2/12 do menu: o plano

**Nascido em:** 2/12/2026, sobre o ramo `menu-celular`, na `990ae8c` (as duas fases de 1/12, já no GitHub e já provadas
na prévia). A spec é a `docs/specs/2026-12-01-menu-do-celular.md` com a emenda de 2/12, no sha256
`6e93e2dab11e7b1905c96e975194eeb9974b48bbf3dd4438762d2d517bacd417` (421 linhas), aprovada pelo Victor em 2/12 ("Aprovo,
pode seguir").

**O que o Victor decidiu pela caixa, em 2/12** (a emenda da spec traz cada decisão):
- a barra de rolagem: "Junto, neste PR" e, no visual, "Fina e apagada";
- o item novo no menu: "Junto, neste PR" e, no nome, "Baixar pelo link";
- a spec: "Aprovo, pode seguir".

**O ensaio (2/12):** feito na cópia `e` de 1/12, no ramo novo `ensaio-emenda` (que saiu da `990ae8c`), com o `npm ci` de
1/12 e o `.env.local` vazio, bloco a bloco, com o "pode" da auditoria em cada um (`menu/emenda/ensaio-2.md`). Os três
commits do ensaio, e o patch-id de cada um, que a execução tem de repetir:

| Commit do ensaio | O que é | patch-id |
|---|---|---|
| `12949bc` | a spec com a emenda de 2/12 | `7e2c166f1c6b1a82960f6ca2d0349d3f81e28720` |
| `9571d11` | F3: a barra de rolagem fina e apagada | `b813b2157bbfd985d231a3d69d70f08c760d1a65` |
| `32fc8dd` | F4: o Baixar pelo link no menu, com a regra do item aceso | `564f7feb1828d7f4a23a5305f51781e7e46fcd06` |

O plano entra num commit próprio, logo depois da spec, e não tem par no ensaio: o patch-id dele é medido na aplicação
do zero pela auditoria.

---

## O que o ensaio mediu

As horas vêm dos registros e dos commits da cópia `e`, e dos `date` dos blocos (o 456).

- **O E0 (o commit da spec, às 10:50:15):** o blob da spec é o `6e93e2da…`, e a guarda deu `231 0`.
- **A F3 (de 10:54:27 a 10:57:51):**
  - os três arquivos com `54 0`, `1 1` e `1 1`;
  - o typecheck e o lint com 0;
  - a tela com 38 arquivos e 366 casos;
  - os 3 puros que leem a casca com 49 casos.
- **A F4 (de 10:58:20 a 11:01:24), na ordem do vermelho:**
  - só o caso novo: 8 ✓ e 1 ×, o caso novo;
  - o ícone, o item e o comentário: 7 ✓ e 2 ×, o caso novo e o "nunca dois itens marcados ao mesmo tempo";
  - a regra: 9 ✓.
  Depois: a guarda com os 7 tamanhos, o typecheck e o lint com 0, a tela com 38/366 e a casca com 3/50.
- **As mutações (às 11:01:52):** sem a regra, caem o caso novo e o "nunca dois itens"; sem o `(\/|$)`, cai o caso novo.
- **O verify (de 11:02:55 a 11:08:13):** 0, com:
  - os puros em 169 arquivos e 3 981 casos, e a tela em 38 e 366;
  - os quatro "VAZAMENTOS: 0", a "MIGRAÇÃO PULADA", o "Next.js 16.4.6" e o build.
  A guarda do ramo deu 0, com 7 arquivos, 324 linhas postas e 7 tiradas.
- **O CSS do build:**
  - o `@media (hover:hover) and (pointer:fine)` tem as 8 regras da `rolagem-fina` com `::-webkit-scrollbar`, e
    nenhuma fica fora dele;
  - o `@supports not selector(::-webkit-scrollbar)` tem as do Firefox;
  - o minificador escreveu o trilho como `background:0 0`: é o atalho com a posição em 0 0 e o resto no inicial, que
    tem o `background-color` transparente;
  - antes de cada `color-mix`, o minificador pôs um fallback em hex com alfa (`#6b686299` e `#a3a09a99`, onde 0x99 =
    60%) e deixou o `color-mix` dentro de um `@supports (color:color-mix(in lab, red, red))`;
  - o `conferir-barra.mjs` v1 deu 1 FALHOU, no trilho, só pelo formato. A v2 (a escolha "b" da auditoria) aceita
    também o `background:0 0`, confere os quatro fallbacks e deu 0 (o C2, às 11:17:59).
- **A integração (de 11:11:35 a 11:17:53, no banco de teste):** 80 arquivos, "1022 passed | 8 skipped (1030)", nenhuma
  falha, e o banco saiu.

## Os achados do ensaio (2/12)

| Achado | Classe | O que é |
|---|---|---|
| 454 | CORRIGIR (corrigido antes da F3) | três frases do código e do commit ditas como fato sem medida (a barra do toque, que só se mediu na emulação, e o Chrome 121) |
| 455 | ANOTAR | uma saída mandada resumida à auditoria; daqui em diante, a saída vai inteira, ou o caminho e o sha dela |
| 456 | ANOTAR | horas escritas nos "pode" sem medir; as horas do plano vêm dos registros e do `date` |

E, sem número: o trilho minificado e a v2 do `conferir-barra.mjs` (acima).

## Uma diferença da spec

A spec (`docs/specs/2026-12-01-menu-do-celular.md:322-323`) diz que o ensaio mede, no Chrome, que o
`CSS.supports("selector(::-webkit-scrollbar)")` dá verdadeiro (e por isso o `@supports not` dá falso). Isso pede um
Chrome, e o ensaio não abre navegador. A medida passa para a prova na
prévia, na própria página da prévia, com a auditoria de acordo. É só onde medir, e não o que o app faz.

## O que fica aberto, fora desta entrega

- O nome do login com o Sair (32 px) e o tema (36 px), no pé do menu, abaixo de 44 no celular: a onda 2 do celular.
- Os outros `btnPrimary` e `btnSecondary` do app, com 42 px.
- A gaveta não fecha depois da troca de conta: já era assim.
- A prova no celular de verdade: os 3 pontos do baixar pelo link, os 3 passos do 424 e a barra do menu.
- O Firefox e o Safari não se medem daqui.
- O 410 e o 437 (o `IgTimeoutError` no cache do Instagram), o 427, o 428, o 325, o 347 e o 363: na fila.
- O baixar de outras contas, ampliado em 2/12 ao Instagram, ao YouTube e ao TikTok: o próximo trabalho, que começa
  pelo desenho.

## Restrições globais

- **Os caminhos.** Todo bloco de comandos começa definindo:
  - `S`, o scratchpad da sessão 34acda5a: `C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/34acda5a-edea-4edc-a008-86f151875788/scratchpad`;
  - `K`, a pasta dos roteiros do menu: `$S/menu`;
  - `Q`, a pasta da emenda: `$K/emenda`;
  - `P`, este plano: `$Q/plano.md`, o arquivo que a auditoria leu (no Passo 3, ele é copiado para
    `docs/plans/2026-12-02-menu-barra-e-baixar.md`);
  - `C`, a cópia da execução: a `m` (`$S/m`), que já existe, no ramo `menu-celular`, com o `npm ci` e o `.env.local`
    vazio de 1/12.
  - A auditoria, ao aplicar o plano do zero, troca `C`, `K` e `Q` pelos caminhos dela.
- **O ramo:** `menu-celular`, na `990ae8c`, igual ao do GitHub até o push. Nunca commitar nem empurrar na `main`. Todo
  commit vem depois de `test "$(git branch --show-current)" = menu-celular &&`.
- **O autor** é o do git da máquina (Victor Souza, com o e-mail noreply do GitHub). Sem `--author`, sem rodapé de IA
  (a seção 6 do `COMECE-AQUI.md`), e nunca `git config` numa worktree.
- **`git add` com o caminho de cada arquivo.** Nunca `-A` nem `.`.
- **Antes de cada commit,** o `ensaio/varrer-texto.mjs` (de 1/12) nos arquivos da fase, todos "limpo". O commit é um
  comando à parte, rodado depois de ler a saída dos testes.
- **A guarda do diff** (`emenda/guarda-emenda.mjs`, contra a `990ae8c`, que aceita este plano) roda no fim de cada passo
  e sai com 0.
- **A regra de divergência:** se o blob, o patch-id, a guarda, a varredura, um vermelho ou uma contagem não baterem com
  o plano, pare. Não ajuste nada: mande a saída inteira à auditoria e espere.
- **Nenhum roteiro roda sem o "pode" da auditoria**, nem para testar. Um bloco que a ferramenta levar para segundo
  plano não roda de novo: espere o aviso de término e mande a saída inteira (o 362). A saída vai inteira (o 455), e
  toda hora sai de um `date` (o 456).
- **A trava do banco** (os achados 351 e 371): antes de cada suíte, do build, do verify e da integração, a linha que
  procura uma variável com URL de banco pelo VALOR, e não só pelo nome:
  `node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1`
- **`npx --no-install`** sempre (o 372). O `npm` só roda como está escrito aqui.
- **Os registros com cor:** as contagens se leem sem os códigos ANSI (`sed 's/\x1b\[[0-9;]*m//g'`).
- **O DEV não usa credencial nem o banco de produção.** Esta máquina não tem `.env.local`. As únicas leituras do DEV na
  produção são os GETs públicos e sem cookie do Envio 6, e a medida na prévia, só lendo, no Chrome do Victor. A leitura
  do deploy e da prévia pela Vercel é da auditoria, só com ferramentas de leitura.
- **No corpo do PR,** nenhum nome de pessoa (o 444). **No corpo do PR e no repositório,** nenhuma arroba solta, nem
  e-mail, nem conta, nem dado de cliente: o repositório é público.
- **O fim de linha.** A cópia da execução, a `m`, está em LF (ela nasceu assim em 1/12, e nenhum passo deste plano a
  reescreve pelo git). A cópia do ensaio, a `e`, estava em CRLF. O `aplicar-emenda.mjs` mantém o fim de linha que cada
  arquivo tem, e o `git hash-object` normaliza, então o blob sai igual ao do ensaio nos dois casos.

## Mapa dos arquivos

| Arquivo | Passo | O que é |
|---|---|---|
| `docs/specs/2026-12-01-menu-do-celular.md` | Passo 2 | a spec com a emenda de 2/12 (`231 0`) |
| `docs/plans/2026-12-02-menu-barra-e-baixar.md` | Passo 3 | este plano (novo) |
| `app/globals.css` | F3 | a `@utility rolagem-fina`, com o comentário (`54 0`) |
| `app/app-shell.tsx` e `app/account-switcher.tsx` | F3 | a classe `rolagem-fina` na área dos links (`:237`) e no `ul` das contas (`:77`) |
| `tests/bonus-menu-ativo.test.ts` | F4 | o caso novo do item aceso (`8 0`) |
| `app/icons.tsx` | F4 | o `IconBaixar` (`10 0`) |
| `app/app-shell.tsx` | F4 | o import, o item "Baixar pelo link" logo abaixo de Publicações e o comentário da regra dos nomes, com a exceção (`11 5` na fase; `12 6` contra a `990ae8c`) |
| `lib/bonus/menu-ativo.ts` | F4 | a regra do item aceso, com o comentário (`8 0`) |

E mais nenhum: a guarda do diff confere isso.

---

## Antes da execução: a caixa do Victor

Depois de a auditoria aplicar este plano do zero e os patch-ids baterem, a caixa do "Li, pode executar" vai ao Victor
com o essencial dentro:
- o que a emenda faz: a barra de rolagem do menu fica fina e apagada no computador, sem as setas, e o "Baixar pelo
  link" ganha um item no menu, em Gerenciar, logo abaixo de Publicações;
- **o que mudou desde a spec**, uma linha cada:
  1. os comentários no código dizem só o que foi medido (o 454);
  2. o conferidor do CSS ganhou uma v2, porque o montador do site escreve o "fundo transparente" de um jeito mais
     curto;
  3. a medida do `CSS.supports` passa do ensaio para a prova na prévia;
- **o lembrete do e-mail privado** (o 333): no merge, o "Keep my email addresses private" do GitHub tem de estar
  ligado;
- **a primeira hora** (o 361): o merge acontece com tempo para a leitura de +50 minutos, ou fica para o dia seguinte.

Depois da caixa, a hora mandada à auditoria e o "pode" dela.

## Passo 0: os roteiros

Os roteiros vêm dos blocos do apêndice A. O primeiro, o `extrair-bloco.mjs`, é criado a partir do bloco dele por
qualquer meio e conferido pelo sha256; os outros saem do plano por ele. Na pasta do DEV eles já existem, e só se
confere o sha256. Os nomes dos blocos são relativos à pasta `Q`, e por isso o `extrair-bloco.mjs` e o
`varrer-texto.mjs`, que são de 1/12, ficam um nível acima (`../`).

| Roteiro | sha256 |
|---|---|
| `../extrair-bloco.mjs` | `8585d040e92f75b0c9f05fa2491cd9a34c7066bac48c4389f6466a6ce307f52a` |
| `../ensaio/varrer-texto.mjs` | `2e5f91e9083f4873102269ec596fe2c62f97cc47d00a310f29898f08173c9a85` |
| `aplicar-emenda.mjs` | `881bb978aa6531f890eb6ddc7886dc90a53cac753dca9ad312b4a9587d957186` |
| `guarda-emenda.mjs` | `aa0ab3da7ee3cbef3c9cc46c50849bfa1d140fab5e63a629c1d956ccce7a6eec` |
| `conferir-barra.mjs` | `5ca6c9fe23bf3e7a403b5ed8c2587ca64a8b4bea503c0e2ea660daa0ffe3ecdf` |

```bash
S="C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/34acda5a-edea-4edc-a008-86f151875788/scratchpad"
Q="$S/menu/emenda"
( cd "$Q" && sha256sum ../extrair-bloco.mjs ../ensaio/varrer-texto.mjs aplicar-emenda.mjs guarda-emenda.mjs conferir-barra.mjs )
for f in ../extrair-bloco.mjs ../ensaio/varrer-texto.mjs aplicar-emenda.mjs guarda-emenda.mjs conferir-barra.mjs; do node --check "$Q/$f" || { echo "a sintaxe de $f falhou: pare"; exit 1; }; done
echo "sintaxe dos cinco roteiros: ok"
```

Esperado: os cinco sha256 da tabela e "sintaxe dos cinco roteiros: ok".

## Passo 1: a cópia da execução, conferida

A cópia `m` já existe, no ramo `menu-celular`, na `990ae8c`, com o `npm ci` e o `.env.local` vazio de 1/12. Nada se
instala de novo: o `package.json` e o lock não mudam nesta emenda.

```bash
R="C:/Users/Usuario/varandas/MetodoChat"
S="C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/34acda5a-edea-4edc-a008-86f151875788/scratchpad"
C="$S/m"
BASE=990ae8c8deace973e9f564d672d0f46a49232801
MAIN=8db45bf540fed01d005bfb0fa88b2be5b9a50e23
cd "$R" || exit 1
git fetch origin
test "$(git rev-parse origin/main)" = "$MAIN" || { echo "a main mudou: pare"; exit 1; }
test "$(git rev-parse origin/menu-celular)" = "$BASE" || { echo "o ramo no GitHub não está na 990ae8c: pare"; exit 1; }
test "$(git config user.email | sed 's/.*@//')" = users.noreply.github.com || { echo "o e-mail do git não é o noreply: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
cd "$C" || exit 1
test "$(git branch --show-current)" = menu-celular || { echo "a cópia não está no ramo menu-celular: pare"; exit 1; }
test "$(git rev-parse HEAD)" = "$BASE" || { echo "a cópia não está na 990ae8c: pare"; exit 1; }
test -z "$(git status --porcelain -uall)" || { echo "a cópia não está limpa: pare"; exit 1; }
test -e .env.local && test ! -s .env.local || { echo "o .env.local não existe ou não está vazio: pare"; exit 1; }
test -d node_modules || { echo "a cópia não tem node_modules: pare"; exit 1; }
node -p "'instalado: next ' + require('./node_modules/next/package.json').version + ' | tailwindcss ' + require('./node_modules/tailwindcss/package.json').version"
printf 'CR no app-shell.tsx da cópia: '; tr -cd '\r' < app/app-shell.tsx | wc -c
```

Esperado: "nenhuma variável com URL de banco"; nenhuma linha "pare"; "instalado: next 16.4.6 | tailwindcss 4.3.3"; e 0
CR no `app-shell.tsx` (a cópia em LF).

## Passo 2: a spec com a emenda, num commit próprio (o que repete o `12949bc`)

A spec v5 vem do arquivo que o Victor aprovou, na pasta `K`, conferido pelo sha256.

```bash
S="C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/34acda5a-edea-4edc-a008-86f151875788/scratchpad"
K="$S/menu"; Q="$K/emenda"
C="$S/m"
SP=docs/specs/2026-12-01-menu-do-celular.md
cd "$C" || exit 1
test "$(git branch --show-current)" = menu-celular || { echo "não é o ramo da execução: pare"; exit 1; }
test -z "$(git status --porcelain -uall)" || { echo "a árvore não está limpa: pare"; exit 1; }
test "$(git ls-remote origin refs/heads/menu-celular | cut -f1)" = 990ae8c8deace973e9f564d672d0f46a49232801 || { echo "o ramo no GitHub não está mais na 990ae8c: pare"; exit 1; }
test "$(sha256sum < "$K/2026-12-01-menu-do-celular.md" | cut -d' ' -f1)" = 6e93e2dab11e7b1905c96e975194eeb9974b48bbf3dd4438762d2d517bacd417 || { echo "a spec não é a v5 aprovada: pare"; exit 1; }
cp "$K/2026-12-01-menu-do-celular.md" "$SP"
test "$(git hash-object "$SP")" = 95c61244784719795269f754d8baf0b5fd9b301e || { echo "a spec não é a do ensaio: pare"; exit 1; }
node "$K/ensaio/varrer-texto.mjs" "$SP"
node "$Q/guarda-emenda.mjs" "$C" spec; echo "guarda: $?"
```

Esperado: nenhuma linha "pare"; "limpo … (LF)"; a guarda com o "dentro" e o tamanho `231 0` da spec, "guarda (spec): só
o previsto" e 0. Depois, à parte:

```bash
cd "C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/34acda5a-edea-4edc-a008-86f151875788/scratchpad/m" || exit 1
test "$(git branch --show-current)" = menu-celular && git add docs/specs/2026-12-01-menu-do-celular.md && git commit -m "A spec do menu ganha a emenda de 2/12: a barra de rolagem fina e apagada, e o Baixar pelo link no menu" -m "A barra de rolagem clássica do Chrome no Windows, cinza, larga e com setas, aparecia no menu desde que ele passou a rolar. A emenda a deixa fina e apagada no computador. O Baixar pelo link ganha um item no menu, no grupo Gerenciar, e só ele fica aceso na página do baixar."
git show HEAD | git patch-id --stable
```

Esperado: o patch-id `7e2c166f1c6b1a82960f6ca2d0349d3f81e28720`.

## Passo 3: este plano, num commit próprio

```bash
S="C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/34acda5a-edea-4edc-a008-86f151875788/scratchpad"
K="$S/menu"; Q="$K/emenda"
C="$S/m"
PL=docs/plans/2026-12-02-menu-barra-e-baixar.md
cd "$C" || exit 1
test "$(git branch --show-current)" = menu-celular || { echo "não é o ramo da execução: pare"; exit 1; }
test -z "$(git status --porcelain -uall)" || { echo "a árvore não está limpa: pare"; exit 1; }
test ! -e "$PL" || { echo "o plano já existe na cópia: pare"; exit 1; }
cp "$Q/plano.md" "$PL"
cmp "$Q/plano.md" "$PL" && sha256sum "$PL"
node "$K/ensaio/varrer-texto.mjs" "$PL"
node "$Q/guarda-emenda.mjs" "$C" spec; echo "guarda: $?"
```

Esperado: o sha256 que a auditoria leu; "limpo … (LF)"; a guarda com os dois "dentro" (o plano e a spec), o tamanho da
spec, "guarda (spec): só o previsto" e 0. Depois, à parte:

```bash
cd "C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/34acda5a-edea-4edc-a008-86f151875788/scratchpad/m" || exit 1
test "$(git branch --show-current)" = menu-celular && git add docs/plans/2026-12-02-menu-barra-e-baixar.md && git commit -m "O plano da emenda do menu: a barra de rolagem fina, o Baixar pelo link no menu, o ensaio e a prova na prévia"
git show HEAD | git patch-id --stable
```

Esperado: um patch-id, comparado com o da aplicação do zero.

## F3: a barra (o commit que repete o `9571d11`)

O `aplicar-emenda.mjs`, no passo `fase3`, põe a `@utility rolagem-fina` no fim do `app/globals.css` e a classe na
área dos links (`app/app-shell.tsx:237`) e no `ul` das contas (`app/account-switcher.tsx:77`). O diff, tirado do
ensaio:

```diff
diff --git a/app/account-switcher.tsx b/app/account-switcher.tsx
index 76ed954..32566d7 100644
--- a/app/account-switcher.tsx
+++ b/app/account-switcher.tsx
@@ -74,7 +74,7 @@ export default function AccountSwitcher({
           {/* O TETO DA LISTA (docs/specs/2026-12-01-menu-do-celular.md): ela abre para cima, e o pé do
               menu fica fixo embaixo, então nada rola para mostrar o que passar do topo da tela. Os 15rem
               cobrem o seletor até o fim da tela (174 px), o mb-2, o Conectar com as bordas e 8 px de folga. */}
-          <ul className="max-h-[min(16rem,calc(100dvh-15rem))] overflow-y-auto py-1">
+          <ul className="max-h-[min(16rem,calc(100dvh-15rem))] overflow-y-auto py-1 rolagem-fina">
             {accounts.map((a) => (
               <li key={a.ig_user_id}>
                 {/* Botão comum + transição: o menu fecha e o seletor já mostra
diff --git a/app/app-shell.tsx b/app/app-shell.tsx
index a2e26cd..299f5df 100644
--- a/app/app-shell.tsx
+++ b/app/app-shell.tsx
@@ -234,7 +234,7 @@ function SidebarBody({
       {/* O MEIO ROLA, E O PÉ FICA FIXO (o achado 386, docs/specs/2026-12-01-menu-do-celular.md). Sem o
           `min-h-0`, o `flex-1` não fica menor que os links, e nada rola: numa tela baixa, a troca de conta
           saía da tela. O `py-1` guarda o anel de foco dos links na borda da área que rola. */}
-      <div className="min-h-0 flex-1 overflow-y-auto px-2 py-1">
+      <div className="min-h-0 flex-1 overflow-y-auto px-2 py-1 rolagem-fina">
         <NavLinks onNavigate={onNavigate} administrador={login?.administrador ?? false} />
       </div>
       <div className="space-y-1 px-2">
diff --git a/app/globals.css b/app/globals.css
index 86a1047..b659ef1 100644
--- a/app/globals.css
+++ b/app/globals.css
@@ -276,3 +276,57 @@ input[type="radio"] {
   font-family: var(--font-titulo);
   font-variation-settings: "wdth" 112;
 }
+
+/* A BARRA DE ROLAGEM FINA E APAGADA (a emenda de 2/12 de
+   docs/specs/2026-12-01-menu-do-celular.md): o menu passou a rolar, e a barra
+   clássica do Chrome no Windows, cinza, larga e com setas, aparecia nele com a
+   janela baixa.
+
+   SÓ NO COMPUTADOR (`hover: hover` e `pointer: fine`): numa tela de toque, fica
+   a barra do navegador (na emulação de celular, em 2/12, ela era fina e
+   sobreposta), e uma barra própria poderia ocupar a largura dos links.
+
+   VISÍVEL PARADA, MAIS FORTE COM O MOUSE EM CIMA: parada, a alça é o `quieto` a
+   60% (2,4:1 no claro e 3,4:1 no escuro, sobre a barra lateral); com o mouse em
+   cima da área que rola, o `quieto` cheio. O tema escuro é o `.dark`, como no
+   resto deste arquivo.
+
+   O FIREFOX lê o `scrollbar-color`, e não o `::-webkit-scrollbar`. No Chrome 121
+   ou mais novo, o `scrollbar-color` desliga o `::-webkit-scrollbar` (pela doc do
+   Chrome; a prova mede a largura), e por isso ele fica atrás do `@supports not`. */
+@utility rolagem-fina {
+  @media (hover: hover) and (pointer: fine) {
+    &::-webkit-scrollbar {
+      width: 6px;
+    }
+    &::-webkit-scrollbar-track {
+      background: transparent;
+    }
+    &::-webkit-scrollbar-thumb {
+      border-radius: 9999px;
+      background-color: color-mix(in oklab, var(--color-quieto) 60%, transparent);
+    }
+    &:hover::-webkit-scrollbar-thumb {
+      background-color: var(--color-quieto);
+    }
+    .dark &::-webkit-scrollbar-thumb {
+      background-color: color-mix(in oklab, var(--color-quieto-escuro) 60%, transparent);
+    }
+    .dark &:hover::-webkit-scrollbar-thumb {
+      background-color: var(--color-quieto-escuro);
+    }
+  }
+  @supports not selector(::-webkit-scrollbar) {
+    scrollbar-width: thin;
+    scrollbar-color: color-mix(in oklab, var(--color-quieto) 60%, transparent) transparent;
+    &:hover {
+      scrollbar-color: var(--color-quieto) transparent;
+    }
+    .dark & {
+      scrollbar-color: color-mix(in oklab, var(--color-quieto-escuro) 60%, transparent) transparent;
+    }
+    .dark &:hover {
+      scrollbar-color: var(--color-quieto-escuro) transparent;
+    }
+  }
+}
```

```bash
S="C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/34acda5a-edea-4edc-a008-86f151875788/scratchpad"
K="$S/menu"; Q="$K/emenda"
C="$S/m"
GC=app/globals.css; AS=app/app-shell.tsx; AC=app/account-switcher.tsx
cd "$C" || exit 1
test "$(git branch --show-current)" = menu-celular || { echo "não é o ramo da execução: pare"; exit 1; }
test -z "$(git status --porcelain -uall)" || { echo "a árvore não está limpa: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
node "$Q/aplicar-emenda.mjs" "$C" fase3 || { echo "o aplicar da fase 3 parou: pare"; exit 1; }
test "$(git hash-object "$GC")" = b659ef13fb7fd9cade761d92628306f53a6fb850 || { echo "o globals.css não é o do ensaio: pare"; exit 1; }
test "$(git hash-object "$AS")" = 299f5df050fde23974c757cd00b3ce145f76490f || { echo "o app-shell não é o do ensaio: pare"; exit 1; }
test "$(git hash-object "$AC")" = 32566d71948d61c2a1458eb6d4d3aa0bce5949cf || { echo "o account-switcher não é o do ensaio: pare"; exit 1; }
echo "os três blobs: iguais aos do ensaio"
node "$K/ensaio/varrer-texto.mjs" "$GC" "$AS" "$AC"
npm run typecheck > "$Q/exec-f3-tsc.log" 2>&1; echo "typecheck: $?"
npm run lint > "$Q/exec-f3-lint.log" 2>&1; echo "lint: $?"
npm run test:dom > "$Q/exec-f3-tela.log" 2>&1; echo "tela: $?"; sed 's/\x1b\[[0-9;]*m//g' "$Q/exec-f3-tela.log" | grep -n -E "^\s*(Test Files|Tests)\s"
npm test -- tests/bonus-menu-ativo.test.ts tests/bonus-avulso-paginas.test.ts tests/escala.test.ts > "$Q/exec-f3-casca.log" 2>&1; echo "puros da casca: $?"; sed 's/\x1b\[[0-9;]*m//g' "$Q/exec-f3-casca.log" | grep -n -E "^\s*(Test Files|Tests)\s"
node "$Q/guarda-emenda.mjs" "$C" fase3; echo "guarda: $?"
```

Esperado: "nenhuma variável com URL de banco"; os três "GRAVADO (fase3)" (o `globals.css` de 279 para 333 linhas, os
outros dois com o mesmo número, em LF); os blobs iguais; "limpo" nos três (LF); o typecheck e o lint com 0; a tela com
0, 38 arquivos e 366 casos; os puros da casca com 0 e "Tests  49 passed (49)"; a guarda com os cinco "dentro" (a
spec, o plano e os três), os quatro tamanhos (`231 0`, `54 0`, `1 1` e `1 1`), "guarda (fase3): só o previsto" e 0.
Depois, à parte:

```bash
cd "C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/34acda5a-edea-4edc-a008-86f151875788/scratchpad/m" || exit 1
test "$(git branch --show-current)" = menu-celular && git add app/globals.css app/app-shell.tsx app/account-switcher.tsx && git commit -m "A barra de rolagem do menu fica fina e apagada no computador, sem as setas" -m "Desde que o menu passou a rolar, a barra clássica do Chrome no Windows, cinza, larga e com setas, aparecia nele com a janela baixa. Parada, a barra nova usa o tom quieto a 60%, e com o mouse em cima ele fica cheio. Numa tela de toque, continua a barra do navegador."
git show HEAD | git patch-id --stable
```

Esperado: o patch-id `b813b2157bbfd985d231a3d69d70f08c760d1a65`.

## F4: o item no menu (o commit que repete o `32fc8dd`), na ordem do vermelho

Três passos, com o teste do item aceso rodado depois de cada um (`--reporter=verbose`):
1. `f4-teste`, o caso novo: cai só o caso novo;
2. `f4-item`, o ícone, o item e o comentário: caem o caso novo e o "nunca dois itens marcados ao mesmo tempo";
3. `f4-regra`, a regra: o arquivo inteiro passa.
O diff, tirado do ensaio:

```diff
diff --git a/app/app-shell.tsx b/app/app-shell.tsx
index 299f5df..336cbb0 100644
--- a/app/app-shell.tsx
+++ b/app/app-shell.tsx
@@ -20,6 +20,7 @@ import {
   IconMensagemLink,
   IconCamera,
   IconPessoa,
+  IconBaixar,
 } from "./icons";
 import Progresso from "./publicar/progresso";
 import { itemDoMenuAtivo } from "@/lib/bonus/menu-ativo";
@@ -39,12 +40,17 @@ const NAV_GROUPS: {
     items: [
       { href: "/conversas", label: "Conversas", icon: IconSend },
       // "PUBLICAÇÕES" E NÃO "PUBLICAR", e a troca é de CATEGORIA e não de
-      // gosto: todos os outros oito itens desta barra nomeiam um LUGAR, e este
-      // era o único que nomeava uma AÇÃO. Item de navegação diz onde você está;
-      // botão diz o que acontece. O destino também mudou: era o formulário de
-      // compor, e passou a ser o calendário — ver o cabeçalho de
-      // `app/publicar/page.tsx`.
+      // gosto: os itens desta barra nomeiam um LUGAR, e este era o único que
+      // nomeava uma AÇÃO. Item de navegação diz onde você está; botão diz o que
+      // acontece. O destino também mudou: era o formulário de compor, e passou a
+      // ser o calendário — ver o cabeçalho de `app/publicar/page.tsx`.
+      //
+      // A EXCEÇÃO É O "BAIXAR PELO LINK", logo abaixo (a emenda de 2/12 de
+      // docs/specs/2026-12-01-menu-do-celular.md): ele nomeia uma ação porque é o
+      // nome da página e do botão de Publicações, e o item diz onde a pessoa
+      // chega. Ele está no menu para a ferramenta ficar a um clique.
       { href: "/publicar", label: "Publicações", icon: IconImage },
+      { href: "/publicar/baixar", label: "Baixar pelo link", icon: IconBaixar },
       { href: "/bonus", label: "Bônus", icon: IconMensagemLink },
       { href: "/carrosseis", label: "Carrosséis", icon: IconCamera },
       { href: "/automacoes", label: "Automações", icon: IconZap },
diff --git a/app/icons.tsx b/app/icons.tsx
index cc51f60..fdf6cf5 100644
--- a/app/icons.tsx
+++ b/app/icons.tsx
@@ -86,6 +86,16 @@ export function IconImage({ className }: IconProps) {
   );
 }
 
+export function IconBaixar({ className }: IconProps) {
+  return (
+    <Svg className={className}>
+      <path d="M12 15V3" />
+      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
+      <path d="m7 10 5 5 5-5" />
+    </Svg>
+  );
+}
+
 export function IconMic({ className }: IconProps) {
   return (
     <Svg className={className}>
diff --git a/lib/bonus/menu-ativo.ts b/lib/bonus/menu-ativo.ts
index 90e4653..c1ffaec 100644
--- a/lib/bonus/menu-ativo.ts
+++ b/lib/bonus/menu-ativo.ts
@@ -5,11 +5,19 @@
 // do menu "Carrosséis", como o avulso: quem entra nele pela lista não está no "Bônus" (decisão do Eduardo
 // em 13/10). O segmento conta inteiro: `/bonus/<id>/carrosselX` não é carrossel. Todo o resto fica como
 // era: "/" só na raiz, e os outros itens pelo começo do endereço.
+//
+// O BAIXAR PELO LINK (a emenda de 2/12 de docs/specs/2026-12-01-menu-do-celular.md) mora embaixo de Publicações
+// (`/publicar/baixar`), mas tem item próprio no menu, e a página dele acende só esse item. O segmento conta inteiro,
+// como no carrossel: `/publicar/baixarX` continua em Publicações.
 
 const CARROSSEL_DE_BONUS = /^\/bonus\/[^/]+\/carrossel(\/|$)/;
+const BAIXAR_PELO_LINK = /^\/publicar\/baixar(\/|$)/;
 
 export function itemDoMenuAtivo(href: string, pathname: string): boolean {
   if (href === "/") return pathname === "/";
   if (CARROSSEL_DE_BONUS.test(pathname)) return href === "/carrosseis";
+  const naPaginaDoBaixar = BAIXAR_PELO_LINK.test(pathname);
+  if (href === "/publicar/baixar") return naPaginaDoBaixar;
+  if (naPaginaDoBaixar) return false;
   return pathname.startsWith(href);
 }
diff --git a/tests/bonus-menu-ativo.test.ts b/tests/bonus-menu-ativo.test.ts
index 8bf46c1..5a2fab9 100644
--- a/tests/bonus-menu-ativo.test.ts
+++ b/tests/bonus-menu-ativo.test.ts
@@ -42,6 +42,14 @@ describe("o item marcado no menu", () => {
     for (const p of ["/carrosseis", "/carrosseis/novo", `/carrosseis/${CARROSSEL}`]) expect(marcados(p)).toEqual(["/carrosseis"]);
   });
 
+  // O BAIXAR PELO LINK NO MENU (a emenda de 2/12 de docs/specs/2026-12-01-menu-do-celular.md): a página do baixar
+  // mora embaixo de Publicações, mas é do item dela. O segmento conta inteiro, como no carrossel de bônus.
+  it("a página do baixar marca só o Baixar pelo link, e o resto de Publicações continua em Publicações", () => {
+    expect(marcados("/publicar/baixar")).toEqual(["/publicar/baixar"]);
+    expect(marcados("/publicar/baixar/x")).toEqual(["/publicar/baixar"]);
+    for (const p of ["/publicar", "/publicar/novo", "/publicar/baixarX"]) expect(marcados(p)).toEqual(["/publicar"]);
+  });
+
   it('o "/" só marca na raiz', () => {
     expect(marcados("/")).toEqual(["/"]);
     expect(marcados("/contatos")).not.toContain("/");
```

```bash
S="C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/34acda5a-edea-4edc-a008-86f151875788/scratchpad"
K="$S/menu"; Q="$K/emenda"
C="$S/m"
AS=app/app-shell.tsx; IC=app/icons.tsx; MA=lib/bonus/menu-ativo.ts; TA=tests/bonus-menu-ativo.test.ts
NOVO="a página do baixar marca só o Baixar pelo link"
DOIS="nunca dois itens marcados ao mesmo tempo"
rodar() { npm test -- "$TA" --reporter=verbose > "$Q/exec-f4-$1.log" 2>&1; local s=$?; sed 's/\x1b\[[0-9;]*m//g' "$Q/exec-f4-$1.log" | grep -E "✓|×" > "$Q/exec-f4-$1.casos"; echo "teste ($1): $s"; cat "$Q/exec-f4-$1.casos"; return $s; }
caidos() { grep -c "×" "$Q/exec-f4-$1.casos"; }
cd "$C" || exit 1
test "$(git branch --show-current)" = menu-celular || { echo "não é o ramo da execução: pare"; exit 1; }
test -z "$(git status --porcelain -uall)" || { echo "a árvore não está limpa: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
node "$Q/aplicar-emenda.mjs" "$C" f4-teste || { echo "o aplicar do f4-teste parou: pare"; exit 1; }
rodar 1-teste && { echo "o caso novo passou sem o item: pare"; exit 1; }
test "$(caidos 1-teste)" = 1 || { echo "não caiu um caso só: pare"; exit 1; }
grep "×" "$Q/exec-f4-1-teste.casos" | grep -q "$NOVO" || { echo "o caso que caiu não é o novo: pare"; exit 1; }
node "$Q/aplicar-emenda.mjs" "$C" f4-item || { echo "o aplicar do f4-item parou: pare"; exit 1; }
rodar 2-item && { echo "o teste passou com o item e sem a regra: pare"; exit 1; }
test "$(caidos 2-item)" = 2 || { echo "não caíram dois casos: pare"; exit 1; }
grep "×" "$Q/exec-f4-2-item.casos" | grep -q "$NOVO" || { echo "o caso novo não caiu: pare"; exit 1; }
grep "×" "$Q/exec-f4-2-item.casos" | grep -q "$DOIS" || { echo "o nunca dois itens não caiu: pare"; exit 1; }
node "$Q/aplicar-emenda.mjs" "$C" f4-regra || { echo "o aplicar do f4-regra parou: pare"; exit 1; }
rodar 3-regra || { echo "o teste não passou com a regra: pare"; exit 1; }
test "$(caidos 3-regra)" = 0 || { echo "há caso caído com a regra: pare"; exit 1; }
test "$(git hash-object "$AS")" = 336cbb0cbe151f9ce190bce973a2fbf1a27f77b9 || { echo "o app-shell não é o do ensaio: pare"; exit 1; }
test "$(git hash-object "$IC")" = fdf6cf5a993bd1a8046b78ea61faa0816bfedd69 || { echo "o icons não é o do ensaio: pare"; exit 1; }
test "$(git hash-object "$MA")" = c1ffaec91955346eb619c2b0a568a2122d0140d7 || { echo "o menu-ativo não é o do ensaio: pare"; exit 1; }
test "$(git hash-object "$TA")" = 5a2fab911fdcfe1ec62c6d9b679afe0fd398f98e || { echo "o teste não é o do ensaio: pare"; exit 1; }
echo "os quatro blobs: iguais aos do ensaio"
node "$K/ensaio/varrer-texto.mjs" "$AS" "$IC" "$MA" "$TA"
npm run typecheck > "$Q/exec-f4-tsc.log" 2>&1; echo "typecheck: $?"
npm run lint > "$Q/exec-f4-lint.log" 2>&1; echo "lint: $?"
npm run test:dom > "$Q/exec-f4-tela.log" 2>&1; echo "tela: $?"; sed 's/\x1b\[[0-9;]*m//g' "$Q/exec-f4-tela.log" | grep -n -E "^\s*(Test Files|Tests)\s"
npm test -- tests/bonus-menu-ativo.test.ts tests/bonus-avulso-paginas.test.ts tests/escala.test.ts > "$Q/exec-f4-casca.log" 2>&1; echo "puros da casca: $?"; sed 's/\x1b\[[0-9;]*m//g' "$Q/exec-f4-casca.log" | grep -n -E "^\s*(Test Files|Tests)\s"
node "$Q/guarda-emenda.mjs" "$C" fase4; echo "guarda: $?"
```

Esperado: "nenhuma variável com URL de banco"; no passo 1, "teste (1-teste): 1" e um só "×", o do caso novo; no passo
2, "teste (2-item): 1" e os dois "×"; no passo 3, "teste (3-regra): 0" e os 9 "✓"; os quatro blobs iguais; "limpo" nos
quatro (LF); o typecheck e o lint com 0; a tela com 0, 38 e 366; os puros da casca com 0 e "Tests  50 passed (50)"; a
guarda com os oito "dentro" (a spec, o plano e os seis do app e do teste), os sete tamanhos (`231 0`, `54 0`, `12 6`,
`1 1`, `10 0`, `8 0` e `8 0`), "guarda (fase4): só o previsto" e 0. Depois, à parte:

```bash
cd "C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/34acda5a-edea-4edc-a008-86f151875788/scratchpad/m" || exit 1
test "$(git branch --show-current)" = menu-celular && git add app/app-shell.tsx app/icons.tsx lib/bonus/menu-ativo.ts tests/bonus-menu-ativo.test.ts && git commit -m "O Baixar pelo link ganha um item no menu, logo abaixo de Publicações, e só ele fica aceso na página do baixar" -m "O botão de Publicações continua. A página do baixar mora embaixo de /publicar, e sem a regra nova o menu acenderia os dois itens ao mesmo tempo. O item é a única exceção à regra de que o menu nomeia lugares, porque é o nome da página e do botão."
git show HEAD | git patch-id --stable
```

Esperado: o patch-id `564f7feb1828d7f4a23a5305f51781e7e46fcd06`.

## O verify inteiro e o CSS da barra

O build roda o `scripts/migrar.mjs --aplicar`. Na cópia, com o `.env.local` vazio e sem `VERCEL_ENV`, ele escreve
"MIGRAÇÃO PULADA" e sai sem abrir conexão com o banco. O `next build` roda sem as variáveis de agente, porque o Next
pode reescrever o bloco do `AGENTS.md`. O build limpa a `.next` antes de montar, menos os caches.

O `conferir-barra.mjs` (a v2) confere as regras do `@media` e do `@supports`, os quatro fallbacks e as duas variáveis.
O CSS do build não prova que o código usa a classe (o 428): isso fica com a guarda do diff e com a medida na prévia.

```bash
S="C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/34acda5a-edea-4edc-a008-86f151875788/scratchpad"
K="$S/menu"; Q="$K/emenda"
C="$S/m"
BASE=990ae8c8deace973e9f564d672d0f46a49232801
cd "$C" || exit 1
test "$(git branch --show-current)" = menu-celular || { echo "não é o ramo da execução: pare"; exit 1; }
test -z "$(git status --porcelain -uall)" || { echo "a árvore não está limpa: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
env -u CLAUDECODE -u AI_AGENT npm run verify > "$Q/exec-verify.log" 2>&1; echo "verify: $?"
sed 's/\x1b\[[0-9;]*m//g' "$Q/exec-verify.log" | grep -n -E "Next\.js 16\.4\.[0-9]+|MIGRAÇÃO PULADA|VERCEL_ENV: ausente|^\s*(Test Files|Tests)\s|VAZAMENTOS|Compiled successfully"
git diff --stat -- AGENTS.md tsconfig.json next-env.d.ts; echo "(diff acima; vazio = intocados)"
node "$Q/conferir-barra.mjs" "$C"; echo "conferir-barra: $?"
git diff --stat "$BASE..HEAD"
git status --porcelain -uall; echo "(status acima; vazio = limpo)"
node "$Q/guarda-emenda.mjs" "$C" fase4; echo "guarda: $?"
```

Esperado: "verify: 0"; os puros com 169 e 3 981, os de tela com 38 e 366, os "VAZAMENTOS: 0", "MIGRAÇÃO PULADA",
"VERCEL_ENV: ausente", "Next.js 16.4.6" e "Compiled successfully"; o `AGENTS.md`, o `tsconfig.json` e o
`next-env.d.ts` intocados; no CSS, os 2 `.css`, os dois blocos, todos os "ok" (o trilho como `background:0 0`, que
o conferir lê como "background:00", e os quatro fallbacks `#6b686299` e `#a3a09a99`), "CSS da barra: como esperado" e
"conferir-barra: 0"; o diff do ramo com os oito arquivos (a spec, este plano e os seis do ensaio); o status vazio; a
guarda com 0.

## A integração

Depois da hora mandada à auditoria, e com o Docker Desktop de pé (ele não abre sozinho nesta máquina: se não estiver,
o Victor o abre pelo menu Iniciar). A integração roda uma vez só, sobre o estado final. O banco sobe pela pasta da
cópia, então o projeto do compose é o `m` (`COMECE-AQUI.md:120`), e ele sai no fim do bloco, pelo
`npm run banco:teste:parar` rodado nessa mesma pasta. Se um caso cair, nada se repete sem um novo "pode". Nunca rode a
integração sem a `DATABASE_URL_TESTES`: sem ela, a suíte cai na `DATABASE_URL`, que é a produção. A suíte imprime
"Rode sem DATABASE_URL_TESTES antes do merge", e essa dica NÃO vale aqui (`COMECE-AQUI.md:117`). Se o caso da 012 cair
pelo segundo (o 377), a repetição do arquivo e da suíte vai num bloco próprio, com o "pode".

```bash
S="C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/34acda5a-edea-4edc-a008-86f151875788/scratchpad"
Q="$S/menu/emenda"
C="$S/m"
cd "$C" || exit 1
test "$(git branch --show-current)" = menu-celular || { echo "não é o ramo da execução: pare"; exit 1; }
test "$(git show HEAD | git patch-id --stable | cut -d' ' -f1)" = 564f7feb1828d7f4a23a5305f51781e7e46fcd06 || { echo "o HEAD não é a F4 do ensaio: pare"; exit 1; }
test -z "$(git status --porcelain -uall)" || { echo "a árvore não está limpa: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
docker info --format '{{.ServerVersion}}' >/dev/null 2>&1 || { echo "o Docker não responde: pare"; exit 1; }
docker ps -a --filter name=^metodochat-banco-de-teste$ --format '{{.Names}} | {{.Status}} | projeto={{.Label "com.docker.compose.project"}}'; echo "(acima: o que já existe com o nome; vazio = nada)"
test -z "$(docker ps -a --filter name=^metodochat-banco-de-teste$ --format '{{.Names}}')" || { echo "já existe um container com o nome: pare"; exit 1; }
docker ps --format '{{.Names}} | {{.Ports}}' | grep -E ':5434->' && { echo "a porta 5434 já está em uso: pare"; exit 1; }
npm run banco:teste || { echo "o banco:teste falhou: pare"; exit 1; }
docker ps --filter name=^metodochat-banco-de-teste$ --format '{{.Names}} | {{.Status}} | {{.Ports}} | projeto={{.Label "com.docker.compose.project"}}'
DATABASE_URL_TESTES=postgresql://postgres:postgres@127.0.0.1:5434/metodochat_testes npm run test:integracao > "$Q/exec-integracao.log" 2>&1; echo "integração: $?"
sed 's/\x1b\[[0-9;]*m//g' "$Q/exec-integracao.log" | grep -n -E "rede-global|^\s*(Test Files|Tests)\s"
sed 's/\x1b\[[0-9;]*m//g' "$Q/exec-integracao.log" | grep -n -E "FAIL|✗|×" | head -20; echo "(falhas acima; vazio = nenhuma)"
npm run banco:teste:parar; echo "banco:teste:parar: $?"
docker ps -a --filter name=^metodochat-banco-de-teste$ --format '{{.Names}}'; echo "(vazio = removido)"
git status --porcelain -uall; echo "(status acima; vazio = limpo)"
```

Esperado: "nenhuma variável com URL de banco"; nada com o nome antes, e a porta 5434 livre; o container "healthy", na
`127.0.0.1:5434`, com `projeto=m`; "integração: 0"; "[rede-global] ALVO: banco de TESTE"; 80 arquivos e "1022 passed |
8 skipped (1030)"; nenhuma falha; "banco:teste:parar: 0", o container removido e o status vazio. Os containers dos
outros projetos não são tocados.

## O envio: o push, a prévia, a prova, o PR e o merge

No molde do envio de 1/12 e do PR #45, com as mesmas lições: a leitura da produção pela Vercel (o 308), a mensagem do
merge igual ao título do PR (o 305), o e-mail do merge (o 318 e o 333), o link do PR com o aviso de não mesclar ainda
(o 409) e as duas leituras da primeira hora com hora certa, combinadas antes (o 306 e o 361). A auditoria só usa
ferramentas de leitura: nunca promover, voltar, mexer em variável ou gravar qualquer coisa.

**Envio 1: a conferência antes do push.** Repetida, igual, antes do PR (Envio 4) e antes da caixa do merge (Envio 5).

```bash
cd "C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/34acda5a-edea-4edc-a008-86f151875788/scratchpad/m" || exit 1
git fetch origin
test "$(git rev-parse origin/main)" = 8db45bf540fed01d005bfb0fa88b2be5b9a50e23 && echo "origin/main em 8db45bf"
test "$(git branch --show-current)" = menu-celular && echo "no ramo certo"
git log --oneline 8db45bf..HEAD                            # 8 commits: os 4 de 1/12 e os 4 da emenda
git log --format='%an' 8db45bf..HEAD | sort -u             # só Victor Souza
git log --format='%ae' 8db45bf..HEAD | sed 's/^.*@//' | sort -u   # só users.noreply.github.com
git log --format=%B 8db45bf..HEAD | grep -ci "co-authored" # 0
git status --porcelain; echo "(status acima; vazio = limpo)"
```

Se qualquer linha divergir, pare.

**Envio 2: o push do ramo,** com o OK do Victor pela caixa. O ramo já está no GitHub, na `990ae8c`, e o push só
acrescenta: ele confere antes que o remoto continua na `990ae8c`.

```bash
cd "C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/34acda5a-edea-4edc-a008-86f151875788/scratchpad/m" || exit 1
test "$(git ls-remote origin refs/heads/menu-celular | cut -f1)" = 990ae8c8deace973e9f564d672d0f46a49232801 || { echo "o ramo no GitHub não está na 990ae8c: pare"; exit 1; }
test "$(git branch --show-current)" = menu-celular && git push origin refs/heads/menu-celular:refs/heads/menu-celular
git ls-remote origin refs/heads/menu-celular; git rev-parse HEAD
```

**Envio 3: a prévia e a prova de novo.** A Vercel monta uma prévia nova do ramo. A auditoria lê o build: o commit da F4;
"Detected Next.js version: 16.4.6"; "MIGRAÇÃO PULADA"; nenhuma linha de nível error.

**Antes da prova, o login do Victor na prévia nova.** O endereço da prévia é novo, e o cookie da sessão do Método Chat
é por host: o login vai ser preciso de novo. O login grava no banco de PRODUÇÃO a sessão e o registro das tentativas de
entrada (o 435). Vale a ordem da seção 5: a caixa do Victor, a hora mandada à auditoria e o "pode" dela. Depois, em
texto, o Victor abre a prévia nova no perfil certo do Chrome e entra. Depois de entrar, o painel abre na Início (o
438), e a aba fica aberta.

A prova é a da spec (a "A prova na prévia" de 1/12 e a "A prova na prévia, de novo" da emenda), pelo browser-harness, no
Chrome do Victor, só lendo. O roteiro v2 (`prova-menu.py` e o `.md` dos blocos) é escrito depois do push, quando o
endereço da prévia existe, e vai à auditoria com o sha256 e o diff contra a v1 (`6d20ba02…` e `e0b2b942…`) antes de
rodar. Ele tem:
- **tudo da v1:** as travas de 1/12 (o 415 ao 418 e o 420); a gaveta e a lista de contas em 390x844, 390x664 e
  844x390, com a contraprova da parte 2; a `<aside>` e os dois botões em 1280x600; os 31 critérios, agora com 13
  links no menu do administrador;
- **a largura da barra:** o `offsetWidth − clientWidth` da área dos links em 1280x600, sem a emulação de celular
  (`mobile=False`), com o esperado 6; e, nas três telas de celular, o `matchMedia("(hover: hover) and (pointer: fine)")`
  e a largura, com o esperado 0 e a consulta falsa (se a emulação der a consulta como verdadeira, a saída diz isso);
- **o `CSS.supports("selector(::-webkit-scrollbar)")`** na página da prévia, com o esperado verdadeiro (a diferença da
  spec, acima);
- **a contraprova da barra:** a mesma largura em 1280x600 na prévia de 2/12 (o `dpl_75j6YU5N…`, na `990ae8c`), com o
  esperado maior que 6. Essa prévia só sai na limpeza, depois da prova;
- **o item novo:** em `/publicar/baixar`, um só item aceso (`aria-current="page"`), o "Baixar pelo link";
- **o `initiator` de cada pedido** que não seja GET (o 440): a barra de ferramentas da Vercel da prévia faz um OPTIONS
  no "/" e um HEAD no endereço aberto, e a saída tem de mostrar a origem deles;
- **dois prints recortados da barra lateral** em 1280x600 (o 452): um com a barra parada e um com o mouse em cima da
  área dos links (um `mouseMoved`, sem clique). O Victor vê os dois antes do PR;
- no finally, a emulação e o toque desligados; no fim, a aba da prova fechada pelo id e o daemon parado.

**Envio 4: o PR,** com o OK do Victor pela caixa.
- O corpo do PR é a v2 de 2/12 (`bf32dca0…`, já lido pela auditoria), atualizado com a emenda e com os números da
  execução e da prova nova. Ele vai à auditoria com o sha256 e o diff antes da caixa, sem arroba solta, sem e-mail,
  sem conta, sem nome de pessoa, sem rodapé de IA e sem `Co-Authored-By`.
- **O título do PR é a mensagem do merge** (o 305). Ele passa a contar a barra fina e o item novo. A proposta vai à
  auditoria junto com o corpo, e a caixa do PR mostra o título como a mensagem que vai ao merge.
- A conferência do Envio 1, de novo. Depois, o `gh pr create --base main --head menu-celular` com o título e o
  `--body-file` do corpo, com o sha do corpo conferido na mesma linha.
- A mensagem ao Victor com o link do PR leva, junto, "Não clique em Merge ainda: o merge vem numa pergunta, depois da
  conferência" (o 409).

**Envio 5: antes do merge.** O merge publica na produção, então vale a ordem: a caixa do Victor, a hora mandada à
auditoria e o "pode" dela.
1. A conferência do Envio 1, de novo.
2. O commit provado é o que vai ao merge:

```bash
cd "C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/34acda5a-edea-4edc-a008-86f151875788/scratchpad/m" || exit 1
git rev-parse HEAD                                           # o commit provado
git ls-remote origin refs/heads/menu-celular | cut -f1       # o mesmo
gh pr view menu-celular --json headRefOid --jq .headRefOid   # o mesmo
```

   Se os três não forem o mesmo commit, pare.
3. **A caixa do merge**, com o essencial dentro: a mensagem do merge é o título do PR; o Victor confere, em
   github.com/settings/emails, que o "Keep my email addresses private" continua ligado (o 333); e **a primeira hora**
   (o 361): quem fica com a sessão aberta até a leitura de +50 minutos. Se o merge for perto do fim do dia, ele fica
   para o dia seguinte.
4. A hora mandada à auditoria.
5. **A linha de base, pela Vercel** (o 308): o último deploy de produção READY (na `8db45bf`) e nenhum build em
   andamento; o log do build desse deploy; e os erros de execução desde 30 min antes. O `IgTimeoutError` na
   atualização do cache do Instagram (o 410 e o 437; em 2/12, 32 de um só GET / às 09:38:25) é o padrão conhecido: na
   primeira hora, ele conta como base, e não como regressão, se for desse mesmo tipo e dessa mesma origem.
6. O "pode" da auditoria. O merge é do Victor, no GitHub. A caixa seguinte é de resultado, depois de ele dizer que
   terminou: sem "(Recomendado)" e com "Não fiz / não lembro".

**Envio 6: o deploy do merge,** lido pela auditoria:
- o deploy novo de produção READY, no sha do merge;
- no log do build: o commit do merge; "Detected Next.js version: 16.4.6"; "Nada a aplicar: as 26 migrações já constam
  no registro." (esta entrega não tem migração); e nenhuma linha de nível error;
- o DEV confere, só lendo, no domínio de produção e sem cookie (o 357): o `/entrar` dá 200, e o cron sem senha
  (`/api/cron/daily`) dá 401;
- o DEV confere que o merge não tem e-mail pessoal: `git log -1 --format='%ae %ce' <sha do merge> | sed 's/[^ ]*@/@/g'`
  mostra só domínios do GitHub;
- se o deploy der erro, nada novo vai à `main`, e o caso vai à caixa, com o log.

**Envio 7: a primeira hora (o 306 e o 361).**
- O DEV anota as duas horas, contadas do READY do deploy novo: +15 min e +50 min. Em cada uma, a auditoria lê os erros
  de execução (nível error/fatal), e o DEV cobra a leitura dela. As duas horas vão ao relatório.
- Um aviso programado não sobrevive ao fim da sessão (o 361): quem ficou combinado no Envio 5 fica com a sessão
  aberta até a +50.
- Passa com zero, ou só com o que já estava na linha de base. Se divergir, pare e avise. O caminho de volta é promover
  de novo o deploy da `8db45bf`. Isso grava na produção: só com a caixa do Victor.

**Envio 8: a limpeza,** com o OK do Victor pela caixa, depois da primeira hora fechada. Um bloco só, que para no
primeiro desvio, sem `--force`, com o sha inteiro em cada trava (o 334):
- as duas worktrees, a do ensaio (`$S/e`) e a da execução (`$S/m`), ambas com `node_modules` e `.next`: antes de cada
  `git worktree remove`, o maior caminho é medido, e acima de 259 caracteres a pasta é movida para um caminho mais
  curto (o 307);
- os ramos locais `ensaio-menu` (na `7904c96`) e `ensaio-emenda` (na `32fc8dd`), com `-D` depois de conferir o sha de
  cada um, e o `menu-celular`, com `-d`, porque está inteiro na `main`;
- o ramo `menu-celular` no remoto, depois de conferir o sha dele;
- a `main` local avançada só por ff até o merge;
- os prints e as saídas das provas que têm o @ da conta (o 433 e o 436): medidos antes, por `grep`, e apagados (as
  pastas `menu/prova/saida/` e a da prova v2, depois do relatório);
- os DOIS deployments de prévia do ramo (o `dpl_75j6YU5N…`, na `990ae8c`, e o da prévia nova), cada um pelo
  `VERCEL_TELEMETRY_DISABLED=1 vercel remove <endereço do deployment> --scope moraesvannuchi-debugs-projects --yes`,
  depois de uma trava no `vercel inspect <endereço>` (o id `dpl_…`, o "target preview" e nenhuma menção a
  production). NUNCA pelo nome do projeto, que apagaria o projeto inteiro. Depois, a auditoria confere que cada id dá
  404 e que a produção continua READY;
- os registros `menu/*.log` e `menu/emenda/*.log` ficam, como a evidência.
O bloco da limpeza vai à auditoria, com o sha256, antes da caixa.

---

## Apêndice A: os roteiros

<!-- bloco: ../extrair-bloco.mjs -->
```js
// Item 3: tira um bloco do plano para um arquivo, sem cópia à mão.
// No plano, cada arquivo a criar vem numa linha "<!-- bloco: <nome> -->", seguida de um bloco cercado por três
// ou mais crases. Este roteiro acha a linha do nome (tem de haver EXATAMENTE uma), pega o conteúdo do bloco que
// vem logo depois, sem as cercas, e grava no destino, em LF e com a quebra de linha final. Ele só grava o destino,
// e para se o destino já existir.
// Uso: node extrair-bloco.mjs <plano.md> <nome-do-bloco> <arquivo-de-destino>
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const [plano, nome, destino] = process.argv.slice(2);
if (!plano || !nome || !destino) {
  console.error("uso: node extrair-bloco.mjs <plano.md> <nome-do-bloco> <arquivo-de-destino>");
  process.exit(1);
}
if (existsSync(destino)) {
  console.log(`PARADO: ${destino} já existe`);
  process.exit(1);
}
const linhas = readFileSync(plano, "utf8").replace(/\r\n/g, "\n").split("\n");
const marca = `<!-- bloco: ${nome} -->`;
const onde = linhas.flatMap((l, i) => (l.trim() === marca ? [i] : []));
if (onde.length !== 1) {
  console.log(`PARADO: a marca "${marca}" aparece ${onde.length} vezes, e não 1`);
  process.exit(1);
}
const abre = linhas[onde[0] + 1] ?? "";
const cerca = /^(`{3,})/.exec(abre)?.[1];
if (!cerca) {
  console.log(`PARADO: a linha depois da marca não abre um bloco: ${abre}`);
  process.exit(1);
}
const fim = linhas.findIndex((l, i) => i > onde[0] + 1 && l === cerca);
if (fim < 0) {
  console.log(`PARADO: o bloco de "${nome}" não fecha`);
  process.exit(1);
}
writeFileSync(destino, `${linhas.slice(onde[0] + 2, fim).join("\n")}\n`, "utf8");
console.log(`GRAVADO: ${destino} (${fim - onde[0] - 2} linhas, do bloco "${nome}")`);
```

<!-- bloco: ../ensaio/varrer-texto.mjs -->
```js
// A varredura de texto antes de cada commit (COMECE-AQUI.md:191). Só lê.
// Para cada arquivo dado, acusa:
//   - caractere de controle (U+0000-U+0008, U+000B, U+000C, U+000E-U+001F, U+007F), com a linha e o código;
//   - fim de linha misturado (CRLF e LF soltos no mesmo arquivo);
//   - CR sozinho (sem LF depois);
//   - BOM no começo.
// Imprime "limpo" ou os problemas de cada arquivo, e sai com 1 se houver qualquer problema.
// Uso: node varrer-texto.mjs <arquivo> [<arquivo> ...]
import { readFileSync } from "node:fs";

const arquivos = process.argv.slice(2);
if (!arquivos.length) {
  console.error("uso: node varrer-texto.mjs <arquivo> [<arquivo> ...]");
  process.exit(1);
}
let problemas = 0;
for (const arquivo of arquivos) {
  const texto = readFileSync(arquivo, "utf8");
  const achados = [];
  if (texto.charCodeAt(0) === 0xfeff) achados.push("BOM no começo");
  const crlf = (texto.match(/\r\n/g) ?? []).length;
  const lf = (texto.match(/(?<!\r)\n/g) ?? []).length;
  const crSozinho = (texto.match(/\r(?!\n)/g) ?? []).length;
  if (crlf && lf) achados.push(`fim de linha misturado: ${crlf} CRLF e ${lf} LF`);
  if (crSozinho) achados.push(`${crSozinho} CR sozinho`);
  texto.split("\n").forEach((linha, i) => {
    for (const ch of linha.replace(/\r$/, "")) {
      const c = ch.charCodeAt(0);
      if ((c < 0x20 && c !== 0x09) || c === 0x7f) achados.push(`linha ${i + 1}: controle U+${c.toString(16).padStart(4, "0").toUpperCase()}`);
    }
  });
  const fim = crlf ? "CRLF" : "LF";
  if (achados.length) {
    problemas += achados.length;
    console.log(`PROBLEMA ${arquivo} (${fim}):`);
    for (const a of achados) console.log(`  ${a}`);
  } else {
    console.log(`limpo ${arquivo} (${fim})`);
  }
}
process.exit(problemas ? 1 : 0);
```

<!-- bloco: aplicar-emenda.mjs -->
```js
// A emenda de 2/12 do menu (docs/specs/2026-12-01-menu-do-celular.md, "A emenda de 2/12"): aplica UM passo na cópia
// dada. É o aplicar-menu.mjs de 1/12 (bc369b6f…), com os passos da emenda:
//   fase3: a barra de rolagem fina (app/globals.css, app/app-shell.tsx e app/account-switcher.tsx);
//   f4-teste: o caso novo do item aceso (tests/bonus-menu-ativo.test.ts), que cai sem o item;
//   f4-item: o ícone, o item no menu e o comentário da regra dos nomes (app/icons.tsx e app/app-shell.tsx);
//   f4-regra: a regra do item aceso (lib/bonus/menu-ativo.ts);
//   mut-sem-regra e mut-sem-segmento: as duas mutações da regra, sobre o commit da fase 4 (desfeitas com git restore).
// Cada troca é de LINHAS INTEIRAS e exatas, que têm de aparecer uma vez só no arquivo. Se uma troca não casa, o
// roteiro PARA antes de gravar qualquer arquivo. O fim de linha do arquivo (CRLF na cópia do Windows, LF no
// repositório) é medido e mantido; um arquivo com fim de linha misturado ou com CR sozinho faz parar.
// Uso: node aplicar-emenda.mjs <raiz-da-copia> <fase3|f4-teste|f4-item|f4-regra|mut-sem-regra|mut-sem-segmento>
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const [raiz, passo] = process.argv.slice(2);

const REGRA_ATIVO = [
  "  const naPaginaDoBaixar = BAIXAR_PELO_LINK.test(pathname);",
  '  if (href === "/publicar/baixar") return naPaginaDoBaixar;',
  "  if (naPaginaDoBaixar) return false;",
];
const CARROSSEL_ATIVO = '  if (CARROSSEL_DE_BONUS.test(pathname)) return href === "/carrosseis";';
const BAIXAR_COM_SEGMENTO = "const BAIXAR_PELO_LINK = /^\\/publicar\\/baixar(\\/|$)/;";

const PASSOS = {
  fase3: [
    {
      arquivo: "app/globals.css",
      antes: ["@utility titulo {", "  font-family: var(--font-titulo);", '  font-variation-settings: "wdth" 112;', "}"],
      depois: [
        "@utility titulo {",
        "  font-family: var(--font-titulo);",
        '  font-variation-settings: "wdth" 112;',
        "}",
        "",
        "/* A BARRA DE ROLAGEM FINA E APAGADA (a emenda de 2/12 de",
        "   docs/specs/2026-12-01-menu-do-celular.md): o menu passou a rolar, e a barra",
        "   clássica do Chrome no Windows, cinza, larga e com setas, aparecia nele com a",
        "   janela baixa.",
        "",
        "   SÓ NO COMPUTADOR (`hover: hover` e `pointer: fine`): numa tela de toque, fica",
        "   a barra do navegador (na emulação de celular, em 2/12, ela era fina e",
        "   sobreposta), e uma barra própria poderia ocupar a largura dos links.",
        "",
        "   VISÍVEL PARADA, MAIS FORTE COM O MOUSE EM CIMA: parada, a alça é o `quieto` a",
        "   60% (2,4:1 no claro e 3,4:1 no escuro, sobre a barra lateral); com o mouse em",
        "   cima da área que rola, o `quieto` cheio. O tema escuro é o `.dark`, como no",
        "   resto deste arquivo.",
        "",
        "   O FIREFOX lê o `scrollbar-color`, e não o `::-webkit-scrollbar`. No Chrome 121",
        "   ou mais novo, o `scrollbar-color` desliga o `::-webkit-scrollbar` (pela doc do",
        "   Chrome; a prova mede a largura), e por isso ele fica atrás do `@supports not`. */",
        "@utility rolagem-fina {",
        "  @media (hover: hover) and (pointer: fine) {",
        "    &::-webkit-scrollbar {",
        "      width: 6px;",
        "    }",
        "    &::-webkit-scrollbar-track {",
        "      background: transparent;",
        "    }",
        "    &::-webkit-scrollbar-thumb {",
        "      border-radius: 9999px;",
        "      background-color: color-mix(in oklab, var(--color-quieto) 60%, transparent);",
        "    }",
        "    &:hover::-webkit-scrollbar-thumb {",
        "      background-color: var(--color-quieto);",
        "    }",
        "    .dark &::-webkit-scrollbar-thumb {",
        "      background-color: color-mix(in oklab, var(--color-quieto-escuro) 60%, transparent);",
        "    }",
        "    .dark &:hover::-webkit-scrollbar-thumb {",
        "      background-color: var(--color-quieto-escuro);",
        "    }",
        "  }",
        "  @supports not selector(::-webkit-scrollbar) {",
        "    scrollbar-width: thin;",
        "    scrollbar-color: color-mix(in oklab, var(--color-quieto) 60%, transparent) transparent;",
        "    &:hover {",
        "      scrollbar-color: var(--color-quieto) transparent;",
        "    }",
        "    .dark & {",
        "      scrollbar-color: color-mix(in oklab, var(--color-quieto-escuro) 60%, transparent) transparent;",
        "    }",
        "    .dark &:hover {",
        "      scrollbar-color: var(--color-quieto-escuro) transparent;",
        "    }",
        "  }",
        "}",
      ],
    },
    {
      arquivo: "app/app-shell.tsx",
      antes: ['      <div className="min-h-0 flex-1 overflow-y-auto px-2 py-1">'],
      depois: ['      <div className="min-h-0 flex-1 overflow-y-auto px-2 py-1 rolagem-fina">'],
    },
    {
      arquivo: "app/account-switcher.tsx",
      antes: ['          <ul className="max-h-[min(16rem,calc(100dvh-15rem))] overflow-y-auto py-1">'],
      depois: ['          <ul className="max-h-[min(16rem,calc(100dvh-15rem))] overflow-y-auto py-1 rolagem-fina">'],
    },
  ],
  "f4-teste": [
    {
      arquivo: "tests/bonus-menu-ativo.test.ts",
      antes: [
        '  it("a lista, o novo carrossel e o avulso marcam Carrosséis", () => {',
        '    for (const p of ["/carrosseis", "/carrosseis/novo", `/carrosseis/${CARROSSEL}`]) expect(marcados(p)).toEqual(["/carrosseis"]);',
        "  });",
      ],
      depois: [
        '  it("a lista, o novo carrossel e o avulso marcam Carrosséis", () => {',
        '    for (const p of ["/carrosseis", "/carrosseis/novo", `/carrosseis/${CARROSSEL}`]) expect(marcados(p)).toEqual(["/carrosseis"]);',
        "  });",
        "",
        "  // O BAIXAR PELO LINK NO MENU (a emenda de 2/12 de docs/specs/2026-12-01-menu-do-celular.md): a página do baixar",
        "  // mora embaixo de Publicações, mas é do item dela. O segmento conta inteiro, como no carrossel de bônus.",
        '  it("a página do baixar marca só o Baixar pelo link, e o resto de Publicações continua em Publicações", () => {',
        '    expect(marcados("/publicar/baixar")).toEqual(["/publicar/baixar"]);',
        '    expect(marcados("/publicar/baixar/x")).toEqual(["/publicar/baixar"]);',
        '    for (const p of ["/publicar", "/publicar/novo", "/publicar/baixarX"]) expect(marcados(p)).toEqual(["/publicar"]);',
        "  });",
      ],
    },
  ],
  "f4-item": [
    {
      arquivo: "app/icons.tsx",
      antes: ['      <path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21" />', "    </Svg>", "  );", "}"],
      depois: [
        '      <path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21" />',
        "    </Svg>",
        "  );",
        "}",
        "",
        "export function IconBaixar({ className }: IconProps) {",
        "  return (",
        "    <Svg className={className}>",
        '      <path d="M12 15V3" />',
        '      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />',
        '      <path d="m7 10 5 5 5-5" />',
        "    </Svg>",
        "  );",
        "}",
      ],
    },
    {
      arquivo: "app/app-shell.tsx",
      antes: ["  IconPessoa,"],
      depois: ["  IconPessoa,", "  IconBaixar,"],
    },
    {
      arquivo: "app/app-shell.tsx",
      antes: [
        '      // "PUBLICAÇÕES" E NÃO "PUBLICAR", e a troca é de CATEGORIA e não de',
        "      // gosto: todos os outros oito itens desta barra nomeiam um LUGAR, e este",
        "      // era o único que nomeava uma AÇÃO. Item de navegação diz onde você está;",
        "      // botão diz o que acontece. O destino também mudou: era o formulário de",
        "      // compor, e passou a ser o calendário — ver o cabeçalho de",
        "      // `app/publicar/page.tsx`.",
        '      { href: "/publicar", label: "Publicações", icon: IconImage },',
      ],
      depois: [
        '      // "PUBLICAÇÕES" E NÃO "PUBLICAR", e a troca é de CATEGORIA e não de',
        "      // gosto: os itens desta barra nomeiam um LUGAR, e este era o único que",
        "      // nomeava uma AÇÃO. Item de navegação diz onde você está; botão diz o que",
        "      // acontece. O destino também mudou: era o formulário de compor, e passou a",
        "      // ser o calendário — ver o cabeçalho de `app/publicar/page.tsx`.",
        "      //",
        '      // A EXCEÇÃO É O "BAIXAR PELO LINK", logo abaixo (a emenda de 2/12 de',
        "      // docs/specs/2026-12-01-menu-do-celular.md): ele nomeia uma ação porque é o",
        "      // nome da página e do botão de Publicações, e o item diz onde a pessoa",
        "      // chega. Ele está no menu para a ferramenta ficar a um clique.",
        '      { href: "/publicar", label: "Publicações", icon: IconImage },',
        '      { href: "/publicar/baixar", label: "Baixar pelo link", icon: IconBaixar },',
      ],
    },
  ],
  "f4-regra": [
    {
      arquivo: "lib/bonus/menu-ativo.ts",
      antes: ['// era: "/" só na raiz, e os outros itens pelo começo do endereço.'],
      depois: [
        '// era: "/" só na raiz, e os outros itens pelo começo do endereço.',
        "//",
        "// O BAIXAR PELO LINK (a emenda de 2/12 de docs/specs/2026-12-01-menu-do-celular.md) mora embaixo de Publicações",
        "// (`/publicar/baixar`), mas tem item próprio no menu, e a página dele acende só esse item. O segmento conta inteiro,",
        "// como no carrossel: `/publicar/baixarX` continua em Publicações.",
      ],
    },
    {
      arquivo: "lib/bonus/menu-ativo.ts",
      antes: ["const CARROSSEL_DE_BONUS = /^\\/bonus\\/[^/]+\\/carrossel(\\/|$)/;"],
      depois: ["const CARROSSEL_DE_BONUS = /^\\/bonus\\/[^/]+\\/carrossel(\\/|$)/;", BAIXAR_COM_SEGMENTO],
    },
    {
      arquivo: "lib/bonus/menu-ativo.ts",
      antes: [CARROSSEL_ATIVO],
      depois: [CARROSSEL_ATIVO, ...REGRA_ATIVO],
    },
  ],
  "mut-sem-regra": [
    {
      arquivo: "lib/bonus/menu-ativo.ts",
      antes: [CARROSSEL_ATIVO, ...REGRA_ATIVO],
      depois: [CARROSSEL_ATIVO],
    },
  ],
  "mut-sem-segmento": [
    {
      arquivo: "lib/bonus/menu-ativo.ts",
      antes: [BAIXAR_COM_SEGMENTO],
      depois: ["const BAIXAR_PELO_LINK = /^\\/publicar\\/baixar/;"],
    },
  ],
};

function parar(msg) {
  console.log(`PARADO: ${msg}`);
  process.exit(1);
}

if (!raiz || !PASSOS[passo]) {
  console.log(`uso: node aplicar-emenda.mjs <raiz-da-copia> <${Object.keys(PASSOS).join("|")}>`);
  process.exit(1);
}

// As trocas de cada arquivo, na ordem.
const porArquivo = new Map();
for (const t of PASSOS[passo]) {
  if (!porArquivo.has(t.arquivo)) porArquivo.set(t.arquivo, []);
  porArquivo.get(t.arquivo).push(t);
}

// PRIMEIRO confere e monta tudo; só depois grava. Uma troca que não casa não deixa nenhum arquivo pela metade.
const gravar = [];
for (const [arquivo, trocas] of porArquivo) {
  const caminho = join(raiz, arquivo);
  const bruto = readFileSync(caminho, "utf8");
  const crlf = (bruto.match(/\r\n/g) ?? []).length;
  const lf = (bruto.match(/(?<!\r)\n/g) ?? []).length;
  if (crlf && lf) parar(`${arquivo}: fim de linha misturado (${crlf} CRLF e ${lf} LF)`);
  if (/\r(?!\n)/.test(bruto)) parar(`${arquivo}: CR sozinho`);
  const eol = crlf ? "\r\n" : "\n";
  let texto = bruto.replace(/\r\n/g, "\n");
  const linhasAntes = texto.split("\n").length;
  for (const t of trocas) {
    // As linhas inteiras: o "\n" antes e depois impede casar um pedaço do meio de outra linha.
    const antes = "\n" + t.antes.join("\n") + "\n";
    const vezes = texto.split(antes).length - 1;
    if (vezes !== 1) parar(`${arquivo}: as linhas de antes aparecem ${vezes} vez(es), e não 1: ${t.antes[0].trim()}`);
    // A troca por função: o texto novo tem "$", e um replace por texto trataria o "$" como padrão.
    texto = texto.replace(antes, () => "\n" + t.depois.join("\n") + "\n");
  }
  gravar.push({
    arquivo,
    caminho,
    saida: texto.split("\n").join(eol),
    linhasAntes,
    linhasDepois: texto.split("\n").length,
    fim: crlf ? "CRLF" : "LF",
  });
}
for (const g of gravar) {
  writeFileSync(g.caminho, g.saida, "utf8");
  console.log(`GRAVADO (${passo}): ${g.arquivo} (${g.linhasAntes} -> ${g.linhasDepois} linhas, fim de linha ${g.fim})`);
}
```

<!-- bloco: guarda-emenda.mjs -->
```js
// A emenda de 2/12 do menu (docs/specs/2026-12-01-menu-do-celular.md, "A emenda de 2/12"): a guarda do diff. Só lê.
// É a v3 da guarda-menu.mjs (a v2 é a 60ac203f…), agora contra a 990ae8c (as duas fases de 1/12, já no GitHub).
// O plano da emenda (docs/plans/2026-12-02-menu-barra-e-baixar.md) é ACEITO em toda fase e nunca exigido (no ensaio
// ele não existe; na execução, ele entra num commit próprio).
// Na cópia dada (a do ensaio ou a da execução), contra a 990ae8c, confere:
//   1. que só os caminhos previstos ATÉ a fase dada, e o plano, estão alterados ou novos (commitados ou não);
//   2. o tamanho da troca de cada arquivo previsto, pelo `git diff --numstat` contra a 990ae8c (contado nas trocas do
//      aplicar-emenda.mjs: a spec 231 0; o globals.css 54 0; na fase 3, 1 1 no app-shell.tsx e no
//      account-switcher.tsx; na fase 4, o app-shell.tsx passa a 12 6, e entram o icons.tsx 10 0, o menu-ativo.ts 8 0 e
//      o teste 8 0). Na fase em que um arquivo é previsto, ele TEM de ter mudado.
// Uso: node guarda-emenda.mjs <raiz-da-copia> <spec|fase3|fase4>   (sai com 0 se tudo está dentro; com 1 e o que está fora)
import { execFileSync } from "node:child_process";

const [raiz, fase] = process.argv.slice(2);
const BASE = "990ae8c8deace973e9f564d672d0f46a49232801";
const PLANO = "docs/plans/2026-12-02-menu-barra-e-baixar.md";
const SPEC = { "docs/specs/2026-12-01-menu-do-celular.md": "231 0" };
const FASE3 = {
  ...SPEC,
  "app/globals.css": "54 0",
  "app/app-shell.tsx": "1 1",
  "app/account-switcher.tsx": "1 1",
};
const POR_FASE = {
  spec: SPEC,
  fase3: FASE3,
  fase4: {
    ...FASE3,
    "app/app-shell.tsx": "12 6",
    "app/icons.tsx": "10 0",
    "lib/bonus/menu-ativo.ts": "8 0",
    "tests/bonus-menu-ativo.test.ts": "8 0",
  },
};
if (!raiz || !POR_FASE[fase]) {
  console.log("uso: node guarda-emenda.mjs <raiz-da-copia> <spec|fase3|fase4>");
  process.exit(1);
}
const PREVISTOS = POR_FASE[fase];

const git = (...args) => execFileSync("git", args, { cwd: raiz, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
let fora = 0;
const acusar = (texto) => {
  console.log(texto);
  fora = 1;
};

// 1. Os caminhos. --no-renames (achado 286): com a detecção de renome, um arquivo movido mostraria só o destino.
const mudados = [
  ...new Set(
    [
      ...git("diff", "--no-renames", "--name-only", BASE).split("\n"),
      ...git("ls-files", "--others", "--exclude-standard").split("\n"),
    ].filter(Boolean)
  ),
].sort();
if (!mudados.length) console.log("(nada mudou)");
for (const p of mudados) {
  if (p in PREVISTOS || p === PLANO) console.log(`dentro: ${p}`);
  else acusar(`FORA DA SPEC: ${p}`);
}

// 2. O tamanho das trocas, contra a base (o diff da árvore, com o que estiver commitado ou não).
for (const [p, esperado] of Object.entries(PREVISTOS)) {
  if (!mudados.includes(p)) {
    acusar(`NÃO MUDOU, e devia: ${p}`);
    continue;
  }
  const medido = git("diff", "--no-renames", "--numstat", BASE, "--", p).trim().split("\t").slice(0, 2).join(" ");
  if (medido === esperado) console.log(`tamanho: ${p} ${medido}`);
  else acusar(`TAMANHO FORA: ${p} tem ${medido}, e o previsto é ${esperado}`);
}

console.log(fora ? `guarda (${fase}): FORA` : `guarda (${fase}): só o previsto`);
process.exit(fora);
```

<!-- bloco: conferir-barra.mjs -->
```js
// A emenda de 2/12 do menu (docs/specs/2026-12-01-menu-do-celular.md, "A emenda de 2/12"): a barra de rolagem fina
// no CSS do build. Só lê. É o irmão do conferir-css.mjs de 1/12 (bd20dbbf…), que acha os .css do mesmo jeito.
//   - Acha os .css por toda a pasta .next/static (o 426) e exige 1 ou mais: sem CSS lido, tudo seria verde falso.
//   - Separa os blocos do @media (hover: hover) and (pointer: fine) e do @supports not selector(::-webkit-scrollbar),
//     contando as chaves, e lê as regras de dentro de cada um (seletor e declarações, sem os espaços).
//   - No @media: a barra com 6px, o trilho transparente, a alça com o quieto a 60% e o raio cheio, o quieto cheio com
//     o mouse em cima, e o mesmo no .dark com o quieto-escuro.
//   - No @supports (o Firefox): o scrollbar-width thin e o scrollbar-color com as mesmas cores, nos dois temas.
//   - FORA do @media, nenhuma regra .rolagem-fina com ::-webkit-scrollbar: numa tela de toque a barra fica a do
//     navegador.
//   - As variáveis --color-quieto e --color-quieto-escuro definidas.
// O "transparent" pode sair como "#0000" do minificador, e as duas formas valem. O CSS do build NÃO prova que o código
// usa a classe (o 428: o Tailwind lê os docs/): isso fica com a guarda do diff e com a medida na prévia.
// A v2 (2/12, depois do V do ensaio): o minificador escreveu o trilho como `background:0 0` (o atalho com a posição em
// 0 0 e o resto no inicial, que tem o background-color transparente). Sem os espaços, vira "background:00", e essa
// forma passa a valer também, só ela. E o minificador pôs um fallback em hex com alfa (0x99 = 60%) antes de cada
// color-mix, que é a cor de um navegador sem color-mix: a v2 confere os quatro fallbacks.
// Uso: node conferir-barra.mjs <raiz-da-copia>   (sai com 0 se tudo é o esperado; com 1 se não)
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";

const [raiz] = process.argv.slice(2);
if (!raiz) {
  console.log("uso: node conferir-barra.mjs <raiz-da-copia>");
  process.exit(1);
}

const pasta = join(raiz, ".next", "static");
const arquivos = [];
const andar = (dir) => {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) andar(p);
    else if (e.name.endsWith(".css")) arquivos.push(p);
  }
};
andar(pasta);
console.log(`arquivos .css em .next/static: ${arquivos.length}`);
for (const a of arquivos) console.log(`  ${relative(raiz, a).replace(/\\/g, "/")}`);
if (!arquivos.length) {
  console.log("PARADO: nenhum .css achado; a conferência não leu nada");
  process.exit(1);
}
const css = arquivos.map((a) => readFileSync(a, "utf8")).join("\n");

// O conteúdo de cada bloco que começa no cabeçalho dado, contando as chaves.
function blocos(cabecalho) {
  const achados = [];
  for (const m of css.matchAll(cabecalho)) {
    const inicio = m.index + m[0].length;
    let nivel = 1;
    let i = inicio;
    while (i < css.length && nivel > 0) {
      if (css[i] === "{") nivel++;
      else if (css[i] === "}") nivel--;
      i++;
    }
    achados.push({ cabecalho: m[0], conteudo: css.slice(inicio, i - 1) });
  }
  return achados;
}

// As regras simples de um bloco (sem chaves dentro): seletor -> declarações, sem os espaços.
function regras(conteudo) {
  const mapa = new Map();
  for (const m of conteudo.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    for (const sel of m[1].split(",").map((s) => s.trim())) {
      const corpo = m[2].replace(/\s+/g, "");
      mapa.set(sel, (mapa.get(sel) ?? "") + corpo + ";");
    }
  }
  return mapa;
}

const MEDIA = /@media\s*\(\s*hover\s*:\s*hover\s*\)\s*and\s*\(\s*pointer\s*:\s*fine\s*\)\s*\{/g;
const SUPPORTS = /@supports\s+not\s*\(?\s*selector\(\s*::-webkit-scrollbar\s*\)\s*\)?\s*\{/g;

const media = blocos(MEDIA).filter((b) => b.conteudo.includes("rolagem-fina"));
const supports = blocos(SUPPORTS).filter((b) => b.conteudo.includes("rolagem-fina"));
console.log(`blocos @media (hover: hover) and (pointer: fine) com a rolagem-fina: ${media.length}`);
for (const b of media) console.log(`  ${b.cabecalho}${b.conteudo}}`);
console.log(`blocos @supports not selector(::-webkit-scrollbar) com a rolagem-fina: ${supports.length}`);
for (const b of supports) console.log(`  ${b.cabecalho}${b.conteudo}}`);

const naMedia = regras(media.map((b) => b.conteudo).join(""));
const noSupports = regras(supports.map((b) => b.conteudo).join(""));

const TRANSP = "(?:transparent|#0000)";
const mix = (v) => `color-mix\\(inoklab,var\\(--color-${v}\\)60%,${TRANSP}\\)`;
const CONFERIR = [
  [naMedia, ".rolagem-fina::-webkit-scrollbar", ["width:6px"]],
  [naMedia, ".rolagem-fina::-webkit-scrollbar-track", [`(?:background(?:-color)?:${TRANSP}|background:00)`]],
  [
    naMedia,
    ".rolagem-fina::-webkit-scrollbar-thumb",
    ["border-radius:9999px", "background-color:#6b686299", `background-color:${mix("quieto")}`],
  ],
  [naMedia, ".rolagem-fina:hover::-webkit-scrollbar-thumb", ["background-color:var\\(--color-quieto\\)"]],
  [naMedia, ".dark .rolagem-fina::-webkit-scrollbar-thumb", ["background-color:#a3a09a99", `background-color:${mix("quieto-escuro")}`]],
  [naMedia, ".dark .rolagem-fina:hover::-webkit-scrollbar-thumb", ["background-color:var\\(--color-quieto-escuro\\)"]],
  [
    noSupports,
    ".rolagem-fina",
    ["scrollbar-width:thin", `scrollbar-color:#6b686299${TRANSP}`, `scrollbar-color:${mix("quieto")}${TRANSP}`],
  ],
  [noSupports, ".rolagem-fina:hover", [`scrollbar-color:var\\(--color-quieto\\)${TRANSP}`]],
  [noSupports, ".dark .rolagem-fina", [`scrollbar-color:#a3a09a99${TRANSP}`, `scrollbar-color:${mix("quieto-escuro")}${TRANSP}`]],
  [noSupports, ".dark .rolagem-fina:hover", [`scrollbar-color:var\\(--color-quieto-escuro\\)${TRANSP}`]],
];

let falhas = 0;
const ver = (ok, texto) => {
  console.log(`${ok ? "ok" : "FALHOU"}: ${texto}`);
  if (!ok) falhas++;
};
ver(media.length >= 1, "há o bloco @media (hover: hover) and (pointer: fine) com a rolagem-fina");
ver(supports.length >= 1, "há o bloco @supports not selector(::-webkit-scrollbar) com a rolagem-fina");
for (const [mapa, sel, decls] of CONFERIR) {
  const corpo = mapa.get(sel);
  const onde = mapa === naMedia ? "@media" : "@supports";
  if (corpo === undefined) {
    ver(false, `${onde} ${sel}: a regra não existe`);
    continue;
  }
  for (const d of decls) ver(new RegExp(`(?:^|;)${d}(?:;|$)`).test(corpo), `${onde} ${sel} { ${d.replace(/\\/g, "")} } em "${corpo}"`);
}

// Fora do @media, nenhuma regra da rolagem-fina com ::-webkit-scrollbar.
const total = [...css.matchAll(/\.rolagem-fina[^{},]*::-webkit-scrollbar/g)].length;
const dentro = media.reduce((n, b) => n + [...b.conteudo.matchAll(/\.rolagem-fina[^{},]*::-webkit-scrollbar/g)].length, 0);
ver(total === dentro && total > 0, `as regras da rolagem-fina com ::-webkit-scrollbar estão todas no @media (${dentro} de ${total})`);

// As variáveis.
for (const [nome, valor] of [["--color-quieto", "#6b6862"], ["--color-quieto-escuro", "#a3a09a"]]) {
  ver(new RegExp(`${nome}:\\s*${valor}`, "i").test(css), `a variável ${nome} definida como ${valor}`);
}

console.log(falhas ? `CSS da barra: ${falhas} falha(s)` : "CSS da barra: como esperado");
process.exit(falhas ? 1 : 0);
```
