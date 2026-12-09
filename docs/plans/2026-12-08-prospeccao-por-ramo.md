# A prospecção por ramo: o plano

> **Para quem executa:** o plano anda fase por fase, com o vermelho antes do verde, e cada bloco de comandos só roda
> com o "pode" da auditoria. Os passos usam caixas (`- [ ]`) para o acompanhamento.

**Objetivo:** a busca da tela Contatos acha também pelo ramo que a pessoa escreveu na DM; um botão novo, "Exportar
para prospecção", baixa só o que a pessoa escreveu (o nome informado, o e-mail, o telefone e o ramo); os dois botões
de hoje deixam de levar o @ e o nome do perfil; e a Política de Privacidade e a Exclusão de Dados dizem o que o app
guarda e o que as planilhas levam.

**Arquitetura:** tudo o que decide os arquivos mora em `lib/exportacao-de-contatos.ts`, que é puro e tem caso; as
três rotas (`app/api/contatos/csv*`) são cascas; a busca é a `casaComBusca` (`lib/busca-de-contatos.ts`), com o ramo
resolvido por `ramoDoContato`; as duas páginas abertas são texto. Pela regra "Data:" da Meta (Developer Policy, seção
5), o @, o nome e a foto do perfil só servem às mensagens e ao painel.

**Pilha:** Next.js 16.4.6 e Vitest 4.1.12 (os puros, a tela em jsdom e a integração no container
`postgres:17.6-alpine`).

**Nascido em:** 8/12/2026, sobre a `main` em `8294833b25ad95c652629b17cfe000680dfdfd8a` (o merge do #47). A spec é a
`docs/specs/2026-12-08-prospeccao-por-ramo.md`: a v3 do scratchpad (`prospeccao/`, sha256 `ad8d4a94…`, 349 linhas),
aprovada pela auditoria e pelo Victor, com as três trocas do 607 que a F0 aplica. No repositório, ela tem 353 linhas,
o sha256 `64428e06ea67e8ce2c9e6a80429a58ae65ad55af04f1f116d7afb615e498299e` e o blob `63b30b81…`.

**O que o Victor decidiu pela caixa, em 8/12 (no horário de Brasília):**
- às 11:07:06, "Prospecção": "Contatos por ramo";
- às 11:11:15, "Ramo": "A pessoa escreve" (o bloco "Pedir outro dado", com o campo "Ramo");
- às 11:14:34, "Planilha": "Botão novo, sem o @";
- às 11:18:33, "Desenho": "Aprovo, pode escrever";
- às 11:32:02, "Botões": "Tirar o @ e o nome" (os dois botões de hoje);
- às 11:45:30, "Spec": "Aprovo, pode seguir";
- às 13:47:42, "Exclusão": "Mandar para a política" (o 624, a F5);
- às 15:11:22, "Leitura": "Mandar já" (os textos das duas páginas foram à leitura jurídica, o 601).

**A ordem deste plano.** Pelo guia (COMECE-AQUI.md:150-156), o ensaio vem antes do plano. Este documento nasceu como o
plano do ensaio e passou pelas v1 a v2.6, cada uma lida pela auditoria antes de rodar (elas estão em
`prospeccao/antes/`; a v2.6 é a `a712be02…`). ESTA É A v3, escrita depois do ensaio: ela traz a seção "O que o ensaio
mediu", a guarda v2 com os tamanhos medidos em cada fase e a execução escrita por inteiro, na cópia `x` e no ramo
`prospeccao`. A auditoria a aplica do zero e compara os patch-ids; só então a caixa do "Li, pode executar" vai ao
Victor. Uma mensagem dele fora dessa caixa não conta como a aprovação.

**O ensaio (8/12):** feito na cópia `p`, no ramo `ensaio-prospeccao`, saído da `8294833`, com o `npm ci` e o
`.env.local` vazio, bloco a bloco, com o "pode" da auditoria (a metodochat-be até 14:26, e a metodochat-59 depois).
Os seis commits do ensaio, e o patch-id de cada um, que a execução tem de repetir, conferido na mesma linha do commit:

| Fase | Commit no ensaio | patch-id | Tamanho |
|---|---|---|---|
| F0 | `e7770ad60a157679e2bdbd193c74c8bfd31c14a8` | `0d09e15e9a1faa7870e9a731ecfc71aa8b4bcd64` | +353 −0 |
| F1 | `c32b58428ce344e888694d608e4597f5c3ef62e1` | `bdfe0c48534d74f892aa326dfc057862e1e3a382` | +132 −7 |
| F2 | `c163dcff9943ccbf1942c799c7145c04920fe8e7` | `f69649407bf984e40e511cd7156359800369cc12` | +288 −10 |
| F3 | `29e8bba3ecb96a7b7f7c1d296b8d73d219407f47` | `4fad332380efda814bbdb86c905286ded5d40bd2` | +256 −175 |
| F4 | `ddb84787f81db56ffd8b2085c26570c61538debd` | `4c9a081a209c6e1236567bad918b2d03214979cb` | +92 −10 |
| F5 | `7f037e1c7d69b1a465ee6e5166029fa249cef5b0` | `4b2cdfecd600850d8b3310deb8f5aad1832e7b27` | +27 −2 |

A F0 é a spec; a F1, a busca pelo ramo; a F2, o botão da prospecção; a F3, os dois botões de hoje sem o @ e o nome;
a F4, a Política de Privacidade; e a F5, a página de exclusão.

O plano entra num commit próprio, logo depois da spec, e não tem par no ensaio: o sha256 desta v3 é conferido no `cp`
dele, e o patch-id dele é medido na aplicação do zero pela auditoria.

**O que a v3 mudou, em relação à v2.6 do ensaio:** a execução no lugar do ensaio (a cópia `x`, o ramo `prospeccao`, o
patch-id conferido na linha de cada commit); a guarda v2, com os tamanhos de cada fase, no lugar das v1 a v1.3 e dos
passos que as trocavam (os antigos Passos 0.2, 0.3 e 0.4); o plano num commit próprio (o Passo 2); a integração
inteira, o verify inteiro e o banco parado, agora na cópia da execução; as mutações como história, porque a execução
não as roda; "O que o ensaio mediu"; a caixa, o envio e a limpeza; e o apêndice com os roteiros. Os blocos de código
das fases (os `-hoje` e os `-novo`, o teste da F4 e as trocas das mutações) são os da v2.6, sem uma letra mudada. Os
achados que a auditoria deixou para esta versão também entram: o 632 (a linha "VAZAMENTOS:" escrita como sai) e o 633
(a explicação do aviso de CRLF, nas restrições globais).

---

## Mapa dos arquivos (o da F0 à F5)

| Arquivo | Fase | O que é |
|---|---|---|
| `docs/specs/2026-12-08-prospeccao-por-ramo.md` | F0 | a spec aprovada, com a nuance do 607 (novo) |
| `docs/plans/2026-12-08-prospeccao-por-ramo.md` | plano | este plano, só na execução (novo) |
| `lib/busca-de-contatos.ts` | F1 | o `ramo` no `ContatoBuscavel` e na `casaComBusca` |
| `lib/exportacao-de-contatos.ts` | F1 | `CHAVE_DO_RAMO`, `ramoDoContato` e o ramo dentro de `peneirar` |
| `app/contatos/page.tsx` | F1 | o texto da barra de busca |
| `tests/busca-de-contatos.test.ts` | F1 | o `ramo` no ajudante `quem` e quatro casos novos |
| `tests/exportacao-de-contatos.test.ts` | F1 | a importação e cinco casos novos, no fim do arquivo |
| `tests/exportacao-de-contatos.test.ts` | F2 | a importação de `csvDaProspeccao` e nove casos novos, no fim do arquivo |
| `testes-dom/faixa-da-exportacao.dom.tsx` | F2 | quatro casos novos do botão da prospecção, no fim do arquivo |
| `lib/exportacao-de-contatos.ts` | F2 | o cabeçalho com os três botões e `csvDaProspeccao` |
| `app/api/contatos/csv-prospeccao/route.ts` | F2 | a rota do botão novo, casca como a do arquivo completo (novo) |
| `app/contatos/faixa-da-exportacao.tsx` | F2 | o botão novo e a nota do que ele leva |
| `tests/exportacao-de-contatos.test.ts` | F3 | completo sem perfil, lista com nome informado, três casos, comentários |
| `lib/exportacao-de-contatos.ts` | F3 | `nomeInformadoDoContato`, a lista com ele, completo sem perfil, comentários |
| `app/api/contatos/csv/route.ts` | F3 | o `select` sem o `coalesce` do nome; comentários (612, exceções, botões) |
| `app/api/contatos/csv-completo/route.ts` | F3 | só os comentários (o 612 e os três botões) |
| `COMECE-AQUI.md` | F3 | a linha de Contatos (ela diz que as planilhas saem sem o @) |
| `lib/campos.ts` | F3 | só o comentário do botão antigo (as três mudanças e os três botões) |
| `app/contatos/page.tsx` | F3 | a frase do vazio da busca (com o ramo) e um comentário (os três botões) |
| `app/contatos/faixa-da-exportacao.tsx` | F3 | só um comentário (as três rotas) |
| `testes-integracao/privacidade-dados-coletados.integracao.ts` | F4 | os três trechos da política nova (novo) |
| `app/privacidade/page.tsx` | F4 | o primeiro parágrafo, "Dados coletados" e "Uso dos dados" |
| `testes-integracao/privacidade-dados-coletados.integracao.ts` | F5 | o quarto caso, o da página de exclusão |
| `app/exclusao-de-dados/page.tsx` | F5 | a primeira frase manda para a política (o 624) |

A guarda do diff (`guarda-prospeccao.mjs`, a v2 do apêndice A) conhece os arquivos de cada fase e confere, no fim de
cada uma, que só os previstos mudaram e que cada um tem o tamanho que o ensaio mediu naquela fase.

---

## Restrições globais

- **Os caminhos.** Todo bloco começa definindo:
  - `S`, o scratchpad da sessão 3d2c33bf: `C:/Users/Usuario/AppData/Local/Temp/claude/s/081775344220/scratchpad`;
  - `L`, a pasta da entrega e dos roteiros: `$S/prospeccao`; `P`, este plano: `$L/plano.md`;
  - `E`, a cópia da execução: `$S/x` (nome curto, COMECE-AQUI.md:165). O ensaio foi na `$S/p`. A auditoria, ao
    aplicar o plano do zero, troca `E` e `L` pelos caminhos dela.
- **O ramo da execução:** `prospeccao`, saído da `8294833` (o Passo 1). O do ensaio foi o `ensaio-prospeccao`. Nunca
  commitar nem empurrar na `main`. Todo commit vem depois de `test "$(git branch --show-current)" = "$RAMO" &&`, e
  confere o patch-id do ensaio na mesma linha.
- **O autor** é o do git da máquina (Victor Souza, com o e-mail noreply do GitHub). Sem `--author`, sem rodapé de IA
  (COMECE-AQUI.md, seção 6), e nunca `git config` numa worktree.
- **`git add` com o caminho de cada arquivo.** Nunca `-A` nem `.`.
- **Antes de cada commit,** o `varrer-texto.mjs` nos arquivos da fase, todos "limpo". O commit é um comando à parte,
  rodado depois de ler a saída dos testes.
- **A guarda do diff** (`guarda-prospeccao.mjs`, a v2, contra a `8294833`) roda no fim de cada fase e sai com 0, com
  cada arquivo previsto "como no ensaio".
- **A regra de divergência:** se um sha, a guarda, a varredura, um vermelho ou uma contagem não baterem com o plano,
  pare. Não ajuste nada: mande a saída inteira à auditoria e espere.
- **Nenhum bloco roda sem o "pode" da auditoria**, nem para testar. Um bloco que a ferramenta levar para segundo plano
  não roda de novo: espere o aviso de término e mande a saída inteira. Toda hora sai de um `date`.
- **`set -o pipefail`** em todo bloco com pipe (o 610), e todo teste que trava termina em `|| exit 1` (o 609).
- **A trava do banco** (os achados 351 e 371): antes de cada suíte, a linha que procura uma variável com URL de banco
  pelo VALOR (a mesma do plano do 276). A integração roda na F4, na F5 e na integração inteira do fim, e só com a
  `DATABASE_URL_TESTES` apontando para o container (COMECE-AQUI.md:113-118). Uma rodada de integração de cada vez
  (COMECE-AQUI.md:118).
- **As três suítes (COMECE-AQUI.md:153).** A pura (`npm test`) e a de tela (`npm run test:dom`, jsdom, sem banco)
  rodam inteiras em cada fase (o 614). A integração NÃO roda em cada fase, e esse é um desvio da :153, escrito: esta
  entrega não toca o motor, a fila nem o login (COMECE-AQUI.md:146), e ela roda uma vez inteira, sobre o estado
  final, além da F4 e da F5, que a usam. As integrações que leem o código da F1 (a `exportacao-completa`, a
  `acoes-que-falam` e a `paginas-sem-conta`) ficam para essa rodada, como no plano do 276.
- **O verify inteiro** (COMECE-AQUI.md:103) roda uma vez, sobre o estado final, antes do envio (o 631): o lint, os
  tipos, os puros, a tela, a varredura de segredos e o build.
- **O aviso de CRLF (o 633).** O `git add`, o `git diff` e a guarda podem avisar "LF will be replaced by CRLF the next
  time Git touches it". Ele vem do `core.autocrlf=true` do `C:/Program Files/Git/etc/gitconfig`, somado ao
  `* text=auto` do `.gitattributes` sem `core.eol`: o `-c core.autocrlf=false` sozinho não o tira, e com o
  `-c core.eol=lf` junto ele some. Nada é reescrito: os arquivos seguem em LF, e os blobs saem normalizados.
- **Os três desvios da spec, escritos** (a auditoria, na leitura da v2.1, e o terceiro na da v2.3):
  - **A chave do nome informado** (a spec, :152-153). A spec diz "com a chave lida do catálogo (`lib/campos.ts:244`), e
    não escrita à mão", e o código da mesma frase a escreve. A F3 a escreve, como o `emailDoContato`
    (`lib/exportacao-de-contatos.ts:275` na `c163dcf`) e a `CHAVES_DA_PROSPECCAO` da F2 (`:942`). O valor é lido por
    `valorDaVariavel` (`lib/variables.ts:224-227`), que acha a variável que o catálogo gera, e o comentário da função
    diz isso. Um `nome_informado` renomeado no catálogo não passa calado: a `colunasDaProspeccao` o procura no catálogo
    e o deixa de fora quando não acha, e o caso do cabeçalho da prospecção fica vermelho.
  - **A frase do vazio da busca** (`app/contatos/page.tsx:632`). A spec (:110) só fala da barra. A frase passa a ser
    "A busca procura no @, no nome, no e-mail e no ramo.", porque descreve o que a busca faz desde a F1 (a parte 1 da
    spec, que o Victor aprovou). Ela não leva caixa; a auditoria a conta ao Victor no relatório.
  - **A página de exclusão** (`app/exclusao-de-dados/page.tsx`; a spec, :252, dizia que ela não mudaria). A frase da
    :14-15 ("Este aplicativo armazena apenas o identificador público do Instagram, o nome de usuário e o texto de
    comentários/mensagens…") contradiria a política nova (o 624). O Victor escolheu, na caixa "Exclusão" (16:47:42Z),
    "Mandar para a política": a frase sai, e entra "O que este aplicativo guarda de quem interage com a conta
    conectada, e para que serve, está na Política de Privacidade, em /privacidade." É a F5. A leitura jurídica (o 601)
    inclui as duas páginas.
- **`npx --no-install`** sempre (o 372). O `npm` só roda como está escrito aqui.
- **Os registros com cor:** as contagens se leem sem os códigos ANSI (`sed 's/\x1b\[[0-9;]*m//g'`).
- **O DEV não usa credencial nem o banco de produção.** A cópia tem o `.env.local` VAZIO.
- **No repositório,** nenhum nome de cliente, conta, @ de verdade, e-mail ou URL interna: ele é público. Os testes usam
  nomes inventados.
- **O fim de linha.** A cópia nasceu em LF (`git -c core.autocrlf=false -c core.eol=lf worktree add`,
  COMECE-AQUI.md:122). O `aplicar-trecho.mjs` mantém o fim de linha de cada arquivo, e o `extrair-bloco.mjs` grava em
  LF.

---

## Passo 0: os roteiros

Os roteiros vêm dos blocos do apêndice A. O `extrair-bloco.mjs`, o `varrer-texto.mjs` e o `aplicar-trecho.mjs` são os
de antes (de 1/12 e 3/12), sem mudança, e já estão em `prospeccao/`. A guarda é a v2: a v1.3 do ensaio (`ef705c18…`)
com a tabela `TAMANHOS`, que exige, no fim de cada fase, o tamanho que o ensaio mediu naquela fase. O
`mutar-prospeccao.mjs` é o do ensaio, e a execução não o roda (veja "As mutações").

| Roteiro | sha256 |
|---|---|
| `extrair-bloco.mjs` | `8585d040e92f75b0c9f05fa2491cd9a34c7066bac48c4389f6466a6ce307f52a` |
| `varrer-texto.mjs` | `2e5f91e9083f4873102269ec596fe2c62f97cc47d00a310f29898f08173c9a85` |
| `aplicar-trecho.mjs` | `2d2757bdc9a3f12102eba991c9a8514caf73339c2bcfd7f09f49e207f9086b6e` |
| `guarda-prospeccao.mjs` (a v2) | `b36cab1b467706cee178764225d602bb117654b57811400db0d91487d1ff8fe7` |
| `mutar-prospeccao.mjs` (só no ensaio) | `72237f5c46ad46b5c014e08f0024ee7355319febfeedde7b17900b74949693f7` |

- [ ] **Passo 0.1: só para quem aplica do zero: extrair os roteiros e conferir os cinco**

O `extrair-bloco.mjs` é criado a partir do bloco dele no apêndice A, por qualquer meio, e conferido pelo sha256. Os
outros saem do plano por ele. Quem aplica do zero troca o `S` pelo scratchpad dele.

```bash
set -o pipefail
S="C:/Users/Usuario/AppData/Local/Temp/claude/s/081775344220/scratchpad"
L="$S/prospeccao"; P="$L/plano.md"
cd "$L" || exit 1
test "$(sha256sum extrair-bloco.mjs | cut -c1-64)" = 8585d040e92f75b0c9f05fa2491cd9a34c7066bac48c4389f6466a6ce307f52a || { echo "o extrair-bloco.mjs não confere: pare"; exit 1; }
for r in varrer-texto aplicar-trecho guarda-prospeccao mutar-prospeccao; do test ! -e "$r.mjs" || { echo "o $r.mjs já existe: pare"; exit 1; }; node extrair-bloco.mjs "$P" "$r.mjs" "$L/$r.mjs" || exit 1; done
sha256sum extrair-bloco.mjs varrer-texto.mjs aplicar-trecho.mjs guarda-prospeccao.mjs mutar-prospeccao.mjs
for r in extrair-bloco varrer-texto aplicar-trecho guarda-prospeccao mutar-prospeccao; do node --check "$r.mjs" || { echo "a sintaxe de $r.mjs falhou: pare"; exit 1; }; done
echo "sintaxe dos cinco roteiros: ok"
```

Esperado: nenhuma linha "pare"; quatro "GRAVADO"; os cinco sha256 da tabela; "sintaxe dos cinco roteiros: ok".

- [ ] **Passo 0.2: só na pasta do DEV: guardar a guarda v1.3, extrair a v2 e rodá-la, só lendo, na cópia do ensaio**

```bash
set -o pipefail
S="C:/Users/Usuario/AppData/Local/Temp/claude/s/081775344220/scratchpad"
L="$S/prospeccao"; P="$L/plano.md"
cd "$L" || exit 1
test "$(sha256sum guarda-prospeccao.mjs | cut -c1-64)" = ef705c18923184ced4ec1572991444e9d46466f3d5ab22d57a8151d12167f902 || { echo "a guarda não é a v1.3: pare"; exit 1; }
test ! -e antes/guarda-prospeccao-v1.3-ef705c18.mjs || { echo "a guarda v1.3 já está em antes/: pare"; exit 1; }
mv guarda-prospeccao.mjs antes/guarda-prospeccao-v1.3-ef705c18.mjs || exit 1
node extrair-bloco.mjs "$P" guarda-prospeccao.mjs "$L/guarda-prospeccao.mjs" || exit 1
test "$(sha256sum guarda-prospeccao.mjs | cut -c1-64)" = b36cab1b467706cee178764225d602bb117654b57811400db0d91487d1ff8fe7 || { echo "a guarda extraída não é a v2: pare"; exit 1; }
node --check guarda-prospeccao.mjs && echo "sintaxe da guarda v2: ok"
sha256sum antes/guarda-prospeccao-v1.3-ef705c18.mjs guarda-prospeccao.mjs
node guarda-prospeccao.mjs "$S/p" f5; echo "guarda na cópia do ensaio: $?"
date '+%d/%m/%Y %H:%M:%S'
```

Esperado: nenhuma linha "pare"; "GRAVADO" (a guarda v2); "sintaxe da guarda v2: ok"; os dois sha256; e, na cópia do
ensaio (na `7f037e1`), os dezesseis "dentro", cada um com ", como no ensaio", "guarda (f5): só o previsto" e 0; o date.

---

## Passo 1: a cópia da execução

- [ ] **Passo 1.1: criar a cópia, no ramo `prospeccao`, com o `.env.local` vazio e o `npm ci`**

```bash
set -o pipefail
R="C:/Users/Usuario/varandas/MetodoChat"
S="C:/Users/Usuario/AppData/Local/Temp/claude/s/081775344220/scratchpad"
E="$S/x"; BASE=8294833b25ad95c652629b17cfe000680dfdfd8a
date '+%d/%m/%Y %H:%M:%S'
cd "$R" || exit 1
git fetch origin || { echo "o fetch falhou: pare"; exit 1; }
test "$(git rev-parse origin/main)" = "$BASE" || { echo "a main mudou: pare"; exit 1; }
test "$(git config user.email | sed 's/.*@//')" = users.noreply.github.com || { echo "o e-mail do git não é o noreply: pare"; exit 1; }
test ! -e "$E" || { echo "a pasta da cópia já existe: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
test -z "$(git branch --list prospeccao)" || { echo "o ramo prospeccao já existe nesta máquina: pare"; exit 1; }
git ls-remote --exit-code origin refs/heads/prospeccao > /dev/null; test $? -eq 2 || { echo "o ramo prospeccao já existe no GitHub, ou o ls-remote falhou: pare"; exit 1; }
git -c core.autocrlf=false -c core.eol=lf worktree add -b prospeccao "$E" "$BASE" || exit 1
cd "$E" || exit 1
: > .env.local
test -e .env.local && test ! -s .env.local || { echo "o .env.local não está vazio: pare"; exit 1; }
npm ci --no-audit --no-fund 2>&1 | tail -3 || { echo "o npm ci falhou: pare"; exit 1; }
node -p "'instalado: next ' + require('./node_modules/next/package.json').version + ' | vitest ' + require('./node_modules/vitest/package.json').version"
git status --porcelain -uall; echo "(status acima; vazio = limpo)"
date '+%d/%m/%Y %H:%M:%S'
```

Esperado: os dois date; "nenhuma variável com URL de banco"; nenhuma linha "pare"; a saída do `worktree add`; o fim do
`npm ci`; "instalado: next 16.4.6 | vitest 4.1.12" (as do lock, como no ensaio); nada antes do "(status acima; vazio
= limpo)" (o `.env.local` está no `.gitignore`).

---

## F0: a spec, num commit próprio

A spec aprovada (a v3, `ad8d4a94…`, em `$L/2026-12-08-prospeccao-por-ramo.md`) entra em
`docs/specs/2026-12-08-prospeccao-por-ramo.md` com as trocas do 607: o que se sabe da revisão do app vem do que está
escrito no projeto, e não de uma medida no painel da Meta. Os trechos ficam nos blocos abaixo.

<!-- bloco: spec-achados-hoje -->
```
jurídica), o 604 (a barreira do contexto sem mutação própria) e o 605 (a categoria nas planilhas).
```

<!-- bloco: spec-achados-novo -->
```
jurídica), o 604 (a barreira do contexto sem mutação própria), o 605 (a categoria nas planilhas) e o 607 (o que se
sabe da revisão do app).
```

<!-- bloco: spec-590a-hoje -->
```
- **Medido:** o app da Meta nunca passou pela revisão. As contas entram como testadoras: a spec de 03/11
```

<!-- bloco: spec-590a-novo -->
```
- **Medido, pelo que está escrito no projeto:** o app da Meta ainda não passou pela revisão (a spec de 03/11 diz que
  ela era um processo do painel da Meta, ainda não feito; o painel da Meta não foi medido daqui). As contas entram
  como testadoras: a spec de 03/11
```

<!-- bloco: spec-590b-hoje -->
```
- **DEDUÇÃO, e não parecer:** o 3.a.vii fala em reenviar o app à revisão ("re-submit your App"), e este app nunca foi
  enviado. O que esta entrega acrescenta é escrever o uso na política (o 4.c). A pergunta da revisão é do app
```

<!-- bloco: spec-590b-novo -->
```
- **DEDUÇÃO, e não parecer:** o 3.a.vii fala em reenviar o app à revisão ("re-submit your App"), e, pelo que está
  escrito no projeto, este app ainda não foi enviado. O que esta entrega acrescenta é escrever o uso na política (o
  4.c). A pergunta da revisão é do app
```

- [ ] **Passo F0.1: copiar a spec, aplicar as trocas, varrer e guardar**

```bash
set -o pipefail
S="C:/Users/Usuario/AppData/Local/Temp/claude/s/081775344220/scratchpad"
L="$S/prospeccao"; P="$L/plano.md"; E="$S/x"; RAMO=prospeccao
SPEC=docs/specs/2026-12-08-prospeccao-por-ramo.md
cd "$E" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
test -z "$(git status --porcelain -uall)" || { echo "a árvore não está limpa: pare"; exit 1; }
test "$(sha256sum "$L/2026-12-08-prospeccao-por-ramo.md" | cut -c1-64)" = ad8d4a9488be53025c8c30738b80facb78b596395fcccdccb88d95c635bede4a || { echo "a spec do scratchpad não é a aprovada: pare"; exit 1; }
test ! -e "$SPEC" || { echo "a spec já existe na cópia: pare"; exit 1; }
cp "$L/2026-12-08-prospeccao-por-ramo.md" "$SPEC" || exit 1
node "$L/aplicar-trecho.mjs" "$P" "$SPEC" spec-achados-hoje spec-achados-novo spec-590a-hoje spec-590a-novo spec-590b-hoje spec-590b-novo || exit 1
git diff --no-index --stat "$L/2026-12-08-prospeccao-por-ramo.md" "$SPEC"
node -e 'const t=require("fs").readFileSync(process.argv[1],"utf8").split("\n"); const m=Math.max(...t.map(l=>l.length)); console.log("maior linha da spec:", m); if(m>120){console.log("linha acima de 120: pare");process.exit(1)}' "$SPEC" || exit 1
node "$L/varrer-texto.mjs" "$SPEC" || exit 1
node "$L/guarda-prospeccao.mjs" "$E" spec; echo "guarda: $?"
date '+%d/%m/%Y %H:%M:%S'
```

Esperado: "TROCADO: … (spec-achados-hoje -> spec-achados-novo; spec-590a-hoje -> spec-590a-novo; spec-590b-hoje ->
spec-590b-novo; 349 -> 353 linhas, fim de linha LF)"; o `diff --stat` com 1 arquivo, 8 linhas postas e 4 tiradas;
"maior linha da spec:" com no máximo 120; "limpo"; a guarda com o "dentro" da spec (`353 0, como no ensaio`), "guarda
(spec): só o previsto" e 0; o date. O `git diff --no-index` pode trazer o aviso de CRLF das restrições globais (o 633).

