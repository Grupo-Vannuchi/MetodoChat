# Baixar pelo link: o plano

**Nascido em:** 30/11/2026, sobre o ramo `baixar-pelo-link`, na `6cd295a` (a spec, sobre a `main` em `85a4bb0`). A
spec é `docs/specs/2026-11-27-baixar-pelo-link.md`, no sha256 `d85e609f4d2dd857826464bd06e971f4ab83ede6c6c21fdc4a87f2919954a43a`,
aprovada pelo Victor em 27/11 ("Aprovo, pode seguir").

**O que o Victor decidiu pela caixa** (a spec traz cada decisão):
- em 24/11: o desenho do "baixar por link" (só o Instagram, feed e reels, só a conta escolhida no menu, um botão em
  Publicações, nada gravado no banco);
- em 27/11: o desenho continua valendo; "Seguir, com um aviso" quando o Instagram não entrega o vídeo; medir também
  uma conta de verdade da casa; e o "Copiar legenda".

**O ensaio (30/11):** feito na cópia `e` (`git worktree add --detach` na `6cd295a`, com `npm ci` próprio e
`.env.local` vazio), bloco a bloco, com o "pode" da auditoria em cada um, no ramo `ensaio-baixar`. Os quatro commits
do ensaio, e o patch-id de cada um, que a execução tem de repetir:

| Commit do ensaio | O que é | patch-id |
|---|---|---|
| `d59b134` | F1: o lib, sem rede (o link, a procura, o post e o nome do arquivo) | `2fa1a9354c7b9199913b1ac023b3f21320a605df` |
| `c018a81` | F2: as duas leituras no `lib/ig.ts` e as duas actions | `950f788054c8485ea3ff33f01d23718fa2cd5406` |
| `f0a53cb` | F3: a página e o baixador, e as duas listas de "página sem conta" | `a444e2ad2ba25f2a0f5c35fca0721f087f253c2a` |
| `2907a15` | F4: o botão em Publicações e a linha do guia | `c6ddac66393a8c1be5fdeac58338f1531a236bb3` |

A spec já está no ramo (a `6cd295a`, também no GitHub). O plano entra num commit próprio, logo depois dela, e não tem
par no ensaio: o patch-id dele é medido na aplicação do zero pela auditoria.

---

## O que o ensaio mediu

- **Cada fase teve o vermelho antes do código, pela afirmação** (o achado 355): a fase entrava primeiro com um esboço
  de mesmas exportações e valores errados, e o teste caía inteiro antes de o código de verdade entrar. As formas
  aceitas são três: o "AssertionError"; o `rejects` de uma promessa que resolveu, que o vitest grava no JSON como
  "Error: promise resolved … instead of rejecting" (o achado 390); e o "Unable to find" do Testing Library, quando a
  região ou o aviso esperados não aparecem. As contas:
  - F1: 53 de 53 caídos, 1 deles pelo `rejects`;
  - F2: 15 de 15, 1 deles pelo `rejects` (o "sem sessão");
  - F3: 14 de 14, 13 deles pelo "Unable to find";
  - F4: 1 de 33 no `agendados.integracao.ts` (só o caso novo), pela afirmação. A `main` tem 32 casos ali, e não
    30: duas linhas com `test(` ficam num laço que roda duas vezes (o achado 395).
  A execução não repete os esboços: ela aplica o código de verdade e confere o blob e o patch-id de cada fase.
- **As suítes em cada fase** (puros, tela, typecheck e lint) e o build nas fases de tela (F3 e F4), todos com 0. As
  contas, da `85a4bb0` até a F4: os puros de 167 arquivos e 3 910 casos para 169 e 3 980; os de tela de 37 e 352
  para 38 e 366.
- **As 14 mutações** (o apêndice B): as 8 da spec e mais 6, e 14 de 14 caíram, cada uma nos casos previstos, com a
  árvore de volta limpa.
- **O verify** (na F4) e **a integração** (na F4, com o banco de teste): os números estão na seção de cada um, abaixo.
- **A cadeia de imports do cliente:** o `lib/baixar-pelo-link-tela.ts` não importa nada, e o build da F3 compilou o
  baixador (cliente) sem puxar o "server-only".

## As lacunas da spec, preenchidas no ensaio (vão à caixa do Victor)

A auditoria pediu que cada uma vá numa linha da caixa do "Li, pode executar":
1. **A procura mora no lib** (`procurarNasPaginas`, em `lib/baixar-pelo-link.ts`), como função pura com o leitor de
   páginas e o relógio passados por argumento. A spec a punha na action (:130-135). A action só a liga à conta e ao
   relógio, que começa logo depois da conferência da sessão (como em `app/publicar/actions.ts:83-84`).
2. **Um arquivo a mais no lib, o `lib/baixar-pelo-link-tela.ts`**: os tipos do post, as frases do baixador, o
   `nomeDoArquivo` e o `mostraBaixarTodos`. A spec punha o `nomeDoArquivo` no `lib/baixar-pelo-link.ts` (:108-122),
   mas aquele arquivo importa a regra do host do `lib/bonus/arte-foto.ts`, que importa o `lib/bucket.ts`
   ("server-only"), e o baixador, que é cliente, não pode puxar essa corrente.
3. **As frases que a spec não tinha:**
   - o fim da lista sem próxima página: "Não achei esse post entre os N posts da @conta. Confira se o link é desta
     conta: o Método Chat só baixa os posts da conta escolhida no menu.", com frases próprias para 0 e 1 post;
   - a action sem conta: "Nenhuma conta do Instagram está selecionada. Escolha uma conta no menu antes de baixar.";
   - o id de post que não é só dígitos: "Esse post não vale. Procure o link de novo.";
   - a foto sem arquivo (raro): "O Instagram não entregou o arquivo desta foto.";
   - a action que falha sem responder (a rede ou o servidor): "Não deu certo agora. Tente de novo em instantes.";
   - **a frase do teto diz quantos posts foram olhados** (o achado 389): com as dez páginas cheias, ela é a da spec
     ("nos 1.000 mais recentes"); com páginas curtas, ela diz o número de verdade.
4. **O "ver tudo" da legenda** (o achado 392): ele aparece quando a legenda passa de três linhas de tela, contadas
   com folga (30 letras por linha, o emoji valendo 2), e não por um número fixo de letras. A conta é a
   `linhasDaLegenda`, que mora no próprio baixador (exportada e testada na suíte de tela), para não reabrir o commit
   do lib. A medida de verdade fica para a prova.
5. **O teste do botão em Publicações** (a F4): a spec não listava teste para ele; ele é de integração, porque a tela
   de Publicações só se lê pela árvore que devolve.
