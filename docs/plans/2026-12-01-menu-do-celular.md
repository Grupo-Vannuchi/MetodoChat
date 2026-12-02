# O menu do celular: o plano

**Nascido em:** 1/12/2026, sobre o ramo `menu-celular`, na `b9b2b35` (a spec, sobre a `main` em `8db45bf`). A spec é
`docs/specs/2026-12-01-menu-do-celular.md`, no sha256 `ed2651139a4906026102e95e8b3c0fa8217eafdae0c1b23a9a7bb342b1a7e1da`,
aprovada pelo Victor em 1/12 ("Aprovo, pode seguir").

**O que o Victor decidiu pela caixa, em 1/12** (a spec traz cada decisão):
- "Só medir o menu e os botões": a medida na produção, com a tela de celular emulada, que achou o 386 e o 393;
- "Fazer no celular depois" e "Primeiro o menu do celular": este conserto passa à frente do baixar de outras contas;
- "Só a lista rola, o pé fixo": o desenho;
- "Pode enviar": o ramo `menu-celular`, só com a spec, no GitHub.

**O ensaio (1/12):** feito na cópia `e` (`git worktree add --detach` na `b9b2b35`, com `npm ci` próprio e `.env.local`
vazio), bloco a bloco, com o "pode" da auditoria em cada um, no ramo `ensaio-menu`. Os dois commits do ensaio, e o
patch-id de cada um, que a execução tem de repetir:

| Commit do ensaio | O que é | patch-id |
|---|---|---|
| `7bb3b93` | F1: o menu rola por dentro, e a lista de contas ganha um teto | `73b7b9fca07a47c5f20a8bf5fb4120fbaaedca49` |
| `7904c96` | F2: os dois botões do cabeçalho de Publicações com 44 px no celular | `716cf0ef69c514581ec9d1b6caefc711686f77b5` |

A spec já está no ramo (a `b9b2b35`, também no GitHub). O plano entra num commit próprio, logo depois dela, e não tem
par no ensaio: o patch-id dele é medido na aplicação do zero pela auditoria.

---

## O que o ensaio mediu

- **Nenhum teste novo**, como a spec diz: o layout não se mede no jsdom (`docs/specs/2026-11-24-celular-onda-1.md:382`),
  e um teste que lesse a classe seria um eco do código. Por isso, as fases não têm o vermelho de antes do código. A
  contraprova de cada parte é a da spec: a medida de 1/12 na produção (partes 1 e 3) e a conta do pior caso na prova da
  prévia (parte 2).
- **O CSS do build (E1 e V):**
  - os `.css` saem em `.next/static/chunks/` (2 arquivos), e não em `.next/static/css/`, como a spec pensava (o 426);
  - o Lightning CSS escreve a declaração nova como `max-height:min(16rem,100dvh - 15rem)`, sem o `calc` e COM os
    espaços. Ela é válida, e a forma quebrada (sem os espaços) deu 0 (o 422 e o 425);
  - a ausência da regra nova no "antes" não se mede: o Tailwind 4 lê os `.md` de `docs/`, e a spec cita a classe
    (`docs/specs/2026-12-01-menu-do-celular.md:71`). O CSS do build só prova que a declaração gerada é válida, e não
    que o código usa a classe (o 428). Que o código a usa, provam a guarda do diff e, na tela, o
    `getComputedStyle(ul).maxHeight` da prova na prévia.
- **A F1:** o typecheck e o lint com 0; a tela com 38 arquivos e 366 casos (iguais aos da `main`); os 4 arquivos que
  montam o `AppShell`, com 15 casos, todos passando (medidos um por um pela auditoria, com o `--reporter=verbose`); e
  os 3 puros que leem a casca como texto (o `bonus-menu-ativo`, o `bonus-avulso-paginas` e a `escala`), com 49 casos.
- **A F2:** o typecheck e o lint com 0.
- **O verify** (no fim da F2): 0, com os puros em 169 arquivos e 3 980 casos, a tela em 38 e 366, os "VAZAMENTOS: 0", a
  "MIGRAÇÃO PULADA" com o "VERCEL_ENV: ausente" e o build.
- **A integração** (no fim da F2, com o banco de teste): 80 arquivos, "1022 passed | 8 skipped (1030)", nenhuma falha.
- **A guarda do ramo:** 3 arquivos, 10 linhas postas e 4 tiradas.

## Os achados do ensaio (1/12)

| Achado | Classe | O que é |
|---|---|---|
| 425 | ANOTAR | a conferência do CSS do build aceita as duas formas da declaração, com e sem o `calc`; o minificador escolhe |
| 426 | CORRIGIR (corrigido no ensaio) | os `.css` do build estão em `.next/static/chunks/`; a conferência anda por toda a `.next/static` e exige 1 ou mais |
| 427 | ANOTAR | o `cross-spawn` 7.0.6, do `eslint`, tem um aviso crítico de injeção de comando no Windows; é só de desenvolvimento, e o conserto vai a um PR próprio de dependência, junto do 325 |
| 428 | ANOTAR | o Tailwind 4 lê os `.md` de `docs/`; o CSS do build não prova que o código usa uma classe citada numa spec |

E, sem número: o grep das contagens do verify não casa por causa das cores ANSI (o mesmo do 396); o plano tira as
cores. O grep dos 4 arquivos que montam o `AppShell` não imprime nada com o repórter padrão do vitest; o plano roda os
4 com o `--reporter=verbose`.

## O que fica aberto, fora desta entrega

- **O nome do login com o Sair (32 px) e o tema (36 px),** no pé do menu, abaixo de 44 no celular: a onda 2 do celular.
- **Os outros `btnPrimary` e `btnSecondary` do app,** com 42 px.
- **A gaveta não fecha depois da troca de conta** (o `AccountSwitcher` não recebe o `onNavigate`): já era assim.
- **No celular deitado,** a lista de links fica com uns 115 px. Ela rola, e todos os links continuam alcançáveis.
- **A prova no celular de verdade** (a caixa de 1/12): os 3 pontos do baixar pelo link e os 3 passos do 424 (abrir o
  menu, ver a troca de conta inteira e abrir a lista de contas, sem tocar em nenhuma).
- **O 427** (o `cross-spawn`), **o 428** (o `@source not "../docs";`, se um dia valer a pena) e **o 410** (o
  `IgTimeoutError` no cache do post): na fila.
- **O 325, o 347 e o 363:** como estavam.

## Restrições globais

- **Os caminhos.** Todo bloco de comandos começa definindo:
  - `S`, o scratchpad desta sessão: `C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/34acda5a-edea-4edc-a008-86f151875788/scratchpad`;
  - `K`, a pasta dos roteiros desta entrega: `$S/menu`;
  - `P`, este plano: `$K/plano.md`, o arquivo que a auditoria leu (no Passo 2, ele é copiado para
    `docs/plans/2026-12-01-menu-do-celular.md`);
  - `C`, a cópia da execução: a `m` (`$S/m`), que já existe, no ramo `menu-celular`, porque um ramo só fica numa cópia
    por vez.
  - A auditoria, ao aplicar o plano do zero, troca `C` e `K` pelos caminhos dela.