- [ ] **Passo F0.2: o commit (um comando à parte)**

```bash
set -o pipefail
cd "C:/Users/Usuario/AppData/Local/Temp/claude/s/081775344220/scratchpad/x" || exit 1
test "$(git branch --show-current)" = prospeccao && git add docs/specs/2026-12-08-prospeccao-por-ramo.md && git commit -q -m "A spec da prospecção por ramo: a busca de Contatos acha pelo ramo, e as planilhas saem sem o @ e o nome do perfil" && git log -1 --format='%h %s' && test "$(git show HEAD | git patch-id --stable | cut -c1-40)" = 0d09e15e9a1faa7870e9a731ecfc71aa8b4bcd64 && echo "patch-id igual ao do ensaio (F0, 0d09e15e…)" && git show --stat --format= HEAD | tail -1 && git hash-object docs/specs/2026-12-08-prospeccao-por-ramo.md && date '+%d/%m/%Y %H:%M:%S' || { echo "o commit da F0 falhou: pare"; exit 1; }
```

Esperado: o commit; "patch-id igual ao do ensaio (F0, 0d09e15e…)"; "1 file changed, 353 insertions(+)"; o blob da
spec, `63b30b81a616b0e96df677a4f4f83ea13afb5a17`; o date.

---

## Passo 2: este plano, num commit próprio

Só na execução: no ensaio, o plano não entrou na cópia. O plano que vai ao repositório é esta v3, o arquivo que a
auditoria leu e aplicou do zero, conferido pelo sha256 que ela mediu.

- [ ] **Passo 2.1: o plano em `docs/plans/`, a varredura e a guarda**

```bash
set -o pipefail
S="C:/Users/Usuario/AppData/Local/Temp/claude/s/081775344220/scratchpad"
L="$S/prospeccao"; P="$L/plano.md"; E="$S/x"; RAMO=prospeccao
PL=docs/plans/2026-12-08-prospeccao-por-ramo.md
cd "$E" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
test -z "$(git status --porcelain -uall)" || { echo "a árvore não está limpa: pare"; exit 1; }
test ! -e "$PL" || { echo "o plano já existe na cópia: pare"; exit 1; }
cp "$P" "$PL" && cmp "$P" "$PL" && sha256sum "$PL" || { echo "a cópia do plano falhou: pare"; exit 1; }
node "$L/varrer-texto.mjs" "$PL" || exit 1
node "$L/guarda-prospeccao.mjs" "$E" plano; echo "guarda: $?"
date '+%d/%m/%Y %H:%M:%S'
```

Esperado: o sha256 desta v3, o mesmo da trava do "pode" deste bloco (o plano não pode trazer o próprio sha256; o `cmp`
prova que a cópia é igual ao `$P` travado); "limpo … (LF)"; a guarda com o "dentro" da spec (`353 0, como no
ensaio`) e o do plano (conferido pelo sha256 no cp), "guarda (plano): só o previsto" e 0; o date.

- [ ] **Passo 2.2: o commit do plano (um comando à parte)**

```bash
set -o pipefail
cd "C:/Users/Usuario/AppData/Local/Temp/claude/s/081775344220/scratchpad/x" || exit 1
test "$(git branch --show-current)" = prospeccao && git add docs/plans/2026-12-08-prospeccao-por-ramo.md && git commit -q -m "O plano da prospecção por ramo: o ensaio de 8/12, as fases e o envio" && git log -1 --format='%h %s' && git show HEAD | git patch-id --stable && git show --stat --format= HEAD | tail -1 && date '+%d/%m/%Y %H:%M:%S' || { echo "o commit do plano falhou: pare"; exit 1; }
```

Esperado: o commit; um patch-id, comparado com o que a auditoria mediu ao aplicar o plano do zero; "1 file changed"
com as linhas desta v3; o date.

---

## F1: a busca acha pelo ramo

**Arquivos:** os dois testes primeiro (`tests/busca-de-contatos.test.ts` e `tests/exportacao-de-contatos.test.ts`),
depois `lib/busca-de-contatos.ts`, `lib/exportacao-de-contatos.ts` e `app/contatos/page.tsx`.
**O que ela entrega às outras fases:** `CHAVE_DO_RAMO` ("ramo") e `ramoDoContato(contato)`, irmã de `emailDoContato`; o
`ramo` no `ContatoBuscavel`; e `peneirar` passando o ramo à busca. As três rotas de exportar seguem a busca sem
mudança, porque leem o mesmo `Recorte`.

### Os testes (primeiro)

<!-- bloco: busca-quem-hoje -->
```ts
const quem = (username: string | null, name: string | null, email: string | null = null) => ({
  username,
  name,
  email,
});
```

<!-- bloco: busca-quem-novo -->
```ts
const quem = (
  username: string | null,
  name: string | null,
  email: string | null = null,
  ramo: string | null = null
) => ({
  username,
  name,
  email,
  ramo,
});
```

<!-- bloco: busca-casos-hoje -->
```ts
  it("termo vazio casa com todo mundo — é a tela sem busca", () => {
    expect(casaComBusca(quem(null, null), "")).toBe(true);
  });
});
```

<!-- bloco: busca-casos-novo -->
```ts
  it("termo vazio casa com todo mundo — é a tela sem busca", () => {
    expect(casaComBusca(quem(null, null), "")).toBe(true);
  });

  // O RAMO (docs/specs/2026-12-08-prospeccao-por-ramo.md): o quarto campo, e o único que acha um GRUPO, e não uma
  // pessoa. Ele chega resolvido, como o e-mail: quem o lê do registro é `ramoDoContato`.
  it("acha pelo ramo que a pessoa escreveu", () => {
    const c = quem("perfil.qualquer", "Fulana", null, "Advocacia trabalhista");
    expect(casaComBusca(c, "advocacia")).toBe(true);
    expect(casaComBusca(c, "trabalhista")).toBe(true);
    expect(casaComBusca(c, "saude")).toBe(false);
  });

  // O EXEMPLO DA CAIXA "Ramo" (o 593): "advoc" não acha "advogado", porque advoGado tem g onde advoCacia tem c.
  it("“advo” acha “advocacia” e “advogado”, e “advoc” só acha “advocacia”", () => {
    const advocacia = quem("a.um", "Um", null, "advocacia");
    const advogado = quem("a.dois", "Dois", null, "Advogado");
    expect(casaComBusca(advocacia, "advo")).toBe(true);
    expect(casaComBusca(advogado, "advo")).toBe(true);
    expect(casaComBusca(advocacia, "advoc")).toBe(true);
    expect(casaComBusca(advogado, "advoc")).toBe(false);
  });

  it("o acento sai dos DOIS lados também no ramo", () => {
    const c = quem("b.um", "Bia", null, "Saúde e estética");
    expect(casaComBusca(c, "saude")).toBe(true);
    expect(casaComBusca(c, "estética")).toBe(true);
  });

  it("ramo nulo não quebra nem casa por acidente", () => {
    const c = quem("c.um", "Caio", null, null);
    expect(casaComBusca(c, "advocacia")).toBe(false);
    expect(() => casaComBusca(c, "advocacia")).not.toThrow();
  });
});
```

<!-- bloco: exp-teste-import-campos-hoje -->
```ts
import { CAMPOS, type Campo } from "@/lib/campos";
```

<!-- bloco: exp-teste-import-campos-novo -->
```ts
import { CAMPOS, formaDaChave, normalizarChaveLivre, type Campo } from "@/lib/campos";
```

<!-- bloco: exp-teste-import-hoje -->
```ts
  csvCompletoDeContatos,
  type ContatoExportavel,
  type Recorte,
} from "@/lib/exportacao-de-contatos";
```

<!-- bloco: exp-teste-import-novo -->
```ts
  csvCompletoDeContatos,
  CHAVE_DO_RAMO,
  ramoDoContato,
  type ContatoExportavel,
  type Recorte,
} from "@/lib/exportacao-de-contatos";
```

<!-- bloco: exp-teste-fim-hoje -->
```ts
  it("a mensagem diz as DUAS que faltaram, e não só a primeira", () => {
    const linha: Record<string, unknown> = linhaDoBanco();
    delete linha.campos;
    delete linha.categoria;
    expect(() => linhaDaListaDeEmail(linha)).toThrow(/campos, categoria/);
  });
});
```

<!-- bloco: exp-teste-fim-f1 -->
```ts
  it("a mensagem diz as DUAS que faltaram, e não só a primeira", () => {
    const linha: Record<string, unknown> = linhaDoBanco();
    delete linha.campos;
    delete linha.categoria;
    expect(() => linhaDaListaDeEmail(linha)).toThrow(/campos, categoria/);
  });
});

// ------------------------------------------------------------
// O RAMO — a busca acha quem escreveu o ramo na DM (docs/specs/2026-12-08-prospeccao-por-ramo.md, parte 1).
//
// O RAMO VEM DO BLOCO "Pedir outro dado", com o nome do campo "Ramo": a resposta fica no registro, sob a chave
// `ramo`. Com outro nome, a busca não acha — é o que a caixa do desenho disse ao Victor, e o primeiro caso abaixo
// prende a ligação entre o nome e a chave.
// ------------------------------------------------------------
describe("o ramo — a chave, a leitura e a busca", () => {
  const TUDO: FiltroDeCategoria = { tipo: "tudo" };
  const usuarios = (l: ContatoExportavel[]) => l.map((c) => c.username);

  it("a chave do ramo é a forma de “Ramo”, e o nome não colide com o sistema", () => {
    expect(CHAVE_DO_RAMO).toBe("ramo");
    expect(formaDaChave("Ramo")).toBe(CHAVE_DO_RAMO);
    expect(normalizarChaveLivre("Ramo")).toBe(CHAVE_DO_RAMO);
    // O PREÇO DA CONVENÇÃO, escrito: outro nome dá outra chave, e a busca não a lê.
    expect(formaDaChave("Ramo de atuação")).not.toBe(CHAVE_DO_RAMO);
  });

  it("`ramoDoContato` lê só a chave `ramo`, aparada, e devolve vazio sem ela", () => {
    expect(ramoDoContato({ campos: { ramo: coletado("  Advocacia  ") } })).toBe("Advocacia");
    expect(ramoDoContato({ campos: { cidade: coletado("Santos") } })).toBe("");
    expect(ramoDoContato({ campos: {} })).toBe("");
    expect(ramoDoContato({ campos: null })).toBe("");
    expect(ramoDoContato({ campos: { ramo: coletado("   ") } })).toBe("");
  });

  const lista = [
    contato({ username: "um", name: "Um", campos: { ramo: coletado("Advocacia") } }),
    contato({ username: "dois", name: "Dois", campos: { ramo: coletado("advogado") } }),
    contato({ username: "tres", name: "Três", campos: { ramo: coletado("Saúde") } }),
    contato({ username: "quatro", name: "Quatro", campos: { cidade: coletado("Advocacia") } }),
  ];

  it("a busca acha pelo ramo do registro", () => {
    expect(usuarios(peneirar(lista, { filtro: TUDO, busca: "advo" }))).toEqual(["um", "dois"]);
    expect(usuarios(peneirar(lista, { filtro: TUDO, busca: "saude" }))).toEqual(["tres"]);
  });

  it("uma resposta em OUTRA chave livre não entra na busca", () => {
    // "quatro" tem "Advocacia" sob a chave `cidade`: a busca olha só o ramo, como a caixa "Ramo" prometeu.
    expect(usuarios(peneirar(lista, { filtro: TUDO, busca: "advocacia" }))).toEqual(["um"]);
  });

  it("a categoria e o ramo valem juntos", () => {
    const comCategoria = [
      contato({ username: "a", categoria: "clientes", campos: { ramo: coletado("Advocacia") } }),
      contato({ username: "b", categoria: null, campos: { ramo: coletado("Advocacia") } }),
    ];
    expect(
      usuarios(peneirar(comCategoria, { filtro: { tipo: "uma", nome: "clientes" }, busca: "advo" }))
    ).toEqual(["a"]);
  });
});
```

### O código

<!-- bloco: busca-tres-hoje -->
```ts
 * além da que o corte e o arquivo usam. A busca continua sendo "este texto casa
 * com estes três campos?", e é só isso que ela precisa saber.
```

<!-- bloco: busca-tres-novo -->
```ts
 * além da que o corte e o arquivo usam. A busca continua sendo "este texto casa
 * com estes campos?" (quatro desde 8/12/2026, com o ramo), e é só isso que ela
 * precisa saber.
```

<!-- bloco: busca-tipo-hoje -->
```ts
  email: string | null;
};
```

<!-- bloco: busca-tipo-novo -->
```ts
  email: string | null;
  // O RAMO QUE A PESSOA ESCREVEU NA DM (docs/specs/2026-12-08-prospeccao-por-ramo.md), JÁ RESOLVIDO, como o e-mail:
  // quem o lê do registro é `ramoDoContato` (lib/exportacao-de-contatos.ts), por dentro de `peneirar`. Este arquivo
  // continua sem saber que existe registro.
  ramo: string | null;
};
```

<!-- bloco: busca-doc-hoje -->
```ts
 * justamente o que não se sabe de cor.
 *
```

<!-- bloco: busca-doc-novo -->
```ts
 * justamente o que não se sabe de cor.
 *
 * O QUARTO, DESDE 8/12/2026, É O RAMO (docs/specs/2026-12-08-prospeccao-por-ramo.md): não é um jeito de lembrar de
 * alguém, e sim de achar um GRUPO — "advo" acha quem respondeu "advocacia" e quem respondeu "advogado". O preço, dito
 * ao Victor na caixa do desenho: "advo" acha também quem tem "advo" no @ ou no nome.
 *
```

<!-- bloco: busca-lista-hoje -->
```ts
  return [c.username, c.name, c.email].some(
```

<!-- bloco: busca-lista-novo -->
```ts
  return [c.username, c.name, c.email, c.ramo].some(
```

<!-- bloco: exp-temEmail-hoje -->
```ts
export function temEmail(contato: ContatoComEmail): boolean {
  return emailDoContato(contato) !== "";
}
```

<!-- bloco: exp-temEmail-novo -->
```ts
export function temEmail(contato: ContatoComEmail): boolean {
  return emailDoContato(contato) !== "";
}

/**
 * A CHAVE DO RAMO NO REGISTRO — a forma de "Ramo", o nome do campo que a spec manda dar ao bloco "Pedir outro dado"
 * (docs/specs/2026-12-08-prospeccao-por-ramo.md). Com outro nome ("Ramo de atuação" vira `ramo_de_atuacao`), a busca
 * não acha, e a tela não avisa: é a regra que a caixa do desenho disse ao Victor. O caso que prende a ligação entre o
 * nome e a chave (`formaDaChave("Ramo")`) está em tests/exportacao-de-contatos.test.ts.
 */
export const CHAVE_DO_RAMO = "ramo";

/**
 * O RAMO QUE A PESSOA ESCREVEU, OU TEXTO VAZIO — irmã de `emailDoContato`, e pelo mesmo motivo: quem decide qual valor
 * vale é `lib/variables.ts` (`valorDaVariavel`, que, para uma chave que não é variável fixa, devolve o valor do
 * registro, aparado). Esta função só faz a pergunta.
 */
export function ramoDoContato(contato: ContatoComEmail): string {
  return valorDaVariavel(CHAVE_DO_RAMO, contextoDoContato(contato));
}
```

<!-- bloco: exp-peneirar-doc-hoje -->
```ts
 * O E-MAIL ENTREGUE A `casaComBusca` É RESOLVIDO AQUI, e não lido de `c.email`.
```

<!-- bloco: exp-peneirar-doc-novo -->
```ts
 * O E-MAIL ENTREGUE A `casaComBusca` É RESOLVIDO AQUI, e não lido de `c.email`. O RAMO TAMBÉM (8/12/2026, a
 * prospecção por ramo): `ramoDoContato` o lê do registro, pela mesma regra, e `lib/busca-de-contatos.ts` continua sem
 * saber que existe registro.
```

<!-- bloco: exp-peneirar-hoje -->
```ts
    casaComBusca({ username: c.username, name: c.name, email: emailDoContato(c) }, busca)
```

<!-- bloco: exp-peneirar-novo -->
```ts
    casaComBusca(
      { username: c.username, name: c.name, email: emailDoContato(c), ramo: ramoDoContato(c) },
      busca
    )
```

<!-- bloco: page-busca-hoje -->
```tsx
              placeholder="Buscar por @, nome ou e-mail…"
```

<!-- bloco: page-busca-novo -->
```tsx
              placeholder="Buscar por @, nome, e-mail ou ramo…"
```

- [ ] **Passo F1.1: os testes, e o vermelho medido com o código ausente**

```bash
set -o pipefail
S="C:/Users/Usuario/AppData/Local/Temp/claude/s/081775344220/scratchpad"
L="$S/prospeccao"; P="$L/plano.md"; E="$S/x"; RAMO=prospeccao
cd "$E" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
test -z "$(git status --porcelain -uall)" || { echo "a árvore não está limpa: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
node "$L/aplicar-trecho.mjs" "$P" tests/busca-de-contatos.test.ts busca-quem-hoje busca-quem-novo busca-casos-hoje busca-casos-novo || exit 1
node "$L/aplicar-trecho.mjs" "$P" tests/exportacao-de-contatos.test.ts exp-teste-import-campos-hoje exp-teste-import-campos-novo exp-teste-import-hoje exp-teste-import-novo exp-teste-fim-hoje exp-teste-fim-f1 || exit 1
npx --no-install vitest run tests/busca-de-contatos.test.ts tests/exportacao-de-contatos.test.ts > "$L/exec-f1-vermelho.log" 2>&1; echo "vitest: $?"
sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f1-vermelho.log" | grep -E "^\s*(Test Files|Tests)\s|^\s*(×|✗|FAIL)" | head -20
date '+%d/%m/%Y %H:%M:%S'
```

Esperado: dois "TROCADO" (o da busca, 182 -> 219 linhas; o da exportação, 1121 -> 1178 linhas); "vitest: 1";
"Test Files 2 failed (2)"; "Tests 8 failed | 100 passed (108)". Os 8 que caem são os novos, menos "ramo nulo não quebra
nem casa por acidente": na busca, "acha pelo ramo que a pessoa escreveu", "“advo” acha…" e "o acento sai dos DOIS lados
também no ramo"; na exportação, os cinco casos do "o ramo — a chave, a leitura e a busca". HIPÓTESE: o vitest carrega o
arquivo da exportação mesmo sem as duas exportações novas (a importação dá `undefined`, e os casos caem um por um). Se
ele recusar o arquivo inteiro ao carregar, é divergência: a saída vai à auditoria.

- [ ] **Passo F1.2: o código, o verde, as suítes, a varredura e a guarda**

```bash
set -o pipefail
S="C:/Users/Usuario/AppData/Local/Temp/claude/s/081775344220/scratchpad"
L="$S/prospeccao"; P="$L/plano.md"; E="$S/x"; RAMO=prospeccao
cd "$E" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
node "$L/aplicar-trecho.mjs" "$P" lib/busca-de-contatos.ts busca-tres-hoje busca-tres-novo busca-tipo-hoje busca-tipo-novo busca-doc-hoje busca-doc-novo busca-lista-hoje busca-lista-novo || exit 1
node "$L/aplicar-trecho.mjs" "$P" lib/exportacao-de-contatos.ts exp-temEmail-hoje exp-temEmail-novo exp-peneirar-doc-hoje exp-peneirar-doc-novo exp-peneirar-hoje exp-peneirar-novo || exit 1
node "$L/aplicar-trecho.mjs" "$P" app/contatos/page.tsx page-busca-hoje page-busca-novo || exit 1
npx --no-install vitest run tests/busca-de-contatos.test.ts tests/exportacao-de-contatos.test.ts > "$L/exec-f1-verde.log" 2>&1; echo "vitest: $?"
sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f1-verde.log" | grep -E "^\s*(Test Files|Tests)\s"
npm run typecheck > "$L/exec-f1-tsc.log" 2>&1; echo "typecheck: $?"
npm run lint > "$L/exec-f1-lint.log" 2>&1; echo "lint: $?"
npm test > "$L/exec-f1-puros.log" 2>&1; echo "puros: $?"; sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f1-puros.log" | grep -E "^\s*(Test Files|Tests)\s"
node "$L/varrer-texto.mjs" lib/busca-de-contatos.ts lib/exportacao-de-contatos.ts app/contatos/page.tsx tests/busca-de-contatos.test.ts tests/exportacao-de-contatos.test.ts || exit 1
node "$L/guarda-prospeccao.mjs" "$E" f1; echo "guarda: $?"
date '+%d/%m/%Y %H:%M:%S'
```