6. **Os textos menores da tela** (o subtítulo, a dica do campo e os títulos "Uma foto", "Um vídeo" e "Um carrossel
   com N itens"): o Victor os vê e aprova na prova da prévia.

## Os achados do ensaio (30/11)

| Achado | Classe | O que é |
|---|---|---|
| 387 | ANOTAR | um teste antigo (`tests/bonus-capa-rota.test.ts:25`) tem o nome de uma conta real; é de antes, fora deste PR, e os testes novos usam contas inventadas |
| 388 | CORRIGIR (corrigido na F3) | a página nova não entrava nas duas listas de "página sem conta"; ela entrou nas duas |
| 389 | ANOTAR (corrigido na F1) | a frase do teto dizia sempre "1.000"; agora diz os posts olhados |
| 390 | ANOTAR | o JSON do vitest grava a falha do `rejects` como "Error: promise resolved … instead of rejecting"; as travas do vermelho aceitam as duas formas |
| 391 | ANOTAR | o `enderecosDoPost` transforma todo erro do Instagram na frase de "tente de novo", inclusive o post de outra conta; medido na prova |
| 392 | CORRIGIR (corrigido na F3) | o "ver tudo" sumia em legendas que passavam de três linhas no celular sem passar de 150 letras (de 130 a 150 letras, ou umas 100 em maiúsculas); agora a `linhasDaLegenda` conta com folga |
| 393 | ANOTAR | o botão novo do cabeçalho tem cerca de 40 px no celular, como o "Criar post"; um PR futuro, se o Victor quiser |
| 394 | ANOTAR | uma conta de linhas inseridas feita pelos elementos, e não pelas quebras (9, e não 10); sem efeito |
| 395 | ANOTAR | uma conta de casos feita por um grep no fonte (31), e não por uma rodada medida (33); sem efeito |
| 396 | ANOTAR | o grep das contagens do verify não casou por causa das cores ANSI; o plano tira as cores |

## O que fica aberto, fora desta entrega

- **O 391:** o `enderecosDoPost` transforma todo erro do Instagram na frase de "tente de novo". O caso de um post de
  outra conta (a Meta responde 400, com o code 100 e o subcode 33) nunca dá certo de novo. Na mesma aba, a troca de
  conta no menu zera o post achado (a `key` do baixador é a conta). O caso fica para outra aba, ou para um post apagado
  no meio: ele é medido na prova, e uma frase própria vai a um PR futuro, se acontecer.
- **O 393:** o botão novo do cabeçalho tem cerca de 40 px de altura no celular, como o "Criar post", que já era assim.
  Um PR futuro, se o Victor quiser os 44 px nos dois.
- **O 386:** a barra lateral que não rola numa janela baixa. Esta entrega não a toca (o recurso fica dentro de
  Publicações, sem item novo no menu).
- **O 387:** um teste antigo (`tests/bonus-capa-rota.test.ts:25`) com o nome de uma conta real. Fora deste PR.
- **O Safari do iPhone:** não é provado, porque o Victor não tem iPhone (a decisão de 27/11).
- **O 325, o 347 e o 363:** como estavam.

## Restrições globais

- **Os caminhos.** Todo bloco de comandos começa definindo:
  - `S`, o scratchpad desta sessão: `C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/4bf11f6d-ab16-48ee-aa75-d3e0142b749d/scratchpad`;
  - `K`, a pasta dos roteiros desta entrega: `$S/baixar`;
  - `P`, este plano: `$K/plano.md`, o arquivo que a auditoria leu (no Passo 2, ele é copiado para
    `docs/plans/2026-11-30-baixar-pelo-link.md`);
  - `C`, a cópia da execução: a `b`, que já existe no scratchpad da sessão de 27/11
    (`C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/ca0864ee-5d3e-4c4e-a6e6-268ec30df0af/scratchpad/b`),
    no ramo `baixar-pelo-link`, porque um ramo só fica numa cópia por vez.
  - A auditoria, ao aplicar o plano do zero, troca `C` e `K` pelos caminhos dela.
- **O ramo:** `baixar-pelo-link`, na `6cd295a`, igual ao do GitHub até o push. Nunca commitar nem empurrar na
  `main`. Todo commit vem depois de `test "$(git branch --show-current)" = baixar-pelo-link &&`.
- **O autor** é o do git da máquina (Victor Souza, com o e-mail noreply do GitHub). Sem `--author`, sem rodapé de IA
  (a seção 6 do `COMECE-AQUI.md`), e nunca `git config` numa worktree.
- **`git add` com o caminho de cada arquivo.** Nunca `-A` nem `.`.
- **Antes de cada commit,** o `varrer-texto.mjs` nos arquivos da fase, todos "limpo". O commit é um comando à parte,
  rodado depois de ler a saída dos testes.
- **A guarda do diff** (`guarda-baixar.mjs`) roda no fim de cada fase e sai com 0.
- **As suítes em cada fase de código:** o typecheck, o lint, os puros e os de tela rodam inteiros, e o build roda nas
  fases de tela. A integração roda uma vez, sobre o estado final, com o Docker aberto pelo Victor.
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
  leituras do DEV na produção são os GETs públicos e sem cookie do Envio 6 (o 357). A leitura do deploy e da prévia é
  da auditoria, pelo conector da Vercel, só com ferramentas de leitura.
- **No corpo do PR e no repositório,** nenhuma arroba solta, nem e-mail, nem conta, nem dado de cliente: o
  repositório é público. Os testes usam contas inventadas (o 387).
- **O fim de linha.** A cópia tem `core.autocrlf=true`: o git põe os arquivos que já existiam em CRLF, e o extrair
  grava os novos em LF. Os roteiros mantêm o fim de linha que cada arquivo tem, e o `git hash-object` dá o mesmo blob
  nos dois casos.

## Mapa dos arquivos

| Arquivo | Fase | O que é |
|---|---|---|
| `docs/plans/2026-11-30-baixar-pelo-link.md` | Passo 2 | este plano (novo) |
| `lib/baixar-pelo-link.ts`, `lib/baixar-pelo-link-tela.ts` e `tests/baixar-pelo-link.test.ts` | F1 | o lib sem rede e o teste dele (novos) |
| `lib/ig.ts`, `app/publicar/baixar/actions.ts` e `tests/baixar-pelo-link-acoes.test.ts` | F2 | as duas leituras (29 linhas postas), as actions e o teste delas (novos) |
| `app/publicar/baixar/page.tsx`, `app/publicar/baixar/baixador.tsx` e `testes-dom/baixador.dom.tsx` | F3 | a página, o baixador e o teste de tela (novos) |
| `tests/paginas-sem-conta.test.ts` e `testes-integracao/paginas-sem-conta.integracao.ts` | F3 | a página nova nas duas listas de "página sem conta" (1 e 9 linhas, o achado 388) |
| `app/publicar/page.tsx`, `COMECE-AQUI.md` e `testes-integracao/agendados.integracao.ts` | F4 | o botão, a linha 31 do guia e o caso do botão |

E mais nenhum: a guarda do diff confere isso.

---

## Antes da execução: a caixa do Victor

Depois de a auditoria aplicar este plano do zero e os patch-ids baterem, a caixa do "Li, pode executar" vai ao Victor
com o essencial dentro:
- o que este PR faz: em Publicações, o botão "Baixar pelo link" leva a uma página em que se cola o link de um post da
  conta escolhida (feed ou reels), vê as fotos e os vídeos, baixa um de cada vez ou todos, e copia a legenda; nada é
  gravado no banco;
- **as seis lacunas da spec**, uma linha cada (a seção acima);
- **o lembrete do e-mail privado** (o 333): no merge, o "Keep my email addresses private" do GitHub tem de estar
  ligado;
- **a primeira hora** (o 361): o merge acontece com tempo para a leitura de +50 minutos, ou fica para o dia seguinte.

Depois da caixa, a hora mandada à auditoria e o "pode" dela.

## Passo 0: os roteiros

Os roteiros vêm dos blocos do apêndice A. O primeiro, o `extrair-bloco.mjs`, é criado a partir do bloco dele por
qualquer meio e conferido pelo sha256; os outros saem do plano por ele (as pastas `e2`, `e3`, `e4` e `e5` são criadas
antes). Na pasta do DEV eles já existem, e só se confere o sha256.

| Roteiro | sha256 |
|---|---|
| `extrair-bloco.mjs` | `8585d040e92f75b0c9f05fa2491cd9a34c7066bac48c4389f6466a6ce307f52a` |
| `varrer-texto.mjs` | `2e5f91e9083f4873102269ec596fe2c62f97cc47d00a310f29898f08173c9a85` |
| `guarda-baixar.mjs` | `ebd5338bb8818969c04e2538a523ecc188fa8bf16b2c66ef834febff782961e2` |
| `e2/aplicar-ig.mjs` | `05db73725c5be6e56982fa2775a0242f4e9b7862d92f59739eb2ce37fcad47f9` |
| `e3/aplicar-paginas-sem-conta.mjs` | `dc59cb8b316b1860d88278cf2302eeafd081e1e68cd072c9c52db5e68c0169b7` |
| `e4/aplicar-e4.mjs` | `03ff3d5b4e2b8d2ba3279b774c03351ac4d80e873772d3a3cbbf1f7c3c643847` |
| `e5/mutar-baixar.mjs` | `55f6e65838cdd56eec7c51936a5a9306936b59c1a94c7d2f37285ea1be89ba6e` |

```bash
S="C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/4bf11f6d-ab16-48ee-aa75-d3e0142b749d/scratchpad"
K="$S/baixar"
( cd "$K" && sha256sum extrair-bloco.mjs varrer-texto.mjs guarda-baixar.mjs e2/aplicar-ig.mjs e3/aplicar-paginas-sem-conta.mjs e4/aplicar-e4.mjs e5/mutar-baixar.mjs )
for f in extrair-bloco.mjs varrer-texto.mjs guarda-baixar.mjs e2/aplicar-ig.mjs e3/aplicar-paginas-sem-conta.mjs e4/aplicar-e4.mjs e5/mutar-baixar.mjs; do node --check "$K/$f" || { echo "a sintaxe de $f falhou: pare"; exit 1; }; done
echo "sintaxe dos sete roteiros: ok"
```

Esperado: os sete sha256 da tabela e "sintaxe dos sete roteiros: ok".

## Passo 1: a cópia da execução, no ramo `baixar-pelo-link`

A cópia `b` já existe, no ramo, sem `npm ci` (ela fez o commit e o push da spec em 27/11). Ela ganha o `.env.local`
vazio e o `npm ci`.

```bash
R="C:/Users/Usuario/varandas/MetodoChat"
S="C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/4bf11f6d-ab16-48ee-aa75-d3e0142b749d/scratchpad"
K="$S/baixar"
C="C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/ca0864ee-5d3e-4c4e-a6e6-268ec30df0af/scratchpad/b"
BASE=6cd295a2688a510c74a29b1005ba7daaeb6a7718
MAIN=85a4bb0c52bd8536411b3d1ed653c7059acef47e
cd "$R" || exit 1
git fetch origin
test "$(git rev-parse origin/main)" = "$MAIN" || { echo "a main mudou: pare"; exit 1; }
test "$(git rev-parse origin/baixar-pelo-link)" = "$BASE" || { echo "o ramo no GitHub não está na 6cd295a: pare"; exit 1; }
test "$(git config user.email | sed 's/.*@//')" = users.noreply.github.com || { echo "o e-mail do git não é o noreply: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
cd "$C" || exit 1
test "$(git branch --show-current)" = baixar-pelo-link || { echo "a cópia não está no ramo baixar-pelo-link: pare"; exit 1; }
test "$(git rev-parse HEAD)" = "$BASE" || { echo "a cópia não está na 6cd295a: pare"; exit 1; }
test -z "$(git status --porcelain -uall)" || { echo "a cópia não está limpa: pare"; exit 1; }
test ! -e node_modules || { echo "a cópia já tem node_modules: pare"; exit 1; }
for f in .env*; do if [ -e "$f" ]; then echo "PARADO: $f existe na cópia"; exit 1; fi; done
: > .env.local
npm ci || { echo "o npm ci falhou: pare"; exit 1; }
echo "npm ci: ok"
echo "o maior caminho da cópia: $(find "$C" | awk '{ print length }' | sort -n | tail -1) caracteres"
git status --porcelain -uall; echo "(status acima; vazio = limpo)"
node -p "'instalado: next ' + require('./node_modules/next/package.json').version"
node "$K/guarda-baixar.mjs" "$C"; echo "guarda: $?"
```

Esperado: "nenhuma variável com URL de banco"; "npm ci: ok"; o maior caminho com no máximo 259 caracteres (senão,
avise antes de seguir: a limpeza vai precisar mover a pasta); o status vazio (o `.env.local` está no `.gitignore`);
"instalado: next 16.4.6"; a guarda com "(nada mudou)" e 0.

## Passo 2: este plano, num commit próprio

```bash
S="C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/4bf11f6d-ab16-48ee-aa75-d3e0142b749d/scratchpad"
K="$S/baixar"
C="C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/ca0864ee-5d3e-4c4e-a6e6-268ec30df0af/scratchpad/b"
cd "$C" || exit 1
test "$(git branch --show-current)" = baixar-pelo-link || { echo "não é o ramo da execução: pare"; exit 1; }
test ! -e docs/plans/2026-11-30-baixar-pelo-link.md || { echo "o plano já existe na cópia: pare"; exit 1; }
cp "$K/plano.md" docs/plans/2026-11-30-baixar-pelo-link.md
cmp "$K/plano.md" docs/plans/2026-11-30-baixar-pelo-link.md && sha256sum docs/plans/2026-11-30-baixar-pelo-link.md
node "$K/varrer-texto.mjs" docs/plans/2026-11-30-baixar-pelo-link.md
node "$K/guarda-baixar.mjs" "$C"; echo "guarda: $?"
```

Esperado: o sha256 que a auditoria leu; "limpo … (LF)"; a guarda com o "dentro" do plano e 0. Depois, à parte:

```bash
cd "C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/ca0864ee-5d3e-4c4e-a6e6-268ec30df0af/scratchpad/b" || exit 1
test "$(git branch --show-current)" = baixar-pelo-link && git add docs/plans/2026-11-30-baixar-pelo-link.md && git commit -m "O plano do baixar pelo link: o ensaio, as quatro fases, as lacunas da spec e a prova na prévia"
git show HEAD | git patch-id --stable
```

Esperado: um patch-id, comparado com o da aplicação do zero.

## F1: o lib, sem rede (o commit que repete o `d59b134`)

<!-- bloco: lib/baixar-pelo-link.ts -->
```typescript
// O "BAIXAR PELO LINK", A PARTE SEM REDE (docs/specs/2026-11-27-baixar-pelo-link.md): o código do link
// colado, a procura do post nas páginas da conta, o post no formato da tela e as frases do servidor. Tudo
// aqui se testa sem o Instagram: a procura recebe o leitor de páginas e o relógio como argumentos.
//
// O que a tela usa no navegador (os tipos, as frases do baixador e o nome do arquivo) mora em
// lib/baixar-pelo-link-tela.ts, e o cabeçalho de lá diz por quê.
import { urlDeFotoAceita } from "@/lib/bonus/arte-foto";
import type { ItemParaBaixar, PostParaBaixar, TipoDoItem } from "./baixar-pelo-link-tela";

type Json = Record<string, unknown>;

// ---------- O link colado ----------
//
// Os 605 permalinks medidos na sonda de 27/11 eram todos `https://www.instagram.com/(p|reel)/CODIGO/`. Os
// links que a pessoa cola não foram medidos (o do app do celular costuma vir com `?igsh=…`): as formas
// abaixo são a hipótese da spec, a conferir na prova.

export const FRASE_DE_OUTRO_HOST = "Cole o link de um post do Instagram.";
export const FRASE_DO_LINK_DE_COMPARTILHAMENTO =
  "Este é um link de compartilhamento. Abra-o no navegador e copie o endereço que aparecer (com /p/ ou /reel/).";
export const FRASE_DO_STORY = "Stories não entram: só posts do feed e reels.";
export const FRASE_DO_PERFIL = "Esse link é de um perfil. Cole o link de um post.";

const HOSTS_DO_INSTAGRAM = new Set(["instagram.com", "www.instagram.com", "m.instagram.com"]);
const CAMINHOS_DE_POST = new Set(["p", "reel", "reels", "tv"]);
const CODIGO = /^[A-Za-z0-9_-]{5,64}$/;
const NOME_DE_PERFIL = /^[A-Za-z0-9._]{1,30}$/;

export type CodigoDoLink = { ok: true; codigo: string } | { ok: false; motivo: string };

/**
 * O código do post num link do Instagram, ou o motivo da recusa. Aceita o link com ou sem `https://`, com
 * ou sem `www.` ou `m.`, com o nome do perfil antes (`/perfil/p/CODIGO`), com ou sem a barra final, com
 * qualquer query ou `#`, e com espaços em volta.
 *
 * O `/share/…` é recusado, e não seguido: o código dele não é o do post, e seguir o redirecionamento seria
 * ler o site do Instagram, o que este recurso não faz.
 */
export function codigoDoLink(texto: string): CodigoDoLink {
  const limpo = texto.trim();
  let u: URL;
  try {
    u = new URL(/^https?:\/\//i.test(limpo) ? limpo : `https://${limpo}`);
  } catch {
    return { ok: false, motivo: FRASE_DE_OUTRO_HOST };
  }
  if (!HOSTS_DO_INSTAGRAM.has(u.hostname.toLowerCase())) return { ok: false, motivo: FRASE_DE_OUTRO_HOST };

  const [a, b, c] = u.pathname.split("/").filter(Boolean);
  if (a === "share") return { ok: false, motivo: FRASE_DO_LINK_DE_COMPARTILHAMENTO };
  if (a === "stories") return { ok: false, motivo: FRASE_DO_STORY };
  if (a !== undefined && CAMINHOS_DE_POST.has(a)) {
    return b !== undefined && CODIGO.test(b) ? { ok: true, codigo: b } : { ok: false, motivo: FRASE_DE_OUTRO_HOST };
  }
  if (a !== undefined && NOME_DE_PERFIL.test(a)) {
    // `/perfil/p/CODIGO` é um post; `/perfil/`, `/perfil/reels/` e `/perfil/tagged/` são o perfil.
    if (b !== undefined && CAMINHOS_DE_POST.has(b) && c !== undefined) {
      return CODIGO.test(c) ? { ok: true, codigo: c } : { ok: false, motivo: FRASE_DE_OUTRO_HOST };
    }
    return { ok: false, motivo: FRASE_DO_PERFIL };
  }
  return { ok: false, motivo: FRASE_DE_OUTRO_HOST };
}

// ---------- A procura nas páginas da conta ----------

/** 100 por página é o `limit` do pedido (lib/ig.ts, `paginaDeMidiasParaProcurar`). */
export const POSTS_POR_PAGINA = 100;
/** O teto da procura: 10 páginas, ou 1.000 posts. */
export const TETO_DE_PAGINAS = 10;
/**
 * O prazo da procura, contado do início da action: depois dele, nenhuma página nova começa.
 *
 * A CONTA DO PIOR CASO (a spec, "O desenho do código"): cada leitura pode levar até 8 s antes do
 * `IgTimeoutError` (`TETO_DA_LEITURA_MS`, lib/ig.ts). Sem prazo, as 10 páginas dariam 80 s, acima dos 60 da
 * página, e a action cairia pelo teto da Vercel com um erro genérico, sem a frase da tela. Com ele, a última
 * página começa antes dos 40 s e acaba até os 48 s, e a releitura do post acaba até os 56 s, dentro dos 60.
 */
export const PRAZO_DA_PROCURA_MS = 40_000;

export type PaginaParaProcurar = { itens: Json[]; after: string | null };

export type ResultadoDaProcura =
  | { achado: true; id: string }
  | { achado: false; motivo: "teto" | "prazo" | "fim"; vistos: number };

/**
 * Percorre as páginas da conta, da mais recente para a mais antiga, até achar o item cujo `shortcode`, ou o
 * código do `permalink`, seja o procurado. Para no teto de páginas, no prazo, ou quando a lista acaba (sem
 * `after`). `inicio` é o instante em que a action começou, no mesmo relógio de `agora`.
 */
export async function procurarNasPaginas(
  codigo: string,
  lerPagina: (after: string | null) => Promise<PaginaParaProcurar>,
  agora: () => number,
  inicio: number
): Promise<ResultadoDaProcura> {
  let after: string | null = null;
  let vistos = 0;
  for (let pagina = 0; pagina < TETO_DE_PAGINAS; pagina++) {
    if (agora() - inicio >= PRAZO_DA_PROCURA_MS) return { achado: false, motivo: "prazo", vistos };
    const lida = await lerPagina(after);
    for (const item of lida.itens) {
      vistos++;
      if (item.shortcode === codigo || codigoDoPermalink(item.permalink) === codigo) {
        return { achado: true, id: String(item.id) };
      }
    }
    if (!lida.after) return { achado: false, motivo: "fim", vistos };
    after = lida.after;
  }
  return { achado: false, motivo: "teto", vistos };
}

function codigoDoPermalink(permalink: unknown): string | null {
  if (typeof permalink !== "string") return null;
  const lido = codigoDoLink(permalink);
  return lido.ok ? lido.codigo : null;
}

// ---------- As frases do servidor ----------

export const FRASE_SEM_CONTA = "Nenhuma conta do Instagram está selecionada. Escolha uma conta no menu antes de baixar.";
export const FRASE_DO_INSTAGRAM = "O Instagram não respondeu agora. Tente de novo em instantes.";
export const FRASE_DO_POST_INVALIDO = "Esse post não vale. Procure o link de novo.";

const milhar = (n: number) => n.toLocaleString("pt-BR");

/**
 * A frase de quando a procura não achou o post, pelo motivo de ter parado. O 0 e o 1 têm frase própria, para
 * a tela não dizer "os 1 posts" (o fim da lista numa conta com um post só, ou o prazo vencido antes da
 * primeira página).
 *
 * O TETO DIZ QUANTOS FORAM OLHADOS, e não o 1.000 da conta (o achado 389): a sonda viu as páginas cheias, mas a
 * Meta pode devolver menos que o `limit`. Com as dez páginas cheias, a frase é a da spec.
 */
export function fraseDoNaoAchado(resultado: { motivo: "teto" | "prazo" | "fim"; vistos: number }, conta: string): string {
  const confira = "Confira se o link é desta conta: o Método Chat só baixa os posts da conta escolhida no menu.";
  const { motivo, vistos } = resultado;
  switch (motivo) {
    case "teto":
      return vistos >= 2
        ? `Não achei esse post nos ${milhar(vistos)} mais recentes da @${conta}. ${confira}`
        : `Não achei esse post nos posts mais recentes da @${conta}. ${confira}`;
    case "prazo":
      return vistos === 0
        ? `Não terminei de procurar a tempo: não cheguei a olhar os posts da @${conta}. Tente de novo.`
        : `Não terminei de procurar a tempo: olhei ${vistos === 1 ? "o post mais recente" : `os ${milhar(vistos)} posts mais recentes`} da @${conta} e não achei esse. Tente de novo.`;
    case "fim":
      if (vistos === 0) return `Não achei esse post: a @${conta} não tem posts. ${confira}`;
      if (vistos === 1) return `Não achei esse post: a @${conta} tem um post só, e é outro. ${confira}`;
      return `Não achei esse post entre os ${milhar(vistos)} posts da @${conta}. ${confira}`;
  }
}

// ---------- O post no formato da tela ----------

const texto = (v: unknown): string | null => (typeof v === "string" ? v : null);

/**
 * Um endereço só passa se for https de um host da Meta. A regra é a de `urlDeFotoAceita`
 * (lib/bonus/arte-foto.ts): ela confere só o https e o host (`cdninstagram.com` e `fbcdn.net`), sem olhar o
 * formato, e por isso serve igual para vídeo, apesar do nome.
 */
function enderecoDaMeta(v: unknown): string | null {
  const bruto = texto(v);
  return bruto !== null && urlDeFotoAceita(bruto) ? bruto : null;
}

function itemDaMidia(n: number, m: Json): ItemParaBaixar {
  const tipo: TipoDoItem = m.media_type === "VIDEO" ? "video" : "foto";
  const url = enderecoDaMeta(m.media_url);
  return { n, tipo, url, capa: tipo === "video" ? enderecoDaMeta(m.thumbnail_url) : url };
}

/**
 * A resposta de `midiaParaBaixar` (lib/ig.ts) no formato da tela. Num vídeo, a capa é a `thumbnail_url`, e a
 * `url` é o `media_url` ou `null`: a falta dele, com a capa presente, é o único sinal medido de que o
 * Instagram não entrega o vídeo (o `media_audio_type` veio vazio em todas as 605 mídias da sonda).
 */
export function postParaBaixar(json: Json): PostParaBaixar {
  const bruta = texto(json.caption);
  const legenda = bruta !== null && bruta.trim() !== "" ? bruta : null;
  const id = String(json.id ?? "");
  if (json.media_type === "CAROUSEL_ALBUM") {
    const filhos = (json.children as { data?: Json[] } | undefined)?.data ?? [];
    return { id, tipo: "carrossel", legenda, itens: filhos.map((f, i) => itemDaMidia(i + 1, f)) };
  }
  const unico = itemDaMidia(1, json);
  return { id, tipo: unico.tipo, legenda, itens: [unico] };
}
```

<!-- bloco: lib/baixar-pelo-link-tela.ts -->
```typescript
// O QUE A TELA DO "BAIXAR PELO LINK" USA (docs/specs/2026-11-27-baixar-pelo-link.md): os tipos do post que
// a action devolve, as frases que o baixador mostra e o nome do arquivo salvo. Puro, e sem nada de servidor.
//
// POR QUE ESTE ARQUIVO É SEPARADO DE lib/baixar-pelo-link.ts: aquele importa a regra do host
// (`urlDeFotoAceita`, lib/bonus/arte-foto.ts), e o arte-foto importa lib/bucket.ts, que é "server-only".
// O baixador.tsx é cliente, e o nome do arquivo só se monta no navegador, depois do `fetch`, porque a
// extensão sai do tipo do blob. Se ele importasse daquele arquivo, o build recusaria o "server-only" na
// árvore do cliente.

export type TipoDoItem = "foto" | "video";

export type ItemParaBaixar = {
  /** A posição no post, de 1 em diante. */
  n: number;
  tipo: TipoDoItem;
  /** O arquivo; `null` quando o Instagram não o entrega (ou quando ele não é de um host da Meta). */
  url: string | null;
  /** A imagem que a tela mostra: a própria foto, ou a capa do vídeo. */
  capa: string | null;
};

export type PostParaBaixar = {
  id: string;
  tipo: "foto" | "video" | "carrossel";
  /** `null` quando o post não tem legenda, ou quando ela é vazia ou só espaços. */
  legenda: string | null;
  itens: ItemParaBaixar[];
};

/** A resposta da procura: o post, com o nome da conta e o código do link, que vão no nome do arquivo. */
export type RespostaDaProcura =
  | { ok: true; post: PostParaBaixar; conta: string; codigo: string }
  | { ok: false; frase: string };

/** A resposta da releitura, pedida a cada "Baixar" e "Baixar todos": os endereços valem a partir daqui. */
export type RespostaDosEnderecos = { ok: true; post: PostParaBaixar } | { ok: false; frase: string };

export const AVISO_DO_VIDEO_SEM_ARQUIVO =
  "O Instagram não entrega este vídeo (isso costuma acontecer com reels que usam música da biblioteca).";
export const AVISO_DA_FOTO_SEM_ARQUIVO = "O Instagram não entregou o arquivo desta foto.";
export const FRASE_DA_LEGENDA_COPIADA = "Legenda copiada";
export const FRASE_DA_COPIA_QUE_FALHOU = "Não consegui copiar. Selecione o texto da legenda e copie.";
export const ROTULO_DE_ABRIR_NUMA_ABA = "Abrir o arquivo numa aba";

/** O andamento do "Baixar todos": "Baixando 3 de 20…". */
export function fraseDoBaixarTodos(n: number, total: number): string {
  return `Baixando ${n} de ${total}…`;
}

/** O "Baixar todos" só aparece num carrossel com mais de um item que tenha arquivo. */
export function mostraBaixarTodos(post: PostParaBaixar): boolean {
  return post.tipo === "carrossel" && post.itens.filter((i) => i.url !== null).length > 1;
}

const EXTENSAO_DO_TIPO: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "video/mp4": "mp4",
};

/**
 * O nome do arquivo salvo: `conta_CODIGO.mp4` num item só, e `conta_CODIGO_03.jpg` num carrossel, com dois
 * dígitos, para a ordem se manter na pasta (um carrossel tem até 20 itens). A extensão sai do tipo do blob e,
 * quando ele não é um dos quatro conhecidos, do tipo do item.
 */
export function nomeDoArquivo(
  conta: string,
  codigo: string,
  n: number,
  total: number,
  tipoDoBlob: string | null,
  tipoDoItem: TipoDoItem
): string {
  const doBlob = tipoDoBlob ? EXTENSAO_DO_TIPO[tipoDoBlob.split(";")[0].trim().toLowerCase()] : undefined;
  const extensao = doBlob ?? (tipoDoItem === "video" ? "mp4" : "jpg");
  const base = `${conta}_${codigo}`;
  return total > 1 ? `${base}_${String(n).padStart(2, "0")}.${extensao}` : `${base}.${extensao}`;
}
```

<!-- bloco: tests/baixar-pelo-link.test.ts -->
```typescript
import { describe, expect, it } from "vitest";
import {
  codigoDoLink,
  FRASE_DE_OUTRO_HOST,
  FRASE_DO_LINK_DE_COMPARTILHAMENTO,
  FRASE_DO_PERFIL,
  FRASE_DO_STORY,
  fraseDoNaoAchado,
  postParaBaixar,
  PRAZO_DA_PROCURA_MS,
  procurarNasPaginas,
  TETO_DE_PAGINAS,
  type PaginaParaProcurar,
} from "@/lib/baixar-pelo-link";
import { fraseDoBaixarTodos, mostraBaixarTodos, nomeDoArquivo } from "@/lib/baixar-pelo-link-tela";

// O "BAIXAR PELO LINK", A PARTE SEM REDE (docs/specs/2026-11-27-baixar-pelo-link.md, "Os testes"): o código
// do link colado, o post no formato da tela, o nome do arquivo e a procura nas páginas. A procura recebe o
// leitor de páginas e o relógio como argumentos, e por isso o teto e o prazo se medem aqui sem rede e sem
// esperar 40 s de verdade.

const CODIGO = "DAbc_12-xyZ";

describe("codigoDoLink: as formas aceitas", () => {
  it.each([
    ["https://www.instagram.com/p/DAbc_12-xyZ/", "o permalink que a Meta devolve"],
    ["https://www.instagram.com/reel/DAbc_12-xyZ/", "o reel"],
    ["https://www.instagram.com/reels/DAbc_12-xyZ/", "o /reels/ do app"],
    ["https://www.instagram.com/tv/DAbc_12-xyZ/", "o /tv/ antigo"],
    ["instagram.com/p/DAbc_12-xyZ", "sem https, sem www e sem a barra final"],
    ["http://instagram.com/p/DAbc_12-xyZ/", "com http"],
    ["https://m.instagram.com/p/DAbc_12-xyZ/", "com m."],
    ["https://WWW.Instagram.COM/p/DAbc_12-xyZ/", "com o host em maiúsculas"],
    // O igsh é inventado (o base64 de "0000000000"): o de verdade liga o link a quem o compartilhou.
    ["https://www.instagram.com/p/DAbc_12-xyZ/?igsh=MDAwMDAwMDAwMA==", "com o ?igsh= do app do celular"],
    ["https://www.instagram.com/reel/DAbc_12-xyZ/?utm_source=ig_web_copy_link#comentarios", "com query e #"],
    ["https://www.instagram.com/perfil.da_loja/p/DAbc_12-xyZ/", "com o nome do perfil antes"],
    ["https://www.instagram.com/perfil/reel/DAbc_12-xyZ", "com o perfil antes, num reel"],
    ["   https://www.instagram.com/p/DAbc_12-xyZ/  \n", "com espaços em volta"],
  ])("%s (%s)", (link) => {
    expect(codigoDoLink(link)).toEqual({ ok: true, codigo: CODIGO });
  });

  it("o código vai de 5 a 64 caracteres", () => {
    expect(codigoDoLink("instagram.com/p/abcde")).toEqual({ ok: true, codigo: "abcde" });
    expect(codigoDoLink(`instagram.com/p/${"a".repeat(64)}`)).toEqual({ ok: true, codigo: "a".repeat(64) });
    expect(codigoDoLink("instagram.com/p/abcd")).toEqual({ ok: false, motivo: FRASE_DE_OUTRO_HOST });
    expect(codigoDoLink(`instagram.com/p/${"a".repeat(65)}`)).toEqual({ ok: false, motivo: FRASE_DE_OUTRO_HOST });
  });
});

describe("codigoDoLink: as recusas, cada uma com a sua frase", () => {
  it.each([
    ["https://www.tiktok.com/@perfil/video/123456", FRASE_DE_OUTRO_HOST, "outro host"],
    ["https://instagram.com.exemplo.com/p/DAbc_12-xyZ/", FRASE_DE_OUTRO_HOST, "um host que só começa como o do Instagram"],
    ["https://exemploinstagram.com/p/DAbc_12-xyZ/", FRASE_DE_OUTRO_HOST, "um host que só termina como o do Instagram"],
    ["", FRASE_DE_OUTRO_HOST, "vazio"],
    ["não é link", FRASE_DE_OUTRO_HOST, "texto solto"],
    ["https://www.instagram.com/", FRASE_DE_OUTRO_HOST, "a página inicial"],
    ["https://www.instagram.com/p/", FRASE_DE_OUTRO_HOST, "o /p/ sem código"],
    ["https://www.instagram.com/p/DAb$c/", FRASE_DE_OUTRO_HOST, "um código com caractere fora da regra"],
    ["https://www.instagram.com/share/BAxyz12345/", FRASE_DO_LINK_DE_COMPARTILHAMENTO, "o /share/"],
    ["https://www.instagram.com/share/reel/BAxyz12345/", FRASE_DO_LINK_DE_COMPARTILHAMENTO, "o /share/reel/"],
    ["https://www.instagram.com/stories/perfil/3456789012345678901/", FRASE_DO_STORY, "um story"],
    ["https://www.instagram.com/perfil.da_loja/", FRASE_DO_PERFIL, "um perfil"],
    ["https://www.instagram.com/perfil.da_loja", FRASE_DO_PERFIL, "um perfil sem a barra final"],
    ["https://www.instagram.com/perfil/reels/", FRASE_DO_PERFIL, "a aba de reels de um perfil"],
  ])("%s (%s)", (link, frase) => {
    expect(codigoDoLink(link)).toEqual({ ok: false, motivo: frase });
  });
});

describe("postParaBaixar", () => {
  const FOTO = "https://scontent-gru2-1.cdninstagram.com/v/t51/foto.jpg?stp=dst-jpg&_nc_ht=x";
  const VIDEO = "https://scontent-gru1-1.cdninstagram.com/o1/v/t16/video.mp4?efg=x";
  const CAPA = "https://scontent-gru2-2.cdninstagram.com/v/t51/capa.jpg?stp=x";
  const FB = "https://video.xx.fbcdn.net/v/t42/video.mp4?x=1";

  it("uma foto: a capa é a própria foto", () => {
    expect(
      postParaBaixar({ id: "179001", media_type: "IMAGE", media_url: FOTO, caption: "Olá", permalink: "x" })
    ).toEqual({ id: "179001", tipo: "foto", legenda: "Olá", itens: [{ n: 1, tipo: "foto", url: FOTO, capa: FOTO }] });
  });

  it("um vídeo com o arquivo: a capa é a thumbnail, e o fbcdn.net também é da Meta", () => {
    expect(
      postParaBaixar({ id: "179002", media_type: "VIDEO", media_product_type: "REELS", media_url: FB, thumbnail_url: CAPA })
    ).toEqual({ id: "179002", tipo: "video", legenda: null, itens: [{ n: 1, tipo: "video", url: FB, capa: CAPA }] });
  });

  it("um vídeo sem o media_url: a url é null, e a capa continua", () => {
    expect(postParaBaixar({ id: "179003", media_type: "VIDEO", thumbnail_url: CAPA, caption: "x" }).itens).toEqual([
      { n: 1, tipo: "video", url: null, capa: CAPA },
    ]);
  });

  it("um carrossel misto, com o vídeo no meio, na ordem dos filhos", () => {
    const post = postParaBaixar({
      id: "179004",
      media_type: "CAROUSEL_ALBUM",
      caption: "Três",
      children: {
        data: [
          { id: "1", media_type: "IMAGE", media_url: FOTO },
          { id: "2", media_type: "VIDEO", media_url: VIDEO, thumbnail_url: CAPA },
          { id: "3", media_type: "IMAGE", media_url: FOTO },
        ],
      },
    });
    expect(post).toEqual({
      id: "179004",
      tipo: "carrossel",
      legenda: "Três",
      itens: [
        { n: 1, tipo: "foto", url: FOTO, capa: FOTO },
        { n: 2, tipo: "video", url: VIDEO, capa: CAPA },
        { n: 3, tipo: "foto", url: FOTO, capa: FOTO },
      ],
    });
  });

  it("a legenda ausente, vazia ou só com espaços vira null; a que tem texto passa inteira", () => {
    const legenda = (caption: unknown) => postParaBaixar({ id: "1", media_type: "IMAGE", media_url: FOTO, caption }).legenda;
    expect(legenda(undefined)).toBeNull();
    expect(legenda("")).toBeNull();
    expect(legenda("  \n\t ")).toBeNull();
    expect(legenda("  Com espaço em volta \n")).toBe("  Com espaço em volta \n");
  });

  it("um endereço fora da Meta vira null, no arquivo e na capa", () => {
    const post = postParaBaixar({
      id: "179005",
      media_type: "VIDEO",
      media_url: "https://exemplo.com/video.mp4",
      thumbnail_url: "http://scontent.cdninstagram.com/capa.jpg",
    });
    expect(post.itens).toEqual([{ n: 1, tipo: "video", url: null, capa: null }]);
    expect(postParaBaixar({ id: "1", media_type: "IMAGE", media_url: "https://cdninstagram.com.exemplo.com/f.jpg" }).itens[0].url).toBeNull();
  });
});

describe("nomeDoArquivo", () => {
  it("um item só: conta_CODIGO, sem número", () => {
    expect(nomeDoArquivo("loja", CODIGO, 1, 1, "video/mp4", "video")).toBe(`loja_${CODIGO}.mp4`);
  });

  it("num carrossel, o número tem dois dígitos, para a ordem se manter na pasta", () => {
    expect(nomeDoArquivo("loja", CODIGO, 3, 20, "image/jpeg", "foto")).toBe(`loja_${CODIGO}_03.jpg`);
    expect(nomeDoArquivo("loja", CODIGO, 12, 20, "image/jpeg", "foto")).toBe(`loja_${CODIGO}_12.jpg`);
  });

  it("a extensão sai do tipo do blob", () => {
    expect(nomeDoArquivo("l", "c0d1g", 1, 1, "image/png", "foto")).toBe("l_c0d1g.png");
    expect(nomeDoArquivo("l", "c0d1g", 1, 1, "image/webp", "foto")).toBe("l_c0d1g.webp");
    expect(nomeDoArquivo("l", "c0d1g", 1, 1, "IMAGE/JPEG; charset=binary", "foto")).toBe("l_c0d1g.jpg");
    // O tipo do blob vence o do item: um "foto" que chega como mp4 sai como mp4.
    expect(nomeDoArquivo("l", "c0d1g", 1, 1, "video/mp4", "foto")).toBe("l_c0d1g.mp4");
  });

  it("sem o tipo do blob, ou com um desconhecido, a extensão sai do tipo do item", () => {
    expect(nomeDoArquivo("l", "c0d1g", 1, 1, null, "video")).toBe("l_c0d1g.mp4");
    expect(nomeDoArquivo("l", "c0d1g", 1, 1, "", "foto")).toBe("l_c0d1g.jpg");
    expect(nomeDoArquivo("l", "c0d1g", 2, 2, "application/octet-stream", "video")).toBe("l_c0d1g_02.mp4");
  });
});

describe("a tela: o Baixar todos e o andamento", () => {
  const item = (n: number, url: string | null) => ({ n, tipo: "foto" as const, url, capa: url });

  it("o Baixar todos só aparece num carrossel com mais de um item que tenha arquivo", () => {
    expect(mostraBaixarTodos({ id: "1", tipo: "carrossel", legenda: null, itens: [item(1, "u"), item(2, "u")] })).toBe(true);
    expect(mostraBaixarTodos({ id: "1", tipo: "carrossel", legenda: null, itens: [item(1, "u"), item(2, null)] })).toBe(false);
    expect(mostraBaixarTodos({ id: "1", tipo: "foto", legenda: null, itens: [item(1, "u")] })).toBe(false);
  });

  it("o andamento diz quantos já foram e quantos são", () => {
    expect(fraseDoBaixarTodos(3, 20)).toBe("Baixando 3 de 20…");
  });
});

// ---------- A procura ----------

/** Uma conta falsa: `paginas[i]` é a página i, e cada leitura fica anotada com o `after` que recebeu. */
function contaFalsa(paginas: PaginaParaProcurar[]) {
  const pedidos: (string | null)[] = [];
  const lerPagina = async (after: string | null) => {
    pedidos.push(after);
    const pagina = paginas[pedidos.length - 1];
    if (!pagina) throw new Error(`pedido de página a mais: o ${pedidos.length}º`);
    return pagina;
  };
  return { pedidos, lerPagina };
}

const pagina = (n: number, after: string | null, extra: Record<string, unknown>[] = []): PaginaParaProcurar => ({
  itens: [
    ...Array.from({ length: 100 - extra.length }, (_, i) => ({
      id: `${n}${i}`,
      shortcode: `outro${n}x${i}`,
      permalink: `https://www.instagram.com/p/outro${n}x${i}/`,
    })),
    ...extra,
  ],
  after,
});

const relogioParado = () => 0;

describe("procurarNasPaginas", () => {
  it("acha na página 1, sem pedir a 2", async () => {
    const conta = contaFalsa([pagina(1, "c1", [{ id: "achado", shortcode: CODIGO, permalink: "x" }])]);
    expect(await procurarNasPaginas(CODIGO, conta.lerPagina, relogioParado, 0)).toEqual({ achado: true, id: "achado" });
    expect(conta.pedidos).toEqual([null]);
  });

  it("acha na página 3, seguindo o after de cada página", async () => {
    const conta = contaFalsa([
      pagina(1, "cursor-1"),
      pagina(2, "cursor-2"),
      pagina(3, "cursor-3", [{ id: "achado", shortcode: CODIGO, permalink: "x" }]),
    ]);
    expect(await procurarNasPaginas(CODIGO, conta.lerPagina, relogioParado, 0)).toEqual({ achado: true, id: "achado" });
    expect(conta.pedidos).toEqual([null, "cursor-1", "cursor-2"]);
  });

  it("acha pelo código do permalink quando o shortcode não vem", async () => {
    const conta = contaFalsa([
      pagina(1, null, [{ id: "pelo-permalink", permalink: `https://www.instagram.com/reel/${CODIGO}/` }]),
    ]);
    expect(await procurarNasPaginas(CODIGO, conta.lerPagina, relogioParado, 0)).toEqual({
      achado: true,
      id: "pelo-permalink",
    });
  });

  it("o teto: dez páginas, e o 11º pedido nunca sai", async () => {
    const conta = contaFalsa(Array.from({ length: TETO_DE_PAGINAS + 1 }, (_, i) => pagina(i + 1, `c${i + 1}`)));
    expect(await procurarNasPaginas(CODIGO, conta.lerPagina, relogioParado, 0)).toEqual({
      achado: false,
      motivo: "teto",
      vistos: 1000,
    });
    expect(conta.pedidos).toHaveLength(10);
  });

  it("o prazo: com páginas de 15 s, a 4ª não começa, porque os 40 s passaram", async () => {
    let agora = 1_000_000;
    const conta = contaFalsa(Array.from({ length: 10 }, (_, i) => pagina(i + 1, `c${i + 1}`)));
    const lenta = async (after: string | null) => {
      agora += 15_000;
      return conta.lerPagina(after);
    };
    expect(await procurarNasPaginas(CODIGO, lenta, () => agora, 1_000_000)).toEqual({
      achado: false,
      motivo: "prazo",
      vistos: 300,
    });
    expect(conta.pedidos).toHaveLength(3);
  });

  it("o prazo conta do início da action, e não do começo da procura", async () => {
    const conta = contaFalsa([pagina(1, "c1")]);
    const inicio = 5_000;
    expect(await procurarNasPaginas(CODIGO, conta.lerPagina, () => inicio + PRAZO_DA_PROCURA_MS, inicio)).toEqual({
      achado: false,
      motivo: "prazo",
      vistos: 0,
    });
    expect(conta.pedidos).toEqual([]);
  });

  it("o fim da lista sem next: para ali, sem pedir mais", async () => {
    const conta = contaFalsa([pagina(1, "c1"), { itens: [{ id: "9", shortcode: "outro", permalink: "x" }], after: null }]);
    expect(await procurarNasPaginas(CODIGO, conta.lerPagina, relogioParado, 0)).toEqual({
      achado: false,
      motivo: "fim",
      vistos: 101,
    });
    expect(conta.pedidos).toHaveLength(2);
  });

  it("o erro de uma leitura sobe, para a action dizer a frase do Instagram", async () => {
    const falha = new Error("a Meta caiu");
    await expect(procurarNasPaginas(CODIGO, async () => Promise.reject(falha), relogioParado, 0)).rejects.toBe(falha);
  });
});

describe("fraseDoNaoAchado", () => {
  it("o teto fala dos 1.000 mais recentes", () => {
    expect(fraseDoNaoAchado({ motivo: "teto", vistos: 1000 }, "loja")).toBe(
      "Não achei esse post nos 1.000 mais recentes da @loja. Confira se o link é desta conta: o Método Chat só baixa os posts da conta escolhida no menu."
    );
  });

  it("o teto com páginas curtas diz quantos foram olhados, e não os 1.000 (o achado 389)", () => {
    const confira = "Confira se o link é desta conta: o Método Chat só baixa os posts da conta escolhida no menu.";
    expect(fraseDoNaoAchado({ motivo: "teto", vistos: 950 }, "loja")).toBe(
      `Não achei esse post nos 950 mais recentes da @loja. ${confira}`
    );
    expect(fraseDoNaoAchado({ motivo: "teto", vistos: 1 }, "loja")).toBe(
      `Não achei esse post nos posts mais recentes da @loja. ${confira}`
    );
  });

  it("o prazo diz quantos posts foram olhados", () => {
    expect(fraseDoNaoAchado({ motivo: "prazo", vistos: 300 }, "loja")).toBe(
      "Não terminei de procurar a tempo: olhei os 300 posts mais recentes da @loja e não achei esse. Tente de novo."
    );
  });

  it("o fim da lista diz quantos posts a conta tem", () => {
    expect(fraseDoNaoAchado({ motivo: "fim", vistos: 105 }, "loja")).toBe(
      "Não achei esse post entre os 105 posts da @loja. Confira se o link é desta conta: o Método Chat só baixa os posts da conta escolhida no menu."
    );
    expect(fraseDoNaoAchado({ motivo: "fim", vistos: 1200 }, "loja")).toContain("entre os 1.200 posts da @loja.");
  });

  it("o 0 e o 1 têm frase própria, e nenhuma diz 'os 1 posts' nem 'os 0 posts'", () => {
    const confira = "Confira se o link é desta conta: o Método Chat só baixa os posts da conta escolhida no menu.";
    expect(fraseDoNaoAchado({ motivo: "fim", vistos: 0 }, "loja")).toBe(`Não achei esse post: a @loja não tem posts. ${confira}`);
    expect(fraseDoNaoAchado({ motivo: "fim", vistos: 1 }, "loja")).toBe(
      `Não achei esse post: a @loja tem um post só, e é outro. ${confira}`
    );
    expect(fraseDoNaoAchado({ motivo: "prazo", vistos: 0 }, "loja")).toBe(
      "Não terminei de procurar a tempo: não cheguei a olhar os posts da @loja. Tente de novo."
    );
    expect(fraseDoNaoAchado({ motivo: "prazo", vistos: 1 }, "loja")).toBe(
      "Não terminei de procurar a tempo: olhei o post mais recente da @loja e não achei esse. Tente de novo."
    );
  });
});
```

```bash
S="C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/4bf11f6d-ab16-48ee-aa75-d3e0142b749d/scratchpad"
K="$S/baixar"; P="$K/plano.md"
C="C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/ca0864ee-5d3e-4c4e-a6e6-268ec30df0af/scratchpad/b"
cd "$C" || exit 1
test "$(git branch --show-current)" = baixar-pelo-link || { echo "não é o ramo da execução: pare"; exit 1; }
test -z "$(git status --porcelain -uall)" || { echo "a árvore não está limpa: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
for f in lib/baixar-pelo-link.ts lib/baixar-pelo-link-tela.ts tests/baixar-pelo-link.test.ts; do node "$K/extrair-bloco.mjs" "$P" "$f" "$f" || { echo "o extrair de $f parou: pare"; exit 1; }; done
test "$(git hash-object lib/baixar-pelo-link.ts)" = 9fc01940c730d03bff6cbe84695770aee32d7de6 || { echo "o lib não é o do ensaio: pare"; exit 1; }
test "$(git hash-object lib/baixar-pelo-link-tela.ts)" = 2b5d8ca867aee61e5069c98001dd9f9468dd64d1 || { echo "o -tela não é o do ensaio: pare"; exit 1; }
test "$(git hash-object tests/baixar-pelo-link.test.ts)" = 2493cd3ca655fd5d169b1bc51cfb62daa3e0b2c0 || { echo "o teste não é o do ensaio: pare"; exit 1; }
echo "os três blobs: iguais aos do ensaio"
node "$K/varrer-texto.mjs" lib/baixar-pelo-link.ts lib/baixar-pelo-link-tela.ts tests/baixar-pelo-link.test.ts
npm test -- tests/baixar-pelo-link.test.ts > "$K/exec-f1-lib.log" 2>&1; echo "o teste do lib: $?"; sed 's/\x1b\[[0-9;]*m//g' "$K/exec-f1-lib.log" | grep -n -E "^\s*(Test Files|Tests)\s"
npm run typecheck > "$K/exec-f1-tsc.log" 2>&1; echo "typecheck: $?"
npm run lint > "$K/exec-f1-lint.log" 2>&1; echo "lint: $?"
npm test > "$K/exec-f1-puros.log" 2>&1; echo "puros: $?"; sed 's/\x1b\[[0-9;]*m//g' "$K/exec-f1-puros.log" | grep -n -E "^\s*(Test Files|Tests)\s"
npm run test:dom > "$K/exec-f1-tela.log" 2>&1; echo "tela: $?"; sed 's/\x1b\[[0-9;]*m//g' "$K/exec-f1-tela.log" | grep -n -E "^\s*(Test Files|Tests)\s"
node "$K/guarda-baixar.mjs" "$C"; echo "guarda: $?"
```

Esperado: "nenhuma variável com URL de banco"; os três "GRAVADO" do extrair e os blobs iguais; "limpo … (LF)" nos
três; o teste do lib com 0 e "Tests  53 passed (53)"; o typecheck e o lint com 0; os puros com 168 e 3 963; os de
tela com 37 e 352; a guarda com quatro "dentro" (o plano e os três), "imports do -tela: nenhum" e 0. Depois, à parte:

```bash
cd "C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/ca0864ee-5d3e-4c4e-a6e6-268ec30df0af/scratchpad/b" || exit 1
test "$(git branch --show-current)" = baixar-pelo-link && git add lib/baixar-pelo-link.ts lib/baixar-pelo-link-tela.ts tests/baixar-pelo-link.test.ts && git commit -m "O baixar pelo link sabe ler o link colado, procurar o post nas páginas da conta com teto e prazo, e montar o post e o nome do arquivo"
git show HEAD | git patch-id --stable
```

Esperado: o patch-id `2fa1a9354c7b9199913b1ac023b3f21320a605df`.

## F2: as duas leituras e as actions (o commit que repete o `c018a81`)

As duas leituras novas entram em `lib/ig.ts` pelo `e2/aplicar-ig.mjs`, logo depois da `getMediaById` (29 linhas
postas, nenhuma tirada). O diff, tirado do ensaio:

```diff
diff --git a/lib/ig.ts b/lib/ig.ts
index e2e0ebb..da27e5e 100644
--- a/lib/ig.ts
+++ b/lib/ig.ts
@@ -393,6 +393,35 @@ export async function getMediaById(mediaId: string, token: string): Promise<Json
   );
 }
 