- **O ramo:** `menu-celular`, na `b9b2b35`, igual ao do GitHub até o push. Nunca commitar nem empurrar na `main`. Todo
  commit vem depois de `test "$(git branch --show-current)" = menu-celular &&`.
- **O autor** é o do git da máquina (Victor Souza, com o e-mail noreply do GitHub). Sem `--author`, sem rodapé de IA
  (a seção 6 do `COMECE-AQUI.md`), e nunca `git config` numa worktree.
- **`git add` com o caminho de cada arquivo.** Nunca `-A` nem `.`.
- **Antes de cada commit,** o `ensaio/varrer-texto.mjs` nos arquivos da fase, todos "limpo". O commit é um comando à
  parte, rodado depois de ler a saída dos testes.
- **A guarda do diff** (`guarda-menu.mjs`, a v2, que aceita o plano) roda no fim de cada passo e sai com 0.
- **A regra de divergência:** se o blob, o patch-id, a guarda, a varredura ou uma contagem não baterem com o plano,
  pare. Não ajuste nada: mande a saída inteira à auditoria e espere.
- **Nenhum roteiro roda sem o "pode" da auditoria**, nem para testar. Um bloco que a ferramenta levar para segundo
  plano não roda de novo: espere o aviso de término e mande a saída inteira (o 362).
- **A trava do banco** (os achados 351 e 371): antes de cada suíte, do build, do verify e da integração, a linha que
  procura uma variável com URL de banco pelo VALOR, e não só pelo nome:
  `node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1`
- **`npx --no-install`** sempre (o 372). O `npm` só roda como está escrito aqui.
- **Os registros com cor:** as contagens se leem sem os códigos ANSI (`sed 's/\x1b\[[0-9;]*m//g'`).
- **O DEV não usa credencial nem o banco de produção.** Esta máquina não tem `.env.local` (medido em 27/11). As únicas
  leituras do DEV na produção são os GETs públicos e sem cookie do Envio 6 (o 357), e a medida na prévia, só lendo, no
  Chrome do Victor. A leitura do deploy e da prévia pelo conector da Vercel é da auditoria, só com ferramentas de
  leitura.
- **No corpo do PR e no repositório,** nenhuma arroba solta, nem e-mail, nem conta, nem dado de cliente: o
  repositório é público.
- **O fim de linha.** A cópia da execução, a `m`, nasceu em LF, pelo `-c core.autocrlf=false -c core.eol=lf` do
  commit da spec (o `COMECE-AQUI.md:122`), e fica em LF: nenhum passo deste plano reescreve os arquivos dela pelo git.
  A cópia do ensaio, a `e`, estava em CRLF. O `aplicar-menu.mjs` mantém o fim de linha que cada arquivo tem, e o
  `git hash-object` normaliza, então o blob sai igual ao do ensaio nos dois casos (e também na cópia da auditoria,
  qualquer que seja o fim de linha dela).

## Mapa dos arquivos

| Arquivo | Passo | O que é |
|---|---|---|
| `docs/plans/2026-12-01-menu-do-celular.md` | Passo 2 | este plano (novo) |
| `app/app-shell.tsx` e `app/account-switcher.tsx` | F1 | o meio da barra que rola (`:234`) e o teto da lista de contas (`:74`), cada um com 3 linhas de comentário |
| `app/publicar/page.tsx` | F2 | o `min-h-11 sm:min-h-[auto]` nos dois Link do cabeçalho (`:339` e `:342`) |

E mais nenhum: a guarda do diff confere isso.

---

## Antes da execução: a caixa do Victor

Depois de a auditoria aplicar este plano do zero e os patch-ids baterem, a caixa do "Li, pode executar" vai ao Victor
com o essencial dentro:
- o que este PR faz: no menu do celular e do computador, só a lista de páginas rola, e a troca de conta, o login com o
  Sair e o tema ficam sempre fixos embaixo; a lista de contas sempre cabe na tela; e os botões "Baixar pelo link" e
  "Criar post" ganham o tamanho do dedo no celular;
- **o que mudou desde a spec**, uma linha cada:
  1. cada uma das duas linhas trocadas na F1 ganha 3 linhas de comentário no código, com o porquê e a spec;
  2. a conferência do CSS do build só prova que a regra gerada é válida (o 428), e a prova de verdade fica com a medida
     na prévia;
- **o lembrete do e-mail privado** (o 333): no merge, o "Keep my email addresses private" do GitHub tem de estar
  ligado;
- **a primeira hora** (o 361): o merge acontece com tempo para a leitura de +50 minutos, ou fica para o dia seguinte.

Depois da caixa, a hora mandada à auditoria e o "pode" dela.

## Passo 0: os roteiros

Os roteiros vêm dos blocos do apêndice A. O primeiro, o `extrair-bloco.mjs`, é criado a partir do bloco dele por
qualquer meio e conferido pelo sha256; os outros saem do plano por ele (a pasta `ensaio` é criada antes). Na pasta do
DEV eles já existem, e só se confere o sha256.

| Roteiro | sha256 |
|---|---|
| `extrair-bloco.mjs` | `8585d040e92f75b0c9f05fa2491cd9a34c7066bac48c4389f6466a6ce307f52a` |
| `guarda-menu.mjs` | `60ac203f1c1bccf8e29042d51ca21ea093208831c4944e065632269323a54718` |
| `ensaio/varrer-texto.mjs` | `2e5f91e9083f4873102269ec596fe2c62f97cc47d00a310f29898f08173c9a85` |
| `ensaio/aplicar-menu.mjs` | `bc369b6f92f54d0a5c65e6175ae8fae2fadef6a660f92f20dd59a1cf00ada233` |
| `ensaio/conferir-css.mjs` | `bd20dbbfaba12ab0f2eddbaaba61ff2b0318c01a18a1d1e378ac8a3c2cd82cdf` |

```bash
S="C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/34acda5a-edea-4edc-a008-86f151875788/scratchpad"
K="$S/menu"
( cd "$K" && sha256sum extrair-bloco.mjs guarda-menu.mjs ensaio/varrer-texto.mjs ensaio/aplicar-menu.mjs ensaio/conferir-css.mjs )
for f in extrair-bloco.mjs guarda-menu.mjs ensaio/varrer-texto.mjs ensaio/aplicar-menu.mjs ensaio/conferir-css.mjs; do node --check "$K/$f" || { echo "a sintaxe de $f falhou: pare"; exit 1; }; done
echo "sintaxe dos cinco roteiros: ok"
```