Esperado: três "TROCADO" (a busca, 140 -> 149 linhas; a exportação, 928 -> 950 linhas; a página, 881 -> 881 linhas);
"vitest: 0" e "Tests 108 passed (108)"; o typecheck e o lint com 0; os puros com 0, "Test Files 172 passed (172)" e
"Tests 4006 passed (4006)" (os 172 arquivos e 3 997 casos medidos no ensaio do 276, a mesma árvore da `8294833`, mais
os 9 casos desta fase; se a base der outro número, é divergência: a saída vai à auditoria); "limpo" nos cinco (LF); a
guarda com os sete "dentro" (a spec e os cinco da fase, cada um "como no ensaio", e o plano, "conferido pelo sha256 no
cp"), "guarda (f1): só o previsto" e 0; o date.

- [ ] **Passo F1.2b: a suíte de tela (o 614)**

```bash
set -o pipefail
S="C:/Users/Usuario/AppData/Local/Temp/claude/s/081775344220/scratchpad"
L="$S/prospeccao"; E="$S/x"; RAMO=prospeccao
cd "$E" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
npm run test:dom > "$L/exec-f1-tela.log" 2>&1; echo "tela: $?"
sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f1-tela.log" | grep -E "^\s*(Test Files|Tests)\s"
date '+%d/%m/%Y %H:%M:%S'
```

Esperado: "nenhuma variável com URL de banco"; "tela: 0"; "Test Files 38 passed (38)" e "Tests 366 passed (366)" (os
números do verify do ensaio do 276, a mesma árvore da `8294833`: a F1 não acrescenta caso de tela); o date. Outro
número é divergência.

- [ ] **Passo F1.3: o commit (um comando à parte)**

```bash
set -o pipefail
cd "C:/Users/Usuario/AppData/Local/Temp/claude/s/081775344220/scratchpad/x" || exit 1
test "$(git branch --show-current)" = prospeccao && git add lib/busca-de-contatos.ts lib/exportacao-de-contatos.ts app/contatos/page.tsx tests/busca-de-contatos.test.ts tests/exportacao-de-contatos.test.ts && git commit -q -m "A busca da tela Contatos acha também pelo ramo que a pessoa escreveu na DM" -m "O ramo vem do bloco Pedir outro dado, com o nome do campo Ramo. A busca olha só essa resposta, além do @, do nome e do e-mail, e as exportações seguem a busca, porque leem o mesmo recorte." && git log -1 --format='%h %s' && test "$(git show HEAD | git patch-id --stable | cut -c1-40)" = bdfe0c48534d74f892aa326dfc057862e1e3a382 && echo "patch-id igual ao do ensaio (F1, bdfe0c48…)" && git show --stat --format= HEAD | tail -1 && date '+%d/%m/%Y %H:%M:%S' || { echo "o commit da F1 falhou: pare"; exit 1; }
```

Esperado: o commit; "patch-id igual ao do ensaio (F1, bdfe0c48…)"; "5 files changed, 132 insertions(+), 7
deletions(-)"; o date.

---

## F2: o botão "Exportar para prospecção"

**Arquivos:** os dois testes primeiro (`tests/exportacao-de-contatos.test.ts` e
`testes-dom/faixa-da-exportacao.dom.tsx`), depois `lib/exportacao-de-contatos.ts`,
`app/api/contatos/csv-prospeccao/route.ts` (novo) e `app/contatos/faixa-da-exportacao.tsx`.
**O que ela entrega:** `csvDaProspeccao(contatos, catalogo?)`, com as quatro colunas da caixa "Planilha" e cada linha
montada só com o registro; a rota nova, casca como a do arquivo completo; e o botão na faixa, com a nota das colunas.
A linha do COMECE-AQUI não entra aqui: ela vai para a F3 (o Passo 0.2 diz por quê).

### Os testes (primeiro)

<!-- bloco: exp-f2-import-hoje -->
```ts
  ramoDoContato,
  type ContatoExportavel,
```

<!-- bloco: exp-f2-import-novo -->
```ts
  ramoDoContato,
  csvDaProspeccao,
  type ContatoExportavel,
```

<!-- bloco: exp-f2-fim-hoje -->
```ts
    expect(
      usuarios(peneirar(comCategoria, { filtro: { tipo: "uma", nome: "clientes" }, busca: "advo" }))
    ).toEqual(["a"]);
  });
});
```

<!-- bloco: exp-f2-fim-novo -->
```ts
    expect(
      usuarios(peneirar(comCategoria, { filtro: { tipo: "uma", nome: "clientes" }, busca: "advo" }))
    ).toEqual(["a"]);
  });
});

// ------------------------------------------------------------
// A PLANILHA DA PROSPECÇÃO — só o que a pessoa escreveu (docs/specs/2026-12-08-prospeccao-por-ramo.md, parte 2).
//
// O PONTO DA PLANILHA É O QUE ELA NÃO LEVA: pela regra "Data:" da Meta (Developer Policy, seção 5), o @ e o nome do
// perfil só servem às mensagens. O terceiro caso abaixo é o que prende isso.
// ------------------------------------------------------------
describe("csvDaProspeccao — só o que a pessoa escreveu", () => {
  const linhas = (csv: string) => csv.split("\r\n");
  const cabecalho = (csv: string) => linhas(csv)[0].replace(/^\uFEFF/, "").split(";");

  it("as quatro colunas, nesta ordem, com estes cabeçalhos", () => {
    expect(cabecalho(csvDaProspeccao([]))).toEqual([
      "Nome informado",
      "E-mail",
      "Telefone / WhatsApp",
      "Ramo",
    ]);
  });

  it("cada célula sai do registro", () => {
    const csv = csvDaProspeccao([
      contato({
        campos: {
          nome_informado: coletado("Ana"),
          email: coletado("ana@email.com"),
          telefone: coletado("11999990000"),
          ramo: coletado("Advocacia"),
        },
      }),
    ]);
    expect(linhas(csv)[1]).toBe("Ana;ana@email.com;11999990000;Advocacia");
  });

  it("o @ e o nome do perfil não ficam no arquivo, mesmo que o contato chegue com eles", () => {
    const csv = csvDaProspeccao([
      contato({ username: "perfil.de.instagram", name: "Nome Do Perfil", campos: { ramo: coletado("Saúde") } }),
    ]);
    expect(csv).not.toContain("perfil.de.instagram");
    expect(csv).not.toContain("Nome Do Perfil");
    expect(linhas(csv)[1]).toBe(";;;Saúde");
  });

  it("uma resposta em outra chave livre não vira coluna", () => {
    const csv = csvDaProspeccao([contato({ campos: { cidade: coletado("Santos"), ramo: coletado("Beleza") } })]);
    expect(csv).not.toContain("cidade");
    expect(csv).not.toContain("Santos");
  });

  // A MESMA REGRA DA FRASE E DO BOTÃO (11/09/2026): a frase da faixa conta o recorte inteiro, e este arquivo também.
  it("uma linha por contato, mesmo sem nada respondido", () => {
    expect(linhas(csvDaProspeccao([contato(), contato(), contato()]))).toHaveLength(4);
  });

  it("a fórmula é neutralizada também aqui", () => {
    const csv = csvDaProspeccao([contato({ campos: { ramo: coletado("=1+1") } })]);
    expect(linhas(csv)[1]).toBe(";;;'=1+1");
  });

  it("sem ninguém, sobra só o cabeçalho", () => {
    expect(csvDaProspeccao([])).toBe("\uFEFFNome informado;E-mail;Telefone / WhatsApp;Ramo");
  });

  // O CASO QUE ACUSA RÓTULO DIGITADO NO CÓDIGO, como o do arquivo completo: um campo com a mesma `chave` e outro
  // `rotulo` separa "leu o catálogo" de "escreveu o de hoje".
  it("o cabeçalho das três do catálogo é o `rotulo` do campo que chegou", () => {
    const renomeado: Campo = { ...campo("telefone"), rotulo: "Zapzap do lead" };
    expect(cabecalho(csvDaProspeccao([], [campo("nome_informado"), campo("email"), renomeado]))).toEqual([
      "Nome informado",
      "E-mail",
      "Zapzap do lead",
      "Ramo",
    ]);
  });

  it("o nome do arquivo começa com `prospeccao-`", () => {
    expect(nomeDoArquivo("prospeccao", "conta", { tipo: "tudo" }, "2026-12-08")).toBe(
      "prospeccao-conta-2026-12-08.csv"
    );
  });
});
```

<!-- bloco: faixa-teste-fim-hoje -->
```tsx
  it("o botão baixa o arquivo, e não navega para ele", () => {
    expect(montar(TUDO, null).botao.hasAttribute("download")).toBe(true);
  });
});
```

<!-- bloco: faixa-teste-fim-novo -->
```tsx
  it("o botão baixa o arquivo, e não navega para ele", () => {
    expect(montar(TUDO, null).botao.hasAttribute("download")).toBe(true);
  });
});

// O BOTÃO DA PROSPECÇÃO (docs/specs/2026-12-08-prospeccao-por-ramo.md, parte 2), na MESMA faixa: a frase ao lado dele
// é a mesma, e por isso a regra de 11/09/2026 vale para ele também. Cada caso monta a faixa de novo, dentro do próprio
// container, pelo mesmo motivo de `montar`.
describe("o botão da prospecção, sobre o mesmo clique", () => {
  function montarComProspeccao(filtro: FiltroDeCategoria, busca: string | null) {
    const { container } = render(
      <FaixaDaExportacaoCompleta tela={recortarTela(TODOS, filtro, busca)} />
    );
    const tela = within(container);
    return {
      frase: tela.getByText(/neste recorte/),
      botao: tela.getByRole("link", { name: "Exportar para prospecção" }),
      nota: tela.getByText(/A planilha de prospecção leva só o que a pessoa escreveu/),
    };
  }

  it("aponta para a rota da prospecção", () => {
    const { botao } = montarComProspeccao(TUDO, null);
    expect(new URL(botao.getAttribute("href") ?? "", "http://x").pathname).toBe("/api/contatos/csv-prospeccao");
  });

  it("o arquivo traz as pessoas que a frase contou, nos quatro recortes", () => {
    const casos = [
      { filtro: TUDO, busca: null, esperado: 3 },
      { filtro: ALUNO, busca: null, esperado: 2 },
      { filtro: ALUNO, busca: "maria", esperado: 1 },
      { filtro: TUDO, busca: "maria", esperado: 2 },
    ] as const;
    for (const { filtro, busca, esperado } of casos) {
      const { frase, botao } = montarComProspeccao(filtro, busca);
      const rotulo = `filtro ${JSON.stringify(filtro)} e busca ${JSON.stringify(busca)}`;
      expect(numeroDaFrase(frase), `a frase conta errado com ${rotulo}`).toBe(esperado);
      expect(
        quemOArquivoTraria(botao),
        `com ${rotulo}, o arquivo da prospecção tem de trazer a mesma gente que a frase conta`
      ).toHaveLength(esperado);
    }
  });

  it("baixa o arquivo, e não navega para ele", () => {
    expect(montarComProspeccao(TUDO, null).botao.hasAttribute("download")).toBe(true);
  });

  it("a nota diz o que a planilha leva", () => {
    expect(montarComProspeccao(TUDO, null).nota.textContent).toBe(
      "A planilha de prospecção leva só o que a pessoa escreveu: nome informado, e-mail, telefone e ramo."
    );
  });
});
```

### O código

<!-- bloco: exp-f2-dois-hoje -->
```ts
// SÃO DOIS BOTÕES, E O ANTIGO NÃO MUDA — decisão do dono.
```

<!-- bloco: exp-f2-dois-novo -->
```ts
// SÃO TRÊS BOTÕES, E O ANTIGO NÃO MUDA — decisão do dono.
```

<!-- bloco: exp-f2-terceiro-hoje -->
```ts
//     próprio marketing nomeou. `csvCompletoDeContatos`.
//
// OS DOIS RESPEITAM AS MESMAS DUAS PENEIRAS (`peneirar`) e montam o link pela
```

<!-- bloco: exp-f2-terceiro-novo -->
```ts
//     próprio marketing nomeou. `csvCompletoDeContatos`.
//   "Exportar para prospecção" (8/12/2026, docs/specs/2026-12-08-prospeccao-por-ramo.md)
//     leva TODO contato do recorte, mas só com o que a pessoa escreveu: o nome
//     informado, o e-mail, o telefone e o ramo. `csvDaProspeccao`.
//
// OS TRÊS RESPEITAM AS MESMAS DUAS PENEIRAS (`peneirar`) e montam o link pela
```

<!-- bloco: exp-f2-funcao-hoje -->
```ts
// O contato do banco visto como o contexto que `lib/variables.ts` resolve. É a
// mesma montagem de `variableContext` (lib/queue-drain.ts), e por isso as
```

<!-- bloco: exp-f2-funcao-novo -->
```ts
// -----------------------------------------------------------------------------
// O BOTÃO DA PROSPECÇÃO — só o que a pessoa escreveu
// (docs/specs/2026-12-08-prospeccao-por-ramo.md, parte 2).

/**
 * As três chaves do catálogo que a planilha da prospecção leva, NESTA ORDEM: a
 * caixa "Planilha" listou o nome informado, o e-mail e o telefone. O cabeçalho
 * de cada uma é o `rotulo` dela, lido do catálogo por `colunasDoCatalogo`, como
 * no arquivo completo.
 */
const CHAVES_DA_PROSPECCAO = ["nome_informado", "email", "telefone"];

/**
 * As quatro colunas da planilha da prospecção: as três do catálogo e o ramo.
 *
 * O RAMO TEM O CABEÇALHO ESCRITO À MÃO, como a "Categoria": no arquivo
 * completo, a coluna de uma chave livre se chama pela chave (`ramo`), e aqui a
 * caixa "Planilha" pediu o ramo como coluna de nome próprio. O VALOR é o de
 * `colunaDeCampoLivre`, o mesmo do arquivo completo.
 *
 * NENHUMA COLUNA DO PERFIL, e é o ponto da planilha: pela regra "Data:" da Meta
 * (Developer Policy, seção 5), o que vem do Instagram sobre a pessoa — o @, o
 * nome e a foto do perfil — só serve às mensagens; o que ela escreveu na
 * conversa fica fora da regra.
 */
function colunasDaProspeccao(catalogo: Campo[]): ColunaDoCsv[] {
  const doCatalogo = CHAVES_DA_PROSPECCAO.flatMap((chave) => {
    const achado = catalogo.find((c) => c.chave === chave);
    return achado ? [achado] : [];
  });
  return [
    ...colunasDoCatalogo(doCatalogo),
    { ...colunaDeCampoLivre(CHAVE_DO_RAMO), cabecalho: "Ramo" },
  ];
}

/**
 * O ARQUIVO DO BOTÃO "Exportar para prospecção".
 *
 * TODO CONTATO DO RECORTE ENTRA, como no arquivo completo: a frase da faixa
 * conta o recorte inteiro, e os botões ao lado dela têm de baixar o mesmo
 * número de pessoas (a regra de 11/09/2026). Quem não respondeu sai com as
 * células vazias, que numa planilha é o que se filtra.
 *
 * CADA LINHA É MONTADA SÓ COM O REGISTRO: o contexto e o contato que as colunas
 * recebem não têm o @, o nome do perfil nem a categoria, mesmo que o contato
 * chegue com eles. É defesa a mais, e não tem teste que a acuse sozinha (o
 * 604): sem uma coluna do perfil, nenhuma coluna lê o @. Quem prova que o
 * arquivo sai sem o @ é o caso das colunas, em tests/exportacao-de-contatos.test.ts.
 */
export function csvDaProspeccao(
  contatos: { campos: unknown }[],
  catalogo: Campo[] = CAMPOS
): string {
  const colunas = colunasDaProspeccao(catalogo);
  return montarCsv([
    colunas.map((c) => c.cabecalho),
    ...contatos.map(({ campos }) => {
      const soORegistro: ContatoExportavel = { username: null, name: null, categoria: null, campos };
      const ctx = contextoDoContato(soORegistro);
      return colunas.map((coluna) => coluna.valor(ctx, soORegistro));
    }),
  ]);
}

// O contato do banco visto como o contexto que `lib/variables.ts` resolve. É a
// mesma montagem de `variableContext` (lib/queue-drain.ts), e por isso as
```

<!-- bloco: app/api/contatos/csv-prospeccao/route.ts -->
```ts
import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getSelectedAccount } from "@/lib/account";
import { SESSION_COOKIE } from "@/lib/auth";
import { sessaoDoCookie } from "@/lib/sessao";
import { diaDaChave } from "@/lib/dedupe";
import {
  recorteDaUrl,
  peneirar,
  csvDaProspeccao,
  nomeDoArquivo,
  contatoExportavelDaLinha,
} from "@/lib/exportacao-de-contatos";

// "EXPORTAR PARA PROSPECÇÃO" — o terceiro botão (docs/specs/2026-12-08-prospeccao-por-ramo.md, parte 2).
//
// ELE LEVA SÓ O QUE A PESSOA ESCREVEU NA DM: o nome informado, o e-mail, o telefone e o ramo. O @ e o nome do perfil
// ficam de fora, pela regra "Data:" da Meta (Developer Policy, seção 5): o que vem do Instagram sobre a pessoa só
// serve às mensagens.
//
// É A MESMA CASCA DA ROTA DO ARQUIVO COMPLETO (`../csv-completo`), e pelo mesmo motivo: o handler começa em
// `sessaoDoCookie`, e tudo o que decide o arquivo (a peneira, as colunas, cada célula) mora em
// `lib/exportacao-de-contatos.ts`, que é puro e tem caso. Aqui só fica o que precisa de servidor: autenticar, achar a
// conta, consultar e devolver.
//
// A CONSULTA É A MESMA DE LÁ: o `username` e o `name` vêm porque a busca procura neles, e a `categoria` porque o
// recorte peneira por ela. Eles não chegam ao arquivo: `csvDaProspeccao` monta cada linha só com o registro. A
// leitura passa por `contatoExportavelDaLinha`, que para se uma coluna do `select` faltar.
export async function GET(req: NextRequest) {
  if (!(await sessaoDoCookie(req.cookies.get(SESSION_COOKIE)?.value))) {
    return new NextResponse("unauthorized", { status: 401 });
  }
  const account = await getSelectedAccount();
  if (!account) {
    return NextResponse.json({ error: "Conecte o Instagram primeiro" }, { status: 400 });
  }

  const recorte = recorteDaUrl(req.nextUrl.searchParams);
  const linhas = (await sql().query(
    `select c.username, c.name, c.categoria, c.campos
     from contacts c
     where c.account_id = $1
     order by c.first_contact_at desc`,
    [account.ig_user_id]
  )) as Record<string, unknown>[];
  const csv = csvDaProspeccao(peneirar(linhas.map(contatoExportavelDaLinha), recorte));

  // O PREFIXO `prospeccao-` separa este arquivo do `contatos-` e do `emails-` na pasta de downloads.
  // Brasília, não UTC: exportar às 22h nomeava o arquivo com a data de amanhã.
  const nome = nomeDoArquivo(
    "prospeccao",
    account.username ?? account.ig_user_id,
    recorte.filtro,
    diaDaChave(new Date())
  );

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${nome}"`,
    },
  });
}
```

<!-- bloco: faixa-cabeca-hoje -->
```tsx
// A FAIXA DE "EXPORTAR TODOS OS DADOS" — a frase e o botão, num componente só.
```

<!-- bloco: faixa-cabeca-novo -->
```tsx
// A FAIXA DE "EXPORTAR TODOS OS DADOS" — a frase e o botão, num componente só. Desde 8/12/2026, com o segundo botão,
// o "Exportar para prospecção" (docs/specs/2026-12-08-prospeccao-por-ramo.md), e a nota do que ele leva.
```

<!-- bloco: faixa-botoes-hoje -->
```tsx
      <a
        href={urlDaExportacao("/api/contatos/csv-completo", recorte)}
        className={btnGhost}
        download
      >
        Exportar todos os dados
      </a>
    </div>
```

<!-- bloco: faixa-botoes-novo -->
```tsx
      <div className="flex flex-wrap items-center gap-2">
        <a
          href={urlDaExportacao("/api/contatos/csv-completo", recorte)}
          className={btnGhost}
          download
        >
          Exportar todos os dados
        </a>
        {/* O BOTÃO DA PROSPECÇÃO: o MESMO recorte, pela MESMA `urlDaExportacao`, e por isso a frase ao lado conta as
            pessoas dele também. */}
        <a
          href={urlDaExportacao("/api/contatos/csv-prospeccao", recorte)}
          className={btnGhost}
          download
        >
          Exportar para prospecção
        </a>
      </div>
      <p className={`w-full text-xs ${muted}`}>
        A planilha de prospecção leva só o que a pessoa escreveu: nome informado, e-mail, telefone e ramo.
      </p>
    </div>