+// O BAIXAR PELO LINK (docs/specs/2026-11-27-baixar-pelo-link.md): uma página da lista da conta, só com os três
+// campos que a procura compara, para a página ser leve. O `after` volta só quando a resposta traz `paging.next`:
+// sem ele, a lista acabou. O 100 é o `POSTS_POR_PAGINA` de lib/baixar-pelo-link.ts, e o teste das actions
+// (tests/baixar-pelo-link-acoes.test.ts) confere que os dois são iguais.
+export async function paginaDeMidiasParaProcurar(
+  igUserId: string,
+  token: string,
+  after?: string | null
+): Promise<{ itens: Json[]; after: string | null }> {
+  const depois = after ? `&after=${encodeURIComponent(after)}` : "";
+  const json = await graphFetch(
+    `/${igUserId}/media?fields=id,shortcode,permalink&limit=100${depois}&access_token=${encodeURIComponent(token)}`
+  );
+  const paging = json.paging as { next?: unknown; cursors?: { after?: unknown } } | undefined;
+  const cursor = paging?.cursors?.after;
+  return {
+    itens: (json.data as Json[]) ?? [],
+    after: paging?.next && typeof cursor === "string" ? cursor : null,
+  };
+}
+
+// O post inteiro para baixar: o arquivo, a capa, a legenda e os filhos do carrossel. É relido a cada clique de
+// "Baixar", e não guardado: quanto tempo o endereço do CDN dura não foi medido.
+export async function midiaParaBaixar(mediaId: string, token: string): Promise<Json> {
+  return graphFetch(
+    `/${mediaId}?fields=id,media_type,media_product_type,media_url,thumbnail_url,caption,permalink,shortcode,children{id,media_type,media_url,thumbnail_url}&access_token=${encodeURIComponent(token)}`
+  );
+}
+
 // Stories ativos (últimas 24h) — vivem em outro edge, não em /media.
 export async function getStories(igUserId: string, token: string): Promise<Json[]> {
   const json = await graphFetch(
```

<!-- bloco: app/publicar/baixar/actions.ts -->
```typescript
"use server";

// AS DUAS ACTIONS DO "BAIXAR PELO LINK" (docs/specs/2026-11-27-baixar-pelo-link.md, "O desenho do código").
//
// Cada uma começa pela sessão e pela conta escolhida, e só usa o token DESSA conta: a que o login vê, escolhida
// no menu (lib/account.ts). O que se procura e o que se relê é sempre da lista dela, e nunca de um id ou de um
// token que tenha vindo do navegador. A procura em si (o teto, o prazo e o `after`) mora em
// lib/baixar-pelo-link.ts, como função pura com teste; aqui ela só é ligada à conta e ao relógio.
//
// NADA É GRAVADO: nenhuma tabela, nenhum arquivo. O endereço do arquivo é pedido de novo a cada clique de
// "Baixar" (`enderecosDoPost`), porque quanto tempo o endereço do CDN dura não foi medido.
import { getSelectedAccount } from "@/lib/account";
import { exigirSessao } from "@/lib/exigir-sessao";
import { IgError, IgTimeoutError, midiaParaBaixar, paginaDeMidiasParaProcurar } from "@/lib/ig";
import {
  codigoDoLink,
  FRASE_DO_INSTAGRAM,
  FRASE_DO_POST_INVALIDO,
  FRASE_SEM_CONTA,
  fraseDoNaoAchado,
  postParaBaixar,
  procurarNasPaginas,
} from "@/lib/baixar-pelo-link";
import type { RespostaDaProcura, RespostaDosEnderecos } from "@/lib/baixar-pelo-link-tela";

/** O erro ou a demora do Instagram. Qualquer outro erro sobe, e não vira a frase de "tente de novo". */
function ehDoInstagram(e: unknown): boolean {
  return e instanceof IgError || e instanceof IgTimeoutError;
}

/**
 * Acha, na lista da conta escolhida, o post do link colado, e devolve o post no formato da tela.
 *
 * O PRAZO DE 40 S CONTA DAQUI, logo depois da sessão: a primeira instrução de toda action é a conferência
 * (tests/sessao-nas-actions.test.ts), e o relógio começa na seguinte, como em app/publicar/actions.ts. A leitura
 * da conta entra dentro do prazo. A folga da conta do pior caso (56 s dos 60 da página) cobre a sessão.
 */
export async function procurarPost(link: string): Promise<RespostaDaProcura> {
  await exigirSessao();
  const inicio = Date.now();
  const conta = await getSelectedAccount();
  if (!conta) return { ok: false, frase: FRASE_SEM_CONTA };
  const lido = codigoDoLink(typeof link === "string" ? link : "");
  if (!lido.ok) return { ok: false, frase: lido.motivo };
  const nome = conta.username ?? conta.ig_user_id;
  try {
    const procura = await procurarNasPaginas(
      lido.codigo,
      (after) => paginaDeMidiasParaProcurar(conta.ig_user_id, conta.access_token, after),
      Date.now,
      inicio
    );
    if (!procura.achado) return { ok: false, frase: fraseDoNaoAchado(procura, nome) };
    const post = postParaBaixar(await midiaParaBaixar(procura.id, conta.access_token));
    return { ok: true, post, conta: nome, codigo: lido.codigo };
  } catch (e) {
    if (ehDoInstagram(e)) return { ok: false, frase: FRASE_DO_INSTAGRAM };
    throw e;
  }
}

/**
 * Relê o post achado e devolve os endereços de agora, para o "Baixar" e o "Baixar todos".
 *
 * SÓ UM ID DE DÍGITOS: o id vem do navegador e vai no caminho do pedido à Meta, e um "/", um "?" ou um "../"
 * mudariam o pedido. Com o token da conta escolhida, espera-se (sem ter medido) que o id de um post de outra
 * conta volte como erro do Instagram.
 */
export async function enderecosDoPost(mediaId: string): Promise<RespostaDosEnderecos> {
  await exigirSessao();
  const conta = await getSelectedAccount();
  if (!conta) return { ok: false, frase: FRASE_SEM_CONTA };
  if (typeof mediaId !== "string" || !/^\d+$/.test(mediaId)) return { ok: false, frase: FRASE_DO_POST_INVALIDO };
  try {
    return { ok: true, post: postParaBaixar(await midiaParaBaixar(mediaId, conta.access_token)) };
  } catch (e) {
    if (ehDoInstagram(e)) return { ok: false, frase: FRASE_DO_INSTAGRAM };
    throw e;
  }
}
```

<!-- bloco: tests/baixar-pelo-link-acoes.test.ts -->
```typescript
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Account } from "@/lib/db";
import { enderecosDoPost, procurarPost } from "@/app/publicar/baixar/actions";
import {
  FRASE_DO_INSTAGRAM,
  FRASE_DO_LINK_DE_COMPARTILHAMENTO,
  FRASE_DO_POST_INVALIDO,
  FRASE_DE_OUTRO_HOST,
  FRASE_SEM_CONTA,
  POSTS_POR_PAGINA,
} from "@/lib/baixar-pelo-link";

// AS DUAS ACTIONS DO "BAIXAR PELO LINK" (docs/specs/2026-11-27-baixar-pelo-link.md, "Os testes"), rodadas de
// verdade: `procurarPost` e `enderecosDoPost`, de app/publicar/baixar/actions.ts, com o lib/ig.ts de verdade
// por baixo.
//
// TRÊS DUBLÊS, E O PORQUÊ DE CADA UM:
//
//   O `fetch` (`vi.stubGlobal`). O lib/ig.ts recusa o dublê do `fetch` para o PORTÃO DE FOLLOW (o cabeçalho
//   de lá, "O QUE FOI RECUSADO"), porque o `checkFollowsAccount` engole o erro e o teste mediria o ramo
//   errado. Aqui é o contrário: o `graphFetch` roda inteiro (o `res.ok`, o `IgError`, o `JSON.parse` e a
//   troca do `TimeoutError` pelo `IgTimeoutError`), e só o fio muda. A URL de cada pedido fica anotada, e é
//   por ela que se confere o token, o `after` e os campos.
//
//   A sessão e a conta escolhida (`vi.mock` de @/lib/exigir-sessao e de @/lib/account), de fábrica e sem
//   `importOriginal`: os módulos de verdade puxam o banco (lib/db.ts) e o `cookies()` do Next, e esta suíte
//   é a pura. A conferência de que cada action CHAMA as duas é das varreduras (tests/sessao-nas-actions.test.ts
//   e tests/acesso-nas-actions.test.ts); aqui se mede o que a action faz com o que elas devolvem.
//
// POR QUE NÃO A INTEGRAÇÃO, no molde de testes-integracao/acoes-que-falam.integracao.ts: a promessa da spec
// é que a action só usa o token da conta que o login escolheu, e ela não depende do banco. A integração
// mediria a mesma coisa com o Docker de pé (a decisão está no plano, com a auditoria).
//
// O RELÓGIO: só o `Date` é falso, e só no caso do prazo (`toFake: ["Date"]`). Os temporizadores continuam os
// de verdade, e o `AbortSignal.timeout` do `graphFetch` não é tocado.
//
// Os `vi.mock` abaixo sobem para antes dos imports (o vitest os iça), e por isso as actions já carregam com
// os dublês.

const estado = vi.hoisted(() => ({
  sessao: true,
  conta: null as unknown,
  chamadas: [] as string[],
}));

vi.mock("@/lib/exigir-sessao", () => ({
  exigirSessao: async () => {
    estado.chamadas.push("sessao");
    if (!estado.sessao) throw new Error("NEXT_REDIRECT;replace;/entrar;307;");
  },
}));

vi.mock("@/lib/account", () => ({
  getSelectedAccount: async () => {
    estado.chamadas.push("conta");
    return estado.conta;
  },
}));

type Json = Record<string, unknown>;

// Contas inventadas: nenhum nome nem token de verdade entra em teste (COMECE-AQUI.md:7).
const conta = (ig_user_id: string, username: string, access_token: string): Account => ({
  ig_user_id,
  username,
  name: null,
  profile_picture_url: null,
  access_token,
  token_expires_at: null,
  connected_at: null,
  created_at: new Date(0),
});
const TOKEN_A = "token-da-conta-a-que-nao-vale-nada";
const TOKEN_B = "token-da-conta-b-que-nao-vale-nada";
const CONTA_A = conta("17841400000000001", "loja_a", TOKEN_A);
const CONTA_B = conta("17841400000000002", "loja_b", TOKEN_B);

const CODIGO = "DAbc_12-xyZ";
const LINK = `https://www.instagram.com/p/${CODIGO}/?igsh=abc`;
const ID_DO_POST = "17900000000000099";
const FOTO = "https://scontent-gru2-1.cdninstagram.com/v/t51/foto.jpg?stp=x";
const POST_DA_META: Json = { id: ID_DO_POST, media_type: "IMAGE", media_url: FOTO, caption: "Legenda", permalink: "x" };

let pedidos: URL[];
let responder: (u: URL) => Response | Promise<Response>;

beforeEach(() => {
  estado.sessao = true;
  estado.conta = CONTA_B;
  estado.chamadas = [];
  pedidos = [];
  responder = () => new Response("{}", { status: 500 });
  vi.stubGlobal(
    "fetch",
    vi.fn(async (entrada: string) => {
      const u = new URL(entrada);
      pedidos.push(u);
      return responder(u);
    })
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

/** Uma página de `n` posts que não são o procurado, mais os `extra` no fim. */
const pagina = (n: number, extra: Json[] = []): Json[] => [
  ...Array.from({ length: n - extra.length }, (_, i) => ({
    id: `1${i}`,
    shortcode: `outro${i}`,
    permalink: `https://www.instagram.com/p/outro${i}/`,
  })),
  ...extra,
];

/**
 * A Meta falsa: a lista da conta em páginas, com o cursor `cursor-N` e o `paging.next` só quando há página
 * seguinte (a última traz o cursor, mas não o `next`), e os posts por id. O resto é o erro 400 da Meta.
 */
function metaFalsa(paginas: Json[][], midias: Record<string, Json> = {}, aCadaPagina?: () => void) {
  return (u: URL): Response => {
    if (/^\/v25\.0\/\d+\/media$/.test(u.pathname)) {
      aCadaPagina?.();
      const after = u.searchParams.get("after");
      const i = after ? Number(after.replace("cursor-", "")) : 0;
      const temMais = i + 1 < paginas.length;
      return Response.json({
        data: paginas[i] ?? [],
        paging: { cursors: { before: "x", after: `cursor-${i + 1}` }, ...(temMais ? { next: "https://graph.instagram.com/next" } : {}) },
      });
    }
    const id = u.pathname.match(/^\/v25\.0\/(\d+)$/)?.[1];
    if (id && midias[id]) return Response.json(midias[id]);
    return Response.json({ error: { message: "Unsupported get request", code: 100 } }, { status: 400 });
  };
}

const pedidosDaLista = () => pedidos.filter((u) => u.pathname.endsWith("/media"));
const pedidosDoPost = () => pedidos.filter((u) => !u.pathname.endsWith("/media"));

describe("procurarPost", () => {
  it("acha o post na página 1 e devolve o post, a conta e o código do link", async () => {
    responder = metaFalsa([pagina(100, [{ id: ID_DO_POST, shortcode: CODIGO, permalink: "x" }])], { [ID_DO_POST]: POST_DA_META });
    expect(await procurarPost(LINK)).toEqual({
      ok: true,
      post: { id: ID_DO_POST, tipo: "foto", legenda: "Legenda", itens: [{ n: 1, tipo: "foto", url: FOTO, capa: FOTO }] },
      conta: "loja_b",
      codigo: CODIGO,
    });
    expect(estado.chamadas).toEqual(["sessao", "conta"]);
    expect(pedidosDaLista()).toHaveLength(1);
    expect(pedidosDoPost().map((u) => u.pathname)).toEqual([`/v25.0/${ID_DO_POST}`]);
    expect(pedidosDoPost()[0].searchParams.get("fields")).toBe(
      "id,media_type,media_product_type,media_url,thumbnail_url,caption,permalink,shortcode,children{id,media_type,media_url,thumbnail_url}"
    );
  });

  it("acha na página 3, seguindo o after, com a página leve de 100", async () => {
    responder = metaFalsa([pagina(100), pagina(100), pagina(100, [{ id: ID_DO_POST, shortcode: CODIGO, permalink: "x" }])], {
      [ID_DO_POST]: POST_DA_META,
    });
    const r = await procurarPost(LINK);
    expect(r.ok).toBe(true);
    expect(pedidosDaLista().map((u) => u.searchParams.get("after"))).toEqual([null, "cursor-1", "cursor-2"]);
    for (const u of pedidosDaLista()) {
      expect(u.searchParams.get("fields")).toBe("id,shortcode,permalink");
      expect(u.searchParams.get("limit")).toBe(String(POSTS_POR_PAGINA));
    }
  });

  it("o teto: dez páginas, nenhum 11º pedido, e a frase dos 1.000", async () => {
    responder = metaFalsa(Array.from({ length: 12 }, () => pagina(100)));
    expect(await procurarPost(LINK)).toEqual({
      ok: false,
      frase:
        "Não achei esse post nos 1.000 mais recentes da @loja_b. Confira se o link é desta conta: o Método Chat só baixa os posts da conta escolhida no menu.",
    });
    expect(pedidosDaLista()).toHaveLength(10);
    expect(pedidosDoPost()).toHaveLength(0);
  });

  it("o prazo: com páginas de 15 s, a 4ª não começa, e a frase diz quantos foram olhados", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-11-30T12:00:00Z"));
    responder = metaFalsa(Array.from({ length: 10 }, () => pagina(100)), {}, () => {
      vi.setSystemTime(Date.now() + 15_000);
    });
    expect(await procurarPost(LINK)).toEqual({
      ok: false,
      frase: "Não terminei de procurar a tempo: olhei os 300 posts mais recentes da @loja_b e não achei esse. Tente de novo.",
    });
    expect(pedidosDaLista()).toHaveLength(3);
  });

  it("o fim da lista sem next: para ali, e diz quantos posts a conta tem", async () => {
    responder = metaFalsa([pagina(100), pagina(5)]);
    expect(await procurarPost(LINK)).toEqual({
      ok: false,
      frase:
        "Não achei esse post entre os 105 posts da @loja_b. Confira se o link é desta conta: o Método Chat só baixa os posts da conta escolhida no menu.",
    });
    expect(pedidosDaLista()).toHaveLength(2);
  });

  it("o IgError da Meta vira a frase do Instagram", async () => {
    responder = () => Response.json({ error: { message: "x", code: 4 } }, { status: 400 });
    expect(await procurarPost(LINK)).toEqual({ ok: false, frase: FRASE_DO_INSTAGRAM });
  });

  it("o IgTimeoutError (a leitura que passa do teto) vira a mesma frase", async () => {
    // O lib/ig.ts troca o erro pelo IgTimeoutError só quando ele é um Error de nome "TimeoutError".
    expect(new DOMException("x", "TimeoutError")).toBeInstanceOf(Error);
    responder = () => Promise.reject(new DOMException("The operation was aborted due to timeout", "TimeoutError"));
    expect(await procurarPost(LINK)).toEqual({ ok: false, frase: FRASE_DO_INSTAGRAM });
  });

  it("o IgError na releitura do post achado também vira a frase do Instagram", async () => {
    responder = metaFalsa([pagina(100, [{ id: ID_DO_POST, shortcode: CODIGO, permalink: "x" }])]);
    expect(await procurarPost(LINK)).toEqual({ ok: false, frase: FRASE_DO_INSTAGRAM });
    expect(pedidosDoPost()).toHaveLength(1);
  });

  it("o link recusado não chama o Instagram, e diz por quê", async () => {
    expect(await procurarPost("https://www.instagram.com/share/BAxyz12345/")).toEqual({
      ok: false,
      frase: FRASE_DO_LINK_DE_COMPARTILHAMENTO,
    });
    expect(await procurarPost({} as unknown as string)).toEqual({ ok: false, frase: FRASE_DE_OUTRO_HOST });
    expect(pedidos).toHaveLength(0);
  });
});

describe("enderecosDoPost", () => {
  it("relê o post pelo id e devolve os endereços de agora", async () => {
    responder = metaFalsa([], { [ID_DO_POST]: POST_DA_META });
    expect(await enderecosDoPost(ID_DO_POST)).toEqual({
      ok: true,
      post: { id: ID_DO_POST, tipo: "foto", legenda: "Legenda", itens: [{ n: 1, tipo: "foto", url: FOTO, capa: FOTO }] },
    });
    expect(estado.chamadas).toEqual(["sessao", "conta"]);
    expect(pedidos.map((u) => u.pathname)).toEqual([`/v25.0/${ID_DO_POST}`]);
  });

  it("o mediaId que não é só dígitos é recusado sem chamar o Instagram", async () => {
    for (const id of ["12a", "", " 123", "123/media", "../me", "123?fields=x", {} as unknown as string]) {
      expect(await enderecosDoPost(id)).toEqual({ ok: false, frase: FRASE_DO_POST_INVALIDO });
    }
    expect(pedidos).toHaveLength(0);
  });

  it("o erro do Instagram vira a frase", async () => {
    responder = metaFalsa([]);
    expect(await enderecosDoPost(ID_DO_POST)).toEqual({ ok: false, frase: FRASE_DO_INSTAGRAM });
  });
});

describe("as duas actions, sem sessão e sem conta", () => {
  it("sem sessão, nenhuma passa da conferência: nem a conta é lida, nem o Instagram é chamado", async () => {
    estado.sessao = false;
    await expect(procurarPost(LINK)).rejects.toThrow("NEXT_REDIRECT");
    await expect(enderecosDoPost(ID_DO_POST)).rejects.toThrow("NEXT_REDIRECT");
    expect(estado.chamadas).toEqual(["sessao", "sessao"]);
    expect(pedidos).toHaveLength(0);
  });

  it("sem conta escolhida, as duas dizem a frase e não chamam o Instagram", async () => {
    estado.conta = null;
    expect(await procurarPost(LINK)).toEqual({ ok: false, frase: FRASE_SEM_CONTA });
    expect(await enderecosDoPost(ID_DO_POST)).toEqual({ ok: false, frase: FRASE_SEM_CONTA });
    expect(pedidos).toHaveLength(0);
  });
});

describe("o token é o da conta escolhida, e não o de outra", () => {
  it("todos os pedidos das duas actions levam o token da conta escolhida, e a lista é a dela", async () => {
    estado.conta = CONTA_B;
    responder = metaFalsa([pagina(100), pagina(100, [{ id: ID_DO_POST, shortcode: CODIGO, permalink: "x" }])], {
      [ID_DO_POST]: POST_DA_META,
    });
    expect((await procurarPost(LINK)).ok).toBe(true);
    expect((await enderecosDoPost(ID_DO_POST)).ok).toBe(true);
    // Três pedidos de lista e de post na procura (duas páginas e a releitura), e mais um no enderecosDoPost.
    expect(pedidos).toHaveLength(4);
    for (const u of pedidos) {
      expect(u.searchParams.get("access_token")).toBe(TOKEN_B);
      expect(u.href).not.toContain(TOKEN_A);
    }
    for (const u of pedidosDaLista()) expect(u.pathname).toBe(`/v25.0/${CONTA_B.ig_user_id}/media`);
    expect(CONTA_A.access_token).not.toBe(CONTA_B.access_token);
  });
});
```

```bash
S="C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/4bf11f6d-ab16-48ee-aa75-d3e0142b749d/scratchpad"
K="$S/baixar"; P="$K/plano.md"
C="C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/ca0864ee-5d3e-4c4e-a6e6-268ec30df0af/scratchpad/b"
A=app/publicar/baixar/actions.ts
T=tests/baixar-pelo-link-acoes.test.ts
cd "$C" || exit 1
test "$(git branch --show-current)" = baixar-pelo-link || { echo "não é o ramo da execução: pare"; exit 1; }
test -z "$(git status --porcelain -uall)" || { echo "a árvore não está limpa: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
node "$K/e2/aplicar-ig.mjs" "$C" || { echo "o aplicar-ig parou: pare"; exit 1; }
mkdir -p app/publicar/baixar || exit 1
for f in "$A" "$T"; do node "$K/extrair-bloco.mjs" "$P" "$f" "$f" || { echo "o extrair de $f parou: pare"; exit 1; }; done
test "$(git hash-object lib/ig.ts)" = da27e5e55743e425766e002a48618af5cb2caf86 || { echo "o lib/ig.ts não é o do ensaio: pare"; exit 1; }
test "$(git hash-object "$A")" = 5a248603b65d9d935783cfcba699acadf208e738 || { echo "as actions não são as do ensaio: pare"; exit 1; }
test "$(git hash-object "$T")" = a5883d139dbed2c7cc1a0584bee22696e32bf72b || { echo "o teste não é o do ensaio: pare"; exit 1; }
echo "os três blobs: iguais aos do ensaio"
node "$K/varrer-texto.mjs" lib/ig.ts "$A" "$T"
npm test -- "$T" > "$K/exec-f2-acoes.log" 2>&1; echo "o teste das actions: $?"; sed 's/\x1b\[[0-9;]*m//g' "$K/exec-f2-acoes.log" | grep -n -E "^\s*(Test Files|Tests)\s"
npm run typecheck > "$K/exec-f2-tsc.log" 2>&1; echo "typecheck: $?"
npm run lint > "$K/exec-f2-lint.log" 2>&1; echo "lint: $?"
npm test > "$K/exec-f2-puros.log" 2>&1; echo "puros: $?"; sed 's/\x1b\[[0-9;]*m//g' "$K/exec-f2-puros.log" | grep -n -E "^\s*(Test Files|Tests)\s"
npm run test:dom > "$K/exec-f2-tela.log" 2>&1; echo "tela: $?"; sed 's/\x1b\[[0-9;]*m//g' "$K/exec-f2-tela.log" | grep -n -E "^\s*(Test Files|Tests)\s"
node "$K/guarda-baixar.mjs" "$C"; echo "guarda: $?"
```

Esperado: o "GRAVADO" do aplicar-ig (678 -> 707 linhas, CRLF) e os dois do extrair; os três blobs iguais; "limpo" nos
três (o `lib/ig.ts` em CRLF); o teste das actions com 0 e "Tests  15 passed (15)"; o typecheck e o lint com 0; os
puros com 169 e 3 978; os de tela com 37 e 352; a guarda com sete "dentro", o "tamanho: lib/ig.ts 29 0" e 0. Depois,
à parte:

```bash
cd "C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/ca0864ee-5d3e-4c4e-a6e6-268ec30df0af/scratchpad/b" || exit 1
test "$(git branch --show-current)" = baixar-pelo-link && git add lib/ig.ts app/publicar/baixar/actions.ts tests/baixar-pelo-link-acoes.test.ts && git commit -m "O baixar pelo link ganha as duas actions, que procuram e releem o post só com o token da conta escolhida"
git show HEAD | git patch-id --stable
```

Esperado: o patch-id `950f788054c8485ea3ff33f01d23718fa2cd5406`.

## F3: a página e o baixador (o commit que repete o `f0a53cb`)

As duas listas de "página sem conta" ganham a página nova pelo `e3/aplicar-paginas-sem-conta.mjs` (o achado 388). O
diff, tirado do ensaio:

```diff
diff --git a/testes-integracao/paginas-sem-conta.integracao.ts b/testes-integracao/paginas-sem-conta.integracao.ts
index b7154fe..fb81c3c 100644
--- a/testes-integracao/paginas-sem-conta.integracao.ts
+++ b/testes-integracao/paginas-sem-conta.integracao.ts
@@ -100,6 +100,15 @@ const PAGINAS: Pagina[] = [
     deHoje: ["Nenhuma conta selecionada.", "Conecte uma conta do Instagram em Configuração para publicar pelo painel."],
     vezes: 1,
   },
+  {
+    // O BAIXAR PELO LINK (docs/specs/2026-11-27-baixar-pelo-link.md, o achado 388): sem conta, a página mostra o
+    // `textoSemConta`, como o Novo post. Com conta, o corpo é o `<Baixador>`, que o `textoDaArvore` não abre.
+    nome: "o Baixar pelo link",
+    rota: "/publicar/baixar",
+    abrir: async () => (await import("@/app/publicar/baixar/page")).default(),
+    deHoje: ["Nenhuma conta selecionada.", "Conecte uma conta do Instagram em Configuração para baixar os posts dela."],
+    vezes: 1,
+  },
 ];
 
 const linhasDe = (texto: string) => texto.split("\n").map((l) => l.trim());
diff --git a/tests/paginas-sem-conta.test.ts b/tests/paginas-sem-conta.test.ts
index 765e411..f8a35a1 100644
--- a/tests/paginas-sem-conta.test.ts
+++ b/tests/paginas-sem-conta.test.ts
@@ -166,6 +166,7 @@ const PAGINAS = [
   "app/eventos/page.tsx",
   "app/publicar/page.tsx",
   "app/publicar/novo/page.tsx",
+  "app/publicar/baixar/page.tsx",
   "app/bonus/[id]/carrossel/[cid]/revisao.tsx",
 ];
 
```

<!-- bloco: app/publicar/baixar/page.tsx -->
```tsx
import Link from "next/link";
import { getSelectedAccount } from "@/lib/account";
import { textoSemConta } from "@/lib/logins-textos";
import { sessaoAtual } from "@/lib/sessao";
import { emptyWrap, link, muted, pageSubtitle, pageTitle } from "../../ui";
import Baixador from "./baixador";
import { enderecosDoPost, procurarPost } from "./actions";

// BAIXAR PELO LINK — componente de SERVIDOR (docs/specs/2026-11-27-baixar-pelo-link.md).
//
// O único pedaço de cliente é o `<Baixador>`: o arquivo é buscado e salvo pelo navegador, e a cópia da legenda
// precisa do gesto da pessoa. A página decide só a conta, como o /publicar/novo, e entrega as duas actions ao
// baixador por propriedade.
//
// A `key` DO BAIXADOR É A CONTA ESCOLHIDA: trocar de conta no menu zera o post achado, e o "Baixar" não pede o
// post de uma conta com o token de outra.

export const dynamic = "force-dynamic";
// O TETO VALE PARA AS ACTIONS DESTA PÁGINA (o guia do Next, 01-app/03-api-reference/03-file-conventions/
// 02-route-segment-config/maxDuration.md:18). A procura para de começar páginas aos 40 s, e a conta do pior caso
// fecha em 56 s (lib/baixar-pelo-link.ts, `PRAZO_DA_PROCURA_MS`). O Next exige um literal aqui.
export const maxDuration = 60;

export default async function BaixarPeloLink() {
  const conta = await getSelectedAccount();
  // SEM CONTA, O PAPEL DECIDE O QUE A TELA DIZ (docs/specs/2026-11-05-contas-por-login.md, seção 3).
  const administrador = (await sessaoAtual())?.administrador ?? false;

  return (
    <div className="space-y-6">
      <div>
        <h1 className={pageTitle}>Baixar pelo link</h1>
        <p className={pageSubtitle}>
          {/* Sem conta, o subtítulo do comum fica vazio: ele lê a frase no corpo, uma vez só. */}
          {conta
            ? `as fotos e os vídeos de um post do perfil de @${conta.username ?? conta.ig_user_id}`
            : administrador
              ? "Nenhuma conta selecionada."
              : null}
        </p>
        <p className="mt-2 text-sm">
          <Link href="/publicar" className={link}>
            ← Publicações
          </Link>
        </p>
      </div>

      {!conta ? (
        <div className={emptyWrap}>
          <p className={muted}>
            {textoSemConta(administrador, "Conecte uma conta do Instagram em Configuração para baixar os posts dela.")}
          </p>
        </div>
      ) : (
        <Baixador key={conta.ig_user_id} procurar={procurarPost} enderecos={enderecosDoPost} />
      )}
    </div>
  );
}
```

<!-- bloco: app/publicar/baixar/baixador.tsx -->
```tsx
"use client";

// O BAIXADOR (docs/specs/2026-11-27-baixar-pelo-link.md): o campo do link, o post achado, os botões e os avisos.
// Feito primeiro para o celular: uma coluna, alvos de toque de 44 px (`min-h-11`, como no PR #43) e as capas numa
// grade de duas colunas, que vira de quatro a partir de 640 px.
//
// O ARQUIVO VEM PELO NAVEGADOR (o caminho A2 da spec): o `fetch` busca no CDN da Meta, e o blob é salvo por um link
// `download` no endereço do próprio blob. Nada passa pela Vercel. Um `download` num link direto para o CDN não
// baixaria nada, porque o navegador só o respeita no mesmo domínio. Se o `fetch` falhar (a rede, o CORS ou um
// endereço vencido), o botão vira o link "Abrir o arquivo numa aba": é um clique da pessoa, e não um `window.open`
// depois de um `await`, que o bloqueador de janelas barraria. O link leva `noreferrer`, porque o CDN foi medido com
// `Origin`, e não com `Referer`.
//
// O ENDEREÇO É PEDIDO NA HORA DO CLIQUE (`enderecos`), e não reaproveitado da procura: quanto tempo ele dura não foi
// medido.
import { useState } from "react";
import {
  AVISO_DA_FOTO_SEM_ARQUIVO,
  AVISO_DO_VIDEO_SEM_ARQUIVO,
  FRASE_DA_COPIA_QUE_FALHOU,
  FRASE_DA_LEGENDA_COPIADA,
  ROTULO_DE_ABRIR_NUMA_ABA,
  fraseDoBaixarTodos,
  mostraBaixarTodos,
  nomeDoArquivo,
  type ItemParaBaixar,
  type PostParaBaixar,
  type RespostaDaProcura,
  type RespostaDosEnderecos,
} from "@/lib/baixar-pelo-link-tela";
import { alertError, btnGhost, btnPrimary, btnSecondary, card, hint, input, label, muted } from "../../ui";

/** A frase de quando a action nem respondeu: a rede caiu, ou o servidor falhou. */
export const FRASE_DA_FALHA_SEM_RESPOSTA = "Não deu certo agora. Tente de novo em instantes.";
/** A pausa entre um arquivo e o seguinte, no "Baixar todos". */
export const PAUSA_ENTRE_ARQUIVOS_MS = 300;
/** Quanto tempo o "Legenda copiada" fica na tela. */
const TEMPO_DO_AVISO_DE_COPIA_MS = 3_000;
/** Quanto tempo o endereço do blob vive depois do clique: o navegador precisa dele até o arquivo começar a baixar. */
const VIDA_DO_ENDERECO_DO_BLOB_MS = 60_000;

type Achado = { post: PostParaBaixar; conta: string; codigo: string };
type EstadoDoItem = { tipo: "baixando" } | { tipo: "falhou"; url: string } | { tipo: "sem-arquivo" };
type Recusa = { ok: false; frase: string };

/** Chama a action; se ela falhar sem responder, devolve a recusa com a frase de tentar de novo. */
async function chamar<T>(acao: () => Promise<T>): Promise<T | Recusa> {
  try {
    const resposta = await acao();
    return resposta ?? { ok: false, frase: FRASE_DA_FALHA_SEM_RESPOSTA };
  } catch {
    return { ok: false, frase: FRASE_DA_FALHA_SEM_RESPOSTA };
  }
}

/** O caminho A2: busca o arquivo, monta o blob e salva. Devolve `false` em qualquer falha, sem lançar. */
async function salvarPeloNavegador(url: string, nome: (tipoDoBlob: string) => string): Promise<boolean> {
  try {
    const resposta = await fetch(url, { referrerPolicy: "no-referrer" });
    if (!resposta.ok) return false;
    const blob = await resposta.blob();
    const endereco = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = endereco;
    a.download = nome(blob.type);
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => {
      try {
        URL.revokeObjectURL(endereco);
      } catch {
        // O endereço some com a página, de qualquer jeito.
      }
    }, VIDA_DO_ENDERECO_DO_BLOB_MS);
    return true;
  } catch {
    return false;
  }
}

const pausa = (ms: number) => new Promise<void>((pronto) => setTimeout(pronto, ms));

/**
 * As letras de uma linha de tela no celular estreito, com folga (o achado 392). Estimado pela auditoria: os pixels
 * pelas classes (o `px-4` da página, a borda e o `p-4` do cartão) e as letras por uma largura média de letra, sem
 * medir num navegador. A medida de verdade fica para a prova. Os 30 cobrem a legenda em MAIÚSCULAS, que é mais larga
 * na fonte do texto (a IBM Plex Sans): umas 32 letras por linha num celular de 360 px, pela mesma estimativa.
 */
export const LETRAS_POR_LINHA_NO_CELULAR = 30;

/**
 * A largura de um parágrafo, em letras. O emoji conta 2, porque desenha com mais de duas letras de largura; e conta
 * como um só, e não como as duas metades dele (o `[...]` anda pelos caracteres, e não pelas unidades de UTF-16).
 */
const larguraEmLetras = (paragrafo: string) =>
  [...paragrafo].reduce((soma, c) => soma + (/\p{Extended_Pictographic}/u.test(c) ? 2 : 1), 0);

/**
 * QUANTAS LINHAS DE TELA A LEGENDA OCUPA, contadas com folga: cada parágrafo conta pelo menos uma linha (a linha em
 * branco também, porque o `whitespace-pre-line` a mostra), e mais uma a cada 30 letras, com o emoji valendo 2. A
 * legenda aparece recolhida em três linhas, e o "ver tudo" aparece quando esta conta passa de 3. Errar para o lado de
 * mostrar o botão não faz mal; o botão que falta esconde o fim da legenda.
 */
export function linhasDaLegenda(legenda: string): number {
  return legenda
    .split("\n")
    .reduce((soma, paragrafo) => soma + Math.max(1, Math.ceil(larguraEmLetras(paragrafo) / LETRAS_POR_LINHA_NO_CELULAR)), 0);
}

function tituloDoPost(post: PostParaBaixar): string {
  if (post.tipo === "carrossel") return `Um carrossel com ${post.itens.length} itens`;
  return post.tipo === "video" ? "Um vídeo" : "Uma foto";
}

function rotuloDoItem(item: ItemParaBaixar, total: number): string {
  const nome = item.tipo === "video" ? "Vídeo" : "Foto";
  return total > 1 ? `${nome} ${item.n}` : nome;
}

export default function Baixador({
  procurar,
  enderecos,
}: {
  procurar: (link: string) => Promise<RespostaDaProcura>;
  enderecos: (mediaId: string) => Promise<RespostaDosEnderecos>;
}) {
  const [link, setLink] = useState("");
  const [procurando, setProcurando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [achado, setAchado] = useState<Achado | null>(null);
  const [estados, setEstados] = useState<Record<number, EstadoDoItem>>({});
  const [andamento, setAndamento] = useState<string | null>(null);
  const [copia, setCopia] = useState<"copiada" | "falhou" | null>(null);
  const [legendaAberta, setLegendaAberta] = useState(false);

  const ocupado = procurando || andamento !== null || Object.values(estados).some((e) => e.tipo === "baixando");

  const marcar = (n: number, estado: EstadoDoItem | null) =>
    setEstados((antes) => {
      const depois = { ...antes };
      if (estado) depois[n] = estado;
      else delete depois[n];
      return depois;
    });

  async function procurarAgora() {
    setErro(null);
    setAchado(null);
    setEstados({});
    setCopia(null);
    setLegendaAberta(false);
    setProcurando(true);
    const r = await chamar(() => procurar(link));
    setProcurando(false);
    if (r.ok) setAchado({ post: r.post, conta: r.conta, codigo: r.codigo });
    else setErro(r.frase);
  }

  async function baixarUm(alvo: Achado, n: number) {
    setErro(null);
    marcar(n, { tipo: "baixando" });
    const r = await chamar(() => enderecos(alvo.post.id));
    if (!r.ok) {
      marcar(n, null);
      setErro(r.frase);
      return;
    }
    const item = r.post.itens.find((i) => i.n === n);
    if (!item || item.url === null) {
      marcar(n, { tipo: "sem-arquivo" });
      return;
    }
    const url = item.url;
    const total = r.post.itens.length;
    const salvou = await salvarPeloNavegador(url, (tipo) => nomeDoArquivo(alvo.conta, alvo.codigo, n, total, tipo, item.tipo));
    marcar(n, salvou ? null : { tipo: "falhou", url });
  }

  async function baixarTodos(alvo: Achado) {
    setErro(null);
    setAndamento(fraseDoBaixarTodos(1, alvo.post.itens.filter((i) => i.url !== null).length));
    const r = await chamar(() => enderecos(alvo.post.id));
    if (!r.ok) {
      setAndamento(null);
      setErro(r.frase);
      return;
    }
    const total = r.post.itens.length;
    const comArquivo = r.post.itens.flatMap((i) => (i.url === null ? [] : [{ ...i, url: i.url }]));
    for (const i of r.post.itens) if (i.url === null) marcar(i.n, { tipo: "sem-arquivo" });
    for (const [k, item] of comArquivo.entries()) {
      setAndamento(fraseDoBaixarTodos(k + 1, comArquivo.length));
      const salvou = await salvarPeloNavegador(item.url, (tipo) =>
        nomeDoArquivo(alvo.conta, alvo.codigo, item.n, total, tipo, item.tipo)
      );
      if (!salvou) marcar(item.n, { tipo: "falhou", url: item.url });
      if (k < comArquivo.length - 1) await pausa(PAUSA_ENTRE_ARQUIVOS_MS);
    }
    setAndamento(null);
  }

  function copiarLegenda(texto: string) {
    // SEM NENHUM `await` ANTES DA ESCRITA: o Safari exige que a cópia aconteça na mesma volta do gesto da pessoa.
    let escrita: Promise<void>;
    try {
      escrita = navigator.clipboard.writeText(texto);
    } catch {
      setCopia("falhou");
      return;
    }
    escrita.then(
      () => {
        setCopia("copiada");
        setTimeout(() => setCopia((agora) => (agora === "copiada" ? null : agora)), TEMPO_DO_AVISO_DE_COPIA_MS);
      },
      () => setCopia("falhou")
    );
  }

  const alvo = achado;

  return (
    <div className="space-y-6">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void procurarAgora();
        }}
        className={`${card} space-y-3 p-4`}
      >
        <label className={label} htmlFor="link-do-post">
          Link do post
        </label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="min-w-0 flex-1">
            {/* TEXTO, e não `type="url"`: o navegador recusaria o link colado sem o https://, que a procura aceita. */}
            <input
              id="link-do-post"
              name="link"
              type="text"
              inputMode="url"
              autoComplete="off"
              spellCheck={false}
              value={link}
              onChange={(e) => setLink(e.target.value)}
              placeholder="https://www.instagram.com/p/…"
              className={input}
            />
          </div>
          <button
            type="submit"
            disabled={ocupado || link.trim() === ""}
            className={`${btnPrimary} min-h-11 sm:min-h-[auto]`}
          >
            {procurando ? "Procurando…" : "Procurar"}
          </button>
        </div>
        {/* O 1.000 É O TETO DA PROCURA (`TETO_DE_PAGINAS` vezes `POSTS_POR_PAGINA`, lib/baixar-pelo-link.ts), escrito
            aqui à mão porque aquele arquivo é do servidor e o cliente não o importa. Se o teto mudar, esta dica muda junto. */}
        <p className={hint}>Só os posts do feed e os reels da conta escolhida no menu, entre os 1.000 mais recentes.</p>
      </form>

      {erro && (
        <div role="alert" className={alertError}>
          {erro}
        </div>
      )}

      {alvo && (
        <section aria-label="O post achado" className={`${card} space-y-4 p-4`}>
          <div>
            <p className="titulo text-sm font-semibold">{tituloDoPost(alvo.post)}</p>
            <p className={`text-xs ${muted}`}>@{alvo.conta}</p>
          </div>

          {/* SEM LEGENDA, A CAIXA E O "COPIAR LEGENDA" SOMEM: seis reels da conta medida vieram sem ela. */}
          {alvo.post.legenda !== null && (
            <div className="space-y-2">
              <p className={`whitespace-pre-line text-sm ${legendaAberta ? "" : "line-clamp-3"}`}>{alvo.post.legenda}</p>
              <div className="flex flex-wrap items-center gap-2">
                {linhasDaLegenda(alvo.post.legenda) > 3 && (
                  <button
                    type="button"
                    onClick={() => setLegendaAberta((aberta) => !aberta)}
                    className={`${btnGhost} min-h-11 sm:min-h-[auto]`}
                  >
                    {legendaAberta ? "ver menos" : "ver tudo"}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => alvo.post.legenda !== null && copiarLegenda(alvo.post.legenda)}
                  className={`${btnSecondary} min-h-11 sm:min-h-[auto]`}
                >
                  Copiar legenda
                </button>
                {copia === "copiada" && (
                  <p role="status" className={`text-sm ${muted}`}>
                    {FRASE_DA_LEGENDA_COPIADA}
                  </p>
                )}
                {copia === "falhou" && (
                  <p role="alert" className="text-sm text-parou dark:text-parou-escuro">
                    {FRASE_DA_COPIA_QUE_FALHOU}
                  </p>
                )}
              </div>
            </div>
          )}

          {mostraBaixarTodos(alvo.post) && (
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => void baixarTodos(alvo)}
                disabled={ocupado}
                className={`${btnPrimary} min-h-11 sm:min-h-[auto]`}
              >
                Baixar todos
              </button>
              {andamento && (
                <p aria-live="polite" className={`text-sm ${muted}`}>
                  {andamento}
                </p>
              )}
            </div>
          )}

          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {alvo.post.itens.map((item) => {
              const estado = estados[item.n];
              const semArquivo = item.url === null || estado?.tipo === "sem-arquivo";
              return (
                <li key={item.n} className="flex flex-col gap-2">
                  {item.capa ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.capa}
                      alt=""
                      className="aspect-square w-full rounded-lg border border-traco object-cover dark:border-traco-escuro"
                    />
                  ) : (
                    <div
                      aria-hidden="true"
                      className="aspect-square w-full rounded-lg border border-dashed border-traco dark:border-traco-escuro"
                    />
                  )}
                  <p className="text-xs font-medium">{rotuloDoItem(item, alvo.post.itens.length)}</p>
                  {semArquivo ? (
                    <p className="text-xs text-fecha dark:text-fecha-escuro">
                      {item.tipo === "video" ? AVISO_DO_VIDEO_SEM_ARQUIVO : AVISO_DA_FOTO_SEM_ARQUIVO}
                    </p>
                  ) : estado?.tipo === "falhou" ? (
                    <a
                      href={estado.url}
                      target="_blank"
                      rel="noreferrer noopener"
                      className={`${btnSecondary} min-h-11 sm:min-h-[auto]`}
                    >
                      {ROTULO_DE_ABRIR_NUMA_ABA}
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => void baixarUm(alvo, item.n)}
                      disabled={ocupado}
                      aria-label={`Baixar ${rotuloDoItem(item, alvo.post.itens.length).toLowerCase()}`}
                      className={`${btnSecondary} min-h-11 sm:min-h-[auto]`}
                    >
                      {estado?.tipo === "baixando" ? "Baixando…" : "Baixar"}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
```

<!-- bloco: testes-dom/baixador.dom.tsx -->
```tsx
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Baixador, {
  FRASE_DA_FALHA_SEM_RESPOSTA,
  LETRAS_POR_LINHA_NO_CELULAR,
  linhasDaLegenda,
} from "@/app/publicar/baixar/baixador";
import {
  AVISO_DO_VIDEO_SEM_ARQUIVO,
  FRASE_DA_COPIA_QUE_FALHOU,
  FRASE_DA_LEGENDA_COPIADA,
  ROTULO_DE_ABRIR_NUMA_ABA,
  type PostParaBaixar,
  type RespostaDaProcura,
  type RespostaDosEnderecos,
} from "@/lib/baixar-pelo-link-tela";

// O BAIXADOR (docs/specs/2026-11-27-baixar-pelo-link.md, "Os testes"): o aviso do vídeo sem arquivo, o "Copiar
// legenda" que some sem legenda, o "Baixar todos" só no carrossel e o link "Abrir o arquivo numa aba" quando o
// `fetch` falha. As duas actions entram por propriedade, como a página as entrega.
//
// O jsdom não baixa nada: o `fetch` é um dublê que anota cada endereço pedido, o `URL.createObjectURL` devolve um
// endereço de blob fixo, e o `click` do link de salvar é anotado com o nome do arquivo (o `download`), em vez de
// navegar. A área de transferência é a do molde de testes-dom/bonus-carrossel-campo.dom.tsx:12.
//
// O que este arquivo NÃO prova: que o Chrome salva sem perguntar, que o CDN libera o `fetch` vindo do navegador e
// onde o arquivo vai parar no celular. Isso é da prova na prévia (a spec, "A prova na prévia").

const CODIGO = "DAbc_12-xyZ";
const LINK = `https://www.instagram.com/p/${CODIGO}/`;
const CDN = "https://scontent-gru2-1.cdninstagram.com/v";
const FOTO = `${CDN}/foto.jpg`;
const FOTO_DE_AGORA = `${CDN}/foto-de-agora.jpg`;
const CAPA = `${CDN}/capa.jpg`;
const BLOB = "blob:http://localhost/baixador";

const foto = (legenda: string | null = "Uma legenda", url = FOTO): PostParaBaixar => ({
  id: "17900000000000001",
  tipo: "foto",
  legenda,
  itens: [{ n: 1, tipo: "foto", url, capa: url }],
});
const reelSemArquivo: PostParaBaixar = {
  id: "17900000000000002",
  tipo: "video",
  legenda: "Um reel",
  itens: [{ n: 1, tipo: "video", url: null, capa: CAPA }],
};
const carrossel = (prefixo = ""): PostParaBaixar => ({
  id: "17900000000000003",
  tipo: "carrossel",
  legenda: null,
  itens: [
    { n: 1, tipo: "foto", url: `${CDN}/${prefixo}1.jpg`, capa: `${CDN}/${prefixo}1.jpg` },
    { n: 2, tipo: "video", url: `${CDN}/${prefixo}2.mp4`, capa: CAPA },
    { n: 3, tipo: "foto", url: `${CDN}/${prefixo}3.jpg`, capa: `${CDN}/${prefixo}3.jpg` },
  ],
});
const achou = (post: PostParaBaixar): RespostaDaProcura => ({ ok: true, post, conta: "loja", codigo: CODIGO });

let salvos: { nome: string; href: string }[];
let buscados: string[];
let falharOFetch: boolean;
let escrever: ReturnType<typeof vi.fn>;
const DESCRITORES = {
  createObjectURL: Object.getOwnPropertyDescriptor(URL, "createObjectURL"),
  revokeObjectURL: Object.getOwnPropertyDescriptor(URL, "revokeObjectURL"),
};

beforeEach(() => {
  salvos = [];
  buscados = [];
  falharOFetch = false;
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string) => {
      buscados.push(url);
      if (falharOFetch) throw new TypeError("Failed to fetch");
      return new Response("x", { headers: { "content-type": url.endsWith(".mp4") ? "video/mp4" : "image/jpeg" } });
    })
  );
  Object.defineProperty(URL, "createObjectURL", { value: vi.fn(() => BLOB), configurable: true, writable: true });
  Object.defineProperty(URL, "revokeObjectURL", { value: vi.fn(), configurable: true, writable: true });
  // O `click()` mora no HTMLElement. O `fireEvent.click` não passa por ele (ele dispara o evento), então só o link
  // de salvar, que o baixador clica por código, cai aqui.
  vi.spyOn(HTMLElement.prototype, "click").mockImplementation(function (this: HTMLElement) {
    if (this instanceof HTMLAnchorElement) salvos.push({ nome: this.download, href: this.getAttribute("href") ?? "" });
  });
  escrever = vi.fn(async () => {});
  Object.defineProperty(navigator, "clipboard", { value: { writeText: escrever }, configurable: true });
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  for (const nome of ["createObjectURL", "revokeObjectURL"] as const) {
    const antes = DESCRITORES[nome];
    if (antes) Object.defineProperty(URL, nome, antes);
    else delete (URL as unknown as Record<string, unknown>)[nome];
  }
});

const semUso = async (): Promise<RespostaDosEnderecos> => ({ ok: false, frase: "não era para chamar" });

/** Monta o baixador, cola o link e clica em "Procurar". */
async function procurarCom(
  resposta: RespostaDaProcura | (() => Promise<RespostaDaProcura>),
  enderecos: (mediaId: string) => Promise<RespostaDosEnderecos> = semUso
) {
  const procurar = vi.fn(typeof resposta === "function" ? resposta : async () => resposta);
  render(<Baixador procurar={procurar} enderecos={enderecos} />);
  fireEvent.change(screen.getByLabelText("Link do post"), { target: { value: LINK } });
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "Procurar" }));
  });
  return { procurar };
}