Esperado: os cinco sha256 da tabela e "sintaxe dos cinco roteiros: ok".

## Passo 1: a cópia da execução, no ramo `menu-celular`

A cópia `m` já existe, no ramo, sem `npm ci` (ela fez o commit e o push da spec em 1/12). Ela ganha o `.env.local`
vazio e o `npm ci`.

```bash
R="C:/Users/Usuario/varandas/MetodoChat"
S="C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/34acda5a-edea-4edc-a008-86f151875788/scratchpad"
K="$S/menu"
C="$S/m"
BASE=b9b2b358d0091f11a585efda3179ee76c927e5f2
MAIN=8db45bf540fed01d005bfb0fa88b2be5b9a50e23
cd "$R" || exit 1
git fetch origin
test "$(git rev-parse origin/main)" = "$MAIN" || { echo "a main mudou: pare"; exit 1; }
test "$(git rev-parse origin/menu-celular)" = "$BASE" || { echo "o ramo no GitHub não está na b9b2b35: pare"; exit 1; }
test "$(git config user.email | sed 's/.*@//')" = users.noreply.github.com || { echo "o e-mail do git não é o noreply: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
cd "$C" || exit 1
test "$(git branch --show-current)" = menu-celular || { echo "a cópia não está no ramo menu-celular: pare"; exit 1; }
test "$(git rev-parse HEAD)" = "$BASE" || { echo "a cópia não está na b9b2b35: pare"; exit 1; }
test -z "$(git status --porcelain -uall)" || { echo "a cópia não está limpa: pare"; exit 1; }
test ! -e node_modules || { echo "a cópia já tem node_modules: pare"; exit 1; }
for f in .env*; do if [ -e "$f" ]; then echo "PARADO: $f existe na cópia"; exit 1; fi; done
: > .env.local
npm ci > "$K/exec-npm-ci.log" 2>&1 || { tail -20 "$K/exec-npm-ci.log"; echo "o npm ci falhou: pare"; exit 1; }
grep -E "added|vulnerab" "$K/exec-npm-ci.log"
echo "npm ci: ok"
echo "o maior caminho da cópia: $(find "$C" | awk '{ print length }' | sort -n | tail -1) caracteres"
git status --porcelain -uall; echo "(status acima; vazio = limpo)"
node -p "'instalado: next ' + require('./node_modules/next/package.json').version + ' | tailwindcss ' + require('./node_modules/tailwindcss/package.json').version"
node "$K/guarda-menu.mjs" "$C" plano; echo "guarda: $?"
```

Esperado: "nenhuma variável com URL de banco"; o "added 473 packages" e as "8 vulnerabilities (7 moderate, 1
critical)" (o 325 e o 427, só de desenvolvimento); "npm ci: ok"; o maior caminho com no máximo 259 caracteres (senão,
avise antes de seguir: a limpeza vai precisar mover a pasta); o status vazio (o `.env.local` está no `.gitignore`);
"instalado: next 16.4.6 | tailwindcss 4.3.3"; a guarda com "(nada mudou)", "guarda (plano): só o previsto" e 0.

## Passo 2: este plano, num commit próprio

```bash
S="C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/34acda5a-edea-4edc-a008-86f151875788/scratchpad"
K="$S/menu"
C="$S/m"
cd "$C" || exit 1
test "$(git branch --show-current)" = menu-celular || { echo "não é o ramo da execução: pare"; exit 1; }
test ! -e docs/plans/2026-12-01-menu-do-celular.md || { echo "o plano já existe na cópia: pare"; exit 1; }
cp "$K/plano.md" docs/plans/2026-12-01-menu-do-celular.md
cmp "$K/plano.md" docs/plans/2026-12-01-menu-do-celular.md && sha256sum docs/plans/2026-12-01-menu-do-celular.md
node "$K/ensaio/varrer-texto.mjs" docs/plans/2026-12-01-menu-do-celular.md
node "$K/guarda-menu.mjs" "$C" plano; echo "guarda: $?"
```

Esperado: o sha256 que a auditoria leu; "limpo … (LF)"; a guarda com o "dentro" do plano, "guarda (plano): só o
previsto" e 0. Depois, à parte:

```bash
cd "C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/34acda5a-edea-4edc-a008-86f151875788/scratchpad/m" || exit 1
test "$(git branch --show-current)" = menu-celular && git add docs/plans/2026-12-01-menu-do-celular.md && git commit -m "O plano do conserto do menu do celular: o ensaio, as duas fases e a prova na prévia"
git show HEAD | git patch-id --stable
```

Esperado: um patch-id, comparado com o da aplicação do zero.

## F1: o menu (o commit que repete o `7bb3b93`)

O `ensaio/aplicar-menu.mjs`, no modo `fase1`, troca a linha do `div` dos links (`app/app-shell.tsx:234`) e a do `ul`
das contas (`app/account-switcher.tsx:74`), cada uma com 3 linhas de comentário antes. O diff, tirado do ensaio:

```diff
diff --git a/app/account-switcher.tsx b/app/account-switcher.tsx
index cef6273..76ed954 100644
--- a/app/account-switcher.tsx
+++ b/app/account-switcher.tsx
@@ -71,7 +71,10 @@ export default function AccountSwitcher({
     <div className="relative">
       {open && (
         <div className="absolute bottom-full left-0 right-0 mb-2 overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-lg dark:border-zinc-800 dark:bg-zinc-900">
-          <ul className="max-h-64 overflow-y-auto py-1">
+          {/* O TETO DA LISTA (docs/specs/2026-12-01-menu-do-celular.md): ela abre para cima, e o pé do
+              menu fica fixo embaixo, então nada rola para mostrar o que passar do topo da tela. Os 15rem
+              cobrem o seletor até o fim da tela (174 px), o mb-2, o Conectar com as bordas e 8 px de folga. */}
+          <ul className="max-h-[min(16rem,calc(100dvh-15rem))] overflow-y-auto py-1">
             {accounts.map((a) => (
               <li key={a.ig_user_id}>
                 {/* Botão comum + transição: o menu fecha e o seletor já mostra
diff --git a/app/app-shell.tsx b/app/app-shell.tsx
index e294fd8..a2e26cd 100644
--- a/app/app-shell.tsx
+++ b/app/app-shell.tsx
@@ -231,7 +231,10 @@ function SidebarBody({
   return (
     <div className="flex h-full flex-col gap-6 py-5">
       <Brand />
-      <div className="flex-1 px-2">
+      {/* O MEIO ROLA, E O PÉ FICA FIXO (o achado 386, docs/specs/2026-12-01-menu-do-celular.md). Sem o
+          `min-h-0`, o `flex-1` não fica menor que os links, e nada rola: numa tela baixa, a troca de conta
+          saía da tela. O `py-1` guarda o anel de foco dos links na borda da área que rola. */}
+      <div className="min-h-0 flex-1 overflow-y-auto px-2 py-1">
         <NavLinks onNavigate={onNavigate} administrador={login?.administrador ?? false} />
       </div>
       <div className="space-y-1 px-2">
```