```

- [ ] **Passo F2.1: os testes, e o vermelho medido com o código ausente**

```bash
set -o pipefail
S="C:/Users/Usuario/AppData/Local/Temp/claude/s/081775344220/scratchpad"
L="$S/prospeccao"; P="$L/plano.md"; E="$S/x"; RAMO=prospeccao
cd "$E" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
test -z "$(git status --porcelain -uall)" || { echo "a árvore não está limpa: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
node "$L/aplicar-trecho.mjs" "$P" tests/exportacao-de-contatos.test.ts exp-f2-import-hoje exp-f2-import-novo exp-f2-fim-hoje exp-f2-fim-novo || exit 1
node "$L/aplicar-trecho.mjs" "$P" testes-dom/faixa-da-exportacao.dom.tsx faixa-teste-fim-hoje faixa-teste-fim-novo || exit 1
npx --no-install vitest run tests/exportacao-de-contatos.test.ts > "$L/exec-f2-vermelho.log" 2>&1; echo "vitest puro: $?"
sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f2-vermelho.log" | grep -E "^\s*(Test Files|Tests)\s|^\s*(×|✗)"
npx --no-install vitest run --config vitest.dom.config.ts testes-dom/faixa-da-exportacao.dom.tsx > "$L/exec-f2-vermelho-tela.log" 2>&1; echo "vitest tela: $?"
sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f2-vermelho-tela.log" | grep -E "^\s*(Test Files|Tests)\s|^\s*(×|✗)"
date '+%d/%m/%Y %H:%M:%S'
```

Esperado: dois "TROCADO" (o da exportação, 1178 -> 1260 linhas; o da faixa, 202 -> 252 linhas); "vitest puro:
1", com "Tests 8 failed | 82 passed (90)": caem os oito casos do `csvDaProspeccao` que chamam a função (ela ainda não
existe), e o do nome do arquivo passa; "vitest tela: 1", com "Tests 4 failed | 8 passed (12)": os quatro casos novos
caem, porque o botão da prospecção ainda não está na faixa; o date.

- [ ] **Passo F2.2: o código, o verde, as suítes, a varredura e a guarda**

```bash
set -o pipefail
S="C:/Users/Usuario/AppData/Local/Temp/claude/s/081775344220/scratchpad"
L="$S/prospeccao"; P="$L/plano.md"; E="$S/x"; RAMO=prospeccao
ROTA=app/api/contatos/csv-prospeccao/route.ts
cd "$E" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
node "$L/aplicar-trecho.mjs" "$P" lib/exportacao-de-contatos.ts exp-f2-dois-hoje exp-f2-dois-novo exp-f2-terceiro-hoje exp-f2-terceiro-novo exp-f2-funcao-hoje exp-f2-funcao-novo || exit 1
test ! -e "$ROTA" || { echo "a rota da prospecção já existe: pare"; exit 1; }
mkdir -p app/api/contatos/csv-prospeccao || exit 1
node "$L/extrair-bloco.mjs" "$P" "$ROTA" "$ROTA" || exit 1
node "$L/aplicar-trecho.mjs" "$P" app/contatos/faixa-da-exportacao.tsx faixa-cabeca-hoje faixa-cabeca-novo faixa-botoes-hoje faixa-botoes-novo || exit 1
npx --no-install vitest run tests/exportacao-de-contatos.test.ts > "$L/exec-f2-verde.log" 2>&1; echo "vitest puro: $?"
sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f2-verde.log" | grep -E "^\s*(Test Files|Tests)\s"
npx --no-install vitest run --config vitest.dom.config.ts testes-dom/faixa-da-exportacao.dom.tsx > "$L/exec-f2-verde-tela.log" 2>&1; echo "vitest tela: $?"
sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f2-verde-tela.log" | grep -E "^\s*(Test Files|Tests)\s"
npm run typecheck > "$L/exec-f2-tsc.log" 2>&1; echo "typecheck: $?"
npm run lint > "$L/exec-f2-lint.log" 2>&1; echo "lint: $?"
npm test > "$L/exec-f2-puros.log" 2>&1; echo "puros: $?"; sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f2-puros.log" | grep -E "^\s*(Test Files|Tests)\s"
node "$L/varrer-texto.mjs" lib/exportacao-de-contatos.ts "$ROTA" app/contatos/faixa-da-exportacao.tsx tests/exportacao-de-contatos.test.ts testes-dom/faixa-da-exportacao.dom.tsx || exit 1
node "$L/guarda-prospeccao.mjs" "$E" f2; echo "guarda: $?"
date '+%d/%m/%Y %H:%M:%S'
```

Esperado: o "TROCADO" da exportação (950 -> 1018 linhas), o "GRAVADO" da rota (63 linhas) e o "TROCADO" da faixa
(126 -> 141 linhas); "vitest puro: 0" com "Tests 90 passed
(90)"; "vitest tela: 0" com "Tests 12 passed (12)"; o typecheck e o lint com 0; os puros com 0, "Test Files 172 passed
(172)" e "Tests 4015 passed (4015)" (os 4006 da F1, mais os 9 desta fase); "limpo" nos cinco (LF); a guarda com os
dez "dentro" (a spec, os cinco da F1 e os três da F2, cada um "como no ensaio", e o plano), "guarda (f2): só o
previsto" e 0; o date.

- [ ] **Passo F2.2b: a suíte de tela (o 614)**

```bash
set -o pipefail
S="C:/Users/Usuario/AppData/Local/Temp/claude/s/081775344220/scratchpad"
L="$S/prospeccao"; E="$S/x"; RAMO=prospeccao
cd "$E" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
npm run test:dom > "$L/exec-f2-tela.log" 2>&1; echo "tela: $?"
sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f2-tela.log" | grep -E "^\s*(Test Files|Tests)\s"
date '+%d/%m/%Y %H:%M:%S'
```

Esperado: "nenhuma variável com URL de banco"; "tela: 0"; "Test Files 38 passed (38)" e "Tests 370 passed (370)" (os 366
da F1, mais os 4 desta fase); o date. Outro número é divergência.

- [ ] **Passo F2.3: o commit (um comando à parte)**

```bash
set -o pipefail
cd "C:/Users/Usuario/AppData/Local/Temp/claude/s/081775344220/scratchpad/x" || exit 1
test "$(git branch --show-current)" = prospeccao && git add lib/exportacao-de-contatos.ts app/api/contatos/csv-prospeccao/route.ts app/contatos/faixa-da-exportacao.tsx tests/exportacao-de-contatos.test.ts testes-dom/faixa-da-exportacao.dom.tsx && git commit -q -m "Um botão novo na tela Contatos exporta, para prospecção, só o que a pessoa escreveu na DM" -m "A planilha leva o nome informado, o e-mail, o telefone e o ramo de quem está na tela. O @ e o nome do perfil ficam de fora: pela regra da Meta, o que vem do Instagram sobre a pessoa só serve às mensagens." && git log -1 --format='%h %s' && test "$(git show HEAD | git patch-id --stable | cut -c1-40)" = f69649407bf984e40e511cd7156359800369cc12 && echo "patch-id igual ao do ensaio (F2, f6964940…)" && git show --stat --format= HEAD | tail -1 && date '+%d/%m/%Y %H:%M:%S' || { echo "o commit da F2 falhou: pare"; exit 1; }
```

Esperado: o commit; "patch-id igual ao do ensaio (F2, f6964940…)"; "5 files changed, 288 insertions(+), 10
deletions(-)"; o date.

---

## F3: os dois botões de hoje sem o @ e o nome do perfil

**Arquivos:** o teste primeiro (`tests/exportacao-de-contatos.test.ts`), depois `lib/exportacao-de-contatos.ts`,
`app/api/contatos/csv/route.ts`, `app/api/contatos/csv-completo/route.ts`, `COMECE-AQUI.md`, `lib/campos.ts`,
`app/contatos/page.tsx` e `app/contatos/faixa-da-exportacao.tsx`.
**O que ela entrega:** a decisão do Victor na caixa "Botões" (11:32): o "Exportar CSV" mantém a montagem e o cabeçalho
`Nome;E-mail`, e o Nome passa a ser o que a pessoa informou (`nomeInformadoDoContato`); o "Exportar todos os dados"
perde as duas colunas do perfil e monta cada linha só com o registro; os comentários das duas rotas e do módulo dizem a
decisão nova (o 591 fecha, e o 612 das rotas também); e a linha do COMECE-AQUI (a spec a punha na F2, mas ela diz que
as planilhas saem sem o @, e isso só é verdade depois da F3).
**Os comentários dos três botões:** os comentários que a F3 deixaria falando do perfil (a neutralização, o rótulo
"Nome informado", a célula do campo livre, o cabeçalho dos casos da injeção) e os que a F2 deixou contando dois
botões, duas rotas ou dois arquivos passam a dizer o que é. Os blocos são `exp-f3-tresRotas`, `exp-f3-injecao`,
`exp-f3-celula`, `exp-f3-topo`, `exp-f3-rotas`, `exp-f3-neutraliza`, `exp-f3-juntos`, `exp-f3-molde`,
`exp-f3-selecionam`, `exp-f3-link`, `exp-f3-peneirar`, `exp-f3-homonimas`, `exp-f3-fullname`, `csv-botoes`,
`completo-prefixo`, `faixa-tres-rotas`, `campos-tres-botoes` (o botão antigo, com a terceira mudança: o nome) e
`page-tres-rotas`. O `completo-cabeca` cresceu para pegar a linha vizinha.
**As duas exceções (o 618):** a promessa de setembro sobre o "Exportar CSV" cedeu duas vezes, a fórmula e, desde
8/12/2026, o nome, e a montagem continua presa byte a byte. Os blocos `exp-f3-montagem` e `exp-f3-excecoes` (no teste)
e `csv-excecoes` (na rota da lista, no lugar do `csv-perfil` da v2.1) contam essa história, como o cabeçalho novo do
módulo.
**A frase do vazio da busca:** o bloco `page-frase-busca` (um desvio da spec, escrito nas restrições globais).
**Os dois trechos com o BOM:** os blocos `exp-f3-inteiro-hoje` e `exp-f3-vazio-hoje` têm, depois da aspa, o caractere
invisível U+FEFF, como o arquivo de teste de hoje. Os blocos novos escrevem `\uFEFF`, visível, como os casos da F2.

### Os testes (primeiro)

<!-- bloco: exp-f3-tresRotas-hoje -->
```ts
// As duas rotas de exportação (`app/api/contatos/csv/route.ts` e
// `app/api/contatos/csv-completo/route.ts`) começam em `sessaoDoCookie`, e
```

<!-- bloco: exp-f3-tresRotas-novo -->
```ts
// As três rotas de exportação (`app/api/contatos/csv/route.ts`,
// `app/api/contatos/csv-completo/route.ts` e, desde 8/12/2026,
// `app/api/contatos/csv-prospeccao/route.ts`) começam em `sessaoDoCookie`, e
```

<!-- bloco: exp-f3-montagem-hoje -->
```ts
// O ARQUIVO DO BOTÃO ANTIGO É PRESO BYTE A BYTE (o primeiro bloco abaixo): o
// dono decidiu que ele não muda, e "não muda" só é verificável se alguém
// estiver conferindo os bytes.
```

<!-- bloco: exp-f3-montagem-novo -->
```ts
// A MONTAGEM DO ARQUIVO DO BOTÃO ANTIGO É PRESA BYTE A BYTE (o bloco de
// `csvDaListaDeEmail`, abaixo): o dono decidiu que ela não muda, e "não muda"
// só é verificável se alguém estiver conferindo os bytes. O CONTEÚDO dele
// cedeu duas vezes, e as duas estão contadas no cabeçalho daquele bloco.
```

<!-- bloco: exp-f3-injecao-hoje -->
```ts
// O nome do perfil, o @ e a resposta do campo livre são digitados por quem
// mandou a mensagem, e o arquivo é aberto com dois cliques na máquina do
// marketing. Uma célula que COMEÇA com `=`, `+`, `-`, `@`, TAB ou CR é
// executada pelo Excel e pelo Google Sheets ao ABRIR, sem ninguém clicar em
// nada. Os DOIS botões neutralizam, pela MESMA função.
```

<!-- bloco: exp-f3-injecao-novo -->
```ts
// O nome informado e a resposta do campo livre são digitados por quem mandou a
// mensagem (até 8/12/2026, as planilhas levavam também o nome do perfil e o
// @), e o arquivo é aberto com dois cliques na máquina do marketing. Uma célula
// que COMEÇA com `=`, `+`, `-`, `@`, TAB ou CR é executada pelo Excel e pelo
// Google Sheets ao ABRIR, sem ninguém clicar em nada. Os TRÊS botões
// neutralizam, pela MESMA função.
```

<!-- bloco: exp-f3-celula-hoje -->
```ts
  it("a célula crua também é neutralizada — é a MESMA `cell` dos dois arquivos", () => {
```

<!-- bloco: exp-f3-celula-novo -->
```ts
  it("a célula crua também é neutralizada — é a MESMA `cell` dos três arquivos", () => {
```

<!-- bloco: exp-f3-excecoes-hoje -->
```ts
// O BOTÃO ANTIGO — O ARQUIVO DELE NÃO MUDA, COM UMA EXCEÇÃO NOMEADA.
//
// Decisão do dono: "Exportar CSV" é a lista de e-mail, e o CONTEÚDO dele —
// quais contatos, quais colunas — não muda nem um byte. A exceção, decidida
// pelo dono depois: a neutralização de fórmula (`neutralizarFormula`), que vale
// para os DOIS arquivos pela mesma função, porque tratar o mesmo dado de dois
// jeitos seria pior do que mudar estes bytes. Ela só toca a linha cujo nome
// COMEÇA com `=`, `+`, `-`, `@`, TAB ou CR; todo o resto continua idêntico, e
// as cinco primeiras linhas do caso abaixo são a prova disso.
```

<!-- bloco: exp-f3-excecoes-novo -->
```ts
// O BOTÃO ANTIGO — O ARQUIVO DELE, COM AS DUAS EXCEÇÕES NOMEADAS.
//
// Decisão do dono, em setembro: "Exportar CSV" é a lista de e-mail, e o
// CONTEÚDO dele — quais contatos, quais colunas — não muda nem um byte. A
// promessa cedeu duas vezes, as duas por decisão do dono. A primeira é a
// neutralização de fórmula (`neutralizarFormula`), que vale para os TRÊS
// arquivos pela mesma função, porque tratar o mesmo dado de dois jeitos seria
// pior do que mudar estes bytes; ela só toca a linha cujo nome COMEÇA com `=`,
// `+`, `-`, `@`, TAB ou CR. A segunda, desde 8/12/2026, é o Nome: era o do
// perfil do Instagram (ou o @) e passou a ser o que a pessoa informou na DM
// (`listaDeEmailDaTela`), então os bytes do Nome mudam em toda linha. A
// MONTAGEM — as duas colunas, os cabeçalhos, o escape, o separador e o BOM —
// continua idêntica, e as cinco primeiras linhas do caso abaixo são a prova
// disso.
```

<!-- bloco: exp-f3-ordem-hoje -->
```ts
  it("a ordem é: quem é a pessoa, a categoria, o catálogo, e então os campos livres", () => {
    const c = contato({ campos: { cidade: coletado("Santos") } });
    expect(cabecalhos([c])).toEqual([
      "Nome completo",
      "Username (@)",
      "Categoria",
```

<!-- bloco: exp-f3-ordem-novo -->
```ts
  // AS DUAS COLUNAS DO PERFIL SAÍRAM EM 8/12/2026, por decisão do Victor (a caixa "Botões" da
  // docs/specs/2026-12-08-prospeccao-por-ramo.md): pela regra "Data:" da Meta, o @ e o nome do perfil só servem às
  // mensagens. O arquivo começa na categoria.
  it("a ordem é: a categoria, o catálogo, e então os campos livres", () => {
    const c = contato({ campos: { cidade: coletado("Santos") } });
    expect(cabecalhos([c])).toEqual([
      "Categoria",
```

<!-- bloco: exp-f3-lidas-hoje -->
```ts
    expect(cabecalhos([], [campo("nascimento"), campo("telefone")])).toEqual([
      "Nome completo",
      "Username (@)",
      "Categoria",
```

<!-- bloco: exp-f3-lidas-novo -->
```ts
    expect(cabecalhos([], [campo("nascimento"), campo("telefone")])).toEqual([
      "Categoria",
```

<!-- bloco: exp-f3-renomeado-hoje -->
```ts
    expect(cabecalhos([], [renomeado])).toEqual([
      "Nome completo",
      "Username (@)",
      "Categoria",
```

<!-- bloco: exp-f3-renomeado-novo -->
```ts
    expect(cabecalhos([], [renomeado])).toEqual([
      "Categoria",
```

<!-- bloco: exp-f3-semEmail-hoje -->
```ts
    const csv = csvCompletoDeContatos([
      contato({ username: "sem.email", name: "Zé" }),
    ]);
    expect(colunaDe(csv, "Username (@)")).toEqual(["sem.email"]);
```

<!-- bloco: exp-f3-semEmail-novo -->
```ts
    const csv = csvCompletoDeContatos([
      contato({ username: "sem.email", name: "Zé", categoria: "aluno" }),
    ]);
    expect(colunaDe(csv, "Categoria")).toEqual(["aluno"]);
```

<!-- bloco: exp-f3-semNome-hoje -->
```ts
  it("quem não tem nome público cai no @, como na tela", () => {
    const csv = csvCompletoDeContatos([contato({ username: "ana", name: null })]);
    expect(colunaDe(csv, "Nome completo")).toEqual(["ana"]);
  });
```

<!-- bloco: exp-f3-semNome-novo -->
```ts
  // O CASO QUE PRENDE A DECISÃO DE 8/12/2026: o contato chega COM o @ e o nome do perfil, e nenhum dos dois cai em
  // célula nenhuma.
  it("o @ e o nome do perfil não entram no arquivo, em célula nenhuma", () => {
    const csv = csvCompletoDeContatos([
      contato({ username: "perfil.de.instagram", name: "Nome Do Perfil", categoria: "aluno" }),
    ]);
    expect(csv).not.toContain("perfil.de.instagram");
    expect(csv).not.toContain("Nome Do Perfil");
  });
```

<!-- bloco: exp-f3-inteiro-hoje -->
```ts
    expect(csv).toBe(
      "﻿Nome completo;Username (@);Categoria;E-mail;Telefone / WhatsApp;" +
        "Nome informado;Data de nascimento;qual_sua_cidade\r\n" +
        "Ana Souza;ana;aluno;ana@email.com;11999998888;;;Osasco"
    );
```

<!-- bloco: exp-f3-inteiro-novo -->
```ts
    expect(csv).toBe(
      "\uFEFFCategoria;E-mail;Telefone / WhatsApp;" +
        "Nome informado;Data de nascimento;qual_sua_cidade\r\n" +
        "aluno;ana@email.com;11999998888;;;Osasco"
    );
```

<!-- bloco: exp-f3-formula-hoje -->
```ts
  // A INJEÇÃO PELO BOTÃO NOVO, NAS QUATRO COLUNAS QUE O LEAD ESCREVE. As duas
  // de perfil vêm do Instagram, a categoria o dono digita, e o campo livre é a
  // resposta que o próprio lead mandou por DM — que é a coluna que esta tarefa
  // acabou de criar, e a mais fácil de plantar de fora.
  it("nome, @, categoria e campo livre não viram fórmula na planilha", () => {
    const csv = csvCompletoDeContatos([
      contato({
        username: "=cmd|' /C calc'!A0",
        name: '=HYPERLINK("http://mau","clique")',
        categoria: "+aluno",
        campos: { qual_sua_cidade: coletado("@SUM(1:1)"), obs: coletado("-2+3") },
      }),
    ]);
    expect(colunaDe(csv, "Username (@)")).toEqual(["'=cmd|' /C calc'!A0"]);
    expect(colunaDe(csv, "Categoria")).toEqual(["'+aluno"]);
```

<!-- bloco: exp-f3-formula-novo -->
```ts
  // A INJEÇÃO PELO BOTÃO NOVO, NAS COLUNAS QUE O LEAD ESCREVE. A categoria o dono
  // digita, e o nome informado e o campo livre são respostas que o próprio lead
  // mandou por DM — as mais fáceis de plantar de fora. As duas de perfil saíram em
  // 8/12/2026, e o nome com fórmula agora chega pela resposta à pergunta do nome.
  it("nome informado, categoria e campo livre não viram fórmula na planilha", () => {
    const csv = csvCompletoDeContatos([
      contato({
        categoria: "+aluno",
        campos: {
          nome_informado: coletado('=HYPERLINK("http://mau","clique")'),
          qual_sua_cidade: coletado("@SUM(1:1)"),
          obs: coletado("-2+3"),
        },
      }),
    ]);
    expect(colunaDe(csv, "Categoria")).toEqual(["'+aluno"]);
```

<!-- bloco: exp-f3-vazio-hoje -->
```ts
    expect(csvCompletoDeContatos([])).toBe(
      "﻿Nome completo;Username (@);Categoria;E-mail;Telefone / WhatsApp;" +
        "Nome informado;Data de nascimento"
    );
```

<!-- bloco: exp-f3-vazio-novo -->
```ts
    expect(csvCompletoDeContatos([])).toBe(
      "\uFEFFCategoria;E-mail;Telefone / WhatsApp;Nome informado;Data de nascimento"
    );
```

<!-- bloco: exp-f3-linha-hoje -->
```ts
  const linha = (p: Partial<ContatoExportavel> & { nome: string | null }) => ({
    ...contato(p),
    nome: p.nome,
  });
```

<!-- bloco: exp-f3-linha-novo -->
```ts
  // O NOME DA LISTA É O QUE A PESSOA INFORMOU, desde 8/12/2026 (a caixa "Botões" da
  // docs/specs/2026-12-08-prospeccao-por-ramo.md): o `nome` de cada linha abaixo é semeado no registro, sob
  // `nome_informado`, e o nome do perfil (`name`) fica diferente de propósito, para os casos provarem qual dos dois
  // saiu.
  const linha = (p: Partial<ContatoExportavel> & { nome: string | null }) => {
    const { nome, ...resto } = p;
    const campos = (resto.campos ?? {}) as Record<string, unknown>;
    return contato({
      ...resto,
      name: "Nome do perfil",
      campos: nome === null ? campos : { ...campos, nome_informado: coletado(nome) },
    });
  };
```

<!-- bloco: exp-f3-novos-hoje -->
```ts
// ------------------------------------------------------------
// `linhaDaListaDeEmail` — A COLUNA QUE SOME DO `select` DA ROTA CONGELADA.
```

<!-- bloco: exp-f3-novos-novo -->
```ts
// ------------------------------------------------------------
// O NOME DO ARQUIVO CONGELADO, DESDE 8/12/2026 — o que a pessoa informou, e não o do perfil
// (docs/specs/2026-12-08-prospeccao-por-ramo.md, a caixa "Botões").
// ------------------------------------------------------------
describe("listaDeEmailDaTela — o nome é o que a pessoa informou", () => {
  const TUDO: FiltroDeCategoria = { tipo: "tudo" };

  it("quem não informou o nome sai com a célula Nome vazia, mesmo com nome no perfil", () => {
    const lista = [
      contato({ username: "perfil.um", name: "Nome Do Perfil", campos: { email: coletado("um@email.com") } }),
    ];
    expect(listaDeEmailDaTela(recortarTela(lista, TUDO, null))).toEqual([{ nome: "", email: "um@email.com" }]);
  });

  it("o nome que sai é o informado, e não o do perfil nem o @", () => {
    const lista = [
      contato({
        username: "perfil.dois",
        name: "Nome Do Perfil",
        campos: { email: coletado("dois@email.com"), nome_informado: coletado("Dora") },
      }),
    ];
    const csv = csvDaListaDeEmail(listaDeEmailDaTela(recortarTela(lista, TUDO, null)));
    expect(csv.split("\r\n")[1]).toBe("Dora;dois@email.com");
    expect(csv).not.toContain("Nome Do Perfil");
    expect(csv).not.toContain("perfil.dois");
  });
});

// ------------------------------------------------------------
// `linhaDaListaDeEmail` — A COLUNA QUE SOME DO `select` DA ROTA CONGELADA.
```

<!-- bloco: exp-f3-completa-hoje -->
```ts
    expect(linhaDaListaDeEmail(linhaDoBanco())).toEqual({
      nome: "Ana Souza",
      username: "ana",
```

<!-- bloco: exp-f3-completa-novo -->
```ts
    expect(linhaDaListaDeEmail(linhaDoBanco())).toEqual({
      username: "ana",
```

<!-- bloco: exp-f3-cinco-hoje -->
```ts
  it("CADA uma das cinco colunas, faltando, estoura dizendo o nome dela", () => {
    // UMA POR UMA, e não só `campos`: as cinco são usadas (o nome é a primeira
    // coluna do arquivo, `username`/`name` e o e-mail resolvido são os campos da
    // busca, `campos` é de onde o e-mail sai e `categoria` é a peneira do
    // recorte), então cada uma que sumir estraga o arquivo de um jeito diferente
    // e calado. Eram SEIS até o Passo 2a: a sexta era a coluna `email`, e ela
    // saiu do `select` da rota junto com a queda que a lia.
    for (const coluna of ["nome", "username", "name", "campos", "categoria"]) {
```

<!-- bloco: exp-f3-cinco-novo -->
```ts
  it("CADA uma das quatro colunas, faltando, estoura dizendo o nome dela", () => {
    // UMA POR UMA, e não só `campos`: as quatro são usadas (`username` e `name`
    // são campos da busca, `campos` é de onde saem o e-mail, o ramo e o nome
    // informado, e `categoria` é a peneira do recorte), então cada uma que
    // sumir estraga o arquivo de um jeito diferente e calado. Eram SEIS até o
    // Passo 2a (a sexta era a coluna `email`) e CINCO até 8/12/2026 (a quinta era
    // o `nome`, o nome do perfil que a consulta montava).
    for (const coluna of ["username", "name", "campos", "categoria"]) {
```

<!-- bloco: exp-f3-semNomeLinha-hoje -->
```ts
  it("a mensagem diz as DUAS que faltaram, e não só a primeira", () => {
    const linha: Record<string, unknown> = linhaDoBanco();
    delete linha.campos;
    delete linha.categoria;
    expect(() => linhaDaListaDeEmail(linha)).toThrow(/campos, categoria/);
  });
});
```

<!-- bloco: exp-f3-semNomeLinha-novo -->
```ts
  it("a mensagem diz as DUAS que faltaram, e não só a primeira", () => {
    const linha: Record<string, unknown> = linhaDoBanco();
    delete linha.campos;
    delete linha.categoria;
    expect(() => linhaDaListaDeEmail(linha)).toThrow(/campos, categoria/);
  });

  // O `nome` SAIU DA CONSULTA EM 8/12/2026 (o `coalesce` do nome do perfil): a linha sem ele atravessa.
  it("a linha SEM o `nome` atravessa: a consulta não o traz mais", () => {
    const linha: Record<string, unknown> = linhaDoBanco();
    delete linha.nome;
    expect(() => linhaDaListaDeEmail(linha)).not.toThrow();
  });
});
```

### O código

<!-- bloco: exp-f3-topo-hoje -->
```ts
// O QUE DECIDE O ARQUIVO CSV — os dois botões de exportar, num módulo PURO.
```

<!-- bloco: exp-f3-topo-novo -->
```ts
// O QUE DECIDE O ARQUIVO CSV — os três botões de exportar, num módulo PURO.
```

<!-- bloco: exp-f3-rotas-hoje -->
```ts
// E AQUI A PUREZA NÃO É ESTILO, É A ÚNICA REDE POSSÍVEL. As duas rotas de
// exportação (`app/api/contatos/csv/route.ts` e
// `app/api/contatos/csv-completo/route.ts`) começam em `sessaoDoCookie`, e
```

<!-- bloco: exp-f3-rotas-novo -->
```ts
// E AQUI A PUREZA NÃO É ESTILO, É A ÚNICA REDE POSSÍVEL. As três rotas de
// exportação (`app/api/contatos/csv/route.ts`,
// `app/api/contatos/csv-completo/route.ts` e, desde 8/12/2026,
// `app/api/contatos/csv-prospeccao/route.ts`) começam em `sessaoDoCookie`, e
```

<!-- bloco: exp-f3-cabeca-hoje -->
```ts
// SÃO TRÊS BOTÕES, E O ANTIGO NÃO MUDA — decisão do dono.
//
//   "Exportar CSV" (seção "Com e-mail") é A LISTA DE E-MAIL: duas colunas, só
//     quem tem e-mail, e o CONTEÚDO dele — quais contatos, quais colunas — não
//     muda nem um byte. `csvDaListaDeEmail`, abaixo, é a MONTAGEM daquele
//     arquivo, e o caso byte a byte de tests/exportacao-de-contatos.test.ts é a
//     única coisa nesta base capaz de acusar uma mudança nela;
//     `listaDeEmailDaTela` é o CONTEÚDO — quem entra e com que e-mail — e tem o
//     caso byte a byte do arquivo inteiro, do recorte ao CSV.
//     A EXCEÇÃO, DECIDIDA PELO DONO DEPOIS, é a neutralização de fórmula
//     (`neutralizarFormula`): ela muda os bytes da linha cujo nome COMEÇA com
//     `=`, `+`, `-`, `@`, TAB ou CR, e vale para os dois arquivos pela MESMA
//     função — o porquê está escrito nela.
```

<!-- bloco: exp-f3-cabeca-novo -->
```ts
// SÃO TRÊS BOTÕES, E NENHUM LEVA O @ NEM O NOME DO PERFIL — decisão do Victor,
// em 8/12/2026 (docs/specs/2026-12-08-prospeccao-por-ramo.md, a caixa "Botões").
// O porquê é a regra "Data:" da Meta (Developer Policy, seção 5): o que vem do
// Instagram sobre a pessoa só serve às mensagens; o que ela escreveu, não.
//
//   "Exportar CSV" (seção "Com e-mail") é A LISTA DE E-MAIL: duas colunas, só
//     quem tem e-mail. A MONTAGEM dele não muda: `csvDaListaDeEmail`, abaixo, e
//     o caso byte a byte de tests/exportacao-de-contatos.test.ts, a única coisa
//     nesta base capaz de acusar uma mudança nela. O CONTEÚDO é
//     `listaDeEmailDaTela` — quem entra, com que nome e com que e-mail — e tem o
//     caso byte a byte do arquivo inteiro, do recorte ao CSV.
//     O COMBINADO DE SETEMBRO ERA QUE NEM O CONTEÚDO MUDAVA, e ele cedeu duas
//     vezes, as duas por decisão do dono: a neutralização de fórmula
//     (`neutralizarFormula`), que muda os bytes da linha cujo nome COMEÇA com
//     `=`, `+`, `-`, `@`, TAB ou CR, pela MESMA função nos arquivos; e, em
//     8/12/2026, o NOME, que era o do perfil do Instagram (ou o @) e passou a
//     ser o que a pessoa informou na DM (`nomeInformadoDoContato`).
```

<!-- bloco: exp-f3-completo-cabeca-hoje -->
```ts
//   "Exportar todos os dados" leva TODO contato do recorte, tenha e-mail ou
//     não, com as colunas do catálogo (lib/campos.ts) e os campos livres que o
//     próprio marketing nomeou. `csvCompletoDeContatos`.
```

<!-- bloco: exp-f3-completo-cabeca-novo -->
```ts
//   "Exportar todos os dados" leva TODO contato do recorte, tenha e-mail ou
//     não, com a categoria, as colunas do catálogo (lib/campos.ts) e os campos
//     livres que o próprio marketing nomeou; desde 8/12/2026, sem as duas
//     colunas do perfil. `csvCompletoDeContatos`.
```

<!-- bloco: exp-f3-neutraliza-hoje -->
```ts
 * A NEUTRALIZAÇÃO DA FÓRMULA — e por que ela vale para OS DOIS ARQUIVOS.
 *
 * O DADO DESTAS COLUNAS VEM DE DM DO INSTAGRAM: o nome do perfil, o @ e, desde
 * a coleta de dados, a resposta que o próprio lead digitou num campo que o
 * marketing inventou. É entrada não confiável por definição, e o arquivo é
```

<!-- bloco: exp-f3-neutraliza-novo -->
```ts
 * A NEUTRALIZAÇÃO DA FÓRMULA — e por que ela vale para OS TRÊS ARQUIVOS.
 *
 * O DADO DESTAS COLUNAS VEM DE DM DO INSTAGRAM: a resposta que o próprio lead
 * digitou, num campo do catálogo ou num que o marketing inventou (até
 * 8/12/2026, também o nome do perfil e o @, que saíram das planilhas). É
 * entrada não confiável por definição, e o arquivo é
```

<!-- bloco: exp-f3-juntos-hoje -->
```ts
 * ELA MORA DENTRO DE `cell`, E É POR ISSO QUE OS DOIS ARQUIVOS A GANHAM JUNTOS.
```

<!-- bloco: exp-f3-juntos-novo -->
```ts
 * ELA MORA DENTRO DE `cell`, E É POR ISSO QUE OS TRÊS ARQUIVOS A GANHAM JUNTOS.
```

<!-- bloco: exp-f3-molde-hoje -->
```ts
 * O nome do arquivo baixado — o mesmo molde para os dois botões.
 *
 * O PREFIXO É O QUE OS DISTINGUE na pasta de downloads (`emails-…` e
 * `contatos-…`), e ele é parâmetro e não constante porque os dois arquivos são
 * coisas diferentes: um é a lista de e-mail, o outro é o dado inteiro. O resto
 * — a conta, o apelido do recorte, o dia — é igual, e por isso mora num lugar
```

<!-- bloco: exp-f3-molde-novo -->
```ts
 * O nome do arquivo baixado — o mesmo molde para os três botões.
 *
 * O PREFIXO É O QUE OS DISTINGUE na pasta de downloads (`emails-…`,
 * `contatos-…` e, desde 8/12/2026, `prospeccao-…`), e ele é parâmetro e não
 * constante porque os três arquivos são coisas diferentes: a lista de e-mail, o
 * dado inteiro e a planilha de prospecção. O resto — a conta, o apelido do
 * recorte, o dia — é igual, e por isso mora num lugar
```

<!-- bloco: exp-f3-nomeInformado-hoje -->
```ts
export function ramoDoContato(contato: ContatoComEmail): string {
  return valorDaVariavel(CHAVE_DO_RAMO, contextoDoContato(contato));
}
```

<!-- bloco: exp-f3-nomeInformado-novo -->
```ts
export function ramoDoContato(contato: ContatoComEmail): string {
  return valorDaVariavel(CHAVE_DO_RAMO, contextoDoContato(contato));
}

/**
 * O NOME QUE A PESSOA INFORMOU, OU TEXTO VAZIO — irmã de `emailDoContato` e de `ramoDoContato`. A chave é a do campo
 * do catálogo (`nome_informado`, o bloco "Pedir nome"), escrita aqui como o `emailDoContato` escreve a dele, e lida
 * pela mesma regra de `lib/variables.ts`. É ela, e não o nome do perfil do Instagram, que vai às planilhas desde
 * 8/12/2026 (docs/specs/2026-12-08-prospeccao-por-ramo.md, a caixa "Botões").
 */
export function nomeInformadoDoContato(contato: ContatoComEmail): string {
  return valorDaVariavel("nome_informado", contextoDoContato(contato));
}
```

<!-- bloco: exp-f3-selecionam-hoje -->
```ts
 * compila: o tipo a exige, e as duas rotas e a página já a selecionam.
```

<!-- bloco: exp-f3-selecionam-novo -->
```ts
 * compila: o tipo a exige, e as três rotas e a página já a selecionam.
```

<!-- bloco: exp-f3-link-hoje -->
```ts
  /** O que os DOIS botões de exportar carregam no link. */
```

<!-- bloco: exp-f3-link-novo -->
```ts
  /** O que os TRÊS botões de exportar carregam no link. */
```

<!-- bloco: exp-f3-peneirar-hoje -->
```ts
  // PELA MESMA `peneirar` DAS DUAS ROTAS, e nunca um `filter` equivalente
```

<!-- bloco: exp-f3-peneirar-novo -->
```ts
  // PELA MESMA `peneirar` DAS TRÊS ROTAS, e nunca um `filter` equivalente
```

<!-- bloco: exp-f3-antigo-hoje -->
```ts
// O BOTÃO ANTIGO — a lista de e-mail, exatamente como sempre foi.
```

<!-- bloco: exp-f3-antigo-novo -->
```ts
// O BOTÃO ANTIGO — a lista de e-mail, com a montagem de sempre e, desde
// 8/12/2026, com o nome que a pessoa informou.
```

<!-- bloco: exp-f3-congelado-hoje -->
```ts
 * O ARQUIVO DO BOTÃO "Exportar CSV" — duas colunas, e o conteúdo dele não muda.
```

<!-- bloco: exp-f3-congelado-novo -->
```ts
 * O ARQUIVO DO BOTÃO "Exportar CSV" — duas colunas, e a montagem dele não muda.
```

<!-- bloco: exp-f3-cabecalhos-hoje -->
```ts
 * OS DOIS CABEÇALHOS SÃO ESCRITOS À MÃO, e continuam sendo, de propósito.
 * "Nome" aqui não é o rótulo de um campo do catálogo — é o `coalesce(name,
 * username)` que a consulta desta rota monta. E "E-mail", que POR ACASO é igual
```

<!-- bloco: exp-f3-cabecalhos-novo -->
```ts
 * OS DOIS CABEÇALHOS SÃO ESCRITOS À MÃO, e continuam sendo, de propósito.
 * "Nome" aqui não é o rótulo de um campo do catálogo: era o `coalesce(name,
 * username)` que a consulta da rota montava, e desde 8/12/2026 é o nome que a
 * pessoa informou (`listaDeEmailDaTela`), sob o mesmo cabeçalho, para o arquivo
 * não mudar de forma. E "E-mail", que POR ACASO é igual
```

<!-- bloco: exp-f3-lista-hoje -->
```ts
 * O ARQUIVO CONTINUA SENDO O MESMO ARQUIVO: `csvDaListaDeEmail` não mudou uma
 * linha, e o caso que compara os bytes dela segue exatamente como estava.
 */
export function listaDeEmailDaTela<T extends ContatoDaTela & { nome: string | null }>(
  tela: TelaDeContatos<T>
): ContatoDaListaDeEmail[] {
  return tela.comEmail.map((c) => ({ nome: c.nome, email: emailDoContato(c) }));
}

/** O que a lista de e-mail precisa da consulta — as seis, e todas são usadas. */
export type LinhaDaListaDeEmail = ContatoDaTela & { nome: string | null };
```

<!-- bloco: exp-f3-lista-novo -->
```ts
 * O ARQUIVO CONTINUA SENDO O MESMO ARQUIVO: `csvDaListaDeEmail` não mudou uma
 * linha, e o caso que compara os bytes dela segue exatamente como estava.
 *
 * E O NOME DA CÉLULA É `nomeInformadoDoContato`, desde 8/12/2026: era o nome do
 * perfil do Instagram (ou o @), que a consulta montava, e pela regra "Data:" da
 * Meta ele só serve às mensagens (docs/specs/2026-12-08-prospeccao-por-ramo.md,
 * a caixa "Botões"). Quem não informou o nome sai com a célula vazia.
 */
export function listaDeEmailDaTela<T extends ContatoDaTela>(
  tela: TelaDeContatos<T>
): ContatoDaListaDeEmail[] {
  return tela.comEmail.map((c) => ({ nome: nomeInformadoDoContato(c), email: emailDoContato(c) }));
}

/** O que a lista de e-mail precisa da consulta — as quatro, e todas são usadas. */
export type LinhaDaListaDeEmail = ContatoDaTela;
```

<!-- bloco: exp-f3-colunas-hoje -->
```ts
const COLUNAS_DA_LISTA_DE_EMAIL = ["nome", "username", "name", "campos", "categoria"] as const;
```

<!-- bloco: exp-f3-colunas-novo -->
```ts
// O `nome` SAIU EM 8/12/2026, junto com o `coalesce` do `select` da rota: o nome
// do arquivo é o que a pessoa informou, e ele sai de `campos`.
const COLUNAS_DA_LISTA_DE_EMAIL = ["username", "name", "campos", "categoria"] as const;
```

<!-- bloco: exp-f3-usadas-hoje -->
```ts
 * AS CINCO COLUNAS SÃO TODAS USADAS, e é o que torna honesto exigir as cinco:
 * `nome` é a primeira coluna do arquivo; `username`, `name` e o e-mail
 * resolvido são os três campos da busca; `campos` é de onde o e-mail sai; e
 * `categoria` é a peneira do recorte. Eram SEIS até o Passo 2a — a sexta era a
 * coluna `email`, e o e-mail resolvido já não vem dela.
```

<!-- bloco: exp-f3-usadas-novo -->
```ts
 * AS QUATRO COLUNAS SÃO TODAS USADAS, e é o que torna honesto exigir as quatro:
 * `username` e `name` são campos da busca; `campos` é de onde saem o e-mail, o
 * ramo e o nome informado; e `categoria` é a peneira do recorte. Eram SEIS até o
 * Passo 2a (a sexta era a coluna `email`) e CINCO até 8/12/2026 (a quinta era o
 * `nome`, o nome do perfil que a consulta montava).
```

<!-- bloco: exp-f3-retorno-hoje -->
```ts
  return {
    nome: linha.nome as string | null,
    username: linha.username as string | null,
```

<!-- bloco: exp-f3-retorno-novo -->
```ts
  return {
    username: linha.username as string | null,
```

<!-- bloco: exp-f3-perfil-hoje -->
```ts
// AS COLUNAS DE QUEM É A PESSOA SAEM DE `VARIABLES` (lib/variables.ts) — o
// rótulo E o valor, do mesmo dono.
//
// São as duas variáveis do PERFIL que identificam alguém numa planilha: o nome
// completo (que já cai no @ quando não há nome público, como na tela) e o @.
// `first_name` fica de fora porque é recorte do nome completo — numa planilha
// seria uma coluna que não acrescenta dado nenhum.
//
// LIDAS DA LISTA, E NÃO ESCRITAS AQUI: o rótulo "Username (@)" e a regra "sem
// nome público, vale o @" já têm dono, e reescrevê-los seria a segunda verdade
// que esta base persegue em toda parte. Se uma dessas duas chaves mudar de nome
// lá, a coluna some daqui — e o caso "a ordem é: quem é a pessoa, a categoria, o
// catálogo…" (tests/exportacao-de-contatos.test.ts) fica vermelho, que é
// exatamente o aviso que se quer.
const CHAVES_DO_PERFIL_NA_PLANILHA = ["full_name", "username"];

const COLUNAS_DO_PERFIL: ColunaDoCsv[] = CHAVES_DO_PERFIL_NA_PLANILHA.flatMap((chave) => {
  const def = VARIABLES.find((v) => v.key === chave);
  return def ? [colunaDaVariavel(def.label, def)] : [];
});
```

<!-- bloco: exp-f3-perfil-novo -->
```ts
// AS COLUNAS DO PERFIL SAÍRAM EM 8/12/2026 (docs/specs/2026-12-08-prospeccao-por-ramo.md,
// a caixa "Botões"). Eram o "Nome completo" e o "Username (@)", lidos de
// `VARIABLES`; pela regra "Data:" da Meta, o que vem do Instagram sobre a pessoa
// só serve às mensagens, e nenhuma planilha os leva mais.
```

<!-- bloco: exp-f3-homonimas-hoje -->
```ts
 *   3. A coluna do perfil ao lado se chama "Nome completo". Com `nomeCurto`, a
 *      coluna do campo coletado se chamaria só "Nome" — duas colunas quase
 *      homônimas, com origens diferentes (o que o Instagram diz e o que a pessoa
 *      respondeu). "Nome informado" é o que conta essa diferença.
```

<!-- bloco: exp-f3-homonimas-novo -->
```ts
 *   3. "Nome informado" conta de onde o nome veio: do que a pessoa respondeu, e
 *      não do perfil do Instagram. Com `nomeCurto`, a coluna se chamaria só
 *      "Nome", e até 8/12/2026 ela ficava ao lado da coluna do perfil, "Nome
 *      completo" — duas quase homônimas, com origens diferentes. O perfil saiu
 *      das planilhas, e o rótulo continua contando a origem.
```

<!-- bloco: exp-f3-fullname-hoje -->
```ts
 * que a pessoa deu, e não o nome do perfil, que já tem coluna própria.
```

<!-- bloco: exp-f3-fullname-novo -->
```ts
 * que a pessoa deu, e não o nome do perfil, que desde 8/12/2026 não vai a
 * planilha nenhuma.
```

<!-- bloco: exp-f3-ordemDoc-hoje -->
```ts
 * QUEM É A PESSOA vem primeiro (é por onde se procura alguém numa planilha), a
 * CATEGORIA depois (é o recorte que o dono já usa na tela), então o CATÁLOGO na
 * ordem em que ele está declarado, e por fim os CAMPOS LIVRES em ordem
 * alfabética.
```

<!-- bloco: exp-f3-ordemDoc-novo -->
```ts
 * A CATEGORIA vem primeiro (é o recorte que o dono já usa na tela), então o
 * CATÁLOGO na ordem em que ele está declarado, e por fim os CAMPOS LIVRES em
 * ordem alfabética. As duas colunas do perfil, que vinham antes de todas, saíram
 * em 8/12/2026 (a regra "Data:" da Meta).
```

<!-- bloco: exp-f3-semPerfil-hoje -->
```ts
  return [
    ...COLUNAS_DO_PERFIL,
    COLUNA_DA_CATEGORIA,
```

<!-- bloco: exp-f3-semPerfil-novo -->
```ts
  return [
    COLUNA_DA_CATEGORIA,
```

<!-- bloco: exp-f3-contexto-hoje -->
```ts
    ...contatos.map((contato) => {
      const ctx = contextoDoContato(contato);
      return colunas.map((coluna) => coluna.valor(ctx, contato));
    }),
```

<!-- bloco: exp-f3-contexto-novo -->
```ts
    ...contatos.map((contato) => {
      // SÓ O REGISTRO NO CONTEXTO, como no botão da prospecção: nenhuma coluna
      // consegue ler o @ nem o nome do perfil. Defesa a mais, sem teste próprio (o 604).
      const ctx = contextoDoContato({ campos: contato.campos });
      return colunas.map((coluna) => coluna.valor(ctx, contato));
    }),
```

<!-- bloco: exp-f3-duasDoPerfil-hoje -->
```ts
// AS DUAS DO PERFIL NÃO ENTRAM NA RESPOSTA DO E-MAIL: nenhuma `resolve` de campo
// do catálogo as lê. Elas ficam aqui porque a PLANILHA precisa delas
// (`COLUNAS_DO_PERFIL`), e é o mesmo contexto que serve os dois usos.
```

<!-- bloco: exp-f3-duasDoPerfil-novo -->
```ts
// AS DUAS DO PERFIL NÃO ENTRAM NA RESPOSTA DO E-MAIL: nenhuma `resolve` de campo
// do catálogo as lê. Elas ficavam aqui porque a planilha completa as levava;
// desde 8/12/2026 nenhuma planilha as leva, e as duas que montam linha
// (`csvCompletoDeContatos` e `csvDaProspeccao`) passam só o registro.
```

<!-- bloco: csv-cabeca-hoje -->
```ts
// A LISTA DE E-MAIL — e o CONTEÚDO deste arquivo não muda, por decisão do dono.
//
// O que ele monta continua sendo exatamente o que sempre montou: duas colunas
// (Nome, E-mail), só quem tem e-mail, separador ";" e BOM de UTF-8. O que
```

<!-- bloco: csv-cabeca-novo -->
```ts
// A LISTA DE E-MAIL — e a MONTAGEM deste arquivo não muda, por decisão do dono.
//
// O que ele monta continua sendo a forma de sempre: duas colunas
// (Nome, E-mail), só quem tem e-mail, separador ";" e BOM de UTF-8. Desde
// 8/12/2026, o Nome é o que a pessoa informou na DM, e não mais o nome do perfil
// do Instagram (docs/specs/2026-12-08-prospeccao-por-ramo.md, a caixa "Botões":
// a regra "Data:" da Meta). O que
```

<!-- bloco: csv-excecoes-hoje -->
```ts
// A ÚNICA EXCEÇÃO À PROMESSA DE BYTE, e ela é do dono: a neutralização de
// fórmula de planilha (`neutralizarFormula`, no módulo). O nome do perfil vem
// de DM do Instagram, e um nome que começa com `=` é executado pelo Excel ao
// abrir o arquivo na máquina do marketing. A restrição do dono era sobre
// CONTEÚDO — quais contatos, quais colunas —, e ela cede aqui; os dois arquivos
// neutralizam pela MESMA `cell`, porque tratar o mesmo dado de dois jeitos era
// o defeito maior. Só muda a linha cujo nome começa com `=`, `+`, `-`, `@`,
// TAB ou CR.
```

<!-- bloco: csv-excecoes-novo -->
```ts
// AS DUAS EXCEÇÕES À PROMESSA DE BYTE, e as duas são do dono. A primeira é a
// neutralização de fórmula de planilha (`neutralizarFormula`, no módulo): o
// nome vem de DM do Instagram, e um nome que começa com `=` é executado pelo
// Excel ao abrir o arquivo na máquina do marketing. A restrição do dono era
// sobre CONTEÚDO — quais contatos, quais colunas —, e ela cede aqui; os três
// arquivos neutralizam pela MESMA `cell`, porque tratar o mesmo dado de dois
// jeitos era o defeito maior. Só muda a linha cujo nome começa com `=`, `+`,
// `-`, `@`, TAB ou CR. A segunda, desde 8/12/2026, é o próprio Nome, contada no
// começo deste comentário: os bytes do Nome mudam em toda linha, e a montagem
// não.
```

<!-- bloco: csv-botoes-hoje -->
```ts
// medida, em vez de acontecer calada. O botão novo ("Exportar todos os dados",
// app/api/contatos/csv-completo/route.ts) reusa a mesma `cell` em vez de copiá-la.
```

<!-- bloco: csv-botoes-novo -->
```ts
// medida, em vez de acontecer calada. Os outros dois botões ("Exportar todos os
// dados", app/api/contatos/csv-completo/route.ts, e, desde 8/12/2026, "Exportar
// para prospecção", app/api/contatos/csv-prospeccao/route.ts) reusam a mesma
// `cell` em vez de copiá-la.
```

<!-- bloco: csv-campos-hoje -->
```ts
    // `username` E `name` VEM SEPARADOS, e nao so o `nome` colapsado: e o que
    // permite `casaComBusca` procurar pelos MESMOS tres campos que a tabela
    // procura. Com o coalesce sozinho, buscar pelo @ de alguem que TEM nome
    // falharia aqui e funcionaria na tela — duas buscas com o mesmo nome
    // devolvendo conjuntos diferentes.
```

<!-- bloco: csv-campos-novo -->
```ts
    // `username` E `name` VEM SEPARADOS: e o que permite `casaComBusca` procurar
    // pelos MESMOS campos que a tabela procura (o @, o nome, o e-mail e o ramo,
    // estes dois resolvidos de `campos` por `peneirar`). O `nome` colapsado, um
    // `coalesce` dos dois, saiu em 8/12/2026: o Nome do arquivo e o que a pessoa
    // informou, e ele sai de `campos`.
```

<!-- bloco: csv-select-hoje -->
```ts
    `select coalesce(nullif(c.name, ''), c.username) as nome,
            c.username, c.name, c.campos, c.categoria
```

<!-- bloco: csv-select-novo -->
```ts
    `select c.username, c.name, c.campos, c.categoria
```

<!-- bloco: completo-cabeca-hoje -->
```ts
// SÃO DOIS BOTÕES SEPARADOS, por decisão do dono: "Exportar CSV" (a rota vizinha,
// `../csv`) continua sendo A LISTA DE E-MAIL, com duas colunas e só quem tem
// e-mail, e o CONTEÚDO dele não muda. Este leva TODO contato do recorte, tenha
// e-mail ou não, com as colunas do catálogo (lib/campos.ts) e os campos livres
// que o próprio marketing nomeou.
//
// O QUE OS DOIS COMPARTILHAM, ALÉM DAS PENEIRAS, é a neutralização de fórmula
// de planilha: ela mora dentro da `cell` do módulo, então nenhum dos dois
// arquivos pode ganhar ou perder a proteção sozinho. As colunas deste aqui são
```

<!-- bloco: completo-cabeca-novo -->
```ts
// SÃO BOTÕES SEPARADOS, por decisão do dono: "Exportar CSV" (a rota vizinha,
// `../csv`) continua sendo A LISTA DE E-MAIL, com duas colunas e só quem tem
// e-mail, e "Exportar para prospecção" (`../csv-prospeccao`, desde 8/12/2026)
// leva só o que a pessoa escreveu. Este leva TODO contato do recorte, tenha
// e-mail ou não, com a categoria, as colunas do catálogo (lib/campos.ts) e os
// campos livres que o próprio marketing nomeou; desde 8/12/2026, sem o @ e o
// nome do perfil (a regra "Data:" da Meta,
// docs/specs/2026-12-08-prospeccao-por-ramo.md).
//
// O QUE OS TRÊS COMPARTILHAM, ALÉM DAS PENEIRAS, é a neutralização de fórmula
// de planilha: ela mora dentro da `cell` do módulo, então nenhum dos três
// arquivos pode ganhar ou perder a proteção sozinho. As colunas deste aqui são
```

<!-- bloco: completo-campos-hoje -->
```ts
  // `username` e `name` vêm separados porque `casaComBusca` procura pelos
  // MESMOS três campos que a tabela da tela procura — o terceiro é o e-mail, e
  // ele é RESOLVIDO de `campos` por `peneirar`, não selecionado; `categoria`
```

<!-- bloco: completo-campos-novo -->
```ts
  // `username` e `name` vêm separados porque `casaComBusca` procura pelos
  // MESMOS campos que a tabela da tela procura — o e-mail e o ramo são
  // RESOLVIDOS de `campos` por `peneirar`, não selecionados; `categoria`
```

<!-- bloco: completo-prefixo-hoje -->
```ts
  // O PREFIXO `contatos-` separa este arquivo do `emails-` na pasta de
  // downloads — os dois botões exportam recortes diferentes da mesma tela, e
  // dois arquivos de nome idêntico não teriam como ser distinguidos sem abrir.
```

<!-- bloco: completo-prefixo-novo -->
```ts
  // O PREFIXO `contatos-` separa este arquivo do `emails-` e, desde 8/12/2026,
  // do `prospeccao-` na pasta de downloads — os três botões exportam recortes
  // diferentes da mesma tela, e arquivos de nome idêntico não teriam como ser
  // distinguidos sem abrir.
```

<!-- bloco: comece-contatos-hoje -->
```
| **Contatos** (`/contatos`) | Quem interagiu, com categoria, campos coletados e exportação em CSV. |
```

<!-- bloco: comece-contatos-novo -->
```
| **Contatos** (`/contatos`) | Quem interagiu, com categoria, campos coletados, busca pelo ramo e exportação em CSV, inclusive a planilha de prospecção. As planilhas saem sem o @ e o nome do perfil. |
```

<!-- bloco: campos-tres-botoes-hoje -->
```ts
// Este comentário dizia o contrário ("nenhuma tarefa da Parte 1 constrói a
// coluna do CSV"), e era verdade até a tarefa da exportação completa. O botão
// ANTIGO ("Exportar CSV", app/api/contatos/csv/route.ts) continua com as duas
// colunas fixas de sempre e sem ler esta coluna — são dois botões, e o conteúdo
// do velho não muda. (Duas coisas mudaram nele desde então, e nenhuma é coluna:
// a neutralização de fórmula de planilha, compartilhada pelos dois pela mesma
// `cell`; e o corte, que era `email is not null` em SQL e virou `temEmail` em
// JS no Passo 1 da Parte 2. Os dois porquês estão em
// lib/exportacao-de-contatos.ts.)
```

<!-- bloco: campos-tres-botoes-novo -->
```ts
// Este comentário dizia o contrário ("nenhuma tarefa da Parte 1 constrói a
// coluna do CSV"), e era verdade até a tarefa da exportação completa. O botão
// ANTIGO ("Exportar CSV", app/api/contatos/csv/route.ts) continua com as duas
// colunas fixas de sempre e sem ler esta coluna — são botões separados (três,
// desde 8/12/2026, com o da prospecção), e as colunas do velho não mudam. (Três
// coisas mudaram nele desde então, e nenhuma é coluna: a neutralização de
// fórmula de planilha, compartilhada pelos três pela mesma `cell`; o corte, que
// era `email is not null` em SQL e virou `temEmail` em JS no Passo 1 da Parte
// 2; e, em 8/12/2026, o Nome, que era o do perfil do Instagram e passou a ser o
// que a pessoa informou. Os três porquês estão em
// lib/exportacao-de-contatos.ts.)
```

<!-- bloco: page-frase-busca-hoje -->
```tsx
                A busca procura no @, no nome e no e-mail.{" "}
```

<!-- bloco: page-frase-busca-novo -->
```tsx
                A busca procura no @, no nome, no e-mail e no ramo.{" "}
```

<!-- bloco: page-tres-rotas-hoje -->
```tsx
                    // mesma função do botão novo, e a outra ponta do
                    // `recorteDaUrl` que as duas rotas leem.
```

<!-- bloco: page-tres-rotas-novo -->
```tsx
                    // mesma função dos outros dois botões, e a outra ponta do
                    // `recorteDaUrl` que as três rotas leem.
```

<!-- bloco: faixa-tres-rotas-hoje -->
```tsx
// duas rotas de exportação começam em `sessaoDoCookie`, que teste nenhum desta
```

<!-- bloco: faixa-tres-rotas-novo -->
```tsx
// três rotas de exportação começam em `sessaoDoCookie`, que teste nenhum desta
```

- [ ] **Passo F3.1: os testes, e o vermelho medido com o código ausente**

```bash
set -o pipefail
S="C:/Users/Usuario/AppData/Local/Temp/claude/s/081775344220/scratchpad"
L="$S/prospeccao"; P="$L/plano.md"; E="$S/x"; RAMO=prospeccao
cd "$E" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
test -z "$(git status --porcelain -uall)" || { echo "a árvore não está limpa: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
node "$L/aplicar-trecho.mjs" "$P" tests/exportacao-de-contatos.test.ts exp-f3-tresRotas-hoje exp-f3-tresRotas-novo exp-f3-montagem-hoje exp-f3-montagem-novo exp-f3-injecao-hoje exp-f3-injecao-novo exp-f3-celula-hoje exp-f3-celula-novo exp-f3-excecoes-hoje exp-f3-excecoes-novo exp-f3-ordem-hoje exp-f3-ordem-novo exp-f3-lidas-hoje exp-f3-lidas-novo exp-f3-renomeado-hoje exp-f3-renomeado-novo exp-f3-semEmail-hoje exp-f3-semEmail-novo exp-f3-semNome-hoje exp-f3-semNome-novo exp-f3-inteiro-hoje exp-f3-inteiro-novo exp-f3-formula-hoje exp-f3-formula-novo exp-f3-vazio-hoje exp-f3-vazio-novo exp-f3-linha-hoje exp-f3-linha-novo exp-f3-novos-hoje exp-f3-novos-novo exp-f3-completa-hoje exp-f3-completa-novo exp-f3-cinco-hoje exp-f3-cinco-novo exp-f3-semNomeLinha-hoje exp-f3-semNomeLinha-novo || exit 1
npx --no-install vitest run tests/exportacao-de-contatos.test.ts > "$L/exec-f3-vermelho.log" 2>&1; echo "vitest puro: $?"
sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f3-vermelho.log" | grep -E "^\s*(Test Files|Tests)\s|^\s*(×|✗)"
date '+%d/%m/%Y %H:%M:%S'
```

Esperado: "TROCADO: tests/exportacao-de-contatos.test.ts (… 1260 -> 1314 linhas, fim de linha LF)"; "vitest puro: 1" e
"Tests 13 failed | 80 passed (93)". Os 13 que caem: três do `colunasDoCsvCompleto` ("a ordem é: a categoria…", "as
colunas do catálogo são LIDAS…" e "o cabeçalho é o `rotulo` DO CAMPO…"); três do `csvCompletoDeContatos` ("o @ e o nome
do perfil não entram…", "o arquivo inteiro…" e "sem ninguém, sobra o cabeçalho…"); três da lista de e-mail de antes
("entra quem o CORTE…", "as duas peneiras…" e "byte a byte…", porque o código de hoje lê o `nome` da linha, e o
ajudante novo não o traz); os dois novos da lista ("quem não informou o nome…" e "o nome que sai é o informado…"); e
dois do `linhaDaListaDeEmail` ("a linha completa…", que hoje devolve o `nome`, e "a linha SEM o `nome` atravessa…",
que hoje estoura). O motivo de cada um vai à auditoria. Os outros 80 passam.

- [ ] **Passo F3.2: o código, o verde, as suítes, a varredura e a guarda**

```bash
set -o pipefail
S="C:/Users/Usuario/AppData/Local/Temp/claude/s/081775344220/scratchpad"
L="$S/prospeccao"; P="$L/plano.md"; E="$S/x"; RAMO=prospeccao
cd "$E" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
node "$L/aplicar-trecho.mjs" "$P" lib/exportacao-de-contatos.ts exp-f3-topo-hoje exp-f3-topo-novo exp-f3-rotas-hoje exp-f3-rotas-novo exp-f3-cabeca-hoje exp-f3-cabeca-novo exp-f3-completo-cabeca-hoje exp-f3-completo-cabeca-novo exp-f3-neutraliza-hoje exp-f3-neutraliza-novo exp-f3-juntos-hoje exp-f3-juntos-novo exp-f3-molde-hoje exp-f3-molde-novo exp-f3-nomeInformado-hoje exp-f3-nomeInformado-novo exp-f3-selecionam-hoje exp-f3-selecionam-novo exp-f3-link-hoje exp-f3-link-novo exp-f3-peneirar-hoje exp-f3-peneirar-novo exp-f3-antigo-hoje exp-f3-antigo-novo exp-f3-congelado-hoje exp-f3-congelado-novo exp-f3-cabecalhos-hoje exp-f3-cabecalhos-novo exp-f3-lista-hoje exp-f3-lista-novo exp-f3-colunas-hoje exp-f3-colunas-novo exp-f3-usadas-hoje exp-f3-usadas-novo exp-f3-retorno-hoje exp-f3-retorno-novo exp-f3-perfil-hoje exp-f3-perfil-novo exp-f3-homonimas-hoje exp-f3-homonimas-novo exp-f3-fullname-hoje exp-f3-fullname-novo exp-f3-ordemDoc-hoje exp-f3-ordemDoc-novo exp-f3-semPerfil-hoje exp-f3-semPerfil-novo exp-f3-contexto-hoje exp-f3-contexto-novo exp-f3-duasDoPerfil-hoje exp-f3-duasDoPerfil-novo || exit 1
node "$L/aplicar-trecho.mjs" "$P" app/api/contatos/csv/route.ts csv-cabeca-hoje csv-cabeca-novo csv-excecoes-hoje csv-excecoes-novo csv-botoes-hoje csv-botoes-novo csv-campos-hoje csv-campos-novo csv-select-hoje csv-select-novo || exit 1
node "$L/aplicar-trecho.mjs" "$P" app/api/contatos/csv-completo/route.ts completo-cabeca-hoje completo-cabeca-novo completo-campos-hoje completo-campos-novo completo-prefixo-hoje completo-prefixo-novo || exit 1
node "$L/aplicar-trecho.mjs" "$P" COMECE-AQUI.md comece-contatos-hoje comece-contatos-novo || exit 1
node "$L/aplicar-trecho.mjs" "$P" lib/campos.ts campos-tres-botoes-hoje campos-tres-botoes-novo || exit 1
node "$L/aplicar-trecho.mjs" "$P" app/contatos/page.tsx page-frase-busca-hoje page-frase-busca-novo page-tres-rotas-hoje page-tres-rotas-novo || exit 1
node "$L/aplicar-trecho.mjs" "$P" app/contatos/faixa-da-exportacao.tsx faixa-tres-rotas-hoje faixa-tres-rotas-novo || exit 1
npx --no-install vitest run tests/exportacao-de-contatos.test.ts > "$L/exec-f3-verde.log" 2>&1; echo "vitest puro: $?"
sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f3-verde.log" | grep -E "^\s*(Test Files|Tests)\s"
npm run typecheck > "$L/exec-f3-tsc.log" 2>&1; echo "typecheck: $?"
npm run lint > "$L/exec-f3-lint.log" 2>&1; echo "lint: $?"
npm test > "$L/exec-f3-puros.log" 2>&1; echo "puros: $?"; sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f3-puros.log" | grep -E "^\s*(Test Files|Tests)\s"
node "$L/varrer-texto.mjs" lib/exportacao-de-contatos.ts app/api/contatos/csv/route.ts app/api/contatos/csv-completo/route.ts COMECE-AQUI.md lib/campos.ts app/contatos/page.tsx app/contatos/faixa-da-exportacao.tsx tests/exportacao-de-contatos.test.ts || exit 1
node "$L/guarda-prospeccao.mjs" "$E" f3; echo "guarda: $?"
date '+%d/%m/%Y %H:%M:%S'
```

Esperado: os sete "TROCADO" (a lib, 1018 -> 1033 linhas; a rota da lista, 201 -> 207; a rota do completo, 113 -> 117;
o COMECE-AQUI, 292 -> 292; o `lib/campos.ts`, 777 -> 779; a `page.tsx`, 881 -> 881; a faixa, 141 -> 141); "vitest
puro: 0" e "Tests 93 passed (93)"; o typecheck e o lint com 0; os puros com 0, "Test Files 172 passed (172)" e "Tests
4018 passed (4018)" (os 4015 da F2, mais os 3 desta fase); "limpo" nos oito (LF); a guarda com os catorze "dentro"
(a spec, os da F1 e da F2, e os quatro novos da F3: as duas rotas, o COMECE-AQUI e o `lib/campos.ts`, cada um "como
no ensaio", e o plano), "guarda (f3): só o previsto" e 0; o date.

- [ ] **Passo F3.2b: a suíte de tela (o 614)**

```bash
set -o pipefail
S="C:/Users/Usuario/AppData/Local/Temp/claude/s/081775344220/scratchpad"
L="$S/prospeccao"; E="$S/x"; RAMO=prospeccao
cd "$E" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
npm run test:dom > "$L/exec-f3-tela.log" 2>&1; echo "tela: $?"
sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f3-tela.log" | grep -E "^\s*(Test Files|Tests)\s"
date '+%d/%m/%Y %H:%M:%S'
```

Esperado: "nenhuma variável com URL de banco"; "tela: 0"; "Test Files 38 passed (38)" e "Tests 370 passed (370)" (a F3
não acrescenta caso de tela); o date.

- [ ] **Passo F3.3: o commit (um comando à parte)**

```bash
set -o pipefail
cd "C:/Users/Usuario/AppData/Local/Temp/claude/s/081775344220/scratchpad/x" || exit 1
test "$(git branch --show-current)" = prospeccao && git add lib/exportacao-de-contatos.ts app/api/contatos/csv/route.ts app/api/contatos/csv-completo/route.ts COMECE-AQUI.md lib/campos.ts app/contatos/page.tsx app/contatos/faixa-da-exportacao.tsx tests/exportacao-de-contatos.test.ts && git commit -q -m "As planilhas de Contatos saem sem o @ e o nome do perfil, e a lista de e-mail leva o nome que a pessoa informou" -m "Pela regra da Meta, o que vem do Instagram sobre a pessoa só serve às mensagens. O Exportar CSV mantém as duas colunas, e o Nome passa a ser o que a pessoa escreveu na DM; o Exportar todos os dados perde as colunas do perfil. Os comentários que ainda contavam dois botões passam a contar três." -m "A frase da busca sem resultado passa a dizer que ela procura também no ramo." && git log -1 --format='%h %s' && test "$(git show HEAD | git patch-id --stable | cut -c1-40)" = 4fad332380efda814bbdb86c905286ded5d40bd2 && echo "patch-id igual ao do ensaio (F3, 4fad3323…)" && git show --stat --format= HEAD | tail -1 && date '+%d/%m/%Y %H:%M:%S' || { echo "o commit da F3 falhou: pare"; exit 1; }
```

Esperado: o commit; "patch-id igual ao do ensaio (F3, 4fad3323…)"; "8 files changed, 256 insertions(+), 175
deletions(-)"; o date.

---

## F4: a Política de Privacidade nova

**Arquivos:** o teste primeiro (`testes-integracao/privacidade-dados-coletados.integracao.ts`, novo), depois
`app/privacidade/page.tsx`.
**O que ela entrega:** a parte 4 da spec, o texto que o Victor aprovou com a spec (a caixa "Spec", 11:45), palavra por
palavra, nos três trechos que mudam: o primeiro parágrafo, "Dados coletados" e "Uso dos dados". O "LinkedIn", o
"Armazenamento", a "Exclusão de dados" e o "Contato" ficam como estão, e o `owner` fica só no "Contato". A frase do
perfil ("servem só para as mensagens e para o painel") só é verdade depois da F3, e as duas entram no mesmo PR.
**O teste** desenha a página em HTML de verdade, contra o banco descartável (ela lê a `config`), como o de
`privacidade-linkedin`. Os três casos comparam os três trechos com o texto da spec, por inteiro, e conferem que as
frases que a spec tirou não voltam.
**A integração roda só no container** (COMECE-AQUI.md:111-120): o Passo F4.0 sobe o banco pela pasta da cópia (o
projeto do compose é o `x`; no ensaio, foi o `p`), e cada bloco que roda a integração confere, antes, o `.env.local`
vazio, o container de pé e saudável no `127.0.0.1:5434`, e a URL escrita na linha do comando. A `DATABASE_URL_TESTES`
entra só na linha do `vitest`, depois da trava. O banco fica de pé até a integração inteira do fim, e quem o para é o
passo "Parar o banco de teste".
A dica "Rode sem DATABASE_URL_TESTES antes do merge", que a suíte imprime, NÃO vale aqui (COMECE-AQUI.md:117).

### O teste (primeiro)

<!-- bloco: testes-integracao/privacidade-dados-coletados.integracao.ts -->
```ts
// A POLÍTICA DE PRIVACIDADE DIZ O QUE O APP GUARDA DE QUEM INTERAGE, E O QUE AS PLANILHAS LEVAM
// (docs/specs/2026-12-08-prospeccao-por-ramo.md, parte 4): o texto aprovado, palavra por palavra, nos três trechos que
// mudaram — o primeiro parágrafo, "Dados coletados" e "Uso dos dados".
//
// A FRASE DO PERFIL SÓ É VERDADE COM A PARTE 3: "O nome de usuário, o nome e a foto do perfil do Instagram servem só
// para as mensagens e para o painel" vale porque nenhuma planilha leva o @ nem o nome do perfil (o 598). A página é
// desenhada em HTML de verdade, contra o banco descartável (ela lê a `config`), como em privacidade-linkedin.
import { renderToStaticMarkup } from "react-dom/server";
import { beforeAll, describe, expect, it } from "vitest";
import { bancoDescartavel } from "./harness";

type ModuloPrivacidade = typeof import("@/app/privacidade/page");

bancoDescartavel();

let privacidade: ModuloPrivacidade;

beforeAll(async () => {
  privacidade = await import("@/app/privacidade/page");
});

// O `renderToStaticMarkup` troca as aspas por entidade; o texto lido é o que a pessoa vê.
const texto = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/&quot;/g, '"').replace(/\s+/g, " ");

describe("a política nova, nos três trechos que mudaram", () => {
  it("o primeiro parágrafo e os dados coletados são os da spec, palavra por palavra", async () => {
    const t = texto(renderToStaticMarkup(await privacidade.default()));
    expect(t).toContain(
      "Este aplicativo é uma ferramenta de automação para contas profissionais do Instagram conectadas " +
        "a este painel: quando alguém comenta uma palavra-chave em um post, responde a um story ou envia " +
        "uma mensagem, o aplicativo envia uma mensagem direta automática em nome da conta conectada."
    );
    expect(t).toContain(
      "Para funcionar, o aplicativo recebe da API oficial do Instagram (Meta Platforms) e armazena, de " +
        "quem interage com a conta conectada: o identificador, o nome de usuário, o nome e a foto do " +
        "perfil; o texto de comentários e mensagens recebidos; e os horários dessas interações. Quando a " +
        "automação pede para seguir a conta, o aplicativo também consulta se a pessoa já segue. Quando uma " +
        "automação faz uma pergunta na conversa, o aplicativo guarda a resposta que a pessoa escreve, como " +
        "o nome, o e-mail, o telefone, a data de nascimento ou o ramo de atuação. Não coletamos senhas nem " +
        "dados de navegação."
    );
  });

  it("o uso dos dados é o da spec, palavra por palavra", async () => {
    const t = texto(renderToStaticMarkup(await privacidade.default()));
    expect(t).toContain(
      "Os dados são usados para enviar as respostas automáticas configuradas pelo administrador e para " +
        "mostrar o histórico e a lista de contatos no painel privado. O que a pessoa escreve quando a " +
        "automação pergunta (como o nome, o e-mail, o telefone e o ramo de atuação) pode ser exportado pelo " +
        "titular da conta conectada para entrar em contato com ela, inclusive com ofertas, pelos canais que " +
        "ela informou. As planilhas podem levar também a categoria que a equipe marca em cada contato no " +
        "painel. O nome de usuário, o nome e a foto do perfil do Instagram servem só para as mensagens e " +
        "para o painel. As planilhas exportadas ficam sob a responsabilidade do titular da conta conectada: " +
        "o pedido de exclusão apaga os dados deste aplicativo, mas não as cópias que ele já tenha baixado. " +
        "Os dados não são vendidos."
    );
  });

  it("as frases que a spec tirou não voltam, e o resto da página fica como estava", async () => {
    const t = texto(renderToStaticMarkup(await privacidade.default()));
    expect(t).not.toContain("de uso pessoal");
    expect(t).not.toContain("Nenhum outro dado do Instagram é coletado");
    expect(t).not.toContain("Não coletamos senhas, e-mails, telefones");
    expect(t).not.toContain("exclusivamente");
    expect(t).not.toContain("compartilhados nem usados para publicidade");
    expect(t).toContain(
      "Os dados ficam em banco de dados PostgreSQL protegido, acessível apenas pelo servidor do aplicativo. O acesso " +
        "ao painel é protegido por senha."
    );
    expect(t).toContain("Você pode solicitar a exclusão dos seus dados a qualquer momento.");
    expect(t).toContain("Dúvidas sobre esta política: envie uma mensagem direta no Instagram para");
  });
});
```

### O código

<!-- bloco: privacidade-abertura-hoje -->
```tsx
      <p>
        Este aplicativo é uma ferramenta de automação de uso pessoal, operada pelo titular de{" "}
        {owner}: quando alguém comenta uma palavra-chave em um post, responde a um story ou envia
        uma mensagem, o aplicativo envia uma mensagem direta automática em nome da conta conectada.
      </p>
```

<!-- bloco: privacidade-abertura-novo -->
```tsx
      {/* A PROSPECÇÃO POR RAMO (docs/specs/2026-12-08-prospeccao-por-ramo.md, parte 4): os três trechos com o texto
          aprovado. O painel atende várias contas, e o `owner` ficou só no "Contato". */}
      <p>
        Este aplicativo é uma ferramenta de automação para contas profissionais do Instagram conectadas a este
        painel: quando alguém comenta uma palavra-chave em um post, responde a um story ou envia uma mensagem, o
        aplicativo envia uma mensagem direta automática em nome da conta conectada.
      </p>
```

<!-- bloco: privacidade-dados-hoje -->
```tsx
      <p>
        Para funcionar, o aplicativo recebe da API oficial do Instagram (Meta Platforms) e armazena:
        o identificador público e o nome de usuário de quem interage com a conta conectada, o texto
        de comentários e mensagens recebidos, e os horários dessas interações. Nenhum outro dado do
        Instagram é coletado. Não coletamos senhas, e-mails, telefones nem dados de navegação.
      </p>
```

<!-- bloco: privacidade-dados-novo -->
```tsx
      <p>
        Para funcionar, o aplicativo recebe da API oficial do Instagram (Meta Platforms) e armazena, de quem
        interage com a conta conectada: o identificador, o nome de usuário, o nome e a foto do perfil; o texto de
        comentários e mensagens recebidos; e os horários dessas interações. Quando a automação pede para seguir a
        conta, o aplicativo também consulta se a pessoa já segue. Quando uma automação faz uma pergunta na
        conversa, o aplicativo guarda a resposta que a pessoa escreve, como o nome, o e-mail, o telefone, a data de
        nascimento ou o ramo de atuação. Não coletamos senhas nem dados de navegação.
      </p>
```

<!-- bloco: privacidade-uso-hoje -->
```tsx
      <p>
        Os dados são usados exclusivamente para enviar as respostas automáticas configuradas pelo
        administrador e para exibir um histórico simples no painel privado. Os dados não são
        vendidos, compartilhados nem usados para publicidade.
      </p>
```

<!-- bloco: privacidade-uso-novo -->
```tsx
      <p>
        Os dados são usados para enviar as respostas automáticas configuradas pelo administrador e para mostrar o
        histórico e a lista de contatos no painel privado. O que a pessoa escreve quando a automação pergunta (como
        o nome, o e-mail, o telefone e o ramo de atuação) pode ser exportado pelo titular da conta conectada para
        entrar em contato com ela, inclusive com ofertas, pelos canais que ela informou. As planilhas podem levar
        também a categoria que a equipe marca em cada contato no painel. O nome de usuário, o nome e a foto do perfil
        do Instagram servem só para as mensagens e para o painel. As planilhas exportadas ficam sob a
        responsabilidade do titular da conta conectada: o pedido de exclusão apaga os dados deste aplicativo, mas não
        as cópias que ele já tenha baixado. Os dados não são vendidos.
      </p>
```

- [ ] **Passo F4.0: subir o banco de teste, pela pasta da cópia**

Com o Docker Desktop aberto (ele não abre sozinho nesta máquina; se não estiver, o Victor o abre pelo menu Iniciar).

```bash
set -o pipefail
S="C:/Users/Usuario/AppData/Local/Temp/claude/s/081775344220/scratchpad"
E="$S/x"; RAMO=prospeccao
cd "$E" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
test -e .env.local && test ! -s .env.local || { echo "o .env.local não está vazio: pare"; exit 1; }
docker info --format '{{.ServerVersion}}' >/dev/null 2>&1 || { echo "o Docker não responde: pare"; exit 1; }
docker ps -a --filter name=^metodochat-banco-de-teste$ --format '{{.Names}} | {{.Status}} | projeto={{.Label "com.docker.compose.project"}}'; echo "(acima: o que já existe com o nome; vazio = nada)"
test -z "$(docker ps -a --filter name=^metodochat-banco-de-teste$ --format '{{.Names}}')" || { echo "já existe um container com o nome: pare"; exit 1; }
docker ps --format '{{.Names}} | {{.Ports}}' | grep -E ':5434->' && { echo "a porta 5434 já está em uso: pare"; exit 1; }
npm run banco:teste || { echo "o banco:teste falhou: pare"; exit 1; }
docker ps --filter name=^metodochat-banco-de-teste$ --format '{{.Names}} | {{.Status}} | {{.Ports}} | projeto={{.Label "com.docker.compose.project"}}'
date '+%d/%m/%Y %H:%M:%S'
```

Esperado: "nenhuma variável com URL de banco"; nada com o nome antes ("(acima: …)" sozinho), a porta 5434 livre, a saída
do `docker compose up -d --wait`, e o container "healthy", no `127.0.0.1:5434->5432/tcp`, com `projeto=x`; o date.

- [ ] **Passo F4.1: o teste, e o vermelho medido com o texto de hoje**

```bash
set -o pipefail
S="C:/Users/Usuario/AppData/Local/Temp/claude/s/081775344220/scratchpad"
L="$S/prospeccao"; P="$L/plano.md"; E="$S/x"; RAMO=prospeccao
cd "$E" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
test -z "$(git status --porcelain -uall)" || { echo "a árvore não está limpa: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
test -e .env.local && test ! -s .env.local || { echo "o .env.local não está vazio: pare"; exit 1; }
docker ps --filter name=^metodochat-banco-de-teste$ --filter health=healthy --format '{{.Names}} | {{.Status}} | {{.Ports}}' | grep -F '127.0.0.1:5434->5432/tcp' || { echo "o banco de teste não está de pé e saudável no 127.0.0.1:5434: pare"; exit 1; }
U="postgresql://postgres:postgres@127.0.0.1:5434/metodochat_testes"
case "$U" in "postgresql://postgres:postgres@127.0.0.1:5434/"*) echo "a integração vai ao 127.0.0.1:5434";; *) echo "a URL não é a do container: pare"; exit 1;; esac
node "$L/extrair-bloco.mjs" "$P" testes-integracao/privacidade-dados-coletados.integracao.ts testes-integracao/privacidade-dados-coletados.integracao.ts || exit 1
DATABASE_URL_TESTES="$U" npx --no-install vitest run --config vitest.integracao.config.ts testes-integracao/privacidade-dados-coletados.integracao.ts > "$L/exec-f4-vermelho.log" 2>&1; echo "integração: $?"
sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f4-vermelho.log" | grep -E "rede-global\] ALVO|^\s*(Test Files|Tests)\s|^\s*(×|✓)"
date '+%d/%m/%Y %H:%M:%S'
```

Esperado: "nenhuma variável com URL de banco"; a linha do container ("… | 127.0.0.1:5434->5432/tcp"); "a integração vai
ao 127.0.0.1:5434"; "GRAVADO: testes-integracao/privacidade-dados-coletados.integracao.ts (73 linhas, do bloco …)";
"integração: 1"; "[rede-global] ALVO: banco de TESTE (DATABASE_URL_TESTES)…"; os três casos caídos, cada um porque a
página de hoje ainda tem o texto antigo (os dois primeiros não acham o texto novo; o terceiro acha "de uso pessoal");
"Test Files 1 failed (1)" e "Tests 3 failed (3)"; o date. O motivo de cada um vai à auditoria.

- [ ] **Passo F4.2: o texto novo, o verde, as suítes, a varredura e a guarda**

```bash
set -o pipefail
S="C:/Users/Usuario/AppData/Local/Temp/claude/s/081775344220/scratchpad"
L="$S/prospeccao"; P="$L/plano.md"; E="$S/x"; RAMO=prospeccao
cd "$E" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
test -e .env.local && test ! -s .env.local || { echo "o .env.local não está vazio: pare"; exit 1; }
docker ps --filter name=^metodochat-banco-de-teste$ --filter health=healthy --format '{{.Names}} | {{.Status}} | {{.Ports}}' | grep -F '127.0.0.1:5434->5432/tcp' || { echo "o banco de teste não está de pé e saudável no 127.0.0.1:5434: pare"; exit 1; }
U="postgresql://postgres:postgres@127.0.0.1:5434/metodochat_testes"
case "$U" in "postgresql://postgres:postgres@127.0.0.1:5434/"*) echo "a integração vai ao 127.0.0.1:5434";; *) echo "a URL não é a do container: pare"; exit 1;; esac
node "$L/aplicar-trecho.mjs" "$P" app/privacidade/page.tsx privacidade-abertura-hoje privacidade-abertura-novo privacidade-dados-hoje privacidade-dados-novo privacidade-uso-hoje privacidade-uso-novo || exit 1
DATABASE_URL_TESTES="$U" npx --no-install vitest run --config vitest.integracao.config.ts testes-integracao/privacidade-dados-coletados.integracao.ts testes-integracao/privacidade-linkedin.integracao.ts > "$L/exec-f4-verde.log" 2>&1; echo "integração: $?"
sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f4-verde.log" | grep -E "rede-global\] ALVO|^\s*(Test Files|Tests)\s|FAIL|×"
npm run typecheck > "$L/exec-f4-tsc.log" 2>&1; echo "typecheck: $?"
npm run lint > "$L/exec-f4-lint.log" 2>&1; echo "lint: $?"
npm test > "$L/exec-f4-puros.log" 2>&1; echo "puros: $?"; sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f4-puros.log" | grep -E "^\s*(Test Files|Tests)\s"
node "$L/varrer-texto.mjs" app/privacidade/page.tsx testes-integracao/privacidade-dados-coletados.integracao.ts || exit 1
node "$L/guarda-prospeccao.mjs" "$E" f4; echo "guarda: $?"
date '+%d/%m/%Y %H:%M:%S'
```

Esperado: "nenhuma variável com URL de banco"; a linha do container; "a integração vai ao 127.0.0.1:5434"; o "TROCADO"
da página (… 68 -> 77 linhas, fim de linha LF); "integração: 0", "[rede-global] ALVO: banco de TESTE
(DATABASE_URL_TESTES)…", "Test Files 2 passed (2)" e "Tests 5 passed (5)" (os três daqui e os dois do LinkedIn, que
não mudou); o typecheck e o lint com 0; os puros com 0, "Test Files 172 passed (172)" e "Tests 4018 passed (4018)"
(a F4 não acrescenta caso puro); "limpo" nos dois (LF); a guarda com os dezesseis "dentro" (os catorze da F3 e os
dois da F4, cada um "como no ensaio", fora o plano), "guarda (f4): só o previsto" e 0; o date.

- [ ] **Passo F4.2b: a suíte de tela (o 614)**

```bash
set -o pipefail
S="C:/Users/Usuario/AppData/Local/Temp/claude/s/081775344220/scratchpad"
L="$S/prospeccao"; E="$S/x"; RAMO=prospeccao
cd "$E" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
npm run test:dom > "$L/exec-f4-tela.log" 2>&1; echo "tela: $?"
sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f4-tela.log" | grep -E "^\s*(Test Files|Tests)\s"
date '+%d/%m/%Y %H:%M:%S'
```

Esperado: "nenhuma variável com URL de banco"; "tela: 0"; "Test Files 38 passed (38)" e "Tests 370 passed (370)" (a F4
não acrescenta caso de tela); o date.

- [ ] **Passo F4.3: o commit (um comando à parte)**

```bash
set -o pipefail
cd "C:/Users/Usuario/AppData/Local/Temp/claude/s/081775344220/scratchpad/x" || exit 1
test "$(git branch --show-current)" = prospeccao && git add app/privacidade/page.tsx testes-integracao/privacidade-dados-coletados.integracao.ts && git commit -q -m "A Política de Privacidade diz o que o app guarda de quem interage e o que as planilhas levam" -m "Entram o nome e a foto do perfil, a consulta de quem segue, as respostas às perguntas, a exportação para contato e a categoria nas planilhas, e a exclusão diz que não alcança as cópias já baixadas. O nome de usuário, o nome e a foto do perfil servem só às mensagens e ao painel." && git log -1 --format='%h %s' && test "$(git show HEAD | git patch-id --stable | cut -c1-40)" = 4c9a081a209c6e1236567bad918b2d03214979cb && echo "patch-id igual ao do ensaio (F4, 4c9a081a…)" && git show --stat --format= HEAD | tail -1 && date '+%d/%m/%Y %H:%M:%S' || { echo "o commit da F4 falhou: pare"; exit 1; }
```

Esperado: o commit; "patch-id igual ao do ensaio (F4, 4c9a081a…)"; "2 files changed, 92 insertions(+), 10
deletions(-)"; o date.

---

## F5: a página de exclusão manda para a política

**Arquivos:** o teste primeiro (`testes-integracao/privacidade-dados-coletados.integracao.ts`, o da F4, com um quarto
caso), depois `app/exclusao-de-dados/page.tsx`.
**O que ela entrega:** a decisão do Victor na caixa "Exclusão" (16:47:42Z): a frase da :14-15 da página de exclusão,
que dizia que o app guarda "apenas" o identificador, o nome de usuário e as mensagens, sai, e entra a que manda para a
política, com o link para `/privacidade`, no molde do link da política para a exclusão. Os outros parágrafos (o pedido
por DM, os 7 dias e o LinkedIn) ficam como estão. A lista do que o app guarda fica num lugar só.
**A integração** roda como na F4: o banco continua de pé desde o Passo F4.0, e cada bloco confere o `.env.local`
vazio, o container saudável no `127.0.0.1:5434` e a URL antes do `vitest`.

### O teste (primeiro)

<!-- bloco: exc-tipo-hoje -->
```ts
type ModuloPrivacidade = typeof import("@/app/privacidade/page");
```

<!-- bloco: exc-tipo-novo -->
```ts
type ModuloPrivacidade = typeof import("@/app/privacidade/page");
type ModuloExclusao = typeof import("@/app/exclusao-de-dados/page");
```

<!-- bloco: exc-let-hoje -->
```ts
let privacidade: ModuloPrivacidade;
```

<!-- bloco: exc-let-novo -->
```ts
let privacidade: ModuloPrivacidade;
let exclusao: ModuloExclusao;
```

<!-- bloco: exc-antes-hoje -->
```ts
  privacidade = await import("@/app/privacidade/page");
```

<!-- bloco: exc-antes-novo -->
```ts
  privacidade = await import("@/app/privacidade/page");
  exclusao = await import("@/app/exclusao-de-dados/page");
```

<!-- bloco: exc-caso-hoje -->
```ts
    expect(t).toContain("Você pode solicitar a exclusão dos seus dados a qualquer momento.");
    expect(t).toContain("Dúvidas sobre esta política: envie uma mensagem direta no Instagram para");
  });
});
```

<!-- bloco: exc-caso-novo -->
```ts
    expect(t).toContain("Você pode solicitar a exclusão dos seus dados a qualquer momento.");
    expect(t).toContain("Dúvidas sobre esta política: envie uma mensagem direta no Instagram para");
  });
});

// A PÁGINA DE EXCLUSÃO MANDA PARA A POLÍTICA (o 624; a caixa "Exclusão", 8/12/2026): a lista do que o aplicativo
// guarda mora num lugar só. A frase de antes dizia que ele guarda "apenas" o identificador, o nome de usuário e as
// mensagens, e contradizia a política nova.
describe("a página de exclusão de dados, com a política nova", () => {
  it("manda para a política, com o link, e não repete a lista", async () => {
    const html = renderToStaticMarkup(await exclusao.default());
    const t = texto(html);
    expect(t).toContain(
      "O que este aplicativo guarda de quem interage com a conta conectada, e para que serve, está na Política " +
        "de Privacidade, em /privacidade"
    );
    expect(html).toContain('href="/privacidade"');
    expect(t).not.toContain("armazena apenas");
  });
});
```

### O código

<!-- bloco: exclusao-frase-hoje -->
```tsx
      <p>
        Este aplicativo armazena apenas o identificador público do Instagram, o nome de usuário e o
        texto de comentários/mensagens de quem interage com a conta conectada.
      </p>
```

<!-- bloco: exclusao-frase-novo -->
```tsx
      {/* A PROSPECÇÃO POR RAMO (docs/specs/2026-12-08-prospeccao-por-ramo.md, parte 4; o 624): a lista do que o
          aplicativo guarda mora só na Política de Privacidade, e esta página manda para lá. */}
      <p>
        O que este aplicativo guarda de quem interage com a conta conectada, e para que serve, está na Política de
        Privacidade, em{" "}
        <a href="/privacidade" className="text-tinta underline dark:text-tinta-escuro">
          /privacidade
        </a>
        .
      </p>
```

- [ ] **Passo F5.1: o quarto caso, e o vermelho medido com a frase de hoje**

```bash
set -o pipefail
S="C:/Users/Usuario/AppData/Local/Temp/claude/s/081775344220/scratchpad"
L="$S/prospeccao"; P="$L/plano.md"; E="$S/x"; RAMO=prospeccao
cd "$E" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
test -z "$(git status --porcelain -uall)" || { echo "a árvore não está limpa: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
test -e .env.local && test ! -s .env.local || { echo "o .env.local não está vazio: pare"; exit 1; }
docker ps --filter name=^metodochat-banco-de-teste$ --filter health=healthy --format '{{.Names}} | {{.Status}} | {{.Ports}}' | grep -F '127.0.0.1:5434->5432/tcp' || { echo "o banco de teste não está de pé e saudável no 127.0.0.1:5434: pare"; exit 1; }
U="postgresql://postgres:postgres@127.0.0.1:5434/metodochat_testes"
case "$U" in "postgresql://postgres:postgres@127.0.0.1:5434/"*) echo "a integração vai ao 127.0.0.1:5434";; *) echo "a URL não é a do container: pare"; exit 1;; esac
node "$L/aplicar-trecho.mjs" "$P" testes-integracao/privacidade-dados-coletados.integracao.ts exc-tipo-hoje exc-tipo-novo exc-let-hoje exc-let-novo exc-antes-hoje exc-antes-novo exc-caso-hoje exc-caso-novo || exit 1
DATABASE_URL_TESTES="$U" npx --no-install vitest run --config vitest.integracao.config.ts testes-integracao/privacidade-dados-coletados.integracao.ts > "$L/exec-f5-vermelho.log" 2>&1; echo "integração: $?"
sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f5-vermelho.log" | grep -E "rede-global\] ALVO|^\s*(Test Files|Tests)\s|^\s*(×|✓)"
date '+%d/%m/%Y %H:%M:%S'
```

Esperado: "nenhuma variável com URL de banco"; a linha do container; "a integração vai ao 127.0.0.1:5434"; "TROCADO:
testes-integracao/privacidade-dados-coletados.integracao.ts (… 73 -> 92 linhas, fim de linha LF)"; "integração: 1";
"[rede-global] ALVO: banco de TESTE (DATABASE_URL_TESTES)…"; o caso novo caído, porque a página de hoje ainda não
manda para a política; "Test Files 1 failed (1)" e "Tests 1 failed | 3 passed (4)"; o date. O motivo vai à auditoria.

- [ ] **Passo F5.2: a frase nova, o verde, as suítes, a varredura e a guarda**

```bash
set -o pipefail
S="C:/Users/Usuario/AppData/Local/Temp/claude/s/081775344220/scratchpad"
L="$S/prospeccao"; P="$L/plano.md"; E="$S/x"; RAMO=prospeccao
cd "$E" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
test -e .env.local && test ! -s .env.local || { echo "o .env.local não está vazio: pare"; exit 1; }
docker ps --filter name=^metodochat-banco-de-teste$ --filter health=healthy --format '{{.Names}} | {{.Status}} | {{.Ports}}' | grep -F '127.0.0.1:5434->5432/tcp' || { echo "o banco de teste não está de pé e saudável no 127.0.0.1:5434: pare"; exit 1; }
U="postgresql://postgres:postgres@127.0.0.1:5434/metodochat_testes"
case "$U" in "postgresql://postgres:postgres@127.0.0.1:5434/"*) echo "a integração vai ao 127.0.0.1:5434";; *) echo "a URL não é a do container: pare"; exit 1;; esac
node "$L/aplicar-trecho.mjs" "$P" app/exclusao-de-dados/page.tsx exclusao-frase-hoje exclusao-frase-novo || exit 1
DATABASE_URL_TESTES="$U" npx --no-install vitest run --config vitest.integracao.config.ts testes-integracao/privacidade-dados-coletados.integracao.ts testes-integracao/privacidade-linkedin.integracao.ts > "$L/exec-f5-verde.log" 2>&1; echo "integração: $?"
sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f5-verde.log" | grep -E "rede-global\] ALVO|^\s*(Test Files|Tests)\s|FAIL|×"
npm run typecheck > "$L/exec-f5-tsc.log" 2>&1; echo "typecheck: $?"
npm run lint > "$L/exec-f5-lint.log" 2>&1; echo "lint: $?"
npm test > "$L/exec-f5-puros.log" 2>&1; echo "puros: $?"; sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f5-puros.log" | grep -E "^\s*(Test Files|Tests)\s"
node "$L/varrer-texto.mjs" app/exclusao-de-dados/page.tsx testes-integracao/privacidade-dados-coletados.integracao.ts || exit 1
node "$L/guarda-prospeccao.mjs" "$E" f5; echo "guarda: $?"
date '+%d/%m/%Y %H:%M:%S'
```

Esperado: "nenhuma variável com URL de banco"; a linha do container; "a integração vai ao 127.0.0.1:5434";
"TROCADO: app/exclusao-de-dados/page.tsx (… 34 -> 40 linhas, fim de linha LF)"; "integração: 0", "[rede-global]
ALVO: banco de TESTE (DATABASE_URL_TESTES)…", "Test Files 2 passed (2)" e "Tests 6 passed (6)" (os quatro daqui e os
dois do LinkedIn, que desenha a página de exclusão e não muda); o typecheck e o lint com 0; os puros com 0, "Test
Files 172 passed (172)" e "Tests 4018 passed (4018)"; "limpo" nos dois (LF); a guarda com os dezessete "dentro" (os
dezesseis da F4 e a página de exclusão, cada um "como no ensaio", fora o plano), "guarda (f5): só o previsto" e 0; o
date.

- [ ] **Passo F5.2b: a suíte de tela (o 614)**

```bash
set -o pipefail
S="C:/Users/Usuario/AppData/Local/Temp/claude/s/081775344220/scratchpad"
L="$S/prospeccao"; E="$S/x"; RAMO=prospeccao
cd "$E" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
npm run test:dom > "$L/exec-f5-tela.log" 2>&1; echo "tela: $?"
sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f5-tela.log" | grep -E "^\s*(Test Files|Tests)\s"
date '+%d/%m/%Y %H:%M:%S'
```

Esperado: "nenhuma variável com URL de banco"; "tela: 0"; "Test Files 38 passed (38)" e "Tests 370 passed (370)"; o
date.

- [ ] **Passo F5.3: o commit (um comando à parte)**

```bash
set -o pipefail
cd "C:/Users/Usuario/AppData/Local/Temp/claude/s/081775344220/scratchpad/x" || exit 1
test "$(git branch --show-current)" = prospeccao && git add app/exclusao-de-dados/page.tsx testes-integracao/privacidade-dados-coletados.integracao.ts && git commit -q -m "A página de Exclusão de Dados manda para a Política de Privacidade, e não repete a lista do que o app guarda" -m "A frase de antes dizia que o app guarda só o identificador, o nome de usuário e as mensagens, e contradizia a política nova." && git log -1 --format='%h %s' && test "$(git show HEAD | git patch-id --stable | cut -c1-40)" = 4b2cdfecd600850d8b3310deb8f5aad1832e7b27 && echo "patch-id igual ao do ensaio (F5, 4b2cdfec…)" && git show --stat --format= HEAD | tail -1 && date '+%d/%m/%Y %H:%M:%S' || { echo "o commit da F5 falhou: pare"; exit 1; }
```

Esperado: o commit; "patch-id igual ao do ensaio (F5, 4b2cdfec…)"; "2 files changed, 27 insertions(+), 2
deletions(-)"; o date.

---

## Passo 3: a integração inteira, o verify e o banco parado

Na cópia `x`, depois do commit da F5, com o banco de teste de pé desde o Passo F4.0. A HEAD é conferida pelo patch-id
da F5 (`4b2cdfec…`): o sha do commit da execução não é o do ensaio, e o patch-id é. Os dois primeiros passos levam
mais de 5 minutos (no ensaio, 352 s a integração e uns 6 minutos o verify): rodam em segundo plano, e nada roda na
cópia nem no banco enquanto isso.

- [ ] **Passo 3.1: a integração inteira**

```bash
set -o pipefail
S="C:/Users/Usuario/AppData/Local/Temp/claude/s/081775344220/scratchpad"
L="$S/prospeccao"; E="$S/x"; RAMO=prospeccao; PF5=4b2cdfecd600850d8b3310deb8f5aad1832e7b27
cd "$E" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
test "$(git show HEAD | git patch-id --stable | cut -c1-40)" = "$PF5" || { echo "a HEAD não é o commit da F5: pare"; exit 1; }
test -z "$(git status --porcelain -uall)" || { echo "a árvore não está limpa: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
test -e .env.local && test ! -s .env.local || { echo "o .env.local não está vazio: pare"; exit 1; }
docker ps --filter name=^metodochat-banco-de-teste$ --filter health=healthy --format '{{.Names}} | {{.Status}} | {{.Ports}}' | grep -F '127.0.0.1:5434->5432/tcp' || { echo "o banco de teste não está de pé e saudável no 127.0.0.1:5434: pare"; exit 1; }
U="postgresql://postgres:postgres@127.0.0.1:5434/metodochat_testes"
case "$U" in "postgresql://postgres:postgres@127.0.0.1:5434/"*) echo "a integração vai ao 127.0.0.1:5434";; *) echo "a URL não é a do container: pare"; exit 1;; esac
echo "arquivos de integração: $(ls testes-integracao/*.integracao.ts | wc -l)"
DATABASE_URL_TESTES="$U" npm run test:integracao > "$L/exec-integracao.log" 2>&1; echo "integração: $?"
sed 's/\x1b\[[0-9;]*m//g' "$L/exec-integracao.log" | grep -E "rede-global\]|^\s*(Test Files|Tests)\s|FAIL|×"
date '+%d/%m/%Y %H:%M:%S'
```

Esperado: "nenhuma variável com URL de banco"; a linha do container; "a integração vai ao 127.0.0.1:5434"; "arquivos de
integração: 84"; "integração: 0"; as três linhas do "[rede-global]" (o ALVO de TESTE, e "nenhum schema teste_tmp_*"
antes e depois da rodada); "Test Files 84 passed (84)" e "Tests 1050 passed | 8 skipped (1058)", como no ensaio;
nenhum FAIL nem ×; o date. Se cair qualquer caso, inclusive o da 012 em `migracao-dos-dados-legados`
(COMECE-AQUI.md:121), pare e mande a saída antes de rodar de novo.

- [ ] **Passo 3.2: o verify inteiro e a guarda no estado final (o 631)**

O verify (`package.json`: o lint, os tipos, os puros, a tela, a varredura de segredos e o build) é a regra do
COMECE-AQUI.md:103. O build é seguro na cópia: com o `.env.local` presente e vazio e sem a `VERCEL_ENV`, o
`scripts/migrar.mjs` escreve "MIGRAÇÃO PULADA" e sai com 0, sem abrir conexão; a `.next` e o `next-env.d.ts` estão
no `.gitignore`.

```bash
set -o pipefail
S="C:/Users/Usuario/AppData/Local/Temp/claude/s/081775344220/scratchpad"
L="$S/prospeccao"; E="$S/x"; RAMO=prospeccao; PF5=4b2cdfecd600850d8b3310deb8f5aad1832e7b27
BASE=8294833b25ad95c652629b17cfe000680dfdfd8a
cd "$E" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
test "$(git show HEAD | git patch-id --stable | cut -c1-40)" = "$PF5" || { echo "a HEAD não é o commit da F5: pare"; exit 1; }
test -z "$(git status --porcelain -uall)" || { echo "a árvore não está limpa: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
test -e .env.local && test ! -s .env.local || { echo "o .env.local não está vazio: pare"; exit 1; }
env -u CLAUDECODE -u AI_AGENT npm run verify > "$L/exec-verify.log" 2>&1; echo "verify: $?"
sed 's/\x1b\[[0-9;]*m//g' "$L/exec-verify.log" | grep -n -E "Next\.js 16\.4\.[0-9]+|MIGRAÇÃO PULADA|VERCEL_ENV: ausente|^\s*(Test Files|Tests)\s|VAZAMENTOS|Compiled successfully"
git diff --stat -- AGENTS.md tsconfig.json next-env.d.ts; echo "(diff acima; vazio = intocados)"
git diff --shortstat "$BASE" HEAD -- . ':!docs/plans/2026-12-08-prospeccao-por-ramo.md'
node "$L/guarda-prospeccao.mjs" "$E" f5; echo "guarda: $?"
git status --porcelain -uall; echo "(status acima; vazio = limpo)"
date '+%d/%m/%Y %H:%M:%S'
```

Esperado: "nenhuma variável com URL de banco"; "verify: 0"; no log, os puros com "Test Files 172 passed (172)" e
"Tests 4018 passed (4018)", a tela com "Test Files 38 passed (38)" e "Tests 370 passed (370)", quatro linhas
"VAZAMENTOS:" com o 0 no fim, depois de uma fila de espaços, como saem (o 632; no ensaio, as :360, :365, :379 e :384 do
`ensaio-fim-verify.log`), "MIGRAÇÃO PULADA — este não é um deploy de produção.", "VERCEL_ENV: ausente", "▲ Next.js
16.4.6 (Turbopack)" e "✓ Compiled successfully in …"; o diff de `AGENTS.md`, `tsconfig.json` e `next-env.d.ts` vazio;
"16 files changed, 1147 insertions(+), 203 deletions(-)" (o ramo, sem o plano, como no ensaio); a guarda com os
dezessete "dentro" e 0; o status vazio; o date.

- [ ] **Passo 3.3: parar o banco de teste, pela pasta da cópia**

```bash
set -o pipefail
S="C:/Users/Usuario/AppData/Local/Temp/claude/s/081775344220/scratchpad"
E="$S/x"
cd "$E" || exit 1
docker ps --filter name=^metodochat-banco-de-teste$ --format '{{.Names}} | {{.Status}} | projeto={{.Label "com.docker.compose.project"}}'
npm run banco:teste:parar; echo "banco:teste:parar: $?"
docker ps -a --filter name=^metodochat-banco-de-teste$ --format '{{.Names}} | {{.Status}}'; echo "(acima: o que sobrou com o nome; vazio = nada)"
date '+%d/%m/%Y %H:%M:%S'
```

Esperado: a linha do container de pé, com `projeto=x`; a saída do `docker compose down -v` (o container e a rede
`x_default` removidos); "banco:teste:parar: 0"; nada com o nome depois ("(acima: …)" sozinho); o date.

---

## As mutações (só no ensaio)

**Só no ensaio.** As 16 rodaram na cópia `p`, em 8/12: as 13 dos testes puros e de tela no R.2 (até as 14:49:43) e
as 3 da integração no R.3 (até as 14:52:47). As 16 morderam (veja "O que o ensaio mediu"). A execução NÃO as roda: o
patch-id igual em cada commit prova que o código é o mesmo que mordeu. O roteiro e as trocas ficam aqui como história.
Os blocos dos passos que as rodaram (R.1 a R.3, com a cópia `p` e o ramo `ensaio-prospeccao`) estão na v2.6 do plano
(`prospeccao/antes/plano-v2.6.md`, `a712be02…`).

O `mutar-prospeccao.mjs`, no molde do `mutar.mjs` do 276, roda o arquivo de teste de cada mutação ANTES e exige o
verde, guarda os bytes e o sha256 do arquivo que ela estraga, aplica as trocas pelo `aplicar-trecho.mjs` (cada trecho
de hoje aparece uma vez, como linhas inteiras), mostra o diff, roda o teste de novo, devolve os bytes (também quando
algo falha), confere o sha256, a cópia limpa e a HEAD, e diz se cada caso que tinha de cair caiu. A barreira do
contexto só com `campos` não tem mutação própria: a 5 e a 15 morrem pela coluna do perfil que põem de volta (o 604).
As mutações 11, 12 e 16 rodaram na integração, depois da trava da F4, com a URL do container na linha do bloco; o
roteiro não lê o `.env.local`, tira a `DATABASE_URL` do ambiente do `vitest`, e só passa a `DATABASE_URL_TESTES` à
integração se ela apontar para o `127.0.0.1:5434`.

| NN | O que estraga | Arquivo | Teste (suíte) | O caso que tem de cair |
|---|---|---|---|---|
| 01 | a busca sem o ramo | `lib/busca-de-contatos.ts` | busca (pura) | os três do ramo na `casaComBusca` |
| 02 | a peneira com `ramo: null` | lib da exportação | exportação (pura) | os três da busca pelo ramo |
| 03 | a chave vira `ramo_de_atuacao` | lib da exportação | exportação (pura) | o da chave e o da `ramoDoContato` |
| 04 | o ramo sem aparar | lib da exportação | exportação (pura) | o da `ramoDoContato` |
| 05 | a prospecção com o contato inteiro e "Nome completo" | lib da exportação | exportação (pura) | o do @ |
| 06 | as colunas da prospecção fora de ordem | lib da exportação | exportação (pura) | o das quatro colunas |
| 07 | a prospecção sem a `cell` | lib da exportação | exportação (pura) | o da fórmula na prospecção |
| 08 | o botão novo para o arquivo completo | a faixa | faixa (tela) | o da rota da prospecção |
| 09 | o botão novo sem `download` | a faixa | faixa (tela) | o do `download` da prospecção |
| 10 | o link do botão novo sem a busca | a faixa | faixa (tela) | o dos quatro recortes da prospecção |
| 11 | a frase antiga dos e-mails e telefones | a política | privacidade (integração) | o 1º e o 3º caso |
| 12 | a política sem o contato comercial | a política | privacidade (integração) | o do uso dos dados |
| 13 | a lista de e-mail com o nome do perfil | lib da exportação | exportação (pura) | os dois do nome informado |
| 14 | o completo com as colunas do perfil | lib da exportação | exportação (pura) | o da ordem das colunas |
| 15 | o completo com o contato inteiro e "Username (@)" | lib da exportação | exportação (pura) | o do @ |
| 16 | a exclusão com a frase antiga | a exclusão | privacidade (integração) | o da página de exclusão |

Os títulos exatos dos casos estão no roteiro (`alvos`).

### O roteiro

<!-- bloco: mutar-prospeccao.mjs -->
```js
// As mutações da prospecção por ramo (8/12), no molde do mutar.mjs do 276. Para UMA mutação:
//   1. confere que a cópia está limpa e na HEAD dada;
//   2. roda o arquivo de teste dela ANTES, com o relatório JSON do vitest, e para se algum caso não passar;
//   3. guarda os bytes do arquivo que ela estraga e o sha256 deles;
//   4. aplica as trocas dela (os blocos mut-NN-hoje-K e mut-NN-estragado-K do plano), pelo aplicar-trecho.mjs, e
//      mostra o diff;
//   5. roda o arquivo de teste de novo, com outro relatório JSON;
//   6. devolve os bytes guardados, também quando algo falha, e confere o sha256 deles, a cópia limpa e a HEAD;
//   7. lê o relatório: para se nenhum caso do arquivo passou (aí o arquivo nem rodou, e uma queda não prova nada), e
//      diz se cada caso que tinha de cair caiu.
// A integração recebe a DATABASE_URL_TESTES do ambiente, e só se ela apontar para o container (127.0.0.1:5434); os
// testes puros e os de tela rodam sem ela. A DATABASE_URL nunca chega ao vitest, e o roteiro não lê o .env.local.
// Os relatórios não são sobrescritos.
// Uso: node mutar-prospeccao.mjs <plano.md> <raiz-da-copia> <pasta-do-relatorio> <HEAD> <01 a 16>
import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const AQUI = dirname(fileURLToPath(import.meta.url));
const LIB = "lib/exportacao-de-contatos.ts";
const FAIXA = "app/contatos/faixa-da-exportacao.tsx";
const POLITICA = "app/privacidade/page.tsx";
const BUSCA_T = { arquivo: "tests/busca-de-contatos.test.ts", suite: "puro" };
const EXPORTACAO_T = { arquivo: "tests/exportacao-de-contatos.test.ts", suite: "puro" };
const FAIXA_T = { arquivo: "testes-dom/faixa-da-exportacao.dom.tsx", suite: "tela" };
const POLITICA_T = { arquivo: "testes-integracao/privacidade-dados-coletados.integracao.ts", suite: "integracao" };
const CONFIG = {
  puro: [],
  tela: ["--config", "vitest.dom.config.ts"],
  integracao: ["--config", "vitest.integracao.config.ts"],
};

const MUTACOES = {
  "01": {
    o: "a busca sem o ramo",
    arquivo: "lib/busca-de-contatos.ts",
    trocas: 1,
    teste: BUSCA_T,
    alvos: [
      "acha pelo ramo que a pessoa escreveu",
      "“advo” acha “advocacia” e “advogado”, e “advoc” só acha “advocacia”",
      "o acento sai dos DOIS lados também no ramo",
    ],
  },
  "02": {
    o: "a peneira com o ramo nulo",
    arquivo: LIB,
    trocas: 1,
    teste: EXPORTACAO_T,
    alvos: [
      "a busca acha pelo ramo do registro",
      "uma resposta em OUTRA chave livre não entra na busca",
      "a categoria e o ramo valem juntos",
    ],
  },
  "03": {
    o: "a chave do ramo vira ramo_de_atuacao",
    arquivo: LIB,
    trocas: 1,
    teste: EXPORTACAO_T,
    alvos: [
      "a chave do ramo é a forma de “Ramo”, e o nome não colide com o sistema",
      "`ramoDoContato` lê só a chave `ramo`, aparada, e devolve vazio sem ela",
    ],
  },
  "04": {
    o: "o ramo sai sem aparar",
    arquivo: LIB,
    trocas: 1,
    teste: EXPORTACAO_T,
    alvos: ["`ramoDoContato` lê só a chave `ramo`, aparada, e devolve vazio sem ela"],
  },
  "05": {
    o: "a prospecção com o contato inteiro e a coluna Nome completo",
    arquivo: LIB,
    trocas: 2,
    teste: EXPORTACAO_T,
    alvos: ["o @ e o nome do perfil não ficam no arquivo, mesmo que o contato chegue com eles"],
  },
  "06": {
    o: "as colunas da prospecção fora de ordem",
    arquivo: LIB,
    trocas: 1,
    teste: EXPORTACAO_T,
    alvos: ["as quatro colunas, nesta ordem, com estes cabeçalhos"],
  },
  "07": {
    o: "a prospecção sem a cell",
    arquivo: LIB,
    trocas: 1,
    teste: EXPORTACAO_T,
    alvos: ["a fórmula é neutralizada também aqui"],
  },
  "08": {
    o: "o botão novo aponta para o arquivo completo",
    arquivo: FAIXA,
    trocas: 1,
    teste: FAIXA_T,
    alvos: ["aponta para a rota da prospecção"],
  },
  "09": {
    o: "o botão novo sem download",
    arquivo: FAIXA,
    trocas: 1,
    teste: FAIXA_T,
    alvos: ["baixa o arquivo, e não navega para ele"],
  },
  "10": {
    o: "o link do botão novo sem a busca",
    arquivo: FAIXA,
    trocas: 1,
    teste: FAIXA_T,
    alvos: ["o arquivo traz as pessoas que a frase contou, nos quatro recortes"],
  },
  "11": {
    o: "a política com a frase antiga dos e-mails e telefones",
    arquivo: POLITICA,
    trocas: 1,
    teste: POLITICA_T,
    alvos: [
      "o primeiro parágrafo e os dados coletados são os da spec, palavra por palavra",
      "as frases que a spec tirou não voltam, e o resto da página fica como estava",
    ],
  },
  "12": {
    o: "a política sem a frase do contato comercial",
    arquivo: POLITICA,
    trocas: 1,
    teste: POLITICA_T,
    alvos: ["o uso dos dados é o da spec, palavra por palavra"],
  },
  "13": {
    o: "a lista de e-mail com o nome do perfil",
    arquivo: LIB,
    trocas: 1,
    teste: EXPORTACAO_T,
    alvos: [
      "quem não informou o nome sai com a célula Nome vazia, mesmo com nome no perfil",
      "o nome que sai é o informado, e não o do perfil nem o @",
    ],
  },
  "14": {
    o: "o arquivo completo com as colunas do perfil de volta",
    arquivo: LIB,
    trocas: 1,
    teste: EXPORTACAO_T,
    alvos: ["a ordem é: a categoria, o catálogo, e então os campos livres"],
  },
  "15": {
    o: "o arquivo completo com o contato inteiro e a coluna Username (@)",
    arquivo: LIB,
    trocas: 2,
    teste: EXPORTACAO_T,
    alvos: ["o @ e o nome do perfil não entram no arquivo, em célula nenhuma"],
  },
  "16": {
    o: "a página de exclusão com a frase antiga",
    arquivo: "app/exclusao-de-dados/page.tsx",
    trocas: 1,
    teste: POLITICA_T,
    alvos: ["manda para a política, com o link, e não repete a lista"],
  },
};

const [plano, raiz, pasta, head, nn] = process.argv.slice(2);
const m = Object.hasOwn(MUTACOES, nn ?? "") ? MUTACOES[nn] : null;
if (!plano || !raiz || !pasta || !/^[0-9a-f]{40}$/.test(head ?? "") || !m) {
  console.error("uso: node mutar-prospeccao.mjs <plano.md> <raiz-da-copia> <pasta-do-relatorio> <HEAD> <01 a 16>");
  process.exit(1);
}
const relatorioAntes = join(pasta, `ensaio-mut-${nn}-antes.json`);
const relatorio = join(pasta, `ensaio-mut-${nn}.json`);
const git = (...args) => execFileSync("git", ["-C", raiz, ...args], { encoding: "utf8" });
const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");
const noLugar = () => git("status", "--porcelain", "-uall").trim() === "" && git("rev-parse", "HEAD").trim() === head;

for (const r of [relatorioAntes, relatorio]) {
  if (existsSync(r)) {
    console.log(`PARADO: o relatório ${r} já existe`);
    process.exit(1);
  }
}
if (!noLugar()) {
  console.log(`PARADO: a cópia não está limpa na ${head} antes da mutação`);
  process.exit(1);
}

const env = { ...process.env };
delete env.DATABASE_URL;
if (m.teste.suite === "integracao") {
  if (!/^postgres(ql)?:\/\/[^@/]*@127\.0\.0\.1:5434\//.test(env.DATABASE_URL_TESTES ?? "")) {
    console.log("PARADO: a DATABASE_URL_TESTES não aponta para o container (127.0.0.1:5434)");
    process.exit(1);
  }
} else {
  delete env.DATABASE_URL_TESTES;
}

/** Roda o arquivo de teste da mutação e devolve os casos do relatório. */
function rodar(saida) {
  const args = [
    join(raiz, "node_modules", "vitest", "vitest.mjs"),
    "run",
    ...CONFIG[m.teste.suite],
    m.teste.arquivo,
    "--reporter=json",
    `--outputFile=${saida}`,
  ];
  const r = spawnSync(process.execPath, args, { cwd: raiz, env, encoding: "utf8", maxBuffer: 256 * 1024 * 1024 });
  for (const linha of `${r.stdout}${r.stderr}`.split("\n")) {
    if (/rede-global\] ALVO/.test(linha)) console.log(linha.replace(/\x1b\[[0-9;]*m/g, ""));
  }
  console.log(`vitest: ${r.status}`);
  if (!existsSync(saida)) throw new Error("o vitest não escreveu o relatório");
  return JSON.parse(readFileSync(saida, "utf8")).testResults.flatMap((t) => t.assertionResults);
}

const caminho = join(raiz, m.arquivo);
const original = readFileSync(caminho);
const shaOriginal = sha(original);

function mutar() {
  const antes = rodar(relatorioAntes);
  const fora = antes.filter((c) => c.status !== "passed");
  console.log(`verde antes: ${antes.length} casos; fora do verde: ${fora.length}`);
  if (antes.length === 0 || fora.length > 0) {
    for (const c of fora) console.log(`  fora do verde: ${c.title} (${c.status})`);
    console.log("PARADO: o arquivo de teste não estava verde antes da mutação");
    return false;
  }
  const pares = [];
  for (let k = 1; k <= m.trocas; k++) pares.push(`mut-${nn}-hoje-${k}`, `mut-${nn}-estragado-${k}`);
  const troca = spawnSync(process.execPath, [join(AQUI, "aplicar-trecho.mjs"), plano, m.arquivo, ...pares], {
    cwd: raiz,
    encoding: "utf8",
  });
  process.stdout.write(`${troca.stdout}${troca.stderr}`);
  if (troca.status !== 0) throw new Error("a troca não foi aplicada");
  process.stdout.write(git("-c", "core.autocrlf=false", "diff", "--", m.arquivo));

  const casos = rodar(relatorio);
  const passaram = casos.filter((c) => c.status === "passed").length;
  const cairam = casos.filter((c) => c.status === "failed").length;
  console.log(`casos: ${casos.length}; passaram ${passaram}; caíram ${cairam}`);
  if (passaram === 0) {
    console.log("PARADO: nenhum caso do arquivo passou. O arquivo nem rodou, e uma queda não prova nada");
    return false;
  }
  let mordeu = true;
  for (const alvo of m.alvos) {
    const caso = casos.find((c) => c.title === alvo);
    if (!caso) {
      console.log(`NÃO ACHEI no relatório: ${alvo}`);
      mordeu = false;
    } else if (caso.status === "failed") {
      const motivo = String(caso.failureMessages?.[0] ?? "").replace(/\x1b\[[0-9;]*m/g, "").split("\n")[0];
      console.log(`caiu, como previsto: ${caso.title}`);
      console.log(`    ${motivo}`);
    } else {
      console.log(`NÃO CAIU: ${caso.title} (${caso.status})`);
      mordeu = false;
    }
  }
  return mordeu;
}

let mordeu = false;
try {
  mordeu = mutar();
} catch (erro) {
  console.log(`ERRO: ${erro?.message ?? erro}`);
} finally {
  writeFileSync(caminho, original);
  const igual = sha(readFileSync(caminho)) === shaOriginal;
  console.log(`desfeita: ${m.arquivo} (sha256 ${igual ? "igual ao de antes" : "DIFERENTE do de antes"})`);
  if (!igual) mordeu = false;
}
if (!noLugar()) {
  console.log(`PARADO: a cópia não ficou limpa na ${head} depois de desfazer a troca`);
  mordeu = false;
}
console.log(`MUTAÇÃO ${nn} (${m.o}): ${mordeu ? "mordeu" : "FALHOU"}`);
process.exit(mordeu ? 0 : 1);
```

### As trocas das mutações

<!-- bloco: mut-01-hoje-1 -->
```ts
  return [c.username, c.name, c.email, c.ramo].some(
```

<!-- bloco: mut-01-estragado-1 -->
```ts
  return [c.username, c.name, c.email].some(
```

<!-- bloco: mut-02-hoje-1 -->
```ts
      { username: c.username, name: c.name, email: emailDoContato(c), ramo: ramoDoContato(c) },
```

<!-- bloco: mut-02-estragado-1 -->
```ts
      { username: c.username, name: c.name, email: emailDoContato(c), ramo: null },
```

<!-- bloco: mut-03-hoje-1 -->
```ts
export const CHAVE_DO_RAMO = "ramo";
```

<!-- bloco: mut-03-estragado-1 -->
```ts
export const CHAVE_DO_RAMO = "ramo_de_atuacao";
```

<!-- bloco: mut-04-hoje-1 -->
```ts
  return valorDaVariavel(CHAVE_DO_RAMO, contextoDoContato(contato));
```

<!-- bloco: mut-04-estragado-1 -->
```ts
  return contextoDoContato(contato).campos?.get(CHAVE_DO_RAMO)?.valor ?? "";
```

<!-- bloco: mut-05-hoje-1 -->
```ts
  return [
    ...colunasDoCatalogo(doCatalogo),
    { ...colunaDeCampoLivre(CHAVE_DO_RAMO), cabecalho: "Ramo" },
  ];
```

<!-- bloco: mut-05-estragado-1 -->
```ts
  return [
    { cabecalho: "Nome completo", valor: (ctx) => valorDaVariavel("full_name", ctx) },
    ...colunasDoCatalogo(doCatalogo),
    { ...colunaDeCampoLivre(CHAVE_DO_RAMO), cabecalho: "Ramo" },
  ];
```

<!-- bloco: mut-05-hoje-2 -->
```ts
    ...contatos.map(({ campos }) => {
      const soORegistro: ContatoExportavel = { username: null, name: null, categoria: null, campos };
      const ctx = contextoDoContato(soORegistro);
      return colunas.map((coluna) => coluna.valor(ctx, soORegistro));
    }),
```

<!-- bloco: mut-05-estragado-2 -->
```ts
    ...contatos.map((contato) => {
      const inteiro = contato as ContatoExportavel;
      const ctx = contextoDoContato(inteiro);
      return colunas.map((coluna) => coluna.valor(ctx, inteiro));
    }),
```

<!-- bloco: mut-06-hoje-1 -->
```ts
const CHAVES_DA_PROSPECCAO = ["nome_informado", "email", "telefone"];
```

<!-- bloco: mut-06-estragado-1 -->
```ts
const CHAVES_DA_PROSPECCAO = ["email", "nome_informado", "telefone"];
```

<!-- bloco: mut-07-hoje-1 -->
```ts
  const colunas = colunasDaProspeccao(catalogo);
  return montarCsv([
```

<!-- bloco: mut-07-estragado-1 -->
```ts
  const colunas = colunasDaProspeccao(catalogo);
  const semCell = (linhas: string[][]) => "\uFEFF" + linhas.map((l) => l.join(";")).join("\r\n");
  return semCell([
```

<!-- bloco: mut-08-hoje-1 -->
```tsx
          href={urlDaExportacao("/api/contatos/csv-prospeccao", recorte)}
```

<!-- bloco: mut-08-estragado-1 -->
```tsx
          href={urlDaExportacao("/api/contatos/csv-completo", recorte)}
```

<!-- bloco: mut-09-hoje-1 -->
```tsx
          href={urlDaExportacao("/api/contatos/csv-prospeccao", recorte)}
          className={btnGhost}
          download
        >
```

<!-- bloco: mut-09-estragado-1 -->
```tsx
          href={urlDaExportacao("/api/contatos/csv-prospeccao", recorte)}
          className={btnGhost}
        >
```

<!-- bloco: mut-10-hoje-1 -->
```tsx
          href={urlDaExportacao("/api/contatos/csv-prospeccao", recorte)}
```

<!-- bloco: mut-10-estragado-1 -->
```tsx
          href={urlDaExportacao("/api/contatos/csv-prospeccao", { ...recorte, busca: null })}
```

<!-- bloco: mut-11-hoje-1 -->
```tsx
        nascimento ou o ramo de atuação. Não coletamos senhas nem dados de navegação.
```

<!-- bloco: mut-11-estragado-1 -->
```tsx
        nascimento ou o ramo de atuação. Não coletamos senhas, e-mails, telefones nem dados de navegação.
```

<!-- bloco: mut-12-hoje-1 -->
```tsx
        histórico e a lista de contatos no painel privado. O que a pessoa escreve quando a automação pergunta (como
        o nome, o e-mail, o telefone e o ramo de atuação) pode ser exportado pelo titular da conta conectada para
        entrar em contato com ela, inclusive com ofertas, pelos canais que ela informou. As planilhas podem levar
```

<!-- bloco: mut-12-estragado-1 -->
```tsx
        histórico e a lista de contatos no painel privado. As planilhas podem levar
```

<!-- bloco: mut-13-hoje-1 -->
```ts
  return tela.comEmail.map((c) => ({ nome: nomeInformadoDoContato(c), email: emailDoContato(c) }));
```

<!-- bloco: mut-13-estragado-1 -->
```ts
  return tela.comEmail.map((c) => ({ nome: c.name || c.username, email: emailDoContato(c) }));
```

<!-- bloco: mut-14-hoje-1 -->
```ts
  return [
    COLUNA_DA_CATEGORIA,
    ...colunasDoCatalogo(catalogo),
```

<!-- bloco: mut-14-estragado-1 -->
```ts
  return [
    ...["full_name", "username"].flatMap((chave) => {
      const def = VARIABLES.find((v) => v.key === chave);
      return def ? [colunaDaVariavel(def.label, def)] : [];
    }),
    COLUNA_DA_CATEGORIA,
    ...colunasDoCatalogo(catalogo),
```

<!-- bloco: mut-15-hoje-1 -->
```ts
  const colunas = colunasDoCsvCompleto(contatos, catalogo);
```

<!-- bloco: mut-15-estragado-1 -->
```ts
  const colunas = [
    { cabecalho: "Username (@)", valor: (ctx) => valorDaVariavel("username", ctx) },
    ...colunasDoCsvCompleto(contatos, catalogo),
  ];
```

<!-- bloco: mut-15-hoje-2 -->
```ts
      const ctx = contextoDoContato({ campos: contato.campos });
```

<!-- bloco: mut-15-estragado-2 -->
```ts
      const ctx = contextoDoContato(contato);
```

<!-- bloco: mut-16-hoje-1 -->
```tsx
      {/* A PROSPECÇÃO POR RAMO (docs/specs/2026-12-08-prospeccao-por-ramo.md, parte 4; o 624): a lista do que o
          aplicativo guarda mora só na Política de Privacidade, e esta página manda para lá. */}
      <p>
        O que este aplicativo guarda de quem interage com a conta conectada, e para que serve, está na Política de
        Privacidade, em{" "}
        <a href="/privacidade" className="text-tinta underline dark:text-tinta-escuro">
          /privacidade
        </a>
        .
      </p>
```

<!-- bloco: mut-16-estragado-1 -->
```tsx
      <p>
        Este aplicativo armazena apenas o identificador público do Instagram, o nome de usuário e o
        texto de comentários/mensagens de quem interage com a conta conectada.
      </p>
```

---

## O que o ensaio mediu

Na cópia `p`, no ramo `ensaio-prospeccao`, em 8/12/2026, cada bloco com o "pode" da auditoria. Os logs estão em
`prospeccao/`, com o prefixo `ensaio-`, e os relatórios das mutações com o prefixo `ensaio-mut-`.

**As fases.** Cada uma deu o Esperado dos passos dela: o vermelho com o código ausente, o verde, os puros e a tela
inteiros, a varredura e a guarda. Os seis commits deram os patch-ids da tabela do começo. No fim:
- os puros, "Test Files 172 passed (172)" e "Tests 4018 passed (4018)" (os 3 997 da base mais os 21 desta entrega);
- a tela, "Test Files 38 passed (38)" e "Tests 370 passed (370)" (os 366 da base mais os 4 da F2);
- a integração da privacidade, 6 casos em 2 arquivos (os 4 novos e os 2 do LinkedIn).

**As 16 mutações** morderam: o R.2 até as 14:49:43, o R.3 até as 14:52:47, 32 relatórios JSON. Cada uma rodou o
arquivo dela verde antes (a busca com 27 casos, a exportação com 93, a faixa com 12 e a privacidade com 4), e todos
os 23 casos-alvo caíram. Os casos caídos de cada uma, com a troca aplicada:

| NN | caíram | NN | caíram | NN | caíram | NN | caíram |
|---|---|---|---|---|---|---|---|
| 01 | 3 de 27 | 05 | 6 de 93 | 09 | 1 de 12 | 13 | 5 de 93 |
| 02 | 3 de 93 | 06 | 4 de 93 | 10 | 1 de 12 | 14 | 5 de 93 |
| 03 | 8 de 93 | 07 | 1 de 93 | 11 | 2 de 4 | 15 | 3 de 93 |
| 04 | 1 de 93 | 08 | 1 de 12 | 12 | 1 de 4 | 16 | 1 de 4 |

Os 46 casos caídos são todos de asserção, e nenhum de import, de sintaxe ou do banco. Em todas, o arquivo voltou com o
sha256 de antes, e a cópia voltou limpa, na `7f037e1`.

**A integração inteira**, às 14:59:39: "Test Files 84 passed (84)" e "Tests 1050 passed | 8 skipped (1058)", em
352,35 s, com o ALVO de TESTE e nenhum schema `teste_tmp_*` antes nem depois. A conta: a rodada inteira do 276 na
`8294833` deu 83 arquivos e "1046 passed | 8 skipped (1054)" (os 8 pulados são os da `fundacao` e da `esquema-base`),
e esta entrega acrescenta um arquivo, com 4 casos.

**O verify inteiro**, às 15:05:15: "verify: 0"; os puros 172/4018 e a tela 38/370; as quatro linhas "VAZAMENTOS:"
com o 0 no fim; "MIGRAÇÃO PULADA — este não é um deploy de produção." e "VERCEL_ENV: ausente"; "▲ Next.js 16.4.6
(Turbopack)" e "✓ Compiled successfully in 13.9s", com a rota `/api/contatos/csv-prospeccao` na lista do build; o
`AGENTS.md`, o `tsconfig.json` e o `next-env.d.ts` intocados; "16 files changed, 1147 insertions(+), 203
deletions(-)" contra a `8294833`; e a guarda f5 com os dezesseis "dentro".

**O banco de teste parado** às 15:06:22, pela pasta da cópia: nada com o nome `metodochat-banco-de-teste` e nenhuma
rede `p_default` depois.

---

## Antes da execução: a caixa do Victor

Primeiro, **a auditoria aplica esta v3 do zero**, na pasta dela, numa cópia limpa saída da `8294833`, e compara os
patch-ids das seis fases com os da tabela do começo. Só então vai ao Victor a caixa do "Li, pode executar". O texto
dela vai antes à auditoria, com o essencial dentro:
- o que a entrega faz, em quatro linhas: a busca pelo ramo, o botão "Exportar para prospecção", os dois botões de hoje
  sem o @ e o nome do perfil, e a Política de Privacidade e a Exclusão de Dados novas;
- que esta caixa é a aprovação que vale: uma mensagem em outra conversa não conta;
- o que vem depois: o push, com a caixa dele; a prova na prévia, em que ele clica; o PR; a volta da leitura jurídica
  das duas páginas (os textos foram às 15:11, na caixa "Leitura"); e o merge, feito por ele, com os passos;
- a primeira hora no ar (o 361): se o merge for perto do fim do dia, ele fica para o dia seguinte.

Depois da caixa, a hora mandada à auditoria e o "pode" dela para o Passo 0.2 (na pasta do DEV) e o Passo 1.

---

## O envio: o push, a prévia, a prova, o PR, a leitura jurídica e o merge

O envio segue o de 7/12 (docs/plans/2026-12-03-acesso-de-leitura.md, "O envio"), com as mesmas lições: a leitura da
produção pela Vercel (o 308), a mensagem do merge igual ao título do PR (o 305), o e-mail do merge (o 318 e o 333), as
duas leituras da primeira hora com hora certa (o 306 e o 361), e a caixa do merge antes de o Victor receber o link do
PR (o 480). A auditoria só usa ferramentas de leitura. Os blocos do envio levam o sha do commit da F5 da execução, que
só existe depois dela: cada um vai à auditoria na hora, com o sha dentro, e o "pode" vale para ele. Todo texto ao
Victor vai antes à auditoria.

**Envio 1: a conferência antes do push.** Ela se repete, igual, antes do PR e antes da caixa do merge. Na cópia `x`:
- a `origin/main` ainda na `8294833`;
- o ramo `prospeccao`, com 7 commits sobre a base: a spec, o plano e as cinco fases;
- só o autor da máquina, e só e-mail `users.noreply.github.com`;
- zero `Co-Authored-By` nas mensagens;
- o status limpo;
- nenhuma URL de banco nem host do Supabase no diff do ramo, fora o plano (a mesma busca do 276).

**Envio 2: o push do ramo,** com a caixa do Victor. O ramo é novo: o bloco confere antes que ele não existe no GitHub
(`git ls-remote origin refs/heads/prospeccao` vazio). O push é `git push origin
refs/heads/prospeccao:refs/heads/prospeccao`, sem `-u` (nada de `git config` na worktree).

**Envio 3: a prévia.** A auditoria lê o build da prévia: o commit da F5, "Detected Next.js version: 16.4.6",
"MIGRAÇÃO PULADA" e nenhuma linha de nível error.

**Envio 4: a prova na prévia** (a spec, "A prova na prévia"). Quem clica é o Victor, com os passos de tela lidos pela
auditoria antes:
1. abrir `/contatos` e ver a barra "Buscar por @, nome, e-mail ou ramo…" e o botão "Exportar para prospecção", ao
   lado do "Exportar todos os dados";
2. clicar em "Exportar para prospecção", com e sem uma busca;
3. a auditoria lê SÓ a primeira linha do arquivo baixado (o cabeçalho), que tem de ser `Nome informado;E-mail;Telefone
   / WhatsApp;Ramo` depois do BOM. As outras linhas têm dados de pessoas e não são lidas nem copiadas. Depois, o Victor
   apaga o arquivo, se não for usá-lo;
4. o mesmo com os dois botões de hoje: o cabeçalho do "Exportar CSV" continua `Nome;E-mail`, e o do "Exportar todos os
   dados" começa em `Categoria;E-mail;`, sem "Nome completo" nem "Username (@)";
5. abrir `/privacidade` e `/exclusao-de-dados` e ver o texto novo das duas.
A busca que acha pelo ramo se prova nos testes: hoje nenhum contato tem a chave `ramo` (a spec, a HIPÓTESE da prova).

**Envio 5: o PR,** com a caixa do Victor. O título é a mensagem do merge (o 305). O corpo vai à auditoria com o sha256,
sem arroba solta, sem e-mail, sem conta, sem nome de pessoa, sem rodapé de IA e sem `Co-Authored-By`. Ele diz o que a
entrega faz, os números do ensaio e da execução, e que a leitura jurídica das duas páginas vem antes do merge. A
conferência do Envio 1 roda de novo. Depois, o `gh pr create --base main --head prospeccao`, com o título e o
`--body-file` do corpo, e o sha do corpo conferido na mesma linha. Ao Victor vai só "o PR #N está aberto", sem o link
(o 480).

**Envio 6: a leitura jurídica** (o 601). O Victor conta quando ela voltar, mesmo sem mudança. Se ela pedir mudança no
texto, a mudança vira uma entrega nova, com a spec, o ensaio e o plano, antes do merge. Sem a volta dela, não há merge.

**Envio 7: antes do merge.** O merge publica na produção. Vale a ordem:
1. a conferência do Envio 1, de novo;
2. o commit provado é o que vai ao merge: o `git rev-parse HEAD` da cópia, o `git ls-remote` do ramo e o
   `gh pr view prospeccao --json headRefOid --jq .headRefOid` dão o mesmo commit;
3. **a caixa do merge**, com o essencial dentro: a mensagem do merge é o título do PR; o "Keep my email addresses
   private" do GitHub tem de continuar ligado (o 333); a primeira hora (o 361);
4. a hora mandada à auditoria;
5. a linha de base, pela Vercel (o 308): o último deploy de produção READY (na `8294833`), nenhum build em andamento,
   o log do build dele, e os erros de execução desde 30 min antes;
6. o "pode" da auditoria. **Só então** o link do PR vai ao Victor, junto com os passos do merge (o 480). O merge é do
   Victor, no GitHub. A caixa seguinte é de resultado, depois de ele dizer que terminou.

**Envio 8: o deploy do merge,** lido pela auditoria: o deploy novo de produção READY, no sha do merge; no log do
build, o commit do merge, "Detected Next.js version: 16.4.6" e nenhuma linha de nível error. O DEV confere, só
lendo, no domínio de produção e sem cookie (o 357), que o `/entrar`, o `/privacidade` e o `/exclusao-de-dados` dão
200. O merge não tem e-mail pessoal (`git log -1 --format='%ae %ce' <sha do merge> | sed 's/[^ ]*@/@/g'` mostra só
domínios do GitHub). Se o build cair, a produção fica no deploy anterior, e o caso vai à caixa, com o log.

**Envio 9: a primeira hora (o 306 e o 361).** O DEV anota as duas horas, contadas do READY: +15 min e +50 min. Em
cada uma, a auditoria lê os erros de execução (nível error/fatal), e o DEV cobra a leitura. As duas horas vão ao
relatório. Passa com zero, ou só com o que já estava na linha de base. Se divergir, pare e avise.

---

## A limpeza

Depois da primeira hora fechada, com a caixa do Victor e o "pode" da auditoria para cada item:
- as cópias `p` (o ensaio) e `x` (a execução), pelo `git worktree remove`, e os ramos `ensaio-prospeccao` e
  `prospeccao` desta máquina;
- as prévias da Vercel do ramo, pelo `vercel remove <endereço>` (a memória "Apagar um deployment de prévia");
- o `/tmp/nul` do 617 (uma lista de nomes de bloco, sem segredo);
- as cópias `e` e `x` do 276, que ficaram de 7/12.
Depois, o 276 volta do passo V.1 (o Victor copia a linha do "Session pooler").

---

## Apêndice A: os roteiros

O `mutar-prospeccao.mjs` está na seção "As mutações". Os outros quatro estão aqui.

### `extrair-bloco.mjs` (de 1/12, sha256 `8585d040…`)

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

### `varrer-texto.mjs` (de 1/12, sha256 `2e5f91e9…`)

<!-- bloco: varrer-texto.mjs -->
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

### `aplicar-trecho.mjs` (de 3/12, sha256 `2d2757bd…`)

<!-- bloco: aplicar-trecho.mjs -->
```js
// As trocas de trecho do acesso de leitura (3/12). Troca, num arquivo, linhas inteiras pelo conteúdo de blocos do
// plano: cada par <antes> <depois> é o nome de dois blocos, lidos do mesmo jeito que o extrair-bloco.mjs os lê. O texto
// do <antes> tem de aparecer EXATAMENTE uma vez no arquivo, como linhas inteiras; um <depois> vazio tira as linhas. As
// trocas são feitas em ordem, e o arquivo só é gravado se todas derem certo. O fim de linha do arquivo fica como era
// (LF ou CRLF); um arquivo com fim de linha misturado ou com CR sozinho para tudo. A contagem de linhas da saída é a
// do `wc -l` (o número de quebras).
// Uso: node aplicar-trecho.mjs <plano.md> <arquivo> <antes> <depois> [<antes> <depois> ...]
import { readFileSync, writeFileSync } from "node:fs";

const [plano, arquivo, ...pares] = process.argv.slice(2);
if (!plano || !arquivo || pares.length === 0 || pares.length % 2 !== 0) {
  console.error("uso: node aplicar-trecho.mjs <plano.md> <arquivo> <antes> <depois> [<antes> <depois> ...]");
  process.exit(1);
}

function parar(motivo) {
  console.log(`PARADO: ${motivo}. O arquivo não foi mudado.`);
  process.exit(1);
}

const linhasDoPlano = readFileSync(plano, "utf8").replace(/\r\n/g, "\n").split("\n");

/** As linhas de um bloco do plano, sem as cercas. */
function bloco(nome) {
  const marca = `<!-- bloco: ${nome} -->`;
  const onde = linhasDoPlano.flatMap((l, i) => (l.trim() === marca ? [i] : []));
  if (onde.length !== 1) parar(`a marca "${marca}" aparece ${onde.length} vezes, e não 1`);
  const cerca = /^(`{3,})/.exec(linhasDoPlano[onde[0] + 1] ?? "")?.[1];
  if (!cerca) parar(`a linha depois da marca de "${nome}" não abre um bloco`);
  const fim = linhasDoPlano.findIndex((l, i) => i > onde[0] + 1 && l === cerca);
  if (fim < 0) parar(`o bloco de "${nome}" não fecha`);
  return linhasDoPlano.slice(onde[0] + 2, fim);
}

/** Quantas vezes o alvo aparece no texto, contando também as que se sobrepõem. */
function vezes(texto, alvo) {
  let n = 0;
  for (let i = texto.indexOf(alvo); i >= 0; i = texto.indexOf(alvo, i + 1)) n++;
  return n;
}

const original = readFileSync(arquivo, "utf8");
const crlf = (original.match(/\r\n/g) ?? []).length;
const lf = (original.match(/(?<!\r)\n/g) ?? []).length;
if (crlf && lf) parar(`o fim de linha do arquivo é misturado (${crlf} CRLF e ${lf} LF)`);
if (/\r(?!\n)/.test(original)) parar("o arquivo tem CR sozinho");

// O trabalho é em LF, com uma quebra a mais na frente: assim toda linha inteira fica entre duas quebras.
let texto = `\n${original.replace(/\r\n/g, "\n")}`;
const feitas = [];
for (let i = 0; i < pares.length; i += 2) {
  const [antes, depois] = [pares[i], pares[i + 1]];
  const velho = bloco(antes);
  const novo = bloco(depois);
  if (velho.length === 0) parar(`o bloco "${antes}" está vazio`);
  const alvo = `\n${velho.join("\n")}\n`;
  const achadas = vezes(texto, alvo);
  if (achadas !== 1) parar(`o trecho de "${antes}" aparece ${achadas} vezes no arquivo, e não 1`);
  const troca = novo.length ? `\n${novo.join("\n")}\n` : "\n";
  texto = texto.replace(alvo, () => troca);
  feitas.push(`${antes} -> ${depois}`);
}

const final = crlf ? texto.slice(1).replace(/\n/g, "\r\n") : texto.slice(1);
writeFileSync(arquivo, final, "utf8");
const quebras = (s) => (s.match(/\n/g) ?? []).length;
console.log(
  `TROCADO: ${arquivo} (${feitas.join("; ")}; ${quebras(original)} -> ${quebras(final)} linhas, ` +
    `fim de linha ${crlf ? "CRLF" : "LF"})`
);
```

### `guarda-prospeccao.mjs` (a v2, com os tamanhos medidos no ensaio)

<!-- bloco: guarda-prospeccao.mjs -->
```js
// A guarda do diff da prospecção por ramo (8/12; a v2, depois do ensaio). Só lê. Confere, na cópia dada, o que mudou
// contra a base (a 8294833, o merge do #47): nenhum arquivo fora do plano até a fase dada, e todo arquivo previsto até
// ela mudado. No ramo da execução (prospeccao), o plano conta também, desde a fase "plano" (o Passo 2), e é conferido
// pelo sha256 no cp. Os tamanhos (as linhas postas e tiradas, do git diff --numstat, e as linhas de um arquivo novo
// ainda fora do índice) saem na tela, e a v2 exige os que o ensaio mediu no fim de cada fase, na tabela TAMANHOS: um
// arquivo previsto sem tamanho na fase, fora o plano, é desvio.
// Uso: node guarda-prospeccao.mjs <raiz-da-copia> <fase>    (a fase: spec, plano, f1, f2, f3, f4 ou f5)
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const BASE = "8294833b25ad95c652629b17cfe000680dfdfd8a";
const PLANO = "docs/plans/2026-12-08-prospeccao-por-ramo.md";
const ORDEM = ["spec", "plano", "f1", "f2", "f3", "f4", "f5"];
const DA_FASE = {
  spec: ["docs/specs/2026-12-08-prospeccao-por-ramo.md"],
  plano: [],
  f1: [
    "lib/busca-de-contatos.ts",
    "lib/exportacao-de-contatos.ts",
    "app/contatos/page.tsx",
    "tests/busca-de-contatos.test.ts",
    "tests/exportacao-de-contatos.test.ts",
  ],
  f2: [
    "app/api/contatos/csv-prospeccao/route.ts",
    "app/contatos/faixa-da-exportacao.tsx",
    "testes-dom/faixa-da-exportacao.dom.tsx",
  ],
  f3: ["app/api/contatos/csv/route.ts", "app/api/contatos/csv-completo/route.ts", "COMECE-AQUI.md", "lib/campos.ts"],
  f4: ["app/privacidade/page.tsx", "testes-integracao/privacidade-dados-coletados.integracao.ts"],
  f5: ["app/exclusao-de-dados/page.tsx"],
};
// Os tamanhos que o ensaio mediu ("postas tiradas"), do git diff --numstat da 8294833 contra o commit de cada fase do
// ensaio (e7770ad, c32b584, c163dcf, 29e8bba, ddb8478 e 7f037e1), em 8/12. Um arquivo mudado em mais de uma fase tem um
// tamanho em cada uma. A v2 exige o da fase dada.
const SPEC = { "docs/specs/2026-12-08-prospeccao-por-ramo.md": "353 0" };
const F1 = {
  ...SPEC,
  "app/contatos/page.tsx": "1 1",
  "lib/busca-de-contatos.ts": "11 2",
  "lib/exportacao-de-contatos.ts": "24 2",
  "tests/busca-de-contatos.test.ts": "38 1",
  "tests/exportacao-de-contatos.test.ts": "58 1",
};
const F2 = {
  ...F1,
  "app/api/contatos/csv-prospeccao/route.ts": "63 0",
  "app/contatos/faixa-da-exportacao.tsx": "23 8",
  "lib/exportacao-de-contatos.ts": "94 4",
  "testes-dom/faixa-da-exportacao.dom.tsx": "50 0",
  "tests/exportacao-de-contatos.test.ts": "140 1",
};
const F3 = {
  ...F2,
  "COMECE-AQUI.md": "1 1",
  "app/api/contatos/csv-completo/route.ts": "15 11",
  "app/api/contatos/csv/route.ts": "26 20",
  "app/contatos/faixa-da-exportacao.tsx": "24 9",
  "app/contatos/page.tsx": "4 4",
  "lib/campos.ts": "7 5",
  "lib/exportacao-de-contatos.ts": "185 80",
  "tests/exportacao-de-contatos.test.ts": "251 58",
};
const F4 = {
  ...F3,
  "app/privacidade/page.tsx": "19 10",
  "testes-integracao/privacidade-dados-coletados.integracao.ts": "73 0",
};
const F5 = {
  ...F4,
  "app/exclusao-de-dados/page.tsx": "8 2",
  "testes-integracao/privacidade-dados-coletados.integracao.ts": "92 0",
};
const TAMANHOS = { spec: SPEC, plano: SPEC, f1: F1, f2: F2, f3: F3, f4: F4, f5: F5 };

const [copia, fase] = process.argv.slice(2);
if (!copia || !ORDEM.includes(fase)) {
  console.error(`uso: node guarda-prospeccao.mjs <raiz-da-copia> <${ORDEM.join(" | ")}>`);
  process.exit(1);
}
const git = (...args) => execFileSync("git", ["-C", copia, ...args], { encoding: "utf8" });

const ramo = git("branch", "--show-current").trim();
const execucao = ramo === "prospeccao";
if (!execucao && ramo !== "ensaio-prospeccao") {
  console.log(`guarda (${fase}): FORA, a cópia está no ramo "${ramo}", e não no ensaio-prospeccao nem no prospeccao`);
  process.exit(1);
}
const previstos = new Set(ORDEM.slice(0, ORDEM.indexOf(fase) + 1).flatMap((f) => DA_FASE[f]));
if (execucao && ORDEM.indexOf(fase) >= ORDEM.indexOf("plano")) previstos.add(PLANO);
const medidos = TAMANHOS[fase];

const mudados = new Map();
for (const linha of git("diff", "--no-renames", "--numstat", BASE).split("\n").filter(Boolean)) {
  const [postas, tiradas, ...caminho] = linha.split("\t");
  mudados.set(caminho.join("\t"), `${postas} ${tiradas}`);
}
for (const caminho of git("ls-files", "--others", "--exclude-standard").split("\n").filter(Boolean)) {
  const linhas = (readFileSync(join(copia, caminho), "utf8").match(/\n/g) ?? []).length;
  mudados.set(caminho, `${linhas} 0`);
}

let desvios = 0;
for (const [caminho, tamanho] of [...mudados].sort(([a], [b]) => a.localeCompare(b))) {
  if (!previstos.has(caminho)) {
    console.log(`FORA DO PLANO: ${caminho} (${tamanho})`);
    desvios++;
    continue;
  }
  if (caminho === PLANO) {
    console.log(`  dentro: ${caminho} (${tamanho}; conferido pelo sha256 no cp)`);
    continue;
  }
  const medido = medidos[caminho];
  if (!medido) {
    console.log(`SEM TAMANHO MEDIDO: ${caminho} (${tamanho}; a TAMANHOS não o tem na fase ${fase})`);
    desvios++;
  } else if (medido !== tamanho) {
    console.log(`TAMANHO DIFERENTE: ${caminho} (${tamanho}; o ensaio mediu ${medido})`);
    desvios++;
  } else {
    console.log(`  dentro: ${caminho} (${tamanho}, como no ensaio)`);
  }
}
for (const caminho of [...previstos].sort()) {
  if (!mudados.has(caminho)) {
    console.log(`NÃO MUDOU, e devia: ${caminho}`);
    desvios++;
  }
}
console.log(desvios ? `guarda (${fase}): FORA, ${desvios} desvio(s)` : `guarda (${fase}): só o previsto`);
process.exit(desvios ? 1 : 0);
```