const oPost = () => screen.findByRole("region", { name: "O post achado" });

describe("a procura", () => {
  it("procura pelo link colado e mostra o post, a conta, a legenda e o Copiar legenda", async () => {
    const { procurar } = await procurarCom(achou(foto()));
    expect(procurar).toHaveBeenCalledWith(LINK);
    const post = await oPost();
    expect(within(post).getByText("Uma foto")).toBeTruthy();
    expect(within(post).getByText("@loja")).toBeTruthy();
    expect(within(post).getByText("Uma legenda")).toBeTruthy();
    expect(within(post).getByRole("button", { name: "Copiar legenda" })).toBeTruthy();
    // A legenda curta cabe nas três linhas do recolhido, e não ganha o "ver tudo".
    expect(within(post).queryByRole("button", { name: "ver tudo" })).toBeNull();
  });

  it("a recusa da procura mostra a frase dela, e nada do post", async () => {
    await procurarCom({ ok: false, frase: "Cole o link de um post do Instagram." });
    expect((await screen.findByRole("alert")).textContent).toBe("Cole o link de um post do Instagram.");
    expect(screen.queryByRole("region", { name: "O post achado" })).toBeNull();
  });

  it("a procura que falha sem responder pede para tentar de novo", async () => {
    await procurarCom(() => Promise.reject(new Error("a rede caiu")));
    expect((await screen.findByRole("alert")).textContent).toBe(FRASE_DA_FALHA_SEM_RESPOSTA);
  });
});