```bash
S="C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/34acda5a-edea-4edc-a008-86f151875788/scratchpad"
K="$S/menu"
C="$S/m"
AS=app/app-shell.tsx
AC=app/account-switcher.tsx
cd "$C" || exit 1
test "$(git branch --show-current)" = menu-celular || { echo "não é o ramo da execução: pare"; exit 1; }
test -z "$(git status --porcelain -uall)" || { echo "a árvore não está limpa: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
node "$K/ensaio/aplicar-menu.mjs" "$C" fase1 || { echo "o aplicar da fase 1 parou: pare"; exit 1; }
test "$(git hash-object "$AS")" = a2e26cd2cb3e1fe5fb39632c354bbc565fcdf558 || { echo "o app-shell não é o do ensaio: pare"; exit 1; }
test "$(git hash-object "$AC")" = 76ed9545f360b8446e4d11480bd05356c90f0016 || { echo "o account-switcher não é o do ensaio: pare"; exit 1; }
echo "os dois blobs: iguais aos do ensaio"
node "$K/ensaio/varrer-texto.mjs" "$AS" "$AC"
npm run typecheck > "$K/exec-f1-tsc.log" 2>&1; echo "typecheck: $?"
npm run lint > "$K/exec-f1-lint.log" 2>&1; echo "lint: $?"
npm run test:dom > "$K/exec-f1-tela.log" 2>&1; echo "tela: $?"; sed 's/\x1b\[[0-9;]*m//g' "$K/exec-f1-tela.log" | grep -n -E "^\s*(Test Files|Tests)\s"
npm run test:dom -- testes-dom/convite-sem-menu.dom.tsx testes-dom/logins-no-menu.dom.tsx testes-dom/menu-do-login-comum.dom.tsx testes-dom/sair-no-menu.dom.tsx --reporter=verbose > "$K/exec-f1-appshell.log" 2>&1; echo "os 4 do AppShell: $?"; sed 's/\x1b\[[0-9;]*m//g' "$K/exec-f1-appshell.log" | grep -n -E "✓|×|^\s*(Test Files|Tests)\s"
npm test -- tests/bonus-menu-ativo.test.ts tests/bonus-avulso-paginas.test.ts tests/escala.test.ts > "$K/exec-f1-casca.log" 2>&1; echo "puros da casca: $?"; sed 's/\x1b\[[0-9;]*m//g' "$K/exec-f1-casca.log" | grep -n -E "^\s*(Test Files|Tests)\s"
node "$K/guarda-menu.mjs" "$C" fase1; echo "guarda: $?"
```

Esperado: "nenhuma variável com URL de banco"; os dois "GRAVADO (fase1)" (o `app-shell.tsx` de 392 para 395 linhas e o
`account-switcher.tsx` de 139 para 142, em LF); os blobs iguais; "limpo" nos dois (LF); o typecheck e o lint com
0; a tela com 0, 38 arquivos e 366 casos; os 4 do `AppShell` com 0, os 15 casos com "✓" e "Tests  15 passed (15)"; os
puros da casca com 0 e "Tests  49 passed (49)"; a guarda com três "dentro" (o plano e os dois), os dois tamanhos `4 1`,
"guarda (fase1): só o previsto" e 0. Depois, à parte:

```bash
cd "C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/34acda5a-edea-4edc-a008-86f151875788/scratchpad/m" || exit 1
test "$(git branch --show-current)" = menu-celular && git add app/app-shell.tsx app/account-switcher.tsx && git commit -m "O menu rola por dentro, e a troca de conta, o login e o tema ficam sempre à vista, no celular e no computador" -m "Numa tela com menos de 776 px de altura útil, a troca de conta saía da tela, e não havia como rolar até ela (medido em 1/12). A lista de contas ganha um teto que cabe na tela, porque ela abre para cima e o pé do menu não rola."
git show HEAD | git patch-id --stable
```

Esperado: o patch-id `73b7b9fca07a47c5f20a8bf5fb4120fbaaedca49`.

## F2: os botões (o commit que repete o `7904c96`)

O `ensaio/aplicar-menu.mjs`, no modo `fase2`, troca o `className` dos dois Link do cabeçalho de Publicações
(`app/publicar/page.tsx:339` e `:342`). O diff, tirado do ensaio:

```diff
diff --git a/app/publicar/page.tsx b/app/publicar/page.tsx
index 0cc5377..c6267ee 100644
--- a/app/publicar/page.tsx
+++ b/app/publicar/page.tsx
@@ -336,10 +336,10 @@ export default async function Agendados({
         {/* O BAIXAR PELO LINK mora dentro de Publicações, e não no menu lateral, que já não rola numa janela
             baixa (o achado 386). O cabeçalho já quebra a linha no celular (`flex-wrap`). */}
         <div className="flex flex-wrap gap-2">
-          <Link href="/publicar/baixar" className={btnSecondary}>
+          <Link href="/publicar/baixar" className={`${btnSecondary} min-h-11 sm:min-h-[auto]`}>
             Baixar pelo link
           </Link>
-          <Link href="/publicar/novo" className={btnPrimary}>
+          <Link href="/publicar/novo" className={`${btnPrimary} min-h-11 sm:min-h-[auto]`}>
             Criar post
           </Link>
         </div>
```

```bash
S="C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/34acda5a-edea-4edc-a008-86f151875788/scratchpad"
K="$S/menu"
C="$S/m"
PG=app/publicar/page.tsx
cd "$C" || exit 1
test "$(git branch --show-current)" = menu-celular || { echo "não é o ramo da execução: pare"; exit 1; }
test -z "$(git status --porcelain -uall)" || { echo "a árvore não está limpa: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
node "$K/ensaio/aplicar-menu.mjs" "$C" fase2 || { echo "o aplicar da fase 2 parou: pare"; exit 1; }
test "$(git hash-object "$PG")" = c6267eea1051decde9b3af1c80b9d81026c5d092 || { echo "o page.tsx não é o do ensaio: pare"; exit 1; }
echo "o blob: igual ao do ensaio"
node "$K/ensaio/varrer-texto.mjs" "$PG"
npm run typecheck > "$K/exec-f2-tsc.log" 2>&1; echo "typecheck: $?"
npm run lint > "$K/exec-f2-lint.log" 2>&1; echo "lint: $?"
node "$K/guarda-menu.mjs" "$C" fase2; echo "guarda: $?"
```

Esperado: "nenhuma variável com URL de banco"; o "GRAVADO (fase2)" (o `page.tsx` em 743 linhas, LF); o blob igual;
"limpo" (LF); o typecheck e o lint com 0; a guarda com quatro "dentro" (o plano e os três), os três tamanhos (`4 1`,
`4 1` e `2 2`), "guarda (fase2): só o previsto" e 0. Depois, à parte:

```bash
cd "C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/34acda5a-edea-4edc-a008-86f151875788/scratchpad/m" || exit 1
test "$(git branch --show-current)" = menu-celular && git add app/publicar/page.tsx && git commit -m "Os botões Baixar pelo link e Criar post, no alto de Publicações, ganham o tamanho do dedo no celular" -m "Eles tinham 42 px de altura (medido em 1/12), e o alvo de toque do projeto é de 44 px, como no PR #43. A partir de 640 px de largura, nada muda."
git show HEAD | git patch-id --stable
```

Esperado: o patch-id `716cf0ef69c514581ec9d1b6caefc711686f77b5`.

## O verify inteiro e o CSS do build

O build roda o `scripts/migrar.mjs --aplicar`. Na cópia, com o `.env.local` vazio e sem `VERCEL_ENV`, ele escreve
"MIGRAÇÃO PULADA" e sai sem abrir conexão com o banco (`scripts/migrar.mjs:299`). Sem o `.env.local`, ele recusaria
(`:277`). O `next build` roda sem as variáveis de agente, porque o Next pode reescrever o bloco do `AGENTS.md`.

A conferência do CSS do build é só a do "depois" (o 428): ela anda por toda a `.next/static` (os `.css` saem em
`.next/static/chunks/`, o 426), exige a DECLARAÇÃO nova com os espaços, com ou sem o `calc`, e nenhuma quebrada. A
regra nova vem também da spec, que cita a classe, então ela só prova que a declaração gerada é válida. Que o código
usa a classe, provam a guarda e a prova na prévia.

```bash
S="C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/34acda5a-edea-4edc-a008-86f151875788/scratchpad"
K="$S/menu"
C="$S/m"
BASE=b9b2b358d0091f11a585efda3179ee76c927e5f2
cd "$C" || exit 1
test "$(git branch --show-current)" = menu-celular || { echo "não é o ramo da execução: pare"; exit 1; }
test -z "$(git status --porcelain -uall)" || { echo "a árvore não está limpa: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
env -u CLAUDECODE -u AI_AGENT npm run verify > "$K/exec-verify.log" 2>&1; echo "verify: $?"
sed 's/\x1b\[[0-9;]*m//g' "$K/exec-verify.log" | grep -n -E "Next\.js 16\.4\.[0-9]+|MIGRAÇÃO PULADA|VERCEL_ENV: ausente|^\s*(Test Files|Tests)\s|VAZAMENTOS|Compiled successfully"
git diff --stat -- AGENTS.md tsconfig.json next-env.d.ts; echo "(diff acima; vazio = intocados)"
node "$K/ensaio/conferir-css.mjs" "$C" depois; echo "conferir-css depois: $?"
git diff --stat "$BASE..HEAD"
git status --porcelain -uall; echo "(status acima; vazio = limpo)"
node "$K/guarda-menu.mjs" "$C" fase2; echo "guarda: $?"
```

Esperado: "verify: 0"; os puros com 169 e 3 980, os de tela com 38 e 366, os "VAZAMENTOS: 0", "MIGRAÇÃO PULADA",
"VERCEL_ENV: ausente", "Next.js 16.4.6" e "Compiled successfully"; o `AGENTS.md`, o `tsconfig.json` e o
`next-env.d.ts` intocados; no CSS, 2 arquivos em `.next/static/chunks/`, "a declaração nova, com os espaços: 1" (ou
mais), "a declaração quebrada, sem os espaços: 0", "CSS depois: como esperado" e "conferir-css depois: 0"; o diff do
ramo com os quatro arquivos (este plano e os três do ensaio); o status vazio; a guarda com 0.

## A integração, com o Docker Desktop aberto pelo Victor

Depois de o Victor abrir o Docker Desktop pelo menu Iniciar (ele não abre sozinho nesta máquina) e da hora mandada à
auditoria. A integração roda uma vez só, sobre o estado final. O banco sobe pela pasta da cópia, então o projeto do
compose é o `m` (`COMECE-AQUI.md:120`), e ele sai no fim do bloco, pelo `npm run banco:teste:parar` rodado nessa mesma
pasta. Se um caso cair, nada se repete sem um novo "pode". Nunca rode a integração sem a `DATABASE_URL_TESTES`: sem
ela, a suíte cai na `DATABASE_URL`, que é a produção. A suíte imprime "Rode sem DATABASE_URL_TESTES antes do merge", e
essa dica NÃO vale aqui (`COMECE-AQUI.md:117`). Se o caso da 012 cair pelo segundo (o 377), a repetição do arquivo e
da suíte vai num bloco próprio, com o "pode".

```bash
S="C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/34acda5a-edea-4edc-a008-86f151875788/scratchpad"
K="$S/menu"
C="$S/m"
cd "$C" || exit 1
test "$(git branch --show-current)" = menu-celular || { echo "não é o ramo da execução: pare"; exit 1; }
test "$(git show HEAD | git patch-id --stable | cut -d' ' -f1)" = 716cf0ef69c514581ec9d1b6caefc711686f77b5 || { echo "o HEAD não é a F2 do ensaio: pare"; exit 1; }
test -z "$(git status --porcelain -uall)" || { echo "a árvore não está limpa: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
docker info --format '{{.ServerVersion}}' >/dev/null 2>&1 || { echo "o Docker não responde: pare"; exit 1; }
docker ps -a --filter name=^metodochat-banco-de-teste$ --format '{{.Names}} | {{.Status}} | projeto={{.Label "com.docker.compose.project"}}'; echo "(acima: o que já existe com o nome; vazio = nada)"
test -z "$(docker ps -a --filter name=^metodochat-banco-de-teste$ --format '{{.Names}}')" || { echo "já existe um container com o nome: pare"; exit 1; }
docker ps --format '{{.Names}} | {{.Ports}}' | grep -E ':5434->' && { echo "a porta 5434 já está em uso: pare"; exit 1; }
npm run banco:teste || { echo "o banco:teste falhou: pare"; exit 1; }
docker ps --filter name=^metodochat-banco-de-teste$ --format '{{.Names}} | {{.Status}} | {{.Ports}} | projeto={{.Label "com.docker.compose.project"}}'
DATABASE_URL_TESTES=postgresql://postgres:postgres@127.0.0.1:5434/metodochat_testes npm run test:integracao > "$K/exec-integracao.log" 2>&1; echo "integração: $?"
sed 's/\x1b\[[0-9;]*m//g' "$K/exec-integracao.log" | grep -n -E "rede-global|^\s*(Test Files|Tests)\s"
grep -n -E "FAIL|✗|×" "$K/exec-integracao.log" | head -20; echo "(falhas acima; vazio = nenhuma)"
npm run banco:teste:parar; echo "banco:teste:parar: $?"
docker ps -a --filter name=^metodochat-banco-de-teste$ --format '{{.Names}}'; echo "(vazio = removido)"
git status --porcelain -uall; echo "(status acima; vazio = limpo)"
```