describe("o que a tela mostra do post", () => {
  it("o vídeo sem arquivo mostra a capa e o aviso, sem o botão Baixar", async () => {
    await procurarCom(achou(reelSemArquivo));
    const post = await oPost();
    expect(within(post).getByText(AVISO_DO_VIDEO_SEM_ARQUIVO)).toBeTruthy();
    expect(post.querySelector("img")?.getAttribute("src")).toBe(CAPA);
    expect(within(post).queryByRole("button", { name: /^Baixar/ })).toBeNull();
  });

  it("sem legenda, a caixa e o Copiar legenda somem", async () => {
    await procurarCom(achou(foto(null)));
    const post = await oPost();
    expect(within(post).queryByRole("button", { name: "Copiar legenda" })).toBeNull();
    expect(within(post).getByRole("button", { name: "Baixar foto" })).toBeTruthy();
  });

  it("a foto sozinha não tem o Baixar todos", async () => {
    await procurarCom(achou(foto()));
    const post = await oPost();
    expect(within(post).getByRole("button", { name: "Baixar foto" })).toBeTruthy();
    expect(within(post).queryByRole("button", { name: "Baixar todos" })).toBeNull();
  });

  it("o carrossel tem o Baixar todos, e um Baixar por item", async () => {
    await procurarCom(achou(carrossel()));
    const post = await oPost();
    expect(within(post).getByRole("button", { name: "Baixar todos" })).toBeTruthy();
    for (const nome of ["Baixar foto 1", "Baixar vídeo 2", "Baixar foto 3"]) {
      expect(within(post).getByRole("button", { name: nome })).toBeTruthy();
    }
  });
});

describe("o download", () => {
  it("o Baixar pede o endereço de agora e salva pelo blob, com o nome da conta e do código", async () => {
    const enderecos = vi.fn(async (): Promise<RespostaDosEnderecos> => ({ ok: true, post: foto("x", FOTO_DE_AGORA) }));
    await procurarCom(achou(foto()), enderecos);
    const post = await oPost();
    await act(async () => {
      fireEvent.click(within(post).getByRole("button", { name: "Baixar foto" }));
    });
    await waitFor(() => expect(salvos).toEqual([{ nome: `loja_${CODIGO}.jpg`, href: BLOB }]));
    expect(enderecos).toHaveBeenCalledWith("17900000000000001");
    expect(buscados).toEqual([FOTO_DE_AGORA]);
  });

  it("quando o fetch falha, o botão vira o link Abrir o arquivo numa aba, para o endereço de agora", async () => {
    falharOFetch = true;
    const enderecos = async (): Promise<RespostaDosEnderecos> => ({ ok: true, post: foto("x", FOTO_DE_AGORA) });
    await procurarCom(achou(foto()), enderecos);
    const post = await oPost();
    await act(async () => {
      fireEvent.click(within(post).getByRole("button", { name: "Baixar foto" }));
    });
    const abrir = await within(post).findByRole("link", { name: ROTULO_DE_ABRIR_NUMA_ABA });
    expect(abrir.getAttribute("href")).toBe(FOTO_DE_AGORA);
    expect(abrir.getAttribute("target")).toBe("_blank");
    expect(abrir.getAttribute("rel")).toBe("noreferrer noopener");
    expect(within(post).queryByRole("button", { name: "Baixar foto" })).toBeNull();
    expect(salvos).toEqual([]);
  });

  it("o Baixar todos pede os endereços uma vez e salva os três, um depois do outro, com dois dígitos", async () => {
    const enderecos = vi.fn(async (): Promise<RespostaDosEnderecos> => ({ ok: true, post: carrossel("agora-") }));
    await procurarCom(achou(carrossel()), enderecos);
    const post = await oPost();
    await act(async () => {
      fireEvent.click(within(post).getByRole("button", { name: "Baixar todos" }));
    });
    await waitFor(
      () => expect(salvos.map((s) => s.nome)).toEqual([`loja_${CODIGO}_01.jpg`, `loja_${CODIGO}_02.mp4`, `loja_${CODIGO}_03.jpg`]),
      { timeout: 3000 }
    );
    expect(enderecos).toHaveBeenCalledTimes(1);
    expect(buscados).toEqual([`${CDN}/agora-1.jpg`, `${CDN}/agora-2.mp4`, `${CDN}/agora-3.jpg`]);
  });
});

describe("a legenda recolhida e o ver tudo (o achado 392)", () => {
  it("conta as linhas de tela da legenda com folga: cada parágrafo, e mais uma a cada 30 letras, com o emoji valendo 2", () => {
    expect(LETRAS_POR_LINHA_NO_CELULAR).toBe(30);
    const letras = (n: number) => "a".repeat(n);
    expect(linhasDaLegenda("Uma legenda")).toBe(1);
    expect(linhasDaLegenda(letras(30))).toBe(1);
    expect(linhasDaLegenda(letras(31))).toBe(2);
    expect(linhasDaLegenda(letras(90))).toBe(3);
    expect(linhasDaLegenda(letras(91))).toBe(4);
    expect(linhasDaLegenda(letras(140))).toBe(5);
    // Uma abertura de 100 letras em maiúsculas passa das três linhas no celular de 360 px.
    expect(linhasDaLegenda("A".repeat(100))).toBe(4);
    expect(linhasDaLegenda("um\ndois\ntrês")).toBe(3);
    expect(linhasDaLegenda("um\ndois\ntrês\nquatro")).toBe(4);
    // A linha em branco conta: o whitespace-pre-line a mostra.
    expect(linhasDaLegenda("um\n\ndois\n")).toBe(4);
    // Um parágrafo longo no meio de três curtos passa das três linhas.
    expect(linhasDaLegenda(`um\n${letras(40)}\ntrês`)).toBe(4);
    // O emoji conta 2 (ele desenha com mais de duas letras de largura), e conta como um, e não como as duas metades
    // dele: 15 cabem numa linha, e 16 passam para a segunda.
    expect(linhasDaLegenda("🙂".repeat(15))).toBe(1);
    expect(linhasDaLegenda("🙂".repeat(16))).toBe(2);
  });

  it("uma legenda de 140 letras, que passa das três linhas no celular, tem o ver tudo, e ele abre e fecha", async () => {
    const longa = "Uma legenda de verdade costuma ter uma frase de abertura, um parágrafo do meio e um convite no fim, e passa disso.".padEnd(140, ".");
    expect([...longa]).toHaveLength(140);
    await procurarCom(achou(foto(longa)));
    const post = await oPost();
    const texto = within(post).getByText(longa);
    expect(texto.className).toContain("line-clamp-3");
    await act(async () => {
      fireEvent.click(within(post).getByRole("button", { name: "ver tudo" }));
    });
    expect(texto.className).not.toContain("line-clamp-3");
    await act(async () => {
      fireEvent.click(within(post).getByRole("button", { name: "ver menos" }));
    });
    expect(texto.className).toContain("line-clamp-3");
  });
});