Esperado: "nenhuma variável com URL de banco"; nada com o nome antes, e a porta 5434 livre; o container "healthy", na
`127.0.0.1:5434`, com `projeto=m`; "integração: 0"; "[rede-global] ALVO: banco de TESTE"; 80 arquivos e "1022 passed |
8 skipped (1030)"; nenhuma falha; "banco:teste:parar: 0", o container removido e o status vazio. Os containers dos
outros projetos não são tocados.

## O envio: o push, a prévia, a prova, o PR e o merge

No molde do PR do baixar pelo link (#45), com as lições dele: a leitura da produção pela Vercel (o 308), a mensagem do
merge igual ao título do PR (o 305), o e-mail do merge (o 318 e o 333), o link do PR com o aviso de não mesclar ainda
(o 409) e as duas leituras da primeira hora com hora certa, combinadas antes (o 306 e o 361). A auditoria só usa
ferramentas de leitura do conector: nunca promover, voltar, mexer em variável ou gravar qualquer coisa.

**Envio 1: a conferência antes do push.** Repetida, igual, antes do PR (Envio 4) e antes da caixa do merge (Envio 5).

```bash
cd "C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/34acda5a-edea-4edc-a008-86f151875788/scratchpad/m" || exit 1
git fetch origin
test "$(git rev-parse origin/main)" = 8db45bf540fed01d005bfb0fa88b2be5b9a50e23 && echo "origin/main em 8db45bf"
test "$(git branch --show-current)" = menu-celular && echo "no ramo certo"
git log --oneline 8db45bf..HEAD                            # 4 commits: a spec, o plano e os dois das fases
git log --format='%an' 8db45bf..HEAD | sort -u             # só Victor Souza
git log --format='%ae' 8db45bf..HEAD | sed 's/^.*@//' | sort -u   # só users.noreply.github.com
git log --format=%B 8db45bf..HEAD | grep -ci "co-authored" # 0
git status --porcelain; echo "(status acima; vazio = limpo)"
```

Se qualquer linha divergir, pare.

**Envio 2: o push do ramo,** com o OK do Victor pela caixa. O ramo já está no GitHub, na `b9b2b35`, e o push só
acrescenta: ele confere antes que o remoto continua na `b9b2b35`.

```bash
cd "C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/34acda5a-edea-4edc-a008-86f151875788/scratchpad/m" || exit 1
test "$(git ls-remote origin refs/heads/menu-celular | cut -f1)" = b9b2b358d0091f11a585efda3179ee76c927e5f2 || { echo "o ramo no GitHub não está na b9b2b35: pare"; exit 1; }
test "$(git branch --show-current)" = menu-celular && git push origin refs/heads/menu-celular:refs/heads/menu-celular
git ls-remote origin refs/heads/menu-celular; git rev-parse HEAD
```

**Envio 3: a prévia e a prova.** A Vercel monta uma prévia do ramo. A auditoria lê o build pelo conector: o commit da
F2; "Detected Next.js version: 16.4.6"; "MIGRAÇÃO PULADA"; nenhuma linha de nível error.

**Antes da prova, o login do Victor na prévia.** O endereço da prévia deste ramo é novo, e o cookie da sessão do
Método Chat é por host: o Chrome do Victor não tem a sessão nele, e o login vai ser preciso. O login grava a sessão no
banco de PRODUÇÃO (o preview grava na produção, `COMECE-AQUI.md:160`). É uso normal do produto, mas vale a ordem da
seção 5: a caixa do Victor, a hora mandada à auditoria e o "pode" dela. Depois, em texto, o Victor abre a prévia no
perfil certo do Chrome (com o login da Vercel, o 356) e, se o Método Chat pedir, entra com o login de sempre. Só
depois vem o roteiro.

A prova é a medida da spec ("A prova na prévia"), feita pelo DEV pelo browser-harness, no Chrome do Victor, só
lendo. O roteiro dela (`prova-menu.py`, com o `.md` dos blocos) é escrito depois do push, quando o endereço da prévia
existe, e vai à auditoria com o sha256 antes de rodar. A prévia tem a proteção da Vercel (o 356): o host da prévia e o
contexto da aba do Victor nela são medidos antes de escrever o roteiro. O roteiro não entra no Método Chat: se cair
no `/entrar`, ele PARA. O roteiro tem:
- **as travas de 1/12:** o host da prévia depois de cada navegação; a emulação ligada antes de abrir a página e
  conferida (o `innerWidth` e o `innerHeight`) só com a página do app aberta (o 415); a rede lida, com o GET do
  documento na lista e nenhum pedido que não seja GET (o 416), e saída com erro se não; o `clicar()` que só clica com
  o alvo inteiro na tela e por cima no ponto do clique (o 417); o buffer de eventos esvaziado enquanto a página carrega,
  com o lote de 500 contado como "rede não lida" (o 418); e o fechar que procura a aba pelo id, a cada 0,5 s e por até
  5 s, até ela sumir (o 420);
- **a gaveta, em 390x844, 390x664 e 844x390:** o seletor de conta e o pé inteiros na tela, a área dos links com
  `overflow-y: auto` e rolando onde não couber (`scrollHeight` maior que `clientHeight`), com um print de cada tela;
- **a lista de contas, nas mesmas três telas:** aberta por um clique no seletor e fechada pelo mesmo botão, sempre pelo
  `clicar()`, e NUNCA um clique numa conta (a troca só acontece nesse clique, `app/account-switcher.tsx:55-68`); o
  número de contas, o topo da lista (0 ou mais), o `getComputedStyle(ul).maxHeight` e o topo que a lista teria com o
  `ul` no teto (o pior caso, 0 ou mais);
- **a contraprova da parte 2, por conta:** em 844x390, o topo da lista com o `ul` em 256 px (o `max-h-64` de antes),
  que tem de dar NEGATIVO;
- **a `<aside>`, em 1280x600:** o pé inteiro na tela e a área dos links rolando;
- **os dois botões do cabeçalho de Publicações:** 44 px em 390x844, e a altura de hoje (42) em 1280x600;
- no finally, a emulação e o toque desligados; no fim, a aba da prova fechada e o daemon parado.

**Envio 4: o PR,** com o OK do Victor pela caixa.
- O corpo do PR, em `$K/pr-corpo.md`, é escrito depois da execução e da prova, com os números medidos, e vai à
  auditoria com o sha256 antes da caixa. Ele explica o porquê, e não tem arroba solta, nem e-mail, nem conta, nem
  rodapé de IA, nem `Co-Authored-By`.
- **O título do PR é a mensagem do merge** (o 305): "O menu do celular rola por dentro, com a troca de conta sempre à
  vista, e os botões de Publicações ganham o tamanho do dedo". A caixa do PR mostra o título como a mensagem que vai
  ao merge.
- A conferência do Envio 1, de novo. Depois:

```bash
S="C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/34acda5a-edea-4edc-a008-86f151875788/scratchpad"
cd "$S/m" || exit 1
gh pr create --base main --head menu-celular --title "O menu do celular rola por dentro, com a troca de conta sempre à vista, e os botões de Publicações ganham o tamanho do dedo" --body-file "$S/menu/pr-corpo.md"
```

- A mensagem ao Victor com o link do PR leva, junto, "Não clique em Merge ainda: o merge vem numa pergunta, depois da
  conferência" (o 409).

**Envio 5: antes do merge.** O merge publica na produção (a `main` faz o deploy), então vale a ordem: a caixa do
Victor, a hora mandada à auditoria e o "pode" dela.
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
5. **A linha de base, pela Vercel** (a regra do 308): o `list_deployments` de produção (o último READY, na `8db45bf`,
   e nenhum build em andamento); o log do build desse deploy, para comparar com o do merge; e o `get_runtime_errors` e
   o `get_runtime_logs` com nível error/fatal, desde 30 min antes. Os erros que já existem (o 410, o `IgTimeoutError`
   do cache do post) entram na linha de base.
6. O "pode" da auditoria. O merge é do Victor, no GitHub. A caixa seguinte é de resultado, depois de ele dizer que
   terminou: sem "(Recomendado)" e com "Não fiz / não lembro".

**Envio 6: o deploy do merge,** lido pela auditoria pelo conector:
- o deploy novo de produção READY, no sha do merge;
- no log do build: o commit do merge; "Detected Next.js version: 16.4.6"; "Nada a aplicar: as 26 migrações já constam
  no registro." (esta entrega não tem migração); e nenhuma linha de nível error;
- o DEV confere, só lendo, no domínio de produção e sem cookie (o 357): o `/entrar` dá 200, e o cron sem senha
  (`/api/cron/daily`) dá 401;
- o DEV confere que o merge não tem e-mail pessoal: `git log -1 --format='%ae %ce' <sha do merge> | sed 's/[^ ]*@/@/g'`
  mostra só domínios do GitHub (`@users.noreply.github.com` ou `@github.com`), e nenhum outro;
- se o deploy der erro, nada novo vai à `main`, e o caso vai à caixa, com o log.

**Envio 7: a primeira hora (as regras do 306 e do 361).**
- O DEV anota as duas horas, contadas do READY do deploy novo: +15 min e +50 min. Em cada uma, a auditoria lê o
  `get_runtime_errors` e o `get_runtime_logs` (nível error/fatal), e o DEV cobra a leitura dela. As duas horas vão ao
  relatório.
- Um aviso programado não sobrevive ao fim da sessão (o 361): quem ficou combinado no Envio 5 fica com a sessão
  aberta até a +50.
- Passa com zero, ou só com o que já estava na linha de base. Se divergir, pare e avise. O caminho de volta é
  promover de novo o deploy da `8db45bf`. Isso grava na produção: só com a caixa do Victor, e quem promove é o Victor,
  ou o DEV com o "pode" da auditoria.

**Envio 8: a limpeza,** com o OK do Victor pela caixa, depois da primeira hora fechada. Um bloco só, que para no
primeiro desvio, sem `--force`, com o sha inteiro em cada trava (o 334), no molde da limpeza do baixar pelo link:
- as duas worktrees, a do ensaio (`$S/e`) e a da execução (`$S/m`), ambas com `node_modules` e `.next`: antes de cada
  `git worktree remove`, o maior caminho é medido, e acima de 259 caracteres a pasta é movida para um caminho mais
  curto (o 307);
- o ramo local `ensaio-menu` (com `-D`, depois de conferir o sha dele, o `7904c96` do ensaio) e o `menu-celular`
  (com `-d`, porque está inteiro na `main`);
- o ramo `menu-celular` no remoto, depois de conferir o sha dele (o repositório tem `delete_branch_on_merge=false`);
- a `main` local avançada só por ff até o merge;
- os registros `menu/ensaio-*.log` e `menu/exec-*.log` ficam, como a evidência; os prints da prova também (eles
  mostram só o menu do Victor, sem mídia das contas).
O bloco da limpeza vai à auditoria, com o sha256, antes da caixa.

---

## Apêndice A: os roteiros

<!-- bloco: extrair-bloco.mjs -->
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

<!-- bloco: guarda-menu.mjs -->
```js
// O conserto do menu do celular (docs/specs/2026-12-01-menu-do-celular.md): a guarda do diff. Só lê. É a v2 da
// ensaio/guarda-menu.mjs (b2793ba1…), com o plano: o docs/plans/2026-12-01-menu-do-celular.md é ACEITO em toda fase
// (na execução ele entra num commit próprio, no Passo 2) e nunca exigido (no ensaio ele não existe), e há a fase
// "plano", para o Passo 1 e o Passo 2, em que nenhum arquivo de código pode ter mudado.
// Na cópia dada (a do ensaio ou a da execução), contra a b9b2b35 (a spec, sobre a 8db45bf), confere:
//   1. que só os caminhos previstos ATÉ a fase dada, e o plano, estão alterados ou novos (commitados ou não);
//   2. o tamanho da troca de cada arquivo de código, pelo `git diff --numstat` (medido no ensaio, no ramo
//      ensaio-menu: 4 postas e 1 tirada no app-shell.tsx e no account-switcher.tsx, que ganham 3 linhas de
//      comentário e trocam 1; e 2 e 2 no page.tsx, que troca 2 linhas). Na fase em que um arquivo de código é
//      previsto, ele TEM de ter mudado.
// Uso: node guarda-menu.mjs <raiz-da-copia> <plano|fase1|fase2>   (sai com 0 se tudo está dentro; com 1 e o que está fora)
import { execFileSync } from "node:child_process";

const [raiz, fase] = process.argv.slice(2);
const BASE = "b9b2b358d0091f11a585efda3179ee76c927e5f2";
const PLANO = "docs/plans/2026-12-01-menu-do-celular.md";
const POR_FASE = {
  plano: {},
  fase1: { "app/app-shell.tsx": "4 1", "app/account-switcher.tsx": "4 1" },
  fase2: { "app/app-shell.tsx": "4 1", "app/account-switcher.tsx": "4 1", "app/publicar/page.tsx": "2 2" },
};
if (!raiz || !POR_FASE[fase]) {
  console.log("uso: node guarda-menu.mjs <raiz-da-copia> <plano|fase1|fase2>");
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

<!-- bloco: ensaio/varrer-texto.mjs -->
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

<!-- bloco: ensaio/aplicar-menu.mjs -->
```js
// O conserto do menu do celular (docs/specs/2026-12-01-menu-do-celular.md): aplica UMA fase na cópia dada.
//   fase1: o menu (o achado 386 e o teto da lista de contas): app/app-shell.tsx:234 e app/account-switcher.tsx:74;
//   fase2: os botões do cabeçalho de Publicações (o achado 393): app/publicar/page.tsx:339 e :342.
// Cada troca é de uma LINHA INTEIRA e exata, que tem de aparecer uma vez só no arquivo. Se uma troca não casa, o
// roteiro PARA antes de gravar qualquer arquivo. O fim de linha do arquivo (CRLF na cópia do Windows, LF no
// repositório) é medido e mantido; um arquivo com fim de linha misturado ou com CR sozinho faz parar.
// Uso: node aplicar-menu.mjs <raiz-da-copia> <fase1|fase2>
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const [raiz, fase] = process.argv.slice(2);

const FASES = {
  fase1: [
    {
      arquivo: "app/app-shell.tsx",
      antes: ['      <div className="flex-1 px-2">'],
      depois: [
        "      {/* O MEIO ROLA, E O PÉ FICA FIXO (o achado 386, docs/specs/2026-12-01-menu-do-celular.md). Sem o",
        "          `min-h-0`, o `flex-1` não fica menor que os links, e nada rola: numa tela baixa, a troca de conta",
        "          saía da tela. O `py-1` guarda o anel de foco dos links na borda da área que rola. */}",
        '      <div className="min-h-0 flex-1 overflow-y-auto px-2 py-1">',
      ],
    },
    {
      arquivo: "app/account-switcher.tsx",
      antes: ['          <ul className="max-h-64 overflow-y-auto py-1">'],
      depois: [
        "          {/* O TETO DA LISTA (docs/specs/2026-12-01-menu-do-celular.md): ela abre para cima, e o pé do",
        "              menu fica fixo embaixo, então nada rola para mostrar o que passar do topo da tela. Os 15rem",
        "              cobrem o seletor até o fim da tela (174 px), o mb-2, o Conectar com as bordas e 8 px de folga. */}",
        '          <ul className="max-h-[min(16rem,calc(100dvh-15rem))] overflow-y-auto py-1">',
      ],
    },
  ],
  fase2: [
    {
      arquivo: "app/publicar/page.tsx",
      antes: ['          <Link href="/publicar/baixar" className={btnSecondary}>'],
      depois: ['          <Link href="/publicar/baixar" className={`${btnSecondary} min-h-11 sm:min-h-[auto]`}>'],
    },
    {
      arquivo: "app/publicar/page.tsx",
      antes: ['          <Link href="/publicar/novo" className={btnPrimary}>'],
      depois: ['          <Link href="/publicar/novo" className={`${btnPrimary} min-h-11 sm:min-h-[auto]`}>'],
    },
  ],
};

function parar(msg) {
  console.log(`PARADO: ${msg}`);
  process.exit(1);
}

if (!raiz || !FASES[fase]) {
  console.log("uso: node aplicar-menu.mjs <raiz-da-copia> <fase1|fase2>");
  process.exit(1);
}

// As trocas de cada arquivo, na ordem.
const porArquivo = new Map();
for (const t of FASES[fase]) {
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
    // A linha inteira: o "\n" antes e depois impede casar um pedaço do meio de outra linha.
    const antes = "\n" + t.antes.join("\n") + "\n";
    const vezes = texto.split(antes).length - 1;
    if (vezes !== 1) parar(`${arquivo}: a linha de antes aparece ${vezes} vez(es), e não 1: ${t.antes[0].trim()}`);
    // A troca por função: o texto novo tem "${", e um replace por texto trataria o "$" como padrão.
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
  console.log(`GRAVADO (${fase}): ${g.arquivo} (${g.linhasAntes} -> ${g.linhasDepois} linhas, fim de linha ${g.fim})`);
}
```

<!-- bloco: ensaio/conferir-css.mjs -->
```js
// O conserto do menu do celular (docs/specs/2026-12-01-menu-do-celular.md): a regra do teto da lista de contas no
// CSS do build. Só lê. Os achados 422, 425 e 426.
//   - Acha os .css por toda a pasta .next/static (o Next 16 monta pelo Turbopack, e a pasta exata não foi medida: o
//     426). Imprime quantos achou, e exige 1 ou mais: sem CSS lido, "não achou" seria um verde falso.
//   - A DECLARAÇÃO nova, com os espaços em volta do "-": max-height:min(16rem,calc(100dvh - 15rem)), ou a forma que o
//     minificador pode escrever sem o calc, min(16rem,100dvh - 15rem) (o 425). Procura-se a declaração, e não a falta
//     do texto sem espaços: o SELETOR escapado da classe nova tem o "100dvh-15rem" sem espaços, e isso é certo.
//   - A declaração QUEBRADA: um max-height com o "100dvh-15rem" sem espaços. O navegador a descartaria calado (o 422).
//   - O controle positivo do "antes": a regra de hoje, .max-h-64{…max-height:…}, TEM de aparecer.
// "antes" (a b9b2b35, sem o conserto): a regra de hoje sim, a nova não, a quebrada não.
// "depois" (com o conserto): a nova sim, a quebrada não. A de hoje só é impressa.
// Uso: node conferir-css.mjs <raiz-da-copia> <antes|depois>   (sai com 0 se tudo é o esperado; com 1 se não)
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";

const [raiz, momento] = process.argv.slice(2);
if (!raiz || !["antes", "depois"].includes(momento)) {
  console.log("uso: node conferir-css.mjs <raiz-da-copia> <antes|depois>");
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

const NOVA = /max-height:\s*min\(\s*16rem\s*,\s*(?:calc\(\s*100dvh - 15rem\s*\)|100dvh - 15rem)\s*\)/g;
const QUEBRADA = /max-height:[^;}]*100dvh-15rem/g;
const DE_HOJE = /\.max-h-64\{[^}]*max-height:[^}]*\}/g;

// Cada achado sai com um pedaço do texto em volta, para ver o seletor e a declaração juntos.
const mostrar = (re, nome) => {
  const achados = [...css.matchAll(re)];
  console.log(`${nome}: ${achados.length}`);
  for (const m of achados) console.log(`  …${css.slice(Math.max(0, m.index - 70), m.index + m[0].length + 10)}…`);
  return achados.length;
};
const nova = mostrar(NOVA, "a declaração nova, com os espaços");
const quebrada = mostrar(QUEBRADA, "a declaração quebrada, sem os espaços");
const deHoje = mostrar(DE_HOJE, "a regra de hoje (.max-h-64)");

const ok = momento === "antes" ? deHoje >= 1 && nova === 0 && quebrada === 0 : nova >= 1 && quebrada === 0;
console.log(ok ? `CSS ${momento}: como esperado` : `CSS ${momento}: NÃO é o esperado`);
process.exit(ok ? 0 : 1);
```