describe("o Copiar legenda", () => {
  it("copia o texto da tela e diz Legenda copiada", async () => {
    await procurarCom(achou(foto("O texto da legenda")));
    const post = await oPost();
    await act(async () => {
      fireEvent.click(within(post).getByRole("button", { name: "Copiar legenda" }));
    });
    expect(escrever).toHaveBeenCalledWith("O texto da legenda");
    expect((await within(post).findByRole("status")).textContent).toBe(FRASE_DA_LEGENDA_COPIADA);
  });

  it("se a cópia falhar, a tela pede para copiar à mão", async () => {
    escrever.mockImplementation(async () => {
      throw new Error("sem permissão");
    });
    await procurarCom(achou(foto("O texto da legenda")));
    const post = await oPost();
    await act(async () => {
      fireEvent.click(within(post).getByRole("button", { name: "Copiar legenda" }));
    });
    expect((await within(post).findByRole("alert")).textContent).toBe(FRASE_DA_COPIA_QUE_FALHOU);
  });
});
```

```bash
S="C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/4bf11f6d-ab16-48ee-aa75-d3e0142b749d/scratchpad"
K="$S/baixar"; P="$K/plano.md"
C="C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/ca0864ee-5d3e-4c4e-a6e6-268ec30df0af/scratchpad/b"
PG=app/publicar/baixar/page.tsx
BX=app/publicar/baixar/baixador.tsx
T=testes-dom/baixador.dom.tsx
PS=tests/paginas-sem-conta.test.ts
PI=testes-integracao/paginas-sem-conta.integracao.ts
cd "$C" || exit 1
test "$(git branch --show-current)" = baixar-pelo-link || { echo "não é o ramo da execução: pare"; exit 1; }
test -z "$(git status --porcelain -uall)" || { echo "a árvore não está limpa: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
node "$K/e3/aplicar-paginas-sem-conta.mjs" "$C" || { echo "o aplicar das listas parou: pare"; exit 1; }
for f in "$PG" "$BX" "$T"; do node "$K/extrair-bloco.mjs" "$P" "$f" "$f" || { echo "o extrair de $f parou: pare"; exit 1; }; done
test "$(git hash-object "$PG")" = a533f4daa89d3f13423e3f418c53c93f1cf8ef91 || { echo "a página não é a do ensaio: pare"; exit 1; }
test "$(git hash-object "$BX")" = 00e5cf9732708e990fe60d8cc8238e8fdc3db511 || { echo "o baixador não é o do ensaio: pare"; exit 1; }
test "$(git hash-object "$T")" = 638c88ad783019dffa7adf359fb3a2d145704fcb || { echo "o teste de tela não é o do ensaio: pare"; exit 1; }
test "$(git hash-object "$PS")" = f8a35a130169a5c65bf940f101615d7da473631a || { echo "a lista pura não é a do ensaio: pare"; exit 1; }
test "$(git hash-object "$PI")" = fb81c3c0c133981cd7a928f22eb9159103628960 || { echo "a lista da integração não é a do ensaio: pare"; exit 1; }
echo "os cinco blobs: iguais aos do ensaio"
node "$K/varrer-texto.mjs" "$PG" "$BX" "$T" "$PS" "$PI"
npm run test:dom -- "$T" > "$K/exec-f3-baixador.log" 2>&1; echo "o teste do baixador: $?"; sed 's/\x1b\[[0-9;]*m//g' "$K/exec-f3-baixador.log" | grep -n -E "^\s*(Test Files|Tests)\s"
npm run typecheck > "$K/exec-f3-tsc.log" 2>&1; echo "typecheck: $?"
npm run lint > "$K/exec-f3-lint.log" 2>&1; echo "lint: $?"
npm test > "$K/exec-f3-puros.log" 2>&1; echo "puros: $?"; sed 's/\x1b\[[0-9;]*m//g' "$K/exec-f3-puros.log" | grep -n -E "^\s*(Test Files|Tests)\s"
npm run test:dom > "$K/exec-f3-tela.log" 2>&1; echo "tela: $?"; sed 's/\x1b\[[0-9;]*m//g' "$K/exec-f3-tela.log" | grep -n -E "^\s*(Test Files|Tests)\s"
env -u CLAUDECODE -u AI_AGENT npm run build > "$K/exec-f3-build.log" 2>&1; echo "build: $?"
sed 's/\x1b\[[0-9;]*m//g' "$K/exec-f3-build.log" | grep -n -E "MIGRAÇÃO PULADA|Next\.js 16|Compiled successfully|/publicar/baixar"
git diff --stat -- AGENTS.md tsconfig.json; echo "(diff do AGENTS.md e do tsconfig.json acima; vazio = intocados)"
node "$K/guarda-baixar.mjs" "$C"; echo "guarda: $?"
```

Esperado: os dois "GRAVADO" do aplicador (264 e 198 linhas, CRLF) e os três do extrair; os cinco blobs iguais;
"limpo" nos cinco; o teste do baixador com 0 e "Tests  14 passed (14)"; o typecheck e o lint com 0; os puros com 169
e 3 980; os de tela com 38 e 366; "build: 0", com "MIGRAÇÃO PULADA", "Next.js 16.4.6", "Compiled successfully" e a
rota `/publicar/baixar`; o `AGENTS.md` e o `tsconfig.json` intocados; a guarda com doze "dentro", os dois tamanhos das
listas e 0. Depois, à parte:

```bash
cd "C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/ca0864ee-5d3e-4c4e-a6e6-268ec30df0af/scratchpad/b" || exit 1
test "$(git branch --show-current)" = baixar-pelo-link && git add app/publicar/baixar/page.tsx app/publicar/baixar/baixador.tsx testes-dom/baixador.dom.tsx tests/paginas-sem-conta.test.ts testes-integracao/paginas-sem-conta.integracao.ts && git commit -m "Publicações ganha a página do baixar pelo link, com o post achado, o Baixar, o Baixar todos e o Copiar legenda"
git show HEAD | git patch-id --stable
```

Esperado: o patch-id `a444e2ad2ba25f2a0f5c35fca0721f087f253c2a`.

## F4: o botão em Publicações e a linha do guia (o commit que repete o `2907a15`)

O `e4/aplicar-e4.mjs` roda nos dois modos, um depois do outro: o "teste" (o caso de integração do botão) e o "codigo"
(o botão e a linha 31 do guia). O caso de integração roda na seção da integração, sobre o estado final. O diff,
tirado do ensaio:

```diff
diff --git a/COMECE-AQUI.md b/COMECE-AQUI.md
index 4785a9a..f7ef6f1 100644
--- a/COMECE-AQUI.md
+++ b/COMECE-AQUI.md
@@ -28,7 +28,7 @@ A função que deu origem ao projeto é **"comentário vira DM"**: alguém comen
 | **Automações** (`/automacoes`) | Fluxos de DM disparados por comentário, resposta a story ou DM com palavra-chave. O editor é em blocos, com ramificação, portão (pedir para seguir) e coleta de dados. |
 | **Conversas** (`/conversas`) | A caixa de entrada das DMs, com as não lidas. |
 | **Contatos** (`/contatos`) | Quem interagiu, com categoria, campos coletados e exportação em CSV. |
-| **Publicações** (`/publicar`) | Compor e agendar posts: imagem, carrossel, reels e story no Instagram; texto, imagem, carrossel (como PDF) e vídeo no LinkedIn. Um post pode sair só numa rede ou nas duas. |
+| **Publicações** (`/publicar`) | Compor e agendar posts: imagem, carrossel, reels e story no Instagram; texto, imagem, carrossel (como PDF) e vídeo no LinkedIn. Um post pode sair só numa rede ou nas duas. E baixar as fotos e os vídeos de um post da conta pelo link. |
 | **Bônus e carrosséis** (`/bonus`, `/carrosseis`) | O gerador com IA: escreve o bônus (prompt) e o carrossel, gera a arte e a capa, publica o bônus no Método Labs (outro projeto da casa) e o carrossel no Instagram. |
 | **Desempenho** (`/desempenho`) | Responde "está funcionando?": as mensagens entregues e a fila. |
 | **Atividade** (`/eventos`) | O registro do que aconteceu. |
diff --git a/app/publicar/page.tsx b/app/publicar/page.tsx
index 7dbcf4f..0cc5377 100644
--- a/app/publicar/page.tsx
+++ b/app/publicar/page.tsx
@@ -16,6 +16,7 @@ import {
   link,
   btnGhost,
   btnPrimary,
+  btnSecondary,
   numero,
   pageTitle,
   pageSubtitle,
@@ -332,9 +333,16 @@ export default async function Agendados({
                 : null}
           </p>
         </div>
-        <Link href="/publicar/novo" className={btnPrimary}>
-          Criar post
-        </Link>
+        {/* O BAIXAR PELO LINK mora dentro de Publicações, e não no menu lateral, que já não rola numa janela
+            baixa (o achado 386). O cabeçalho já quebra a linha no celular (`flex-wrap`). */}
+        <div className="flex flex-wrap gap-2">
+          <Link href="/publicar/baixar" className={btnSecondary}>
+            Baixar pelo link
+          </Link>
+          <Link href="/publicar/novo" className={btnPrimary}>
+            Criar post
+          </Link>
+        </div>
       </div>
 
       {aviso && <div className={aviso.tom === "ok" ? alertOk : alertError}>{aviso.texto}</div>}
diff --git a/testes-integracao/agendados.integracao.ts b/testes-integracao/agendados.integracao.ts
index 5d2a3df..bd16b27 100644
--- a/testes-integracao/agendados.integracao.ts
+++ b/testes-integracao/agendados.integracao.ts
@@ -974,6 +974,16 @@ describe("com a conta selecionada pelo tombo declarado (a primeira do schema)",
     expect(arvore).toContain(jaEnviado);
   });
 
+  // O BAIXAR PELO LINK (docs/specs/2026-11-27-baixar-pelo-link.md): o cabeçalho de Publicações leva à página nova,
+  // num botão ao lado do "Criar post". O menu lateral não ganha item (a spec, e o achado 386).
+  test("o cabeçalho de Publicações leva ao Baixar pelo link, ao lado do Criar post", async () => {
+    const linhas = (await arvoreDosAgendados()).split("\n");
+    expect(linhas).toContain("href=/publicar/baixar");
+    expect(linhas).toContain("Baixar pelo link");
+    expect(linhas).toContain("href=/publicar/novo");
+    expect(linhas.indexOf("href=/publicar/baixar")).toBeLessThan(linhas.indexOf("href=/publicar/novo"));
+  });
+
   // AS FRASES MUDARAM DE TELA, E NAO DE DONO. Ate 11/09/2026 elas apareciam na
   // linha da lista; com o calendario, o quadrado do dia mostra hora e forma, e a
   // frase inteira ("Sai em" / "Estava marcado para") mora no DETALHE, que e para
```

```bash
S="C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/4bf11f6d-ab16-48ee-aa75-d3e0142b749d/scratchpad"
K="$S/baixar"
C="C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/ca0864ee-5d3e-4c4e-a6e6-268ec30df0af/scratchpad/b"
cd "$C" || exit 1
test "$(git branch --show-current)" = baixar-pelo-link || { echo "não é o ramo da execução: pare"; exit 1; }
test -z "$(git status --porcelain -uall)" || { echo "a árvore não está limpa: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
node "$K/e4/aplicar-e4.mjs" "$C" teste || { echo "o aplicar do teste parou: pare"; exit 1; }
node "$K/e4/aplicar-e4.mjs" "$C" codigo || { echo "o aplicar do código parou: pare"; exit 1; }
test "$(git hash-object app/publicar/page.tsx)" = 0cc5377885d6956b593383e73695cfe0a847df6f || { echo "o page.tsx não é o do ensaio: pare"; exit 1; }
test "$(git hash-object COMECE-AQUI.md)" = f7ef6f1d170952a353af54690b121d6a2ef62e4f || { echo "o guia não é o do ensaio: pare"; exit 1; }
test "$(git hash-object testes-integracao/agendados.integracao.ts)" = bd16b2791287df19554409b3ce5ab2d99012900d || { echo "o agendados não é o do ensaio: pare"; exit 1; }
echo "os três blobs: iguais aos do ensaio"
node "$K/varrer-texto.mjs" app/publicar/page.tsx COMECE-AQUI.md testes-integracao/agendados.integracao.ts
npm run typecheck > "$K/exec-f4-tsc.log" 2>&1; echo "typecheck: $?"
npm run lint > "$K/exec-f4-lint.log" 2>&1; echo "lint: $?"
npm test > "$K/exec-f4-puros.log" 2>&1; echo "puros: $?"; sed 's/\x1b\[[0-9;]*m//g' "$K/exec-f4-puros.log" | grep -n -E "^\s*(Test Files|Tests)\s"
npm run test:dom > "$K/exec-f4-tela.log" 2>&1; echo "tela: $?"; sed 's/\x1b\[[0-9;]*m//g' "$K/exec-f4-tela.log" | grep -n -E "^\s*(Test Files|Tests)\s"
env -u CLAUDECODE -u AI_AGENT npm run build > "$K/exec-f4-build.log" 2>&1; echo "build: $?"
sed 's/\x1b\[[0-9;]*m//g' "$K/exec-f4-build.log" | grep -n -E "MIGRAÇÃO PULADA|Next\.js 16|Compiled successfully|/publicar/baixar"
git diff --stat -- AGENTS.md tsconfig.json; echo "(diff do AGENTS.md e do tsconfig.json acima; vazio = intocados)"
node "$K/guarda-baixar.mjs" "$C"; echo "guarda: $?"
```

Esperado: os três "GRAVADO" do aplicador (o agendados de 1138 para 1148, o page.tsx de 734 para 742 e o guia em 292,
todos em CRLF); os três blobs iguais; "limpo" nos três; o typecheck e o lint com 0; os puros com 169 e 3 980; os de
tela com 38 e 366; "build: 0", com as mesmas quatro linhas da F3; o `AGENTS.md` e o `tsconfig.json` intocados; a
guarda com quinze "dentro", os seis tamanhos e 0. Depois, à parte:

```bash
cd "C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/ca0864ee-5d3e-4c4e-a6e6-268ec30df0af/scratchpad/b" || exit 1
test "$(git branch --show-current)" = baixar-pelo-link && git add app/publicar/page.tsx COMECE-AQUI.md testes-integracao/agendados.integracao.ts && git commit -m "Publicações ganha o botão Baixar pelo link, ao lado do Criar post"
git show HEAD | git patch-id --stable
```

Esperado: o patch-id `c6ddac66393a8c1be5fdeac58338f1531a236bb3`.

## O verify inteiro

O build roda o `scripts/migrar.mjs --aplicar`. Na cópia, com o `.env.local` vazio e sem `VERCEL_ENV`, ele escreve
"MIGRAÇÃO PULADA" e sai sem abrir conexão com o banco. O `next build` roda sem as variáveis de agente, porque o Next
pode reescrever o bloco do `AGENTS.md`.

```bash
S="C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/4bf11f6d-ab16-48ee-aa75-d3e0142b749d/scratchpad"
K="$S/baixar"
C="C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/ca0864ee-5d3e-4c4e-a6e6-268ec30df0af/scratchpad/b"
BASE=6cd295a2688a510c74a29b1005ba7daaeb6a7718
cd "$C" || exit 1
test "$(git branch --show-current)" = baixar-pelo-link || { echo "não é o ramo da execução: pare"; exit 1; }
test -z "$(git status --porcelain -uall)" || { echo "a árvore não está limpa: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
env -u CLAUDECODE -u AI_AGENT npm run verify > "$K/exec-verify.log" 2>&1; echo "verify: $?"
sed 's/\x1b\[[0-9;]*m//g' "$K/exec-verify.log" | grep -n -E "Next\.js 16\.4\.[0-9]+|MIGRAÇÃO PULADA|^\s*(Test Files|Tests)\s|VAZAMENTOS|static pages|Proxy|ƒ /publicar/baixar$|ƒ /publicar$"
git diff --stat -- AGENTS.md tsconfig.json; echo "(diff do AGENTS.md e do tsconfig.json acima; vazio = intocados)"
git diff --stat "$BASE..HEAD"
git status --porcelain -uall; echo "(status acima; vazio = limpo)"
node "$K/guarda-baixar.mjs" "$C"; echo "guarda: $?"
```

Esperado: "verify: 0"; os puros com 169 e 3 980, os de tela com 38 e 366, os "VAZAMENTOS: 0", "MIGRAÇÃO PULADA",
"Next.js 16.4.6", a linha das páginas estáticas, o "ƒ /publicar", o "ƒ /publicar/baixar" e o "ƒ Proxy (Middleware)";
o `AGENTS.md` e o `tsconfig.json` intocados; o diff do ramo com os quinze arquivos (os catorze do ensaio e este
plano); o status vazio; a guarda com 0.

## A integração e as mutações, com o Docker Desktop aberto pelo Victor

Depois da caixa do Victor (ele abre o Docker Desktop pelo menu Iniciar e espera o "Engine running"), da hora mandada
à auditoria e do "pode" dela. A integração roda uma vez só, sobre o estado final. As mutações vêm depois dela, com o
mesmo banco, porque a 12 (o botão tirado de Publicações) é pega pelo caso de integração da F4. Se um caso cair, nada
se repete sem um novo "pode". Nunca rode a integração sem a `DATABASE_URL_TESTES`: sem ela, a suíte cai na
`DATABASE_URL`, que é a produção. A suíte imprime "Rode sem DATABASE_URL_TESTES antes do merge", e essa dica NÃO vale
aqui (o `COMECE-AQUI.md`, seção 4). Se o caso da 012 cair pelo segundo (o 377), a repetição do arquivo e da suíte vai
num bloco próprio, com o "pode".

**A integração:**

```bash
S="C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/4bf11f6d-ab16-48ee-aa75-d3e0142b749d/scratchpad"
K="$S/baixar"
C="C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/ca0864ee-5d3e-4c4e-a6e6-268ec30df0af/scratchpad/b"
cd "$C" || exit 1
test "$(git branch --show-current)" = baixar-pelo-link || { echo "não é o ramo da execução: pare"; exit 1; }
test -z "$(git status --porcelain -uall)" || { echo "a árvore não está limpa: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
docker version --format '{{.Server.Version}}' >/dev/null 2>&1 || { echo "o Docker não responde: pare"; exit 1; }
docker ps -a --filter name=metodochat-banco-de-teste --format '{{.Names}} | {{.Status}} | projeto={{.Label "com.docker.compose.project"}}'; echo "(acima: o que já existe com o nome; vazio = nada)"
test -z "$(docker ps -a --filter name=^metodochat-banco-de-teste$ --format '{{.Names}}')" || { echo "já existe um container com o nome: pare"; exit 1; }
npm run banco:teste || { echo "o banco:teste falhou: pare"; exit 1; }
docker ps --filter name=^metodochat-banco-de-teste$ --format '{{.Names}} | {{.Status}} | projeto={{.Label "com.docker.compose.project"}}'
DATABASE_URL_TESTES=postgresql://postgres:postgres@127.0.0.1:5434/metodochat_testes npm run test:integracao > "$K/exec-integracao.log" 2>&1; echo "integração: $?"
sed 's/\x1b\[[0-9;]*m//g' "$K/exec-integracao.log" | grep -n -E "rede-global|^\s*(Test Files|Tests)\s"
grep -n -E "FAIL|✗|×" "$K/exec-integracao.log" | head -20; echo "(falhas acima; vazio = nenhuma)"
git status --porcelain -uall; echo "(status acima; vazio = limpo)"
```

Esperado: "nenhuma variável com URL de banco"; nada com o nome antes; o container "healthy", com `projeto=b`;
"integração: 0"; "[rede-global] ALVO: banco de TESTE"; 80 arquivos e "1022 passed | 8 skipped (1030)", com o caso do
botão e as três páginas novas passando; nenhuma falha; o status vazio. O banco fica de pé para as mutações.

**As mutações, sobre o estado final:** as mesmas 14 do ensaio (o apêndice B). Cada mutação grava UM arquivo, roda o
teste que deveria pegá-la e volta gravando os mesmos bytes lidos antes, conferindo o sha e a árvore limpa. Depois, o
banco de teste sai.

```bash
S="C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/4bf11f6d-ab16-48ee-aa75-d3e0142b749d/scratchpad"
K="$S/baixar"
C="C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/ca0864ee-5d3e-4c4e-a6e6-268ec30df0af/scratchpad/b"
cd "$C" || exit 1
test "$(git branch --show-current)" = baixar-pelo-link || { echo "não é o ramo da execução: pare"; exit 1; }
test "$(git show HEAD | git patch-id --stable | cut -d' ' -f1)" = c6ddac66393a8c1be5fdeac58338f1531a236bb3 || { echo "o HEAD não é a F4 do ensaio: pare"; exit 1; }
test -z "$(git status --porcelain -uall)" || { echo "a árvore não está limpa: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
test "$(docker ps --filter name=^metodochat-banco-de-teste$ --format '{{.Label "com.docker.compose.project"}}')" = b || { echo "o banco de teste do projeto b não está de pé: pare"; exit 1; }
DATABASE_URL_TESTES=postgresql://postgres:postgres@127.0.0.1:5434/metodochat_testes node "$K/e5/mutar-baixar.mjs" "$C" > "$K/exec-mutacoes.log" 2>&1; echo "mutar: $?"
cat "$K/exec-mutacoes.log"
npm run banco:teste:parar; echo "banco:teste:parar: $?"
docker ps -a --filter name=^metodochat-banco-de-teste$ --format '{{.Names}}'; echo "(vazio = removido)"
git status --porcelain -uall; echo "(status acima; vazio = limpo)"
```

Esperado: o mesmo do apêndice B (com os sha da cópia da execução, que podem ser outros): as 14 caindo nos mesmos
casos, os cinco grupos passando na árvore limpa, "FIM: 14 de 14 mutações caíram.", "mutar: 0", o container removido e
o status vazio. Os containers dos outros projetos não são tocados.

## O envio: o push, a prévia, a prova, o PR e o merge

No molde do PR 2 do celular, com as lições dele: a leitura da produção pela Vercel (o 308), a mensagem do merge igual
ao título do PR (o 305), o e-mail do merge (o 318 e o 333) e as duas leituras da primeira hora com hora certa,
combinadas antes (o 306 e o 361). A auditoria só usa ferramentas de leitura do conector: nunca promover, voltar,
mexer em variável ou gravar qualquer coisa.

**Envio 1: a conferência antes do push.** Repetida, igual, antes do PR (Envio 4) e antes da caixa do merge (Envio 5).

```bash
cd "C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/ca0864ee-5d3e-4c4e-a6e6-268ec30df0af/scratchpad/b" || exit 1
git fetch origin
test "$(git rev-parse origin/main)" = 85a4bb0c52bd8536411b3d1ed653c7059acef47e && echo "origin/main em 85a4bb0"
test "$(git branch --show-current)" = baixar-pelo-link && echo "no ramo certo"
git log --oneline 85a4bb0..HEAD                            # 6 commits: a spec, o plano e os quatro das fases
git log --format='%an' 85a4bb0..HEAD | sort -u             # só Victor Souza
git log --format='%ae' 85a4bb0..HEAD | sed 's/^.*@//' | sort -u   # só users.noreply.github.com
git log --format=%B 85a4bb0..HEAD | grep -ci "co-authored" # 0
git status --porcelain; echo "(status acima; vazio = limpo)"
```

Se qualquer linha divergir, pare.

**Envio 2: o push do ramo,** com o OK do Victor pela caixa. O ramo já está no GitHub, na `6cd295a`, e o push só
acrescenta: ele confere antes que o remoto continua na `6cd295a`.

```bash
cd "C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/ca0864ee-5d3e-4c4e-a6e6-268ec30df0af/scratchpad/b" || exit 1
test "$(git ls-remote origin refs/heads/baixar-pelo-link | cut -f1)" = 6cd295a2688a510c74a29b1005ba7daaeb6a7718 || { echo "o ramo no GitHub não está na 6cd295a: pare"; exit 1; }
test "$(git branch --show-current)" = baixar-pelo-link && git push origin refs/heads/baixar-pelo-link:refs/heads/baixar-pelo-link
```

**Envio 3: a prévia e a prova.** A Vercel monta uma prévia do ramo. A prévia grava na produção (o login grava a
sessão), então vale a ordem: a caixa do Victor, a hora mandada à auditoria e o "pode" dela. O baixar em si não grava
nada. A prévia tem a proteção da Vercel (o 356), e a prova é feita com a sessão do Victor, numa aba aberta no perfil
certo do Chrome dele (o 359), na conta de provas.

1. **O build da prévia,** lido pela auditoria pelo conector: o commit da F4; "Detected Next.js version: 16.4.6";
   "MIGRAÇÃO PULADA"; nenhuma linha de nível error.
2. **No Chrome do computador** (os passos vão ao Victor em texto, e a caixa do resultado só depois do "terminei" dele):
   - a procura de verdade: colar o link de um post da conta de provas, achar o post e ver a tela;
   - uma foto, um carrossel, um reel com vídeo e um reel sem vídeo (o aviso);
   - o "Baixar" de um item salva sem pergunta, e cada arquivo salvo abre;
   - o "Baixar todos" de um carrossel, e se o Chrome pergunta sobre "vários arquivos";
   - o "Copiar legenda";
   - o `fetch` do A2 visto do navegador: a auditoria lê o console, e nenhum erro de CORS aparece;
   - os textos menores da tela (o subtítulo, a dica e os títulos), que o Victor aprova;
   - o 391: com o post achado, trocar de conta em OUTRA aba e clicar em "Baixar" nesta; a frase que aparece é
     anotada.
3. **Os links do celular:** um link copiado do app do Instagram (com `?igsh=`) é achado, e um `/share/` é recusado
   com a frase.
4. **No celular do Victor** (que não é iPhone; o sistema dele é perguntado antes): o A2 também ali, ou seja, baixar
   uma foto e um vídeo, ver se o "Baixar" salva sem pergunta e conferir onde o arquivo vai parar; e o 392: uma
   legenda de umas 100 letras em maiúsculas e uma com uma linha de emojis têm o "ver tudo", ou cabem inteiras (se a
   conta de provas tiver posts assim; senão, fica anotado como não medido).
5. **O Safari do iPhone não é provado** (a lacuna conhecida da spec).

**Envio 4: o PR,** com o OK do Victor pela caixa.
- O corpo do PR, em `$K/pr-corpo.md`, é escrito depois da execução, com os números medidos, e vai à auditoria com o
  sha256 antes da caixa. Ele explica o porquê, e não tem arroba solta, nem e-mail, nem conta, nem rodapé de IA, nem
  `Co-Authored-By`.
- **O título do PR é a mensagem do merge** (o 305): "Publicações ganha o baixar pelo link: as fotos, os vídeos e os
  carrosséis de um post da conta, com o Copiar legenda". A caixa do PR mostra o título como a mensagem que vai ao
  merge.
- A conferência do Envio 1, de novo. Depois:

```bash
S="C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/4bf11f6d-ab16-48ee-aa75-d3e0142b749d/scratchpad"
cd "C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/ca0864ee-5d3e-4c4e-a6e6-268ec30df0af/scratchpad/b" || exit 1
gh pr create --base main --head baixar-pelo-link --title "Publicações ganha o baixar pelo link: as fotos, os vídeos e os carrosséis de um post da conta, com o Copiar legenda" --body-file "$S/baixar/pr-corpo.md"
```

**Envio 5: antes do merge.** O merge publica na produção (a `main` faz o deploy), então vale a ordem: a caixa do
Victor, a hora mandada à auditoria e o "pode" dela.
1. A conferência do Envio 1, de novo.
2. O commit provado é o que vai ao merge:

```bash
cd "C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/ca0864ee-5d3e-4c4e-a6e6-268ec30df0af/scratchpad/b" || exit 1
git rev-parse HEAD                                              # o commit provado
git ls-remote origin refs/heads/baixar-pelo-link | cut -f1      # o mesmo
gh pr view baixar-pelo-link --json headRefOid --jq .headRefOid  # o mesmo
```

   Se os três não forem o mesmo commit, pare.
3. **A caixa do merge**, com o essencial dentro: a mensagem do merge é o título do PR; o Victor confere, em
   github.com/settings/emails, que o "Keep my email addresses private" continua ligado (o 333); e **a primeira hora**
   (o 361): quem fica com a sessão aberta até a leitura de +50 minutos. Se o merge for perto do fim do dia, ele fica
   para o dia seguinte.
4. A hora mandada à auditoria.
5. **A linha de base, pela Vercel** (a regra do 308): o `list_deployments` de produção (o último READY, na `85a4bb0`,
   e nenhum build em andamento); o log do build desse deploy, para comparar com o do merge; e o `get_runtime_errors` e
   o `get_runtime_logs` com nível error/fatal, desde 30 min antes.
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
  promover de novo o deploy da `85a4bb0`. Isso grava na produção: só com a caixa do Victor, e quem promove é o Victor,
  ou o DEV com o "pode" da auditoria.

**Envio 8: a limpeza,** com o OK do Victor pela caixa, depois da primeira hora fechada. Um bloco só, que para no
primeiro desvio, sem `--force`, com o sha inteiro em cada trava (o 334), no molde das limpezas dos PRs do celular:
- as duas worktrees, a do ensaio (`$S/e`) e a da execução (a `b`), ambas com `node_modules` e `.next`: antes de cada
  `git worktree remove`, o maior caminho é medido, e acima de 259 caracteres a pasta é movida para um caminho mais
  curto (o 307);
- o ramo local `ensaio-baixar` (com `-D`, depois de conferir o sha dele, o da F4 do ensaio) e o `baixar-pelo-link`
  (com `-d`, porque está inteiro na `main`);
- o ramo `baixar-pelo-link` no remoto, depois de conferir o sha dele (o repositório tem
  `delete_branch_on_merge=false`);
- a `main` local avançada só por ff até o merge.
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

<!-- bloco: guarda-baixar.mjs -->
```js
// O baixar pelo link (docs/specs/2026-11-27-baixar-pelo-link.md): a guarda do diff. Só lê. Na cópia dada (a do ensaio
// ou a da execução), contra a 6cd295a (a spec, sobre a 85a4bb0), confere:
//   1. que só os caminhos previstos estão alterados ou novos;
//   2. nos seis arquivos que já existiam, o tamanho de cada troca, pelo `git diff --numstat` medido no ensaio (o ramo
//      ensaio-baixar, em 30/11): 29 postas e 0 tiradas no lib/ig.ts; 11 e 3 no app/publicar/page.tsx; 1 e 1 no
//      COMECE-AQUI.md; 1 e 0 no tests/paginas-sem-conta.test.ts; 9 e 0 no testes-integracao/paginas-sem-conta; e 10 e 0
//      no testes-integracao/agendados. Cada conferência só vale quando o arquivo dela já mudou;
//   3. que nenhum dos dois arquivos do lib do baixar importa o lib/bucket.ts direto, e que o -tela não importa nada:
//      o baixador é cliente, e o -tela não pode levar ao "server-only".
// Uso: node guarda-baixar.mjs <raiz-da-copia>   (sai com 0 se tudo está dentro; com 1 e o que está fora)
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const raiz = process.argv[2];
if (!raiz) {
  console.log("uso: node guarda-baixar.mjs <raiz-da-copia>");
  process.exit(1);
}
const BASE = "6cd295a2688a510c74a29b1005ba7daaeb6a7718";
const PREVISTOS = new Set([
  "docs/plans/2026-11-30-baixar-pelo-link.md",
  "lib/baixar-pelo-link.ts",
  "lib/baixar-pelo-link-tela.ts",
  "tests/baixar-pelo-link.test.ts",
  "lib/ig.ts",
  "app/publicar/baixar/actions.ts",
  "tests/baixar-pelo-link-acoes.test.ts",
  "app/publicar/baixar/baixador.tsx",
  "app/publicar/baixar/page.tsx",
  "testes-dom/baixador.dom.tsx",
  "tests/paginas-sem-conta.test.ts",
  "testes-integracao/paginas-sem-conta.integracao.ts",
  "app/publicar/page.tsx",
  "COMECE-AQUI.md",
  "testes-integracao/agendados.integracao.ts",
]);
const TAMANHOS = {
  "lib/ig.ts": "29 0",
  "app/publicar/page.tsx": "11 3",
  "COMECE-AQUI.md": "1 1",
  "tests/paginas-sem-conta.test.ts": "1 0",
  "testes-integracao/paginas-sem-conta.integracao.ts": "9 0",
  "testes-integracao/agendados.integracao.ts": "10 0",
};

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
  if (PREVISTOS.has(p)) console.log(`dentro: ${p}`);
  else acusar(`FORA DA SPEC: ${p}`);
}

// 2. O tamanho das trocas nos que já existiam, contra a base (o diff da árvore, com o que estiver commitado ou não).
for (const [p, esperado] of Object.entries(TAMANHOS)) {
  if (!mudados.includes(p)) continue;
  const medido = git("diff", "--no-renames", "--numstat", BASE, "--", p).trim().split("\t").slice(0, 2).join(" ");
  if (medido === esperado) console.log(`tamanho: ${p} ${medido}`);
  else acusar(`TAMANHO FORA: ${p} tem ${medido}, e o ensaio mediu ${esperado}`);
}

// 3. A cadeia de imports do lib do baixar. Lido o arquivo da cópia, com o CRLF trocado por LF.
const ler = (p) => readFileSync(join(raiz, p), "utf8").replace(/\r\n/g, "\n");
const imports = (p) => ler(p).split("\n").filter((l) => /^\s*import\s/.test(l));
if (existsSync(join(raiz, "lib/baixar-pelo-link-tela.ts"))) {
  const doTela = imports("lib/baixar-pelo-link-tela.ts");
  if (doTela.length) acusar(`O -TELA IMPORTA: ${doTela.join(" | ")}`);
  else console.log("imports do -tela: nenhum");
}
for (const p of ["lib/baixar-pelo-link.ts", "lib/baixar-pelo-link-tela.ts"]) {
  if (!existsSync(join(raiz, p))) continue;
  if (imports(p).some((l) => l.includes("@/lib/bucket"))) acusar(`${p} IMPORTA O lib/bucket.ts direto`);
}

process.exit(fora);
```

<!-- bloco: e2/aplicar-ig.mjs -->
```js
// O baixar pelo link, E2: as duas leituras novas em lib/ig.ts (docs/specs/2026-11-27-baixar-pelo-link.md, "O desenho
// do código"): `paginaDeMidiasParaProcurar` e `midiaParaBaixar`, logo depois da `getMediaById`, que não muda.
// Confere que a âncora (a `getMediaById` inteira, com o comentário) aparece uma vez só e que as duas funções ainda não
// existem; se algo não for o esperado, para sem gravar nada. Mantém o fim de linha que o arquivo já tem.
// Uso: node aplicar-ig.mjs <raiz-da-copia>
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const [raiz] = process.argv.slice(2);
if (!raiz) {
  console.log("uso: node aplicar-ig.mjs <raiz-da-copia>");
  process.exit(1);
}
const parar = (motivo) => {
  console.log(`PARADO, NADA GRAVADO: ${motivo}`);
  process.exit(1);
};
const arquivo = join(raiz, "lib/ig.ts");
const original = readFileSync(arquivo, "utf8");
const fim = original.includes("\r\n") ? "\r\n" : "\n";
const texto = original.replace(/\r\n/g, "\n");
if (texto.includes("\r")) parar("o lib/ig.ts tem fim de linha misturado");

const ANCORA = [
  "// Um post específico, pelo id. Serve para o comentário que veio de um post",
  "// antigo, fora da janela que getMedia() devolve.",
  "export async function getMediaById(mediaId: string, token: string): Promise<Json> {",
  "  return graphFetch(",
  "    `/${mediaId}?fields=id,media_type,media_url,thumbnail_url,caption,permalink&access_token=${encodeURIComponent(token)}`",
  "  );",
  "}",
  "",
].join("\n");

const BLOCO = [
  "",
  "// O BAIXAR PELO LINK (docs/specs/2026-11-27-baixar-pelo-link.md): uma página da lista da conta, só com os três",
  "// campos que a procura compara, para a página ser leve. O `after` volta só quando a resposta traz `paging.next`:",
  "// sem ele, a lista acabou. O 100 é o `POSTS_POR_PAGINA` de lib/baixar-pelo-link.ts, e o teste das actions",
  "// (tests/baixar-pelo-link-acoes.test.ts) confere que os dois são iguais.",
  "export async function paginaDeMidiasParaProcurar(",
  "  igUserId: string,",
  "  token: string,",
  "  after?: string | null",
  "): Promise<{ itens: Json[]; after: string | null }> {",
  '  const depois = after ? `&after=${encodeURIComponent(after)}` : "";',
  "  const json = await graphFetch(",
  "    `/${igUserId}/media?fields=id,shortcode,permalink&limit=100${depois}&access_token=${encodeURIComponent(token)}`",
  "  );",
  "  const paging = json.paging as { next?: unknown; cursors?: { after?: unknown } } | undefined;",
  "  const cursor = paging?.cursors?.after;",
  "  return {",
  "    itens: (json.data as Json[]) ?? [],",
  '    after: paging?.next && typeof cursor === "string" ? cursor : null,',
  "  };",
  "}",
  "",
  "// O post inteiro para baixar: o arquivo, a capa, a legenda e os filhos do carrossel. É relido a cada clique de",
  '// "Baixar", e não guardado: quanto tempo o endereço do CDN dura não foi medido.',
  "export async function midiaParaBaixar(mediaId: string, token: string): Promise<Json> {",
  "  return graphFetch(",
  "    `/${mediaId}?fields=id,media_type,media_product_type,media_url,thumbnail_url,caption,permalink,shortcode,children{id,media_type,media_url,thumbnail_url}&access_token=${encodeURIComponent(token)}`",
  "  );",
  "}",
  "",
].join("\n");

const vezes = texto.split(ANCORA).length - 1;
if (vezes !== 1) parar(`a âncora (a getMediaById) aparece ${vezes} vezes, e não 1`);
for (const nome of ["paginaDeMidiasParaProcurar", "midiaParaBaixar"]) {
  if (texto.includes(nome)) parar(`${nome} já existe no lib/ig.ts`);
}
// A troca por função, e não por texto: o texto da troca tem "$" (as template strings), e o `replace` leria
// "$&" e os outros como padrões.
const novo = texto.replace(ANCORA, () => ANCORA + BLOCO);
const linhas = (t) => t.split("\n").length - 1;
writeFileSync(arquivo, fim === "\r\n" ? novo.replace(/\n/g, "\r\n") : novo);
console.log(
  `GRAVADO: as duas leituras, depois da getMediaById (${linhas(texto)} -> ${linhas(novo)} linhas, fim de linha ${fim === "\r\n" ? "CRLF" : "LF"})`
);
```

<!-- bloco: e3/aplicar-paginas-sem-conta.mjs -->
```js
// O baixar pelo link, E3, o achado 388: a página nova (app/publicar/baixar/page.tsx) entra nas duas provas de "página
// sem conta", que usam listas fechadas e não a pegariam sozinhas:
//   1. tests/paginas-sem-conta.test.ts: o caminho entra no `PAGINAS`, logo depois do app/publicar/novo/page.tsx;
//   2. testes-integracao/paginas-sem-conta.integracao.ts: uma entrada no molde da do Novo post, logo depois dela.
// Confere cada âncora (uma vez só) e que a página nova ainda não está em nenhuma das duas; se algo não for o esperado,
// para sem gravar NENHUM dos dois. Mantém o fim de linha que cada arquivo já tem.
// Uso: node aplicar-paginas-sem-conta.mjs <raiz-da-copia>
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const [raiz] = process.argv.slice(2);
if (!raiz) {
  console.log("uso: node aplicar-paginas-sem-conta.mjs <raiz-da-copia>");
  process.exit(1);
}
const parar = (motivo) => {
  console.log(`PARADO, NADA GRAVADO: ${motivo}`);
  process.exit(1);
};

const TROCAS = [
  {
    arquivo: "tests/paginas-sem-conta.test.ts",
    ancora: ['  "app/publicar/novo/page.tsx",', ""].join("\n"),
    novo: ['  "app/publicar/baixar/page.tsx",', ""].join("\n"),
    marca: "app/publicar/baixar/page.tsx",
  },
  {
    arquivo: "testes-integracao/paginas-sem-conta.integracao.ts",
    ancora: [
      "  {",
      "    // O teto do bucket é perguntado aqui, e falha sem a SUPABASE_URL, antes de qualquer pedido: a página já",
      "    // segura essa falha (app/publicar/novo/page.tsx).",
      '    nome: "o Novo post",',
      '    rota: "/publicar/novo",',
      '    abrir: async () => (await import("@/app/publicar/novo/page")).default({ searchParams: Promise.resolve({}) }),',
      '    deHoje: ["Nenhuma conta selecionada.", "Conecte uma conta do Instagram em Configuração para publicar pelo painel."],',
      "    vezes: 1,",
      "  },",
      "",
    ].join("\n"),
    novo: [
      "  {",
      "    // O BAIXAR PELO LINK (docs/specs/2026-11-27-baixar-pelo-link.md, o achado 388): sem conta, a página mostra o",
      "    // `textoSemConta`, como o Novo post. Com conta, o corpo é o `<Baixador>`, que o `textoDaArvore` não abre.",
      '    nome: "o Baixar pelo link",',
      '    rota: "/publicar/baixar",',
      '    abrir: async () => (await import("@/app/publicar/baixar/page")).default(),',
      '    deHoje: ["Nenhuma conta selecionada.", "Conecte uma conta do Instagram em Configuração para baixar os posts dela."],',
      "    vezes: 1,",
      "  },",
      "",
    ].join("\n"),
    marca: "/publicar/baixar",
  },
];

const lidos = TROCAS.map((t) => {
  const original = readFileSync(join(raiz, t.arquivo), "utf8");
  const fim = original.includes("\r\n") ? "\r\n" : "\n";
  const texto = original.replace(/\r\n/g, "\n");
  if (texto.includes("\r")) parar(`${t.arquivo} tem fim de linha misturado`);
  const vezes = texto.split(t.ancora).length - 1;
  if (vezes !== 1) parar(`a âncora de ${t.arquivo} aparece ${vezes} vezes, e não 1`);
  if (texto.includes(t.marca)) parar(`${t.arquivo} já tem a página nova`);
  // A troca por função, e não por texto: assim nenhum "$" do texto novo é lido como padrão do `replace`.
  return { ...t, fim, texto, depois: texto.replace(t.ancora, () => t.ancora + t.novo) };
});

const linhas = (t) => t.split("\n").length - 1;
for (const l of lidos) {
  writeFileSync(join(raiz, l.arquivo), l.fim === "\r\n" ? l.depois.replace(/\n/g, "\r\n") : l.depois);
  console.log(
    `GRAVADO: ${l.arquivo} (${linhas(l.texto)} -> ${linhas(l.depois)} linhas, fim de linha ${l.fim === "\r\n" ? "CRLF" : "LF"})`
  );
}
```

<!-- bloco: e4/aplicar-e4.mjs -->
```js
// O baixar pelo link, E4: o botão em Publicações (docs/specs/2026-11-27-baixar-pelo-link.md, "app/publicar/page.tsx" e
// "O PR"). Dois modos:
// - "teste": o caso de integração em testes-integracao/agendados.integracao.ts, logo depois do caso "a lista mostra
//   so a conta selecionada", que lê a mesma tela pela mesma função (`arvoreDosAgendados`). Ele vem antes do código,
//   para o vermelho;
// - "codigo": o `btnSecondary` no import e o botão "Baixar pelo link" ao lado do "Criar post", em app/publicar/page.tsx,
//   e a linha de Publicações da tabela da seção 2 do COMECE-AQUI.md (a :31). A data da :5 e a seção 7 não mudam (o
//   achado 323).
// Confere cada âncora (uma vez só) e que a troca ainda não foi feita; se algo não for o esperado, para sem gravar
// NENHUM arquivo do modo. Mantém o fim de linha que cada arquivo já tem.
// Uso: node aplicar-e4.mjs <raiz-da-copia> <teste|codigo>
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const [raiz, modo] = process.argv.slice(2);
if (!raiz || !["teste", "codigo"].includes(modo)) {
  console.log("uso: node aplicar-e4.mjs <raiz-da-copia> <teste|codigo>");
  process.exit(1);
}
const parar = (motivo) => {
  console.log(`PARADO, NADA GRAVADO: ${motivo}`);
  process.exit(1);
};
const juntar = (...linhas) => linhas.join("\n");

const TESTE = [
  {
    arquivo: "testes-integracao/agendados.integracao.ts",
    ancora: juntar("    expect(arvore).toContain(jaEnviado);", "  });", ""),
    troca: juntar(
      "    expect(arvore).toContain(jaEnviado);",
      "  });",
      "",
      "  // O BAIXAR PELO LINK (docs/specs/2026-11-27-baixar-pelo-link.md): o cabeçalho de Publicações leva à página nova,",
      '  // num botão ao lado do "Criar post". O menu lateral não ganha item (a spec, e o achado 386).',
      '  test("o cabeçalho de Publicações leva ao Baixar pelo link, ao lado do Criar post", async () => {',
      '    const linhas = (await arvoreDosAgendados()).split("\\n");',
      '    expect(linhas).toContain("href=/publicar/baixar");',
      '    expect(linhas).toContain("Baixar pelo link");',
      '    expect(linhas).toContain("href=/publicar/novo");',
      '    expect(linhas.indexOf("href=/publicar/baixar")).toBeLessThan(linhas.indexOf("href=/publicar/novo"));',
      "  });",
      ""
    ),
    marca: "href=/publicar/baixar",
  },
];

const CODIGO = [
  {
    arquivo: "app/publicar/page.tsx",
    ancora: juntar("  btnPrimary,", ""),
    troca: juntar("  btnPrimary,", "  btnSecondary,", ""),
    marca: "btnSecondary",
  },
  {
    arquivo: "app/publicar/page.tsx",
    ancora: juntar(
      '        <Link href="/publicar/novo" className={btnPrimary}>',
      "          Criar post",
      "        </Link>",
      "      </div>",
      ""
    ),
    troca: juntar(
      "        {/* O BAIXAR PELO LINK mora dentro de Publicações, e não no menu lateral, que já não rola numa janela",
      "            baixa (o achado 386). O cabeçalho já quebra a linha no celular (`flex-wrap`). */}",
      '        <div className="flex flex-wrap gap-2">',
      '          <Link href="/publicar/baixar" className={btnSecondary}>',
      "            Baixar pelo link",
      "          </Link>",
      '          <Link href="/publicar/novo" className={btnPrimary}>',
      "            Criar post",
      "          </Link>",
      "        </div>",
      "      </div>",
      ""
    ),
    marca: "/publicar/baixar",
  },
  {
    arquivo: "COMECE-AQUI.md",
    ancora: juntar(
      "| **Publicações** (`/publicar`) | Compor e agendar posts: imagem, carrossel, reels e story no Instagram; texto, imagem, carrossel (como PDF) e vídeo no LinkedIn. Um post pode sair só numa rede ou nas duas. |",
      ""
    ),
    troca: juntar(
      "| **Publicações** (`/publicar`) | Compor e agendar posts: imagem, carrossel, reels e story no Instagram; texto, imagem, carrossel (como PDF) e vídeo no LinkedIn. Um post pode sair só numa rede ou nas duas. E baixar as fotos e os vídeos de um post da conta pelo link. |",
      ""
    ),
    marca: "baixar as fotos e os vídeos de um post da conta pelo link",
  },
];

// Lê cada arquivo uma vez só, aplica as trocas dele em ordem e só grava depois de todas as conferências passarem.
const trocas = modo === "teste" ? TESTE : CODIGO;
const arquivos = new Map();
for (const t of trocas) {
  if (!arquivos.has(t.arquivo)) {
    const original = readFileSync(join(raiz, t.arquivo), "utf8");
    const fim = original.includes("\r\n") ? "\r\n" : "\n";
    const texto = original.replace(/\r\n/g, "\n");
    if (texto.includes("\r")) parar(`${t.arquivo} tem fim de linha misturado`);
    arquivos.set(t.arquivo, { fim, antes: texto, texto });
  }
  const a = arquivos.get(t.arquivo);
  if (a.antes.includes(t.marca)) parar(`${t.arquivo} já tem "${t.marca}"`);
  const vezes = a.texto.split(t.ancora).length - 1;
  if (vezes !== 1) parar(`uma âncora de ${t.arquivo} aparece ${vezes} vezes, e não 1`);
  // A troca por função, e não por texto: assim nenhum "$" do texto novo é lido como padrão do `replace`.
  a.texto = a.texto.replace(t.ancora, () => t.troca);
}
const linhas = (t) => t.split("\n").length - 1;
for (const [arquivo, a] of arquivos) {
  writeFileSync(join(raiz, arquivo), a.fim === "\r\n" ? a.texto.replace(/\n/g, "\r\n") : a.texto);
  console.log(`GRAVADO (${modo}): ${arquivo} (${linhas(a.antes)} -> ${linhas(a.texto)} linhas, fim de linha ${a.fim === "\r\n" ? "CRLF" : "LF"})`);
}
```

<!-- bloco: e5/mutar-baixar.mjs -->
```js
// O baixar pelo link: as mutações (docs/specs/2026-11-27-baixar-pelo-link.md, "Os testes"). Cada mutação estraga UMA
// proteção, roda o teste que deveria pegá-la e mostra QUAIS casos caíram. Uma mutação que não derruba nenhum caso é um
// teste que não mede nada.
//
// As 8 da spec (:224-232):
//   1. tirar o teto;  2. tirar o prazo;  3. tirar a comparação pelo permalink;  4. tirar a regra do host;
//   5. mostrar o "Copiar legenda" com legenda null;  6. aceitar um mediaId com letras;  7. trocar o _03 por _3;
//   8. tirar a saída do link quando o fetch falha.
// E as que o ensaio acrescentou, com a auditoria:
//   9. trocar o token da conta escolhida por um literal (a promessa da spec, :142-143);
//  10. o "ver tudo" de volta à regra das 150 letras (o achado 392);
//  11. tirar o textoSemConta da página nova (o achado 388);
//  12. tirar o botão "Baixar pelo link" de Publicações (o caso de integração do E4; pede o banco de teste);
//  13. seguir o cursor sem o paging.next (a regra do after, lib/ig.ts);
//  14. a action passar à procura um relógio parado (a ligação do prazo na action).
//
// A VOLTA NÃO É PELO `git checkout --`: os arquivos novos estão em LF na cópia, e o checkout os reescreveria em CRLF
// (core.autocrlf=true), com outro sha. A volta grava os MESMOS bytes lidos antes, e confere o sha e a árvore limpa.
//
// GRAVA na cópia dada, um arquivo por vez, e o desfaz em seguida. Para se a árvore não estiver limpa no começo, se um
// trecho não aparecer exatamente uma vez, se a 12 for rodar sem a DATABASE_URL_TESTES do banco de teste, ou se a árvore
// não voltar limpa depois de cada mutação.
// Uso: node mutar-baixar.mjs <raiz-da-copia>
import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const raiz = process.argv[2];
if (!raiz) {
  console.log("uso: node mutar-baixar.mjs <raiz-da-copia>");
  process.exit(1);
}
const git = (...args) => execFileSync("git", args, { cwd: raiz, encoding: "utf8" });
const parar = (motivo) => {
  console.log(`PARADO: ${motivo}`);
  process.exit(1);
};
if (git("status", "--porcelain", "-uall").trim()) parar("a árvore não está limpa no começo");

const BANCO_DE_TESTE = "postgresql://postgres:postgres@127.0.0.1:5434/metodochat_testes";

const LIB = { config: null, testes: ["tests/baixar-pelo-link.test.ts"] };
const ACOES = { config: null, testes: ["tests/baixar-pelo-link-acoes.test.ts"] };
const TELA = { config: "vitest.dom.config.ts", testes: ["testes-dom/baixador.dom.tsx"] };
const PAGINAS = { config: null, testes: ["tests/paginas-sem-conta.test.ts"] };
const INTEGRACAO = { config: "vitest.integracao.config.ts", testes: ["testes-integracao/agendados.integracao.ts"] };

const L = "lib/baixar-pelo-link.ts";
const LT = "lib/baixar-pelo-link-tela.ts";
const A = "app/publicar/baixar/actions.ts";
const BX = "app/publicar/baixar/baixador.tsx";

const MUTACOES = [
  {
    nome: "1. tirar o teto",
    arquivo: L,
    trocas: [["  for (let pagina = 0; pagina < TETO_DE_PAGINAS; pagina++) {\n", "  for (let pagina = 0; ; pagina++) {\n"]],
    ...LIB,
  },
  {
    nome: "2. tirar o prazo",
    arquivo: L,
    trocas: [['    if (agora() - inicio >= PRAZO_DA_PROCURA_MS) return { achado: false, motivo: "prazo", vistos };\n', ""]],
    ...LIB,
  },
  {
    nome: "3. tirar a comparação pelo permalink",
    arquivo: L,
    trocas: [
      [
        "      if (item.shortcode === codigo || codigoDoPermalink(item.permalink) === codigo) {\n",
        "      if (item.shortcode === codigo) {\n",
      ],
    ],
    ...LIB,
  },
  {
    nome: "4. tirar a regra do host",
    arquivo: L,
    trocas: [["  return bruto !== null && urlDeFotoAceita(bruto) ? bruto : null;\n", "  return bruto;\n"]],
    ...LIB,
  },
  {
    // A legenda null passa pela guarda, e a conta das linhas recebe "" para a tela não quebrar: o que se mede é o
    // botão aparecer, e não um erro de renderização.
    nome: "5. mostrar o Copiar legenda com legenda null",
    arquivo: BX,
    trocas: [
      ["{alvo.post.legenda !== null && (", "{alvo.post.legenda !== undefined && ("],
      ["linhasDaLegenda(alvo.post.legenda) > 3", 'linhasDaLegenda(alvo.post.legenda ?? "") > 3'],
    ],
    ...TELA,
  },
  {
    nome: "6. aceitar um mediaId com letras",
    arquivo: A,
    trocas: [["!/^\\d+$/.test(mediaId)", "!/^\\w+$/.test(mediaId)"]],
    ...ACOES,
  },
  {
    nome: "7. trocar o _03 por _3",
    arquivo: LT,
    trocas: [['String(n).padStart(2, "0")', "String(n)"]],
    ...LIB,
  },
  {
    nome: "8. tirar a saída do link quando o fetch falha",
    arquivo: BX,
    trocas: [['    marcar(n, salvou ? null : { tipo: "falhou", url });\n', "    marcar(n, null);\n"]],
    ...TELA,
  },
  {
    nome: "9. trocar o token da conta escolhida por um literal",
    arquivo: A,
    trocas: [
      [
        "paginaDeMidiasParaProcurar(conta.ig_user_id, conta.access_token, after)",
        'paginaDeMidiasParaProcurar(conta.ig_user_id, "token-literal", after)',
      ],
    ],
    ...ACOES,
  },
  {
    nome: "10. o ver tudo de volta à regra das 150 letras",
    arquivo: BX,
    trocas: [["linhasDaLegenda(alvo.post.legenda) > 3", "alvo.post.legenda.length > 150"]],
    ...TELA,
  },
  {
    nome: "11. tirar o textoSemConta da página nova",
    arquivo: "app/publicar/baixar/page.tsx",
    trocas: [
      [
        'textoSemConta(administrador, "Conecte uma conta do Instagram em Configuração para baixar os posts dela.")',
        '"Conecte uma conta do Instagram em Configuração para baixar os posts dela."',
      ],
    ],
    ...PAGINAS,
  },
  {
    nome: "12. tirar o botão Baixar pelo link de Publicações",
    arquivo: "app/publicar/page.tsx",
    trocas: [['          <Link href="/publicar/baixar" className={btnSecondary}>\n            Baixar pelo link\n          </Link>\n', ""]],
    ...INTEGRACAO,
  },
  {
    nome: "13. seguir o cursor sem o paging.next",
    arquivo: "lib/ig.ts",
    trocas: [
      [
        '    after: paging?.next && typeof cursor === "string" ? cursor : null,\n',
        '    after: typeof cursor === "string" ? cursor : null,\n',
      ],
    ],
    ...ACOES,
  },
  {
    nome: "14. a action passar à procura um relógio parado",
    arquivo: A,
    trocas: [["      Date.now,\n", "      () => inicio,\n"]],
    ...ACOES,
  },
];

const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");

function vitest({ config, testes }) {
  if (config === "vitest.integracao.config.ts" && process.env.DATABASE_URL_TESTES !== BANCO_DE_TESTE) {
    parar("a mutação de integração pede a DATABASE_URL_TESTES apontando para o banco de teste (COMECE-AQUI.md:112-117)");
  }
  return spawnSync(
    process.execPath,
    ["node_modules/vitest/vitest.mjs", "run", ...(config ? ["--config", config] : []), ...testes],
    { cwd: raiz, encoding: "utf8", env: process.env, maxBuffer: 64 * 1024 * 1024 }
  );
}

let semQueda = 0;
for (const m of MUTACOES) {
  console.log(`== ${m.nome} (${m.arquivo})`);
  const caminho = join(raiz, m.arquivo);
  const bytesAntes = readFileSync(caminho);
  const shaAntes = sha(bytesAntes);
  const original = bytesAntes.toString("utf8");
  const fim = original.includes("\r\n") ? "\r\n" : "\n";
  let texto = original.replace(/\r\n/g, "\n");
  for (const [antes, depois] of m.trocas) {
    const vezes = texto.split(antes).length - 1;
    if (vezes !== 1) parar(`${m.arquivo}: um trecho da mutação aparece ${vezes} vezes, e não 1`);
    // A troca é por função, e não por texto: num texto de troca, o `$` tem sentido especial para o `replace`.
    texto = texto.replace(antes, () => depois);
  }
  writeFileSync(caminho, fim === "\r\n" ? texto.replace(/\n/g, "\r\n") : texto);
  const r = vitest(m);
  const saida = `${r.stdout}\n${r.stderr}`;
  const caidos = [...new Set(saida.split("\n").filter((l) => /^\s*FAIL\s/.test(l)).map((l) => l.trim()))];
  const placar = saida.split("\n").filter((l) => /^\s*Tests\s/.test(l)).map((l) => l.trim());
  console.log(`vitest: ${r.status}; ${placar.join(" | ") || "(sem placar)"}`);
  for (const c of caidos.slice(0, 12)) console.log(`  ${c}`);
  if (r.status === 0 || caidos.length === 0) {
    console.log("  NENHUM CASO CAIU: o teste não mede esta proteção");
    semQueda++;
  }
  writeFileSync(caminho, bytesAntes);
  const shaDepois = sha(readFileSync(caminho));
  if (shaDepois !== shaAntes) parar(`${m.arquivo} não voltou com o mesmo sha depois da mutação ${m.nome}`);
  if (git("status", "--porcelain", "-uall").trim()) parar(`a árvore não voltou limpa depois da mutação ${m.nome}`);
  console.log(`  desfeita; ${m.arquivo} de volta no sha ${shaDepois.slice(0, 12)}; árvore limpa`);
}

console.log("== os mesmos testes, na árvore limpa");
let falhaNoFim = 0;
for (const grupo of [LIB, ACOES, TELA, PAGINAS, INTEGRACAO]) {
  const r = vitest(grupo);
  const placar = `${r.stdout}\n${r.stderr}`.split("\n").filter((l) => /^\s*(Test Files|Tests)\s/.test(l)).map((l) => l.trim());
  console.log(`vitest ${grupo.testes.join(" ")}: ${r.status}; ${placar.join(" | ")}`);
  if (r.status) falhaNoFim++;
}
console.log(`FIM: ${MUTACOES.length - semQueda} de ${MUTACOES.length} mutações caíram.`);
process.exit(semQueda || falhaNoFim ? 1 : 0);
```

## Apêndice B: as mutações do ensaio

Rodadas na cópia do ensaio, no ramo `ensaio-baixar`, sobre a `2907a15` commitada e limpa, com o banco de teste de pé
e o "pode" da auditoria. A saída:

```text
== 1. tirar o teto (lib/baixar-pelo-link.ts)
vitest: 1; Tests  1 failed | 52 passed (53)
  FAIL  tests/baixar-pelo-link.test.ts > procurarNasPaginas > o teto: dez páginas, e o 11º pedido nunca sai
  desfeita; lib/baixar-pelo-link.ts de volta no sha d57b75acc7b1; árvore limpa
== 2. tirar o prazo (lib/baixar-pelo-link.ts)
vitest: 1; Tests  2 failed | 51 passed (53)
  FAIL  tests/baixar-pelo-link.test.ts > procurarNasPaginas > o prazo: com páginas de 15 s, a 4ª não começa, porque os 40 s passaram
  FAIL  tests/baixar-pelo-link.test.ts > procurarNasPaginas > o prazo conta do início da action, e não do começo da procura
  desfeita; lib/baixar-pelo-link.ts de volta no sha d57b75acc7b1; árvore limpa
== 3. tirar a comparação pelo permalink (lib/baixar-pelo-link.ts)
vitest: 1; Tests  1 failed | 52 passed (53)
  FAIL  tests/baixar-pelo-link.test.ts > procurarNasPaginas > acha pelo código do permalink quando o shortcode não vem
  desfeita; lib/baixar-pelo-link.ts de volta no sha d57b75acc7b1; árvore limpa
== 4. tirar a regra do host (lib/baixar-pelo-link.ts)
vitest: 1; Tests  1 failed | 52 passed (53)
  FAIL  tests/baixar-pelo-link.test.ts > postParaBaixar > um endereço fora da Meta vira null, no arquivo e na capa
  desfeita; lib/baixar-pelo-link.ts de volta no sha d57b75acc7b1; árvore limpa
== 5. mostrar o Copiar legenda com legenda null (app/publicar/baixar/baixador.tsx)
vitest: 1; Tests  1 failed | 13 passed (14)
  FAIL  testes-dom/baixador.dom.tsx > o que a tela mostra do post > sem legenda, a caixa e o Copiar legenda somem
  desfeita; app/publicar/baixar/baixador.tsx de volta no sha 2d0c68289993; árvore limpa
== 6. aceitar um mediaId com letras (app/publicar/baixar/actions.ts)
vitest: 1; Tests  1 failed | 14 passed (15)
  FAIL  tests/baixar-pelo-link-acoes.test.ts > enderecosDoPost > o mediaId que não é só dígitos é recusado sem chamar o Instagram
  desfeita; app/publicar/baixar/actions.ts de volta no sha d007d649e12e; árvore limpa
== 7. trocar o _03 por _3 (lib/baixar-pelo-link-tela.ts)
vitest: 1; Tests  2 failed | 51 passed (53)
  FAIL  tests/baixar-pelo-link.test.ts > nomeDoArquivo > num carrossel, o número tem dois dígitos, para a ordem se manter na pasta
  FAIL  tests/baixar-pelo-link.test.ts > nomeDoArquivo > sem o tipo do blob, ou com um desconhecido, a extensão sai do tipo do item
  desfeita; lib/baixar-pelo-link-tela.ts de volta no sha febc2711c515; árvore limpa
== 8. tirar a saída do link quando o fetch falha (app/publicar/baixar/baixador.tsx)
vitest: 1; Tests  1 failed | 13 passed (14)
  FAIL  testes-dom/baixador.dom.tsx > o download > quando o fetch falha, o botão vira o link Abrir o arquivo numa aba, para o endereço de agora
  desfeita; app/publicar/baixar/baixador.tsx de volta no sha 2d0c68289993; árvore limpa
== 9. trocar o token da conta escolhida por um literal (app/publicar/baixar/actions.ts)
vitest: 1; Tests  1 failed | 14 passed (15)
  FAIL  tests/baixar-pelo-link-acoes.test.ts > o token é o da conta escolhida, e não o de outra > todos os pedidos das duas actions levam o token da conta escolhida, e a lista é a dela
  desfeita; app/publicar/baixar/actions.ts de volta no sha d007d649e12e; árvore limpa
== 10. o ver tudo de volta à regra das 150 letras (app/publicar/baixar/baixador.tsx)
vitest: 1; Tests  1 failed | 13 passed (14)
  FAIL  testes-dom/baixador.dom.tsx > a legenda recolhida e o ver tudo (o achado 392) > uma legenda de 140 letras, que passa das três linhas no celular, tem o ver tudo, e ele abre e fecha
  desfeita; app/publicar/baixar/baixador.tsx de volta no sha 2d0c68289993; árvore limpa
== 11. tirar o textoSemConta da página nova (app/publicar/baixar/page.tsx)
vitest: 1; Tests  3 failed | 23 passed (26)
  FAIL  tests/paginas-sem-conta.test.ts > as páginas sem conta decidem pelo papel > app/publicar/baixar/page.tsx tem o convite de hoje, e ele está todo no ramo do administrador
  FAIL  tests/paginas-sem-conta.test.ts > as páginas sem conta decidem pelo papel > app/publicar/baixar/page.tsx usa a frase do comum
  FAIL  tests/paginas-sem-conta.test.ts > as páginas sem conta decidem pelo papel > nenhum arquivo de tela de app/ tem o convite fora do ramo do administrador
  desfeita; app/publicar/baixar/page.tsx de volta no sha 8bca8560b4d4; árvore limpa
== 12. tirar o botão Baixar pelo link de Publicações (app/publicar/page.tsx)
vitest: 1; Tests  1 failed | 32 passed (33)
  FAIL  testes-integracao/agendados.integracao.ts > com a conta selecionada pelo tombo declarado (a primeira do schema) > o cabeçalho de Publicações leva ao Baixar pelo link, ao lado do Criar post
  desfeita; app/publicar/page.tsx de volta no sha 0d11813df62f; árvore limpa
== 13. seguir o cursor sem o paging.next (lib/ig.ts)
vitest: 1; Tests  1 failed | 14 passed (15)
  FAIL  tests/baixar-pelo-link-acoes.test.ts > procurarPost > o fim da lista sem next: para ali, e diz quantos posts a conta tem
  desfeita; lib/ig.ts de volta no sha 314042978be4; árvore limpa
== 14. a action passar à procura um relógio parado (app/publicar/baixar/actions.ts)
vitest: 1; Tests  1 failed | 14 passed (15)
  FAIL  tests/baixar-pelo-link-acoes.test.ts > procurarPost > o prazo: com páginas de 15 s, a 4ª não começa, e a frase diz quantos foram olhados
  desfeita; app/publicar/baixar/actions.ts de volta no sha d007d649e12e; árvore limpa
== os mesmos testes, na árvore limpa
vitest tests/baixar-pelo-link.test.ts: 0; Test Files  1 passed (1) | Tests  53 passed (53)
vitest tests/baixar-pelo-link-acoes.test.ts: 0; Test Files  1 passed (1) | Tests  15 passed (15)
vitest testes-dom/baixador.dom.tsx: 0; Test Files  1 passed (1) | Tests  14 passed (14)
vitest tests/paginas-sem-conta.test.ts: 0; Test Files  1 passed (1) | Tests  26 passed (26)
vitest testes-integracao/agendados.integracao.ts: 0; Test Files  1 passed (1) | Tests  33 passed (33)
FIM: 14 de 14 mutações caíram.
```
