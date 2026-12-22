# A Parte 1 do YouTube, as páginas abertas: o plano

> **Para quem executa:** o plano anda fase por fase, com o vermelho antes do verde, e cada bloco de comandos só roda
> com o "pode" da auditoria. Os passos usam caixas (`- [ ]`) para o acompanhamento.

**Objetivo:** o painel ganha a página inicial aberta (`/sobre`) e os termos de uso (`/termos`), e a política de
privacidade e a exclusão de dados ganham o trecho do YouTube; a política ganha também a seção dos cookies. Os textos são
os que a auditoria aprovou e a leitura jurídica leu em 21/12/2026, sem mudança. Nenhum código do YouTube entra aqui.

**Arquitetura:** duas páginas novas, do mesmo molde da `/privacidade` (um `<article>` com o texto, sem componente filho),
e a versão dos termos num arquivo próprio (`lib/termos.ts`), que a Parte 2 vai gravar no aceite do convite. As duas
abrem sem a sessão por duas listas que já existem: a `PUBLIC_PREFIXES` do `proxy.ts` (o porteiro) e a `PUBLIC_PATHS` do
`app/app-shell.tsx` (a casca sem o menu). O texto aprovado mora num arquivo de teste
(`testes-integracao/textos-das-paginas-abertas.json`), e a integração confere cada página inteira contra ele.

**Pilha:** Next.js 16.4.6 e Vitest 4.1.12, as do lock (os puros, a tela em jsdom e a integração no container
`postgres:17.6-alpine`). As páginas seguem o molde das duas páginas abertas de hoje; antes de escrever código de página,
o guia do Next na cópia (`node_modules/next/dist/docs/`) é a referência (AGENTS.md).

**Nascido em:** 21/12/2026, sobre o ramo LOCAL `youtube`, em `f426faae5a0962d0fa255a5bd336c803fe7c8ecc` (o commit da
spec, sem push). A spec é a `docs/specs/2026-12-17-youtube.md` (a v4, 526 linhas), §1 e "A ordem da entrega".

**O que o Victor decidiu, em 21/12** (horas em UTC, do registro da conversa do DEV, a 4a2948e7):
- pela caixa, "Spec": "Aprovo (Recomendado)", e "Página": "Uma página nova, /sobre (Recomendado)";
- pela caixa, "Tarefa": "Os textos (Recomendado)";
- pela caixa dos textos: "Empresa": "A leitura jurídica decide (Recomendado)"; "Contato": "O mesmo de hoje
  (Recomendado)"; "YouTube": "Como \"em breve\" (Recomendado)";
- em texto, às 14:42:09 (:813), depois da leitura jurídica: "Pode aceitar tudo, a leitura juridica já leu". Os textos
  ficam como estão, com os três pontos de atenção: os terceiros "fora os serviços que guardam e rodam o painel", a
  seção dos cookies para a política inteira, e os termos sem o nome e o documento da empresa;
- pela caixa, às 15:02:41 (:968), "Próximo": "O código da Parte 1 (Recomendado)".

**A ordem deste plano** (COMECE-AQUI.md:146-158). A mudança toca o porteiro (`proxy.ts`), e por isso nenhuma etapa do
ciclo é pulada. Este documento nasceu como o plano do ENSAIO: a v1.1 (`886ec7ca…`) trouxe os roteiros, a cópia do
ensaio e as três fases, com o código escrito por inteiro; a v2 (`a2edfa09…`) trouxe as mutações, a guarda v2 e o
estado final. As duas estão em `youtube-2112/parte1/antes/`, e o ensaio delas rodou inteiro em 21/12 (veja "O ensaio,
medido"). ESTA É A v3.1 (a v3, `011ab18a…`, guardada em `antes/`, com os achados 816 a 819), a versão final, para a
EXECUÇÃO: a cópia `ytx`, no ramo `youtube-parte1`, saído da `f426faa`;
as três fases com os blocos de código do ensaio, sem uma letra mudada, e cada commit conferido pela árvore e pelo
patch-id do ensaio na mesma linha; a data da Versão 1; a integração inteira, o verify e o banco parado; o plano num
commit próprio; a caixa do Victor, o envio e a limpeza. A auditoria a aplica do zero, com o ramo e a cópia com nomes
dela, e compara as árvores e os patch-ids; só então a caixa do "Li, pode executar" vai ao Victor. Uma mensagem dele fora dessa caixa não conta como a
aprovação.

**O ensaio (21/12):** feito na cópia `yt`, no ramo `ensaio-youtube-1`, saído da `f426faa`, com o `npm ci` e o
`.env.local` vazio, bloco a bloco, com o "pode" da auditoria. Os três commits do ensaio, que a execução tem de repetir
(o mesmo conteúdo dá a mesma árvore, e o mesmo diff dá o mesmo patch-id; o sha do commit muda com a hora):

| Fase | Commit no ensaio | Árvore | patch-id | Tamanho |
|---|---|---|---|---|
| F1 | `d93dac91e7c8ca18cb64513e6f151fad6ab424b3` | `1d65e2b5192c14e0981935ae5f066277856b9420` | `d7dc5c0b68b32f302cbaafb7bee1c5371826fb0b` | 4 arquivos, +82 −3 |
| F2 | `b7e662fc7ffbae663a7022c6a51b674b22435c11` | `326834e1544cf4a16090d49710786b72e7b8a1f5` | `d7ceb23bbd87cfcdf6df7fc3d9a39e69c7d5bc17` | 6 arquivos, +351 −1 |
| F3 | `8e4889bd15d5c44d1582dc8c76c7fef028ac82bd` | `76ec9b355a130ebd4381293570e942312ab2bb12` | `6245a33522e4c74af0232fe36bb3991f27772f69` | 3 arquivos, +119 |

**Por que um ramo novo, e não o `youtube`:** o ramo LOCAL `youtube` (na `f426faa`, a spec) está aberto na pasta de
trabalho do Victor (`C:/Users/Usuario/varandas/MetodoChat`), e o git não abre o mesmo ramo em duas pastas. A execução
sai da `f426faa` num ramo novo, `youtube-parte1`, que leva a spec junto: o PR tem a spec, as três fases, a data (se
for preciso) e o plano. O ramo `youtube` vai à limpeza depois do merge.

---

## Os pontos da auditoria (15:03:06Z), onde cada um está

- **(a) o teste antes do código, em cada fase, com as mutações que provam que ele morde:** cada fase tem o passo do
  vermelho, medido com o código ausente, antes do código. As 20 mutações morderam no ensaio (veja "As mutações (só no
  ensaio)"); a execução não as roda.
- **(b) a guarda do diff:** a v2 (`guarda-youtube-v2.mjs`), contra a `f426faa`, no fim de cada fase, exige os arquivos
  de cada fase e o tamanho que o ensaio mediu em cada um. A v1 (`guarda-youtube.mjs`) foi a do ensaio das fases.
- **(c) como o `proxy.ts` deixa a `/sobre` aberta sem abrir outro caminho:** o porteiro abre o caminho igual ao da
  lista ou começado por ele e uma barra (`proxy.ts:45` na `f426faa`, a `:50` depois da F1). Entra o caminho e o que
  fica debaixo dele, e
  nunca um vizinho de texto (`/sobrenome`, `/termosx`): o caso novo de `tests/proxy-ordem.test.ts` prova isso rodando
  o porteiro. O que fica debaixo seria aberto também, e por isso `tests/paginas-abertas.test.ts` exige que a pasta
  `app/sobre/` e a `app/termos/` tenham só o `page.tsx`, sem `use server` e sem `<form`: uma rota, uma página filha ou
  uma action nelas derruba o caso. A lista de rotas públicas de `tests/sessao-nas-actions.test.ts:285-294` não muda,
  porque nenhuma rota nasce nessas pastas.
- **(d) o passo da data da "Versão 1":** a data mora em `lib/termos.ts`. No ensaio e na F2 ela é a de 21/12/2026. A
  caixa do "Li, pode executar" pergunta ao Victor o dia do merge; se não for 21/12, o Passo D troca a data pela do
  dia marcado, num commit próprio, antes do push, e o Envio 7 a troca de novo antes da caixa do merge se o dia mudar.
  Um caso da integração exige uma data por extenso e nenhum colchete, chave ou "(novo)" em nenhuma página aberta: a
  página não vai ao ar com o colchete.
- **(e) o texto da página igual à v4 aprovada, conferido por comando:** a cadeia tem dois elos.
  1. O `conferir-textos.mjs` (o Passo 0) prova que o JSON do teste é o texto que a leitura jurídica leu (o texto ao
     Victor, `0a07f73c…`), bloco a bloco, com só as quatro trocas escritas nele, e que cada parágrafo dos textos v4
     (`a620a701…`) das seções 1, 2, 3, 3b e 4 está num bloco da página dele.
  2. A integração prova que cada página, desenhada em HTML de verdade, tem os blocos IGUAIS aos do JSON, um a um, na
     ordem e sem nada a mais (o 812).
- **(f) o que a integração lê (o 375):** a integração desta entrega não usa o `textoDaArvore`, que não chama componente
  filho: ela usa o `renderToStaticMarkup`, como as duas integrações das páginas abertas de hoje
  (`testes-integracao/privacidade-linkedin.integracao.ts:30`), que desenha a árvore inteira. Mesmo assim, as páginas
  ficam com todo o texto no corpo, sem componente filho, como a `/privacidade` de hoje.

---

## Mapa dos arquivos

| Arquivo | Fase | O que é |
|---|---|---|
| `proxy.ts` | F1 | a `/sobre` e a `/termos` na `PUBLIC_PREFIXES` |
| `app/app-shell.tsx` | F1 | a `/sobre` e a `/termos` na `PUBLIC_PATHS`, a casca sem o menu |
| `tests/proxy-ordem.test.ts` | F1 | as duas no caso dos públicos, e o caso novo dos vizinhos |
| `tests/paginas-abertas.test.ts` | F1, F2 | as duas listas iguais (novo); na F2, a pasta de cada página só com a página |
| `lib/termos.ts` | F2 | a versão 1 dos termos e a data dela (novo) |
| `app/sobre/page.tsx` | F2 | a página inicial aberta (novo) |
| `app/termos/page.tsx` | F2 | os termos de uso (novo) |
| `testes-integracao/textos-das-paginas-abertas.json` | F2 | o texto aprovado, um bloco por título, parágrafo ou item (novo) |
| `testes-integracao/paginas-abertas-textos.integracao.ts` | F2, F3 | cada página contra o texto (novo); na F3, a política e a exclusão |
| `app/privacidade/page.tsx` | F3 | a seção "YouTube", depois da "LinkedIn", e a "Cookies", depois da "Armazenamento" |
| `app/exclusao-de-dados/page.tsx` | F3 | o parágrafo do YouTube, depois do do LinkedIn |
| `lib/termos.ts` | D | a data da versão 1, só se o dia do merge não for 21/12 |
| `docs/plans/2026-12-21-youtube-parte-1.md` | plano | este plano, só na execução (novo) |

---

## Restrições globais

- **Os caminhos.** Todo bloco começa definindo:
  - `S`, o scratchpad da sessão do DEV (a 4a2948e7): `C:/Users/Usuario/AppData/Local/Temp/claude/s/573732497348/scratchpad`;
  - `L`, a pasta da entrega e dos roteiros: `$S/youtube-2112/parte1`; `P`, este plano: `$L/plano.md`;
  - `T`, o texto que a leitura jurídica leu: `$S/youtube-2112/texto-victor-leitura-v2.txt` (sha256 `0a07f73c…`);
  - `V4`, os textos aprovados: `$S/youtube-2112/textos/textos-youtube-v4.md` (sha256 `a620a701…`);
  - `G`, a cópia da execução: `$S/ytx` (nome curto, COMECE-AQUI.md:165). O ensaio foi na `$S/yt`. A auditoria, ao
    aplicar o plano do zero, troca `S`, `L`, `T`, `V4` e `G` pelos caminhos dela, e troca também o `RAMO` por um nome
    dela (como `aud-youtube-parte1`), inclusive o literal `youtube-parte1` dos commits e o `ytx` do `cd` deles: o
    Passo 1.1 para se o ramo já existe nesta máquina, e o `youtube-parte1` é o da execução. O ramo e a cópia dela vão
    à limpeza.
- **O ramo da execução:** `youtube-parte1`, saído da `f426faa` (o Passo 1). O do ensaio foi o `ensaio-youtube-1`, que
  não foi ao GitHub. Nunca commitar nem empurrar na `main`. Todo commit vem depois de
  `test "$(git branch --show-current)" = youtube-parte1 &&`, e confere a árvore e o patch-id do ensaio na mesma linha.
- **O autor** é o do git da máquina (Victor Souza, com o e-mail noreply do GitHub). Sem `--author`, sem rodapé de IA
  (COMECE-AQUI.md:191), e nunca `git config` numa worktree (COMECE-AQUI.md:122).
- **`git add` com o caminho de cada arquivo** (COMECE-AQUI.md:188). Nunca `-A` nem `.`.
- **Antes de cada commit,** o `varrer-texto.mjs` nos arquivos da fase, todos "limpo". O commit é um comando à parte,
  rodado depois de ler a saída dos testes.
- **A guarda do diff** (`guarda-youtube-v2.mjs`, contra a `f426faa`, com o ramo `youtube-parte1`) roda no fim de cada
  fase e sai com 0, com cada arquivo previsto do tamanho que o ensaio mediu naquela fase.
- **A regra de divergência:** se um sha, a guarda, a varredura, um vermelho ou uma contagem não baterem com o plano,
  pare. Não ajuste nada: mande a saída inteira à auditoria e espere. Um caso que cai por tempo também é divergência (o
  743).
- **Nenhum bloco roda sem o "pode" da auditoria**, nem para testar, nem os que só leem. Um bloco que a ferramenta levar
  para segundo plano não roda de novo: espere o aviso de término e mande a saída inteira. Toda hora sai de um `date -u`.
- **`set -o pipefail`** em todo bloco com pipe (o 610), e todo teste que trava termina em `|| exit 1` (o 609).
- **A trava do banco** (os achados 351 e 371): antes de cada suíte, a linha que procura uma variável com URL de banco
  pelo VALOR. A integração só roda com a `DATABASE_URL_TESTES` apontando para o container (COMECE-AQUI.md:112-120), uma
  rodada de cada vez, com o `docker ps` antes, e só depois de o Victor abrir o Docker Desktop (o pedido em texto passa
  antes pela auditoria).
- **As três suítes (COMECE-AQUI.md:153).** A pura (`npm test`) e a de tela (`npm run test:dom`) rodam inteiras em cada
  fase. Na F2 e na F3, a integração roda os arquivos das páginas abertas; a integração inteira e o verify rodam uma vez
  sobre o estado final (o Passo 3).
- **Os 8 casos pulados da integração inteira** são os de `testes-integracao/fundacao.integracao.ts` (o
  `describe.skipIf` da :89, com 4 casos) e de `testes-integracao/esquema-base.integracao.ts` (os 4 `it.skipIf` da :167,
  :180, :219 e :253). Eles provam o `public` de PRODUÇÃO contra a pasta de migrações e pulam no container (a linha do
  ALVO diz isso). O fundamento é a regra do projeto: a dica que a própria suíte imprime, "Rode sem
  DATABASE_URL_TESTES antes do merge", NÃO vale aqui (COMECE-AQUI.md:117), porque sem a variável a suíte cai na
  produção. Por isso eles não rodam. Como reforço, o diff desta entrega não toca `migrations/` nem `lib/db.ts`, nem
  nenhum SQL, e o Passo 3.3 prova isso por comando (`git diff --stat` da execução contra a `f426faa` nesses caminhos,
  vazio): o que eles provam não muda com esta entrega. O DEV não tem a credencial de produção.
- **O aviso de CRLF (o 633).** O `git add` e a guarda podem avisar "LF will be replaced by CRLF the next time Git
  touches it". Nada é reescrito: os arquivos seguem em LF (os "limpo … (LF)" da varredura), e os blobs saem
  normalizados.
- **`npx --no-install`** sempre (o 372). O `npm` só roda como está escrito aqui.
- **Os registros com cor:** as contagens se leem sem os códigos ANSI (`sed 's/\x1b\[[0-9;]*m//g'`).
- **O DEV não usa credencial nem o banco de produção.** A cópia tem o `.env.local` VAZIO.
- **No repositório,** nenhum nome de cliente, conta, @ de verdade, e-mail ou URL interna: ele é público. O canal do
  YouTube da empresa não aparece em lugar nenhum. O teste usa a conta inventada `painel.de.teste`.
- **O fim de linha.** A cópia nasce em LF (`git -c core.autocrlf=false -c core.eol=lf worktree add`,
  COMECE-AQUI.md:122). O `aplicar-trecho.mjs` mantém o fim de linha de cada arquivo, e o `extrair-bloco.mjs` grava em
  LF.
- **Os blocos `-hoje`** deste plano foram copiados da leitura dos arquivos na `f426faa` (a cópia de trabalho do DEV,
  limpa, nessa mesma versão). O `aplicar-trecho.mjs` para se um deles não aparecer exatamente uma vez, como linhas
  inteiras.

---

## Os desvios da spec, escritos

1. **A casca também abre as duas páginas** (a spec, §1, fala só da `PUBLIC_PREFIXES`). Sem elas na `PUBLIC_PATHS` do
   `app/app-shell.tsx:89`, a `/sobre` e a `/termos` sairiam com o menu do painel, e sem login para ele. O
   `tests/paginas-abertas.test.ts` prende as duas listas juntas.
2. **A versão dos termos mora em `lib/termos.ts`** (a spec não diz onde). A página mostra o número e a data, e a Parte 2
   grava o número no aceite (o `termos_versao`, a spec, §2).
3. **O texto de cada link é o próprio endereço,** como nas páginas abertas de hoje ("Veja as instruções em
   /exclusao-de-dados"): o texto que a leitura jurídica leu traz o endereço entre parênteses, e a página mostra o
   mesmo, com o endereço clicável. Assim cada bloco da página é igual ao texto lido, letra por letra.
4. **Os "Links" da `/sobre` saem numa linha só,** como no texto que a leitura jurídica leu; nos textos v4, eles eram uma
   lista. As palavras são as mesmas, e o `conferir-textos.mjs` confere as duas formas.
5. **As marcas "(novo)" do texto lido não vão à página:** elas marcavam, para a leitura jurídica, o que era novo.
6. **Os dois aceites (o do convite e o da equipe) não entram aqui:** eles são da Parte 2 e da Parte 3 (a spec, §3 e
   §7). O texto deles fica nos textos v4 até lá.

---

## Passo 0: os roteiros

Três roteiros de antes, sem mudança: o `extrair-bloco.mjs` (`8585d040…`, de 1/12), o `varrer-texto.mjs` (`2e5f91e9…`,
de 1/12) e o `aplicar-trecho.mjs` (`2d2757bd…`, de 3/12), do apêndice A do plano da prospecção
(`docs/plans/2026-12-08-prospeccao-por-ramo.md:3654-3822`). Dois novos, abaixo: a guarda do diff (a v1, a do ensaio
das fases) e a conferência dos textos. Os outros dois, a guarda v2 e o roteiro das mutações, estão em "As mutações (só
no ensaio)". Os sete, com o sha256 que cada bloco de comandos confere (as travas):

| Roteiro | sha256 |
|---|---|
| `extrair-bloco.mjs` | `8585d040e92f75b0c9f05fa2491cd9a34c7066bac48c4389f6466a6ce307f52a` |
| `varrer-texto.mjs` | `2e5f91e9083f4873102269ec596fe2c62f97cc47d00a310f29898f08173c9a85` |
| `aplicar-trecho.mjs` | `2d2757bdc9a3f12102eba991c9a8514caf73339c2bcfd7f09f49e207f9086b6e` |
| `guarda-youtube.mjs` (a v1, só no ensaio) | `93099f9acc441f62a940fab9ccdff74daa6eacdb15a6e24ce1775867e0bf2f9a` |
| `conferir-textos.mjs` | `bc3ebc46710db25afa1085b7dabe0a38aaf4e60d10a80dee571afceeaad64cdf` |
| `guarda-youtube-v2.mjs` | `f7eb025f34924f19e1c65def3aafd828afd0eb8e0f18c953789c1df6da3cdfea` |
| `mutar-youtube.mjs` (só no ensaio) | `be56ebbf1ff10ff471e81b4d74b18ef5879039f35fa3a6be2a2d82b7a5877dc6` |

<!-- bloco: guarda-youtube.mjs -->
```js
// A guarda do diff da Parte 1 do YouTube (21/12; a v1, sem os tamanhos). Só lê. Confere, na cópia dada, o que mudou
// contra a base (a f426faa, o commit da spec no ramo youtube): nenhum arquivo fora do plano até a fase dada, e todo
// arquivo previsto até ela mudado. Imprime o tamanho de cada um (as linhas postas e tiradas, do git diff --numstat, e
// as linhas de um arquivo novo ainda fora do índice), sem exigir: a v2 traz a tabela que o ensaio medir.
// Uso: node guarda-youtube.mjs <raiz-da-copia> <fase>    (a fase: f1, f2 ou f3)
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const BASE = "f426faae5a0962d0fa255a5bd336c803fe7c8ecc";
const RAMO = "ensaio-youtube-1";
const ORDEM = ["f1", "f2", "f3"];
const DA_FASE = {
  f1: ["proxy.ts", "app/app-shell.tsx", "tests/proxy-ordem.test.ts", "tests/paginas-abertas.test.ts"],
  f2: [
    "lib/termos.ts",
    "app/sobre/page.tsx",
    "app/termos/page.tsx",
    "testes-integracao/textos-das-paginas-abertas.json",
    "testes-integracao/paginas-abertas-textos.integracao.ts",
  ],
  f3: ["app/privacidade/page.tsx", "app/exclusao-de-dados/page.tsx"],
};

const [copia, fase] = process.argv.slice(2);
if (!copia || !ORDEM.includes(fase)) {
  console.error(`uso: node guarda-youtube.mjs <raiz-da-copia> <${ORDEM.join(" | ")}>`);
  process.exit(1);
}
const git = (...args) => execFileSync("git", ["-C", copia, ...args], { encoding: "utf8" });

const ramo = git("branch", "--show-current").trim();
if (ramo !== RAMO) {
  console.log(`guarda (${fase}): FORA, a cópia está no ramo "${ramo}", e não no ${RAMO}`);
  process.exit(1);
}
const previstos = new Set(ORDEM.slice(0, ORDEM.indexOf(fase) + 1).flatMap((f) => DA_FASE[f]));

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
  if (previstos.has(caminho)) {
    console.log(`  dentro: ${caminho} (${tamanho})`);
  } else {
    console.log(`FORA DO PLANO: ${caminho} (${tamanho})`);
    desvios++;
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

<!-- bloco: conferir-textos.mjs -->
```js
// A conferência dos textos da Parte 1 do YouTube (21/12). Só lê. Prova, por comando, que o arquivo de textos do teste
// (testes-integracao/textos-das-paginas-abertas.json) é o texto que a leitura jurídica leu, e que ele contém os textos
// v4 que a auditoria aprovou:
//   1. o texto ao Victor (o que foi à leitura jurídica) e os textos v4 têm o sha256 aprovado;
//   2. as quatro páginas do texto ao Victor (depois da linha "==========", separadas pelas linhas "----------") viram
//      os blocos do JSON assim, e só assim: cada linha não vazia é um bloco; o "- " do começo sai; as marcas "(novo)"
//      saem; e a linha da data da versão vira "Versão 1, de {data}." (a data mora no lib/termos.ts). O JSON tem de ser
//      IGUAL a isso, com as mesmas páginas, na mesma ordem, bloco a bloco;
//   3. cada parágrafo dos textos v4 das seções 1, 2, 3, 3b e 4 (sem a primeira frase, que diz quem vê ou onde vai; sem
//      os "**"; com as linhas de um parágrafo ou de um item juntas; o "{owner}" como "@[a conta do painel]"; e o
//      "[DATA EM QUE VAI AO AR]" como "{data}") está dentro de um bloco da página dele.
// Imprime "igual" ou cada diferença, e sai com 1 se houver alguma.
// Uso: node conferir-textos.mjs <texto-ao-victor.txt> <textos-v4.md> <textos-das-paginas-abertas.json>
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

const SHA_TEXTO = "0a07f73c96eb5939b2f81ded5625b25d3aaf05696ac6550f57a60de75d53b1b6";
const SHA_V4 = "a620a701433c85fd45124267156ccdb2711f1722ba1f18191ecf9696552f19eb";
const PAGINAS = ["sobre", "termos", "privacidade", "exclusao"];
const DATA_NO_TEXTO = "Versão 1, de [a data em que a página for ao ar].";
const DATA_NO_JSON = "Versão 1, de {data}.";
const SECOES_V4 = [
  ["## 1. ", "sobre"],
  ["## 2. ", "termos"],
  ["## 3. ", "privacidade"],
  ["## 3b. ", "privacidade"],
  ["## 4. ", "exclusao"],
];

const [caminhoTexto, caminhoV4, caminhoJson] = process.argv.slice(2);
if (!caminhoTexto || !caminhoV4 || !caminhoJson) {
  console.error("uso: node conferir-textos.mjs <texto-ao-victor.txt> <textos-v4.md> <textos-das-paginas-abertas.json>");
  process.exit(1);
}
let diferencas = 0;
const acusar = (m) => {
  console.log(`DIFERENTE: ${m}`);
  diferencas++;
};
const sha = (b) => createHash("sha256").update(b).digest("hex");

// 1. Os dois textos são os aprovados.
const bytesTexto = readFileSync(caminhoTexto);
const bytesV4 = readFileSync(caminhoV4);
if (sha(bytesTexto) !== SHA_TEXTO) acusar(`o texto ao Victor tem o sha256 ${sha(bytesTexto)}, e não o ${SHA_TEXTO}`);
if (sha(bytesV4) !== SHA_V4) acusar(`os textos v4 têm o sha256 ${sha(bytesV4)}, e não o ${SHA_V4}`);

// 2. O JSON é o texto lido, bloco a bloco.
const linhas = bytesTexto.toString("utf8").split("\n");
const inicio = linhas.indexOf("==========");
if (inicio < 0) acusar('o texto ao Victor não tem a linha "=========="');
const secoes = [[]];
for (const l of linhas.slice(inicio + 1)) {
  if (l === "----------") secoes.push([]);
  else if (l.trim() !== "") secoes[secoes.length - 1].push(l);
}
const derivado = {};
PAGINAS.forEach((p, i) => {
  derivado[p] = (secoes[i] ?? []).map((l) => {
    const b = (l.startsWith("- ") ? l.slice(2) : l).replace(/ \(novo\)$/, "").replace(/^\(novo\) /, "");
    return b === DATA_NO_TEXTO ? DATA_NO_JSON : b;
  });
});
const json = JSON.parse(readFileSync(caminhoJson, "utf8"));
if (JSON.stringify(Object.keys(json)) !== JSON.stringify(PAGINAS)) {
  acusar(`as páginas do JSON são ${JSON.stringify(Object.keys(json))}, e não ${JSON.stringify(PAGINAS)}`);
}
for (const p of PAGINAS) {
  const a = json[p] ?? [];
  const b = derivado[p];
  if (a.length !== b.length) acusar(`${p}: o JSON tem ${a.length} blocos, e o texto lido dá ${b.length}`);
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    if (a[i] !== b[i]) acusar(`${p}, bloco ${i + 1}:\n  no JSON:      ${a[i]}\n  no texto lido: ${b[i]}`);
  }
  for (const bloco of b) {
    if (bloco.includes("(novo)") || /\[(?!a conta do painel\])/.test(bloco)) acusar(`${p}: sobrou uma marca: ${bloco}`);
  }
}

// 3. Cada parágrafo dos textos v4 está num bloco da página dele.
const v4 = bytesV4.toString("utf8").split("\n");
const achadas = new Set();
for (let i = 0; i < v4.length; i++) {
  const secao = SECOES_V4.find(([prefixo]) => v4[i].startsWith(prefixo));
  if (!secao) continue;
  achadas.add(secao[0]);
  let j = i + 1;
  while (j < v4.length && v4[j].trim() === "") j++;
  while (j < v4.length && v4[j].trim() !== "") j++; // a primeira frase, que diz quem vê ou onde vai
  const corpo = [];
  for (; j < v4.length && !v4[j].startsWith("---") && !v4[j].startsWith("(Na página"); j++) corpo.push(v4[j]);
  const blocos = [];
  let aberto = false;
  for (const l of corpo) {
    if (l.trim() === "") {
      aberto = false;
    } else if (l.startsWith("### ")) {
      blocos.push(l.slice(4));
      aberto = false;
    } else if (l.startsWith("- ")) {
      blocos.push(l.slice(2));
      aberto = true;
    } else if (aberto) {
      blocos[blocos.length - 1] += ` ${l.trim()}`;
    } else {
      blocos.push(l);
      aberto = true;
    }
  }
  const pagina = json[secao[1]] ?? [];
  for (const cru of blocos) {
    const bloco = cru
      .replace(/\*\*/g, "")
      .replace(/\{owner\}/g, "@[a conta do painel]")
      .replace("[DATA EM QUE VAI AO AR]", "{data}");
    if (!pagina.some((b) => b.includes(bloco))) acusar(`${secao[0].trim()} (${secao[1]}): fora do JSON: ${bloco}`);
  }
}
for (const [prefixo] of SECOES_V4) if (!achadas.has(prefixo)) acusar(`os textos v4 não têm a seção "${prefixo.trim()}"`);

console.log(diferencas ? `textos: ${diferencas} diferença(s)` : "textos: igual");
process.exit(diferencas ? 1 : 0);
```

- [ ] **Passo 0.1: os sete roteiros, conferidos pelo sha256**

Na pasta do DEV, os sete já estão em `$L`, extraídos no ensaio; o bloco só confere. Quem aplica do zero cria antes o
`extrair-bloco.mjs` a partir das linhas `docs/plans/2026-12-08-prospeccao-por-ramo.md:3662-3698` (o conteúdo do bloco,
sem as cercas), por qualquer meio, e troca o `S` pelo scratchpad dele; o bloco extrai os que faltarem. O
`varrer-texto.mjs` e o `aplicar-trecho.mjs` saem do plano da prospecção, e os outros quatro, deste plano.

```bash
set -o pipefail
R="C:/Users/Usuario/varandas/MetodoChat"
S="C:/Users/Usuario/AppData/Local/Temp/claude/s/573732497348/scratchpad"
L="$S/youtube-2112/parte1"; P="$L/plano.md"; PP="$R/docs/plans/2026-12-08-prospeccao-por-ramo.md"
cd "$L" || exit 1
test "$(sha256sum < extrair-bloco.mjs | cut -c1-64)" = 8585d040e92f75b0c9f05fa2491cd9a34c7066bac48c4389f6466a6ce307f52a || { echo "o extrair-bloco.mjs não confere: pare"; exit 1; }
for r in varrer-texto aplicar-trecho; do test -e "$r.mjs" || node extrair-bloco.mjs "$PP" "$r.mjs" "$L/$r.mjs" || exit 1; done
for r in guarda-youtube conferir-textos guarda-youtube-v2 mutar-youtube; do test -e "$r.mjs" || node extrair-bloco.mjs "$P" "$r.mjs" "$L/$r.mjs" || exit 1; done
while read -r h r; do test "$(sha256sum < "$r" | cut -c1-64)" = "$h" && echo "confere: $r" || { echo "o $r não confere: pare"; exit 1; }; done <<'TRAVAS'
8585d040e92f75b0c9f05fa2491cd9a34c7066bac48c4389f6466a6ce307f52a extrair-bloco.mjs
2e5f91e9083f4873102269ec596fe2c62f97cc47d00a310f29898f08173c9a85 varrer-texto.mjs
2d2757bdc9a3f12102eba991c9a8514caf73339c2bcfd7f09f49e207f9086b6e aplicar-trecho.mjs
93099f9acc441f62a940fab9ccdff74daa6eacdb15a6e24ce1775867e0bf2f9a guarda-youtube.mjs
bc3ebc46710db25afa1085b7dabe0a38aaf4e60d10a80dee571afceeaad64cdf conferir-textos.mjs
f7eb025f34924f19e1c65def3aafd828afd0eb8e0f18c953789c1df6da3cdfea guarda-youtube-v2.mjs
be56ebbf1ff10ff471e81b4d74b18ef5879039f35fa3a6be2a2d82b7a5877dc6 mutar-youtube.mjs
TRAVAS
for r in extrair-bloco varrer-texto aplicar-trecho guarda-youtube conferir-textos guarda-youtube-v2 mutar-youtube; do node --check "$r.mjs" || { echo "a sintaxe de $r.mjs falhou: pare"; exit 1; }; done
echo "sintaxe dos sete roteiros: ok"
date -u '+%d/%m/%Y %H:%M:%SZ'
```

Esperado: na pasta do DEV, nenhum "GRAVADO" (os sete já existem); quem aplica do zero vê os "GRAVADO" dos que
faltavam. Depois, sete "confere: …", "sintaxe dos sete roteiros: ok" e o date. Nenhuma linha "pare".

---

## Passo 1: a cópia da execução

- [ ] **Passo 1.1: criar a cópia, no ramo `youtube-parte1`, com o `.env.local` vazio e o `npm ci`**

A base é o commit LOCAL da spec, que não está no GitHub: o bloco confere que o ramo `youtube` está nela, que a
`origin/main` é a `e858aea` (o pai da `f426faa`, o merge do #50), e que o ramo da execução não existe nesta máquina
nem no GitHub.

```bash
set -o pipefail
R="C:/Users/Usuario/varandas/MetodoChat"
S="C:/Users/Usuario/AppData/Local/Temp/claude/s/573732497348/scratchpad"
L="$S/youtube-2112/parte1"; G="$S/ytx"; RAMO=youtube-parte1; BASE=f426faae5a0962d0fa255a5bd336c803fe7c8ecc
date -u '+%d/%m/%Y %H:%M:%SZ'
cd "$R" || exit 1
test "$(git rev-parse youtube)" = "$BASE" || { echo "o ramo youtube não está na f426faa: pare"; exit 1; }
git fetch origin || { echo "o fetch falhou: pare"; exit 1; }
test "$(git rev-parse origin/main)" = "$(git rev-parse "$BASE^")" || { echo "a main mudou desde a spec: pare"; exit 1; }
test "$(git config user.email | sed 's/.*@//')" = users.noreply.github.com || { echo "o e-mail do git não é o noreply: pare"; exit 1; }
test ! -e "$G" || { echo "a pasta da cópia já existe: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
test -z "$(git branch --list "$RAMO")" || { echo "o ramo $RAMO já existe nesta máquina: pare"; exit 1; }
git ls-remote --exit-code origin "refs/heads/$RAMO" > /dev/null; test $? -eq 2 || { echo "o ramo $RAMO já existe no GitHub, ou o ls-remote falhou: pare"; exit 1; }
git -c core.autocrlf=false -c core.eol=lf worktree add -b "$RAMO" "$G" "$BASE" || exit 1
cd "$G" || exit 1
: > .env.local
test -e .env.local && test ! -s .env.local || { echo "o .env.local não está vazio: pare"; exit 1; }
npm ci --no-audit --no-fund 2>&1 | tail -3 || { echo "o npm ci falhou: pare"; exit 1; }
node -p "'instalado: next ' + require('./node_modules/next/package.json').version + ' | vitest ' + require('./node_modules/vitest/package.json').version"
git status --porcelain -uall; echo "(status acima; vazio = limpo)"
node "$L/guarda-youtube-v2.mjs" "$G" f1 "$RAMO"; echo "guarda na cópia limpa: $?"
date -u '+%d/%m/%Y %H:%M:%SZ'
```

Esperado: os dois date; "nenhuma variável com URL de banco"; nenhuma linha "pare"; a saída do `fetch` e a do
`worktree add`; o fim do `npm ci`; "instalado: next 16.4.6 | vitest 4.1.12"; nada antes do "(status acima; vazio =
limpo)"; e, na cópia limpa, quatro "NÃO MUDOU, e devia" (os quatro arquivos da F1), "guarda (f1): FORA, 4 desvio(s)"
e 1. Esse 1 é o esperado: prova que a guarda acusa um previsto que não mudou.

- [ ] **Passo 1.2: as duas suítes sem banco na cópia limpa, para medir a base**

```bash
set -o pipefail
S="C:/Users/Usuario/AppData/Local/Temp/claude/s/573732497348/scratchpad"
L="$S/youtube-2112/parte1"; G="$S/ytx"; RAMO=youtube-parte1
cd "$G" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
test -z "$(git status --porcelain -uall)" || { echo "a árvore não está limpa: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
npm test > "$L/exec-base-puros.log" 2>&1; echo "puros: $?"; sed 's/\x1b\[[0-9;]*m//g' "$L/exec-base-puros.log" | grep -E "^\s*(Test Files|Tests)\s"
npm run test:dom > "$L/exec-base-tela.log" 2>&1; echo "tela: $?"; sed 's/\x1b\[[0-9;]*m//g' "$L/exec-base-tela.log" | grep -E "^\s*(Test Files|Tests)\s"
date -u '+%d/%m/%Y %H:%M:%SZ'
```

Esperado: "nenhuma variável com URL de banco"; "puros: 0", com "Test Files 174 passed (174)" e "Tests 4058 passed
(4058)"; "tela: 0", com "Test Files 39 passed (39)" e "Tests 387 passed (387)"; o date. É a base do ensaio (B=174,
C=4058, D=39, E=387), e as fases somam a ela.

---

## F1: o porteiro e a casca

**Arquivos:** os testes primeiro (`tests/paginas-abertas.test.ts`, novo, e dois trechos de
`tests/proxy-ordem.test.ts`), depois `proxy.ts` e `app/app-shell.tsx`.

**O que ela entrega às outras fases:** a `/sobre` e a `/termos` abertas no porteiro e na casca. Antes da F2, as duas
dão a página "não encontrada" do Next, sem pedir a sessão.

### Os testes (primeiro)

<!-- bloco: f1-teste-paginas-abertas -->
```ts
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { describe, expect, it } from "vitest";

// AS PÁGINAS ABERTAS (docs/specs/2026-12-17-youtube.md, §1, a Parte 1 do YouTube). O app do Google pede uma página
// inicial e os termos abertos, sem login: a /sobre e a /termos. Abrir uma página são duas listas: a PUBLIC_PREFIXES do
// proxy.ts, que deixa o pedido passar sem a sessão, e a PUBLIC_PATHS do app/app-shell.tsx, que desenha a página sem o
// menu do painel. Uma página que está numa e não na outra fica pela metade: aberta com o menu (e sem login para ele),
// ou fechada sem o menu. Este arquivo confere que as páginas das duas listas são as mesmas, e que a /sobre e a /termos
// estão nelas. tests/proxy-ordem.test.ts confere o porteiro rodando, com os vizinhos que continuam fechados.

const RAIZ = fileURLToPath(new URL("..", import.meta.url));

/** Os textos de `const <nome> = [ ... ]`, no nível de cima do arquivo. */
function lista(arquivo: string, nome: string): string[] {
  const fonte = readFileSync(`${RAIZ}/${arquivo}`, "utf8");
  const sf = ts.createSourceFile(arquivo, fonte, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  for (const s of sf.statements) {
    if (!ts.isVariableStatement(s)) continue;
    for (const d of s.declarationList.declarations) {
      if (ts.isIdentifier(d.name) && d.name.text === nome && d.initializer && ts.isArrayLiteralExpression(d.initializer)) {
        return d.initializer.elements.map((e) => (ts.isStringLiteral(e) ? e.text : `<não é um texto: ${e.getText(sf)}>`));
      }
    }
  }
  throw new Error(`${nome} não encontrada em ${arquivo}`);
}

/** As páginas da lista do porteiro: sem as rotas de API e sem os arquivos do Next. */
const paginasDoPorteiro = () =>
  lista("proxy.ts", "PUBLIC_PREFIXES").filter((p) => !p.startsWith("/api/") && p !== "/_next" && p !== "/favicon.ico");

describe("as páginas abertas", () => {
  it("o leitor acha as duas listas, e acusa a que não existe", () => {
    expect(lista("proxy.ts", "PUBLIC_PREFIXES")).toContain("/api/webhook");
    expect(lista("app/app-shell.tsx", "PUBLIC_PATHS")).toContain("/entrar");
    expect(() => lista("proxy.ts", "NAO_EXISTE")).toThrow("NAO_EXISTE não encontrada em proxy.ts");
  });

  it("a /sobre e a /termos abrem sem a sessão e sem o menu", () => {
    for (const pagina of ["/sobre", "/termos"]) {
      expect(lista("proxy.ts", "PUBLIC_PREFIXES"), pagina).toContain(pagina);
      expect(lista("app/app-shell.tsx", "PUBLIC_PATHS"), pagina).toContain(pagina);
    }
  });

  it("as páginas que o porteiro abre são as que a casca desenha sem o menu", () => {
    expect([...lista("app/app-shell.tsx", "PUBLIC_PATHS")].sort()).toEqual(paginasDoPorteiro().sort());
  });
});
```

<!-- bloco: f1-ordem-publicos-hoje -->
```ts
    for (const caminho of ["/api/webhook", "/api/cron/daily", "/api/queue/tick", "/api/oauth/callback", "/convite/x", "/entrar"]) {
```

<!-- bloco: f1-ordem-publicos-novo -->
```ts
    // A /sobre e a /termos, as páginas abertas que o app do Google pede (docs/specs/2026-12-17-youtube.md, §1).
    for (const caminho of [
      "/api/webhook",
      "/api/cron/daily",
      "/api/queue/tick",
      "/api/oauth/callback",
      "/convite/x",
      "/entrar",
      "/sobre",
      "/termos",
    ]) {
```

<!-- bloco: f1-ordem-fim-hoje -->
```ts
    expect(com.headers.get("location")).toBeNull();
    expect(conferencia.chamadas).toBe(2);
  });
});
```

<!-- bloco: f1-ordem-fim-novo -->
```ts
    expect(com.headers.get("location")).toBeNull();
    expect(conferencia.chamadas).toBe(2);
  });

  // A LISTA ABRE O CAMINHO E O QUE FICA DEBAIXO DELE, e não um prefixo de texto (proxy.ts:45). O que fica debaixo da
  // /sobre e da /termos é só a própria página (tests/paginas-abertas.test.ts).
  it("os vizinhos da /sobre e da /termos continuam pedindo a sessão", async () => {
    const vizinhos = ["/sobrenome", "/sobre-nos", "/termosx", "/termos-antigos"];
    for (const caminho of vizinhos) {
      const r = await proxy(pedido(caminho));
      expect(new URL(r.headers.get("location")!).pathname, caminho).toBe("/entrar");
    }
    expect(conferencia.chamadas).toBe(vizinhos.length);
  });
});
```

- [ ] **Passo F1.1: os testes, e o vermelho medido com o código ausente**

```bash
set -o pipefail
S="C:/Users/Usuario/AppData/Local/Temp/claude/s/573732497348/scratchpad"
L="$S/youtube-2112/parte1"; P="$L/plano.md"; G="$S/ytx"; RAMO=youtube-parte1
cd "$G" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
test -z "$(git status --porcelain -uall)" || { echo "a árvore não está limpa: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
node "$L/extrair-bloco.mjs" "$P" f1-teste-paginas-abertas "$G/tests/paginas-abertas.test.ts" || exit 1
node "$L/aplicar-trecho.mjs" "$P" tests/proxy-ordem.test.ts f1-ordem-publicos-hoje f1-ordem-publicos-novo f1-ordem-fim-hoje f1-ordem-fim-novo || exit 1
npx --no-install vitest run tests/paginas-abertas.test.ts tests/proxy-ordem.test.ts > "$L/exec-f1-vermelho.log" 2>&1; echo "vitest: $?"
sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f1-vermelho.log" | grep -E "^\s*(Test Files|Tests)\s|^\s*❯ tests/\S+ \(|^\s*×"
date -u '+%d/%m/%Y %H:%M:%SZ'
```

Esperado: "nenhuma variável com URL de banco"; "GRAVADO: …/tests/paginas-abertas.test.ts"; "TROCADO:
tests/proxy-ordem.test.ts (f1-ordem-publicos-hoje -> f1-ordem-publicos-novo; f1-ordem-fim-hoje -> f1-ordem-fim-novo; 50
-> 71 linhas, fim de linha LF)"; "vitest: 1"; dois "×": "a /sobre e a /termos abrem sem a sessão e sem o menu" e
"deixa os caminhos públicos passarem sem consultar a sessão"; "Test Files 2 failed (2)" e "Tests 2 failed | 4 passed
(6)"; o date. Os que passam antes do código: o leitor, as duas listas iguais de hoje (quatro páginas em cada), a
sessão no resto, e os vizinhos, que já pedem a sessão hoje. As mutações M3 e M4 provam que os dois últimos mordem.

### O código

<!-- bloco: f1-proxy-hoje -->
```ts
  "/privacidade",
  "/exclusao-de-dados",
  // O link de convite, que o cliente abre sem a senha do painel (docs/specs/2026-11-03-link-de-convite.md).
```

<!-- bloco: f1-proxy-novo -->
```ts
  "/privacidade",
  "/exclusao-de-dados",
  // A página inicial aberta e os termos, que o app do Google pede (docs/specs/2026-12-17-youtube.md, §1). A pasta de
  // cada uma tem só a página, e tests/paginas-abertas.test.ts segura isso: uma rota, uma página filha ou uma action
  // nelas também seria aberta.
  "/sobre",
  "/termos",
  // O link de convite, que o cliente abre sem a senha do painel (docs/specs/2026-11-03-link-de-convite.md).
```

<!-- bloco: f1-casca-hoje -->
```tsx
// Páginas sem painel (login, páginas públicas exigidas pela Meta e o link de
// convite, que o cliente abre sem a senha do painel)
const PUBLIC_PATHS = ["/entrar", "/privacidade", "/exclusao-de-dados", "/convite"];
```

<!-- bloco: f1-casca-novo -->
```tsx
// Páginas sem painel (login, páginas públicas exigidas pela Meta e o link de
// convite, que o cliente abre sem a senha do painel). A /sobre e a /termos são as
// páginas abertas que o app do Google pede (docs/specs/2026-12-17-youtube.md, §1).
// tests/paginas-abertas.test.ts confere que esta lista é a das páginas do proxy.ts.
const PUBLIC_PATHS = ["/entrar", "/privacidade", "/exclusao-de-dados", "/convite", "/sobre", "/termos"];
```

- [ ] **Passo F1.2: o código, o verde, as duas suítes sem banco, o lint, a varredura e a guarda**

```bash
set -o pipefail
S="C:/Users/Usuario/AppData/Local/Temp/claude/s/573732497348/scratchpad"
L="$S/youtube-2112/parte1"; P="$L/plano.md"; G="$S/ytx"; RAMO=youtube-parte1
cd "$G" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
node "$L/aplicar-trecho.mjs" "$P" proxy.ts f1-proxy-hoje f1-proxy-novo || exit 1
node "$L/aplicar-trecho.mjs" "$P" app/app-shell.tsx f1-casca-hoje f1-casca-novo || exit 1
npx --no-install vitest run tests/paginas-abertas.test.ts tests/proxy-ordem.test.ts > "$L/exec-f1-verde.log" 2>&1; echo "vitest: $?"
sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f1-verde.log" | grep -E "^\s*(Test Files|Tests)\s|^\s*×"
npm test > "$L/exec-f1-puros.log" 2>&1; echo "puros: $?"; sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f1-puros.log" | grep -E "^\s*(Test Files|Tests)\s|^\s*×"
npm run test:dom > "$L/exec-f1-tela.log" 2>&1; echo "tela: $?"; sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f1-tela.log" | grep -E "^\s*(Test Files|Tests)\s|^\s*×"
npx --no-install eslint proxy.ts app/app-shell.tsx tests/paginas-abertas.test.ts tests/proxy-ordem.test.ts; echo "eslint: $?"
node "$L/varrer-texto.mjs" proxy.ts app/app-shell.tsx tests/paginas-abertas.test.ts tests/proxy-ordem.test.ts || exit 1
node "$L/guarda-youtube-v2.mjs" "$G" f1 "$RAMO"; echo "guarda: $?"
date -u '+%d/%m/%Y %H:%M:%SZ'
```

Esperado: "TROCADO: proxy.ts (…; 63 -> 68 linhas, fim de linha LF)"; "TROCADO: app/app-shell.tsx (…; 2 linhas a mais,
fim de linha LF)"; "vitest: 0", "Test Files 2 passed (2)" e "Tests 6 passed (6)"; "puros: 0", com "Test Files 175
passed (175)" e "Tests 4062 passed (4062)" (a base mais o arquivo novo, com três casos, e o caso dos vizinhos); "tela:
0", com "Test Files 39 passed (39)" e "Tests 387 passed (387)"; "eslint: 0"; quatro "limpo … (LF)"; a guarda com os
quatro "dentro", "guarda (f1): só o previsto" e 0; o date. O `tests/sessao-nas-actions.test.ts` passa sem mudança:
nenhuma rota nasce nas pastas novas.

- [ ] **Passo F1.3: o commit (um comando à parte)**

```bash
set -o pipefail
cd "C:/Users/Usuario/AppData/Local/Temp/claude/s/573732497348/scratchpad/ytx" || exit 1
test "$(git branch --show-current)" = youtube-parte1 && git add proxy.ts app/app-shell.tsx tests/paginas-abertas.test.ts tests/proxy-ordem.test.ts && git commit -q -m "A /sobre e a /termos abrem sem login no porteiro e sem o menu na casca, e os vizinhos delas continuam pedindo a sessão" && git log -1 --format='%H %T %s' && test "$(git rev-parse 'HEAD^{tree}')" = 1d65e2b5192c14e0981935ae5f066277856b9420 && echo "árvore igual à do ensaio (F1)" && test "$(git show HEAD | git patch-id --stable | cut -c1-40)" = d7dc5c0b68b32f302cbaafb7bee1c5371826fb0b && echo "patch-id igual ao do ensaio (F1)" && git show --stat --format= HEAD | tail -1 && date -u '+%d/%m/%Y %H:%M:%SZ' || { echo "o commit da F1 falhou, ou não é igual ao do ensaio: pare"; exit 1; }
```

Esperado: o commit, com a árvore `1d65e2b5…`; "árvore igual à do ensaio (F1)"; "patch-id igual ao do ensaio (F1)"; "4
files changed, 82 insertions(+), 3 deletions(-)"; o date. Se a árvore ou o patch-id não baterem, o commit fica feito,
e nada mais roda: a saída vai inteira à auditoria.

---

## F2: as páginas novas

**Arquivos:** os testes primeiro (o JSON do texto aprovado, a integração das páginas e a pasta de cada página em
`tests/paginas-abertas.test.ts`), depois `lib/termos.ts`, `app/sobre/page.tsx` e `app/termos/page.tsx`.

**O que ela entrega à F3:** o JSON com as quatro páginas (a política e a exclusão já com o YouTube e os cookies), e a
integração com o `blocos`, o `esperado` e o `desenhar` das quatro. A F3 só soma casos.

**Antes da F2:** o Victor abre o Docker Desktop (o pedido em texto passa antes pela auditoria), e o Passo F2.0 sobe o
banco de teste no projeto do compose da cópia, `ytx`.

### Os testes (primeiro)

O JSON tem um bloco por título, parágrafo ou item de lista, na ordem da página. O "@[a conta do painel]" é o contato,
que a página tira da `config`; o "{data}" é a data da versão dos termos, que a página tira do `lib/termos.ts`.

<!-- bloco: f2-textos-json -->
```json
{
  "sobre": [
    "MetodoChat",
    "O MetodoChat é um painel em português para a equipe que cuida das redes sociais de uma empresa ou de um criador. Ele usa só as APIs oficiais de cada rede, sem robô de navegador.",
    "O que o painel faz:",
    "Comentário vira mensagem: quando alguém comenta uma palavra-chave num post do Instagram, responde a um story ou manda uma mensagem, o painel responde no privado com a mensagem e o link que a equipe configurou.",
    "Conversas e contatos: a caixa de entrada das mensagens e a lista de quem interagiu com a conta.",
    "Publicações: a equipe escreve, agenda e publica posts no Instagram e no LinkedIn. Em breve, também vai enviar vídeos ao canal do YouTube conectado, com o título, a descrição e o público que ela escolher.",
    "Desempenho e atividade: se as mensagens estão saindo e o registro do que aconteceu.",
    "Como se conecta uma rede: o dono da conta conecta o próprio Instagram ou LinkedIn (e, em breve, o canal do YouTube) pela tela oficial da rede, quase sempre por um link de convite. O painel só publica o que a equipe agenda, e o dono pode desconectar a qualquer momento.",
    "Quem usa: só quem tem um login liberado pelo administrador do painel. Cada pessoa vê só as contas liberadas para ela.",
    "Links: Política de Privacidade (/privacidade), Termos de Uso (/termos), Exclusão de Dados (/exclusao-de-dados) e Entrar no painel (/entrar)."
  ],
  "termos": [
    "Termos de Uso",
    "Versão 1, de {data}.",
    "1. O que é o MetodoChat. Um painel para automatizar e publicar nas redes sociais de contas profissionais, pelas APIs oficiais do Instagram e do LinkedIn (e, em breve, do YouTube).",
    "2. Quem pode usar. Só quem tem um login liberado pelo administrador do painel. Cada login é pessoal. Quem usa o painel vê e mexe só nas contas liberadas para ele.",
    "3. A conexão das redes. O dono de cada conta conecta a própria rede pela tela oficial dela e pode desconectar a qualquer momento. Ao conectar, ele autoriza a equipe da conta no painel a responder mensagens e a publicar em nome da conta o que ela agendar no painel.",
    "4. O conteúdo. A equipe que agenda um post responde pelo que publica: o texto, as imagens, os vídeos e os direitos sobre eles. O conteúdo precisa seguir as regras de cada rede. O painel não revisa o conteúdo antes de publicar.",
    "5. O YouTube. Quem conecta um canal do YouTube ao painel aceita os Termos de Serviço do YouTube (https://www.youtube.com/t/terms). O painel usa os YouTube API Services e só envia ao canal os vídeos que a equipe agenda. O que o painel guarda do canal, por quanto tempo e como apagar está na Política de Privacidade.",
    "6. Os dados. O que o painel guarda, para que e como apagar está na Política de Privacidade (/privacidade) e na Exclusão de Dados (/exclusao-de-dados).",
    "7. O que o painel não garante. O painel depende das APIs de cada rede. Uma rede pode recusar, atrasar ou mudar uma publicação, ou mudar as próprias regras. Quando um post não sai, o painel mostra o motivo que a rede deu.",
    "8. Mudanças nestes termos. Uma versão nova tem número e data novos. Quem usa o painel aceita a versão nova antes de publicar de novo no YouTube.",
    "9. Contato. Dúvidas sobre estes termos: envie uma mensagem direta no Instagram para @[a conta do painel]."
  ],
  "privacidade": [
    "Política de Privacidade",
    "Este aplicativo é uma ferramenta de automação para contas profissionais do Instagram conectadas a este painel: quando alguém comenta uma palavra-chave em um post, responde a um story ou envia uma mensagem, o aplicativo envia uma mensagem direta automática em nome da conta conectada.",
    "Dados coletados",
    "Para funcionar, o aplicativo recebe da API oficial do Instagram (Meta Platforms) e armazena, de quem interage com a conta conectada: o identificador, o nome de usuário, o nome e a foto do perfil; o texto de comentários e mensagens recebidos; e os horários dessas interações. Quando a automação pede para seguir a conta, o aplicativo também consulta se a pessoa já segue. Quando uma automação faz uma pergunta na conversa, o aplicativo guarda a resposta que a pessoa escreve, como o nome, o e-mail, o telefone, a data de nascimento ou o ramo de atuação. Não coletamos senhas nem dados de navegação.",
    "LinkedIn",
    "Quando o dono de uma conta conecta o próprio LinkedIn pelo link de convite, o aplicativo guarda o identificador dele no LinkedIn, o nome e a autorização de publicar que o LinkedIn entrega, válida por 60 dias. Esses dados servem só para publicar no perfil dele o que for agendado no painel.",
    "Para apagar: o administrador usa o \"Desconectar\" na Configuração, ou você faz o pedido de exclusão (abaixo). O aplicativo apaga a autorização e para de usá-la; no LinkedIn, ela vence sozinha em até 60 dias.",
    "YouTube",
    "Quando o dono de um canal do YouTube conecta o canal pelo link de convite, este aplicativo passa a usar os YouTube API Services. Ao conectar, ele aceita os Termos de Serviço do YouTube (https://www.youtube.com/t/terms), e os dados que o Google trata seguem a Política de Privacidade do Google (https://policies.google.com/privacy).",
    "O que o aplicativo guarda: o identificador e o nome do canal e a autorização que o Google entrega. Quando um vídeo é publicado, ele guarda também o identificador do vídeo e o público com que o YouTube o publicou. O título, a descrição e as respostas sobre crianças e sobre IA são escritos pela equipe da conta no painel.",
    "Para que: só para enviar ao canal os vídeos que a equipe da conta agenda no painel, mostrar no painel o nome do canal e o andamento de cada envio, e conferir, de tempos em tempos, que a autorização continua valendo.",
    "Quem vê: o dono do canal, a equipe da conta que ele autorizou no convite e a operação do painel (o suporte e a auditoria), que vê o andamento dos envios. Os dados do YouTube não são vendidos nem compartilhados com terceiros, fora os serviços que guardam e rodam o painel. O vídeo, o título e a descrição vão só ao YouTube.",
    "Por quanto tempo: o identificador do vídeo e o público com que ele saiu são apagados 30 dias depois da publicação. O nome do canal e a autorização são conferidos de novo no Google pelo menos a cada 30 dias. Se a autorização deixar de valer, o aplicativo apaga a conexão do canal na hora em que percebe.",
    "Para apagar:",
    "o administrador usa o \"Desconectar\" na Configuração: o aplicativo cancela a autorização no Google e apaga na hora os dados do canal;",
    "o dono do canal pode tirar o acesso a qualquer momento na página de permissões da conta do Google (https://security.google.com/settings/security/permissions). O aplicativo percebe e apaga os dados do canal em até 30 dias;",
    "ou você faz o pedido de exclusão (/exclusao-de-dados), atendido em até 7 dias.",
    "Apagar os dados deste aplicativo não apaga nada no YouTube: os vídeos já publicados continuam no canal, e só o dono os apaga pelo YouTube.",
    "Uso dos dados",
    "Os dados são usados para enviar as respostas automáticas configuradas pelo administrador e para mostrar o histórico e a lista de contatos no painel privado. O que a pessoa escreve quando a automação pergunta (como o nome, o e-mail, o telefone e o ramo de atuação) pode ser exportado pelo titular da conta conectada para entrar em contato com ela, inclusive com ofertas, pelos canais que ela informou. As planilhas podem levar também a categoria que a equipe marca em cada contato no painel. O nome de usuário, o nome e a foto do perfil do Instagram servem só para as mensagens e para o painel. As planilhas exportadas ficam sob a responsabilidade do titular da conta conectada: o pedido de exclusão apaga os dados deste aplicativo, mas não as cópias que ele já tenha baixado. Os dados não são vendidos.",
    "Armazenamento",
    "Os dados ficam em banco de dados PostgreSQL protegido, acessível apenas pelo servidor do aplicativo. O acesso ao painel é protegido por senha.",
    "Cookies",
    "O aplicativo grava cookies no navegador de quem entra no painel e de quem abre um link de convite, só para manter a pessoa conectada e para concluir a conexão da rede com segurança. Ele não usa cookies de anúncio nem de rastreamento.",
    "Exclusão de dados",
    "Você pode solicitar a exclusão dos seus dados a qualquer momento. Veja as instruções em /exclusao-de-dados.",
    "Contato",
    "Dúvidas sobre esta política: envie uma mensagem direta no Instagram para @[a conta do painel]."
  ],
  "exclusao": [
    "Exclusão de Dados",
    "O que este aplicativo guarda de quem interage com a conta conectada, e para que serve, está na Política de Privacidade, em /privacidade.",
    "Para solicitar a exclusão de todos os seus dados, envie uma mensagem direta no Instagram para @[a conta do painel] pedindo a exclusão dos seus dados.",
    "A exclusão é feita em até 7 dias e remove todos os registros associados ao seu usuário do banco de dados desta instância.",
    "Se você conectou o seu LinkedIn a este aplicativo, ele guarda o seu identificador no LinkedIn, o seu nome e a autorização de publicar, válida por 60 dias. A exclusão apaga esses dados, e o aplicativo para de usar a autorização; no LinkedIn, ela vence sozinha em até 60 dias. O administrador também pode apagá-los na hora, pelo \"Desconectar\" da Configuração.",
    "Se você conectou um canal do YouTube a este aplicativo, ele guarda o identificador e o nome do canal, a autorização que o Google entrega e, por até 30 dias depois de cada publicação, o identificador do vídeo e o público com que ele saiu. A exclusão apaga esses dados em até 7 dias e cancela a autorização no Google. O administrador também pode apagá-los na hora, pelo \"Desconectar\" da Configuração, e você pode tirar o acesso pela página de permissões da sua conta do Google (https://security.google.com/settings/security/permissions). Apagar os dados deste aplicativo não apaga nada no YouTube: os vídeos já publicados continuam no seu canal."
  ]
}
```

<!-- bloco: f2-teste-integracao -->
```ts
// AS PÁGINAS ABERTAS DIZEM O TEXTO APROVADO, INTEIRO, NA ORDEM E SEM NADA A MAIS (docs/specs/2026-12-17-youtube.md, §1, a
// Parte 1 do YouTube). O texto é o que a auditoria aprovou e a leitura jurídica leu em 21/12/2026, sem mudança. Ele mora
// em ./textos-das-paginas-abertas.json, um bloco por título, parágrafo ou item de lista, e o plano da Parte 1 confere esse
// arquivo contra o texto lido, por um roteiro. Aqui, cada página é desenhada em HTML de verdade, contra o banco
// descartável (a /termos, a política e a exclusão leem a `config`), e os blocos dela têm de ser IGUAIS aos do JSON, na
// ordem e sem nada a mais.
//
// OS BLOCOS: o fim de cada título, parágrafo ou item de lista vira uma quebra, e as marcas de dentro da frase (o link e
// o negrito) saem sem pôr espaço no lugar: um link no meio da frase não pode abrir um espaço que a pessoa não vê
// ("(/privacidade)", e não "( /privacidade )"). A comparação é bloco a bloco, como a do roteiro que confere o JSON: dois
// parágrafos num `<p>` só, ou um parágrafo partido em dois, também caem (o 812).
//
// O @ DO CONTATO é o da conta do Instagram do painel, pela `config`, como hoje: o JSON diz "@[a conta do painel]", e o
// arquivo grava uma conta de teste antes de desenhar. A data da versão dos termos vem do lib/termos.ts: o JSON diz
// "{data}", e um caso exige que ela seja uma data por extenso.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeAll, describe, expect, it } from "vitest";
import { bancoDescartavel } from "./harness";

type Pagina = "sobre" | "termos" | "privacidade" | "exclusao";
type ModuloSobre = typeof import("@/app/sobre/page");
type ModuloTermos = typeof import("@/app/termos/page");
type ModuloPrivacidade = typeof import("@/app/privacidade/page");
type ModuloExclusao = typeof import("@/app/exclusao-de-dados/page");
type ModuloVersao = typeof import("@/lib/termos");

const TEXTOS = JSON.parse(
  readFileSync(fileURLToPath(new URL("./textos-das-paginas-abertas.json", import.meta.url)), "utf8")
) as Record<Pagina, string[]>;
const PAGINAS: Pagina[] = ["sobre", "termos", "privacidade", "exclusao"];
const CONTA = "painel.de.teste";
const MESES = "janeiro|fevereiro|março|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro";

const banco = bancoDescartavel();

let sobre: ModuloSobre;
let termos: ModuloTermos;
let privacidade: ModuloPrivacidade;
let exclusao: ModuloExclusao;
let versao: ModuloVersao;

beforeAll(async () => {
  await banco.db().sql().query("update config set username = $1 where id = 1", [CONTA]);
  sobre = await import("@/app/sobre/page");
  termos = await import("@/app/termos/page");
  privacidade = await import("@/app/privacidade/page");
  exclusao = await import("@/app/exclusao-de-dados/page");
  versao = await import("@/lib/termos");
});

const desenhar: Record<Pagina, () => Promise<string>> = {
  sobre: async () => renderToStaticMarkup(sobre.default()),
  termos: async () => renderToStaticMarkup(await termos.default()),
  privacidade: async () => renderToStaticMarkup(await privacidade.default()),
  exclusao: async () => renderToStaticMarkup(await exclusao.default()),
};

/** Os blocos que a pessoa lê: o fim de cada título, parágrafo ou item de lista vira uma quebra; as outras marcas saem
 *  sem deixar espaço; as entidades voltam a ser letras; e cada linha fica com os espaços limpos, sem as vazias. */
const blocos = (html: string) =>
  html
    .replace(/<\/(p|li|h1|h2)>/g, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .split("\n")
    .map((linha) => linha.replace(/\s+/g, " ").trim())
    .filter((linha) => linha !== "");

/** Os blocos aprovados de uma página, com o @ da conta de teste e a data da versão dos termos. */
const esperado = (pagina: Pagina) =>
  TEXTOS[pagina].map((b) =>
    b.split("@[a conta do painel]").join(`@${CONTA}`).split("{data}").join(versao.TERMOS_DE_USO.data)
  );

describe("o texto aprovado, bloco a bloco, na ordem e sem nada a mais", () => {
  it("a /sobre", async () => {
    expect(blocos(await desenhar.sobre())).toEqual(esperado("sobre"));
  });

  it("a /termos", async () => {
    expect(blocos(await desenhar.termos())).toEqual(esperado("termos"));
  });
});

describe("os links e a data", () => {
  it("a /sobre liga a política, os termos, a exclusão e o login", async () => {
    const html = await desenhar.sobre();
    for (const href of ["/privacidade", "/termos", "/exclusao-de-dados", "/entrar"]) {
      expect(html, href).toContain(`href="${href}"`);
    }
  });

  it("a /termos liga os termos do YouTube, a política e a exclusão", async () => {
    const html = await desenhar.termos();
    for (const href of ["https://www.youtube.com/t/terms", "/privacidade", "/exclusao-de-dados"]) {
      expect(html, href).toContain(`href="${href}"`);
    }
  });

  it("os termos são a versão 1, com uma data por extenso, e nenhuma página aberta mostra colchete, chave ou (novo)", async () => {
    expect(versao.TERMOS_DE_USO.versao).toBe(1);
    expect(versao.TERMOS_DE_USO.data).toMatch(new RegExp(`^([1-9]|[12][0-9]|3[01]) de (${MESES}) de 20[0-9]{2}$`));
    for (const pagina of PAGINAS) {
      const texto = blocos(await desenhar[pagina]()).join("\n");
      expect(texto, pagina).not.toMatch(/[[\]{}]/);
      expect(texto, pagina).not.toContain("(novo)");
    }
  });
});
```

<!-- bloco: f2-paginas-import-hoje -->
```ts
import { readFileSync } from "node:fs";
```

<!-- bloco: f2-paginas-import-novo -->
```ts
import { readdirSync, readFileSync } from "node:fs";
```

<!-- bloco: f2-paginas-fim-hoje -->
```ts
  it("as páginas que o porteiro abre são as que a casca desenha sem o menu", () => {
    expect([...lista("app/app-shell.tsx", "PUBLIC_PATHS")].sort()).toEqual(paginasDoPorteiro().sort());
  });
});
```

<!-- bloco: f2-paginas-fim-novo -->
```ts
  it("as páginas que o porteiro abre são as que a casca desenha sem o menu", () => {
    expect([...lista("app/app-shell.tsx", "PUBLIC_PATHS")].sort()).toEqual(paginasDoPorteiro().sort());
  });

  // O PORTEIRO ABRE A PASTA INTEIRA (proxy.ts:45): uma rota, uma página filha ou uma action na /sobre ou na /termos
  // também passaria sem a sessão. A pasta de cada uma tem só a página, e a página não tem action nem formulário.
  it("a pasta da /sobre e a da /termos têm só a página, sem rota, sem página filha e sem action", () => {
    for (const pasta of ["app/sobre", "app/termos"]) {
      expect(readdirSync(`${RAIZ}/${pasta}`, { recursive: true }).map(String).sort(), pasta).toEqual(["page.tsx"]);
      expect(readFileSync(`${RAIZ}/${pasta}/page.tsx`, "utf8"), pasta).not.toMatch(/use server|<form/);
    }
  }, 60_000);
});
```

- [ ] **Passo F2.0: subir o banco de teste (depois de o Victor abrir o Docker Desktop)**

```bash
set -o pipefail
S="C:/Users/Usuario/AppData/Local/Temp/claude/s/573732497348/scratchpad"
G="$S/ytx"; RAMO=youtube-parte1
cd "$G" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
test -e .env.local && test ! -s .env.local || { echo "o .env.local não está vazio: pare"; exit 1; }
docker info --format '{{.ServerVersion}}' >/dev/null 2>&1 || { echo "o Docker não responde: pare"; exit 1; }
docker ps -a --filter name=^metodochat-banco-de-teste$ --format '{{.Names}} | {{.Status}} | projeto={{.Label "com.docker.compose.project"}}'; echo "(acima: o que já existe com o nome; vazio = nada)"
test -z "$(docker ps -a --filter name=^metodochat-banco-de-teste$ --format '{{.Names}}')" || { echo "já existe um container com o nome: pare"; exit 1; }
docker ps --format '{{.Names}} | {{.Ports}}' | grep -E ':5434->' && { echo "a porta 5434 já está em uso: pare"; exit 1; }
npm run banco:teste || { echo "o banco:teste falhou: pare"; exit 1; }
docker ps --filter name=^metodochat-banco-de-teste$ --format '{{.Names}} | {{.Status}} | {{.Ports}} | projeto={{.Label "com.docker.compose.project"}}'
date -u '+%d/%m/%Y %H:%M:%SZ'
```

Esperado: "nenhuma variável com URL de banco"; nada com o nome antes ("(acima: …)" sozinho), a porta 5434 livre, a
saída do `docker compose up -d --wait`, e o container "healthy", no `127.0.0.1:5434->5432/tcp`, com `projeto=ytx`; o
date.

- [ ] **Passo F2.1: os testes, a conferência dos textos, e o vermelho medido com o código ausente**

```bash
set -o pipefail
S="C:/Users/Usuario/AppData/Local/Temp/claude/s/573732497348/scratchpad"
L="$S/youtube-2112/parte1"; P="$L/plano.md"; G="$S/ytx"; RAMO=youtube-parte1
T="$S/youtube-2112/texto-victor-leitura-v2.txt"; V4="$S/youtube-2112/textos/textos-youtube-v4.md"
cd "$G" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
test -z "$(git status --porcelain -uall)" || { echo "a árvore não está limpa: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
test -e .env.local && test ! -s .env.local || { echo "o .env.local não está vazio: pare"; exit 1; }
docker ps --filter name=^metodochat-banco-de-teste$ --filter health=healthy --format '{{.Names}} | {{.Status}} | {{.Ports}}' | grep -F '127.0.0.1:5434->5432/tcp' || { echo "o banco de teste não está de pé e saudável no 127.0.0.1:5434: pare"; exit 1; }
U="postgresql://postgres:postgres@127.0.0.1:5434/metodochat_testes"
case "$U" in "postgresql://postgres:postgres@127.0.0.1:5434/"*) echo "a integração vai ao 127.0.0.1:5434";; *) echo "a URL não é a do container: pare"; exit 1;; esac
node "$L/extrair-bloco.mjs" "$P" f2-textos-json "$G/testes-integracao/textos-das-paginas-abertas.json" || exit 1
node "$L/extrair-bloco.mjs" "$P" f2-teste-integracao "$G/testes-integracao/paginas-abertas-textos.integracao.ts" || exit 1
node "$L/aplicar-trecho.mjs" "$P" tests/paginas-abertas.test.ts f2-paginas-import-hoje f2-paginas-import-novo f2-paginas-fim-hoje f2-paginas-fim-novo || exit 1
node "$L/conferir-textos.mjs" "$T" "$V4" "$G/testes-integracao/textos-das-paginas-abertas.json"; echo "conferência: $?"
test "$(sha256sum < testes-integracao/textos-das-paginas-abertas.json | cut -c1-64)" = ba01023848989d269b391a26104581a0161f3287d383db49a7f832e58106a141 && echo "o JSON é o do ensaio" || { echo "o JSON não é o do ensaio: pare"; exit 1; }
npx --no-install vitest run tests/paginas-abertas.test.ts > "$L/exec-f2-vermelho-puros.log" 2>&1; echo "vitest: $?"
sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f2-vermelho-puros.log" | grep -E "^\s*(Test Files|Tests)\s|^\s*×"
DATABASE_URL_TESTES="$U" npx --no-install vitest run --config vitest.integracao.config.ts testes-integracao/paginas-abertas-textos.integracao.ts > "$L/exec-f2-vermelho-integracao.log" 2>&1; echo "integração: $?"
sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f2-vermelho-integracao.log" | grep -E "rede-global\] ALVO|^\s*(Test Files|Tests)\s|^\s*×|Error:"
date -u '+%d/%m/%Y %H:%M:%SZ'
```

Esperado: "nenhuma variável com URL de banco"; a linha do container; "a integração vai ao 127.0.0.1:5434"; os dois
"GRAVADO" (o JSON e a integração); "TROCADO: tests/paginas-abertas.test.ts (…; fim de linha LF)"; "textos: igual" e
"conferência: 0"; "o JSON é o do ensaio"; "vitest: 1", um "×" (a pasta da /sobre e a da /termos, que ainda não
existem), "Tests 1 failed | 3 passed (4)"; "integração: 1", o "[rede-global] ALVO: banco de TESTE…", e o arquivo
inteiro caído ao carregar, porque `@/app/sobre/page` ainda não existe: o "Error:" da importação e "Tests 5 skipped
(5)", como no ensaio; o date. Se algum caso passar, é divergência.

### O código

<!-- bloco: f2-lib-termos -->
```ts
// A VERSÃO DOS TERMOS DE USO (docs/specs/2026-12-17-youtube.md, §1 e §3). A página /termos mostra o número e a data, e
// a Parte 2 grava o número no aceite do convite (o `termos_versao`). Uma versão nova ganha número e data novos (o item
// 8 dos termos). A data é a do dia em que a versão vai ao ar, por extenso, e um caso da integração das páginas abertas
// exige essa forma.
export const TERMOS_DE_USO = { versao: 1, data: "21 de dezembro de 2026" } as const;
```

<!-- bloco: f2-pagina-sobre -->
```tsx
// A PÁGINA INICIAL ABERTA (docs/specs/2026-12-17-youtube.md, §1, a Parte 1 do YouTube): o que o painel faz, para quem
// e com quais redes, e os links das páginas abertas e do login. O app do Google pede uma página inicial que descreva o
// app e que não seja só a tela de login, com o link da política. O texto é o que a auditoria aprovou e a leitura
// jurídica leu em 21/12/2026, palavra por palavra: testes-integracao/paginas-abertas-textos.integracao.ts confere a
// página inteira. O YouTube aparece como "em breve" até a Parte 3, quando estas duas frases mudam para o que ele faz.
//
// O TEXTO MORA TODO AQUI, sem componente filho, como na /privacidade (o 375).
//
// ABERTA, SEM A SESSÃO: o "/sobre" está na PUBLIC_PREFIXES do proxy.ts e na PUBLIC_PATHS do app/app-shell.tsx, e
// tests/paginas-abertas.test.ts confere as duas listas e que esta pasta só tem esta página.
export const metadata = { title: "Sobre o MetodoChat" };

const LINK = "text-tinta underline dark:text-tinta-escuro";

export default function SobrePage() {
  return (
    <article className="mx-auto max-w-2xl space-y-4 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
      <h1 className="titulo text-2xl font-bold text-zinc-900 dark:text-zinc-100">MetodoChat</h1>
      <p>
        O MetodoChat é um painel em português para a equipe que cuida das redes sociais de uma empresa ou de um
        criador. Ele usa só as APIs oficiais de cada rede, sem robô de navegador.
      </p>
      <p>O que o painel faz:</p>
      <ul className="list-disc space-y-2 pl-5">
        <li>
          <strong>Comentário vira mensagem:</strong> quando alguém comenta uma palavra-chave num post do Instagram,
          responde a um story ou manda uma mensagem, o painel responde no privado com a mensagem e o link que a equipe
          configurou.
        </li>
        <li>
          <strong>Conversas e contatos:</strong> a caixa de entrada das mensagens e a lista de quem interagiu com a
          conta.
        </li>
        <li>
          <strong>Publicações:</strong> a equipe escreve, agenda e publica posts no Instagram e no LinkedIn. Em breve,
          também vai enviar vídeos ao canal do YouTube conectado, com o título, a descrição e o público que ela
          escolher.
        </li>
        <li>
          <strong>Desempenho e atividade:</strong> se as mensagens estão saindo e o registro do que aconteceu.
        </li>
      </ul>
      <p>
        Como se conecta uma rede: o dono da conta conecta o próprio Instagram ou LinkedIn (e, em breve, o canal do
        YouTube) pela tela oficial da rede, quase sempre por um link de convite. O painel só publica o que a equipe
        agenda, e o dono pode desconectar a qualquer momento.
      </p>
      <p>
        Quem usa: só quem tem um login liberado pelo administrador do painel. Cada pessoa vê só as contas liberadas
        para ela.
      </p>
      <p>
        Links: Política de Privacidade (
        <a href="/privacidade" className={LINK}>
          /privacidade
        </a>
        ), Termos de Uso (
        <a href="/termos" className={LINK}>
          /termos
        </a>
        ), Exclusão de Dados (
        <a href="/exclusao-de-dados" className={LINK}>
          /exclusao-de-dados
        </a>
        ) e Entrar no painel (
        <a href="/entrar" className={LINK}>
          /entrar
        </a>
        ).
      </p>
    </article>
  );
}
```

<!-- bloco: f2-pagina-termos -->
```tsx
import { getConfig } from "@/lib/db";
import { TERMOS_DE_USO } from "@/lib/termos";

// OS TERMOS DE USO (docs/specs/2026-12-17-youtube.md, §1, a Parte 1 do YouTube): o uso do painel e, para o YouTube,
// que quem conecta um canal aceita os Termos de Serviço do YouTube, com o link. O texto é o que a auditoria aprovou e a
// leitura jurídica leu em 21/12/2026, palavra por palavra: testes-integracao/paginas-abertas-textos.integracao.ts
// confere a página inteira. A versão e a data moram no lib/termos.ts, que a Parte 2 grava no aceite do convite.
//
// O CONTATO é o mesmo da política de privacidade: o @ da conta do Instagram do painel, pela `config`. O texto mora
// todo aqui, sem componente filho, como na /privacidade (o 375).
//
// ABERTA, SEM A SESSÃO: o "/termos" está na PUBLIC_PREFIXES do proxy.ts e na PUBLIC_PATHS do app/app-shell.tsx, e
// tests/paginas-abertas.test.ts confere as duas listas e que esta pasta só tem esta página.
export const metadata = { title: "Termos de Uso" };
export const dynamic = "force-dynamic";

const LINK = "text-tinta underline dark:text-tinta-escuro";

export default async function TermosPage() {
  const config = await getConfig().catch(() => null);
  const owner = config?.username ? `@${config.username}` : "a conta de Instagram conectada a esta instância";

  return (
    <article className="mx-auto max-w-2xl space-y-4 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
      <h1 className="titulo text-2xl font-bold text-zinc-900 dark:text-zinc-100">Termos de Uso</h1>
      <p>
        Versão {TERMOS_DE_USO.versao}, de {TERMOS_DE_USO.data}.
      </p>
      <p>
        <strong>1. O que é o MetodoChat.</strong> Um painel para automatizar e publicar nas redes sociais de contas
        profissionais, pelas APIs oficiais do Instagram e do LinkedIn (e, em breve, do YouTube).
      </p>
      <p>
        <strong>2. Quem pode usar.</strong> Só quem tem um login liberado pelo administrador do painel. Cada login é
        pessoal. Quem usa o painel vê e mexe só nas contas liberadas para ele.
      </p>
      <p>
        <strong>3. A conexão das redes.</strong> O dono de cada conta conecta a própria rede pela tela oficial dela e
        pode desconectar a qualquer momento. Ao conectar, ele autoriza a equipe da conta no painel a responder
        mensagens e a publicar em nome da conta o que ela agendar no painel.
      </p>
      <p>
        <strong>4. O conteúdo.</strong> A equipe que agenda um post responde pelo que publica: o texto, as imagens, os
        vídeos e os direitos sobre eles. O conteúdo precisa seguir as regras de cada rede. O painel não revisa o
        conteúdo antes de publicar.
      </p>
      <p>
        <strong>5. O YouTube.</strong> Quem conecta um canal do YouTube ao painel aceita os Termos de Serviço do
        YouTube (
        <a href="https://www.youtube.com/t/terms" className={LINK}>
          https://www.youtube.com/t/terms
        </a>
        ). O painel usa os YouTube API Services e só envia ao canal os vídeos que a equipe agenda. O que o painel
        guarda do canal, por quanto tempo e como apagar está na Política de Privacidade.
      </p>
      <p>
        <strong>6. Os dados.</strong> O que o painel guarda, para que e como apagar está na Política de
        Privacidade (
        <a href="/privacidade" className={LINK}>
          /privacidade
        </a>
        ) e na Exclusão de Dados (
        <a href="/exclusao-de-dados" className={LINK}>
          /exclusao-de-dados
        </a>
        ).
      </p>
      <p>
        <strong>7. O que o painel não garante.</strong> O painel depende das APIs de cada rede. Uma rede pode recusar,
        atrasar ou mudar uma publicação, ou mudar as próprias regras. Quando um post não sai, o painel mostra o motivo
        que a rede deu.
      </p>
      <p>
        <strong>8. Mudanças nestes termos.</strong> Uma versão nova tem número e data novos. Quem usa o painel aceita a
        versão nova antes de publicar de novo no YouTube.
      </p>
      <p>
        <strong>9. Contato.</strong> Dúvidas sobre estes termos: envie uma mensagem direta no Instagram
        para {owner}.
      </p>
    </article>
  );
}
```

- [ ] **Passo F2.2: o código, o verde, as duas suítes sem banco, os tipos, o lint, a varredura e a guarda**

```bash
set -o pipefail
S="C:/Users/Usuario/AppData/Local/Temp/claude/s/573732497348/scratchpad"
L="$S/youtube-2112/parte1"; P="$L/plano.md"; G="$S/ytx"; RAMO=youtube-parte1
cd "$G" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
test -e .env.local && test ! -s .env.local || { echo "o .env.local não está vazio: pare"; exit 1; }
docker ps --filter name=^metodochat-banco-de-teste$ --filter health=healthy --format '{{.Names}} | {{.Status}} | {{.Ports}}' | grep -F '127.0.0.1:5434->5432/tcp' || { echo "o banco de teste não está de pé e saudável no 127.0.0.1:5434: pare"; exit 1; }
U="postgresql://postgres:postgres@127.0.0.1:5434/metodochat_testes"
case "$U" in "postgresql://postgres:postgres@127.0.0.1:5434/"*) echo "a integração vai ao 127.0.0.1:5434";; *) echo "a URL não é a do container: pare"; exit 1;; esac
test ! -e app/sobre && test ! -e app/termos && test ! -e lib/termos.ts || { echo "uma pasta ou arquivo novo já existe: pare"; exit 1; }
mkdir app/sobre app/termos || exit 1
node "$L/extrair-bloco.mjs" "$P" f2-lib-termos "$G/lib/termos.ts" || exit 1
node "$L/extrair-bloco.mjs" "$P" f2-pagina-sobre "$G/app/sobre/page.tsx" || exit 1
node "$L/extrair-bloco.mjs" "$P" f2-pagina-termos "$G/app/termos/page.tsx" || exit 1
DATABASE_URL_TESTES="$U" npx --no-install vitest run --config vitest.integracao.config.ts testes-integracao/paginas-abertas-textos.integracao.ts > "$L/exec-f2-verde-integracao.log" 2>&1; echo "integração: $?"
sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f2-verde-integracao.log" | grep -E "rede-global\] ALVO|^\s*(Test Files|Tests)\s|FAIL|×"
npm test > "$L/exec-f2-puros.log" 2>&1; echo "puros: $?"; sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f2-puros.log" | grep -E "^\s*(Test Files|Tests)\s|^\s*×"
npm run test:dom > "$L/exec-f2-tela.log" 2>&1; echo "tela: $?"; sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f2-tela.log" | grep -E "^\s*(Test Files|Tests)\s|^\s*×"
npx --no-install tsc --noEmit; echo "tsc: $?"
npx --no-install eslint lib/termos.ts app/sobre/page.tsx app/termos/page.tsx tests/paginas-abertas.test.ts testes-integracao/paginas-abertas-textos.integracao.ts; echo "eslint: $?"
node "$L/varrer-texto.mjs" lib/termos.ts app/sobre/page.tsx app/termos/page.tsx tests/paginas-abertas.test.ts testes-integracao/textos-das-paginas-abertas.json testes-integracao/paginas-abertas-textos.integracao.ts || exit 1
node "$L/guarda-youtube-v2.mjs" "$G" f2 "$RAMO"; echo "guarda: $?"
date -u '+%d/%m/%Y %H:%M:%SZ'
```

Esperado: a linha do container; "a integração vai ao 127.0.0.1:5434"; os três "GRAVADO"; "integração: 0", o "[rede-global]
ALVO: banco de TESTE…", "Test Files 1 passed (1)" e "Tests 5 passed (5)"; "puros: 0", com "Test Files 175 passed
(175)" e "Tests 4063 passed (4063)"; "tela: 0", com "Test Files 39 passed (39)" e "Tests 387 passed (387)"; "tsc: 0";
"eslint: 0"; seis "limpo … (LF)"; a guarda com os nove "dentro", "guarda (f2): só o previsto" e 0; o date.

- [ ] **Passo F2.3: o commit (um comando à parte)**

```bash
set -o pipefail
cd "C:/Users/Usuario/AppData/Local/Temp/claude/s/573732497348/scratchpad/ytx" || exit 1
test "$(git branch --show-current)" = youtube-parte1 && git add lib/termos.ts app/sobre/page.tsx app/termos/page.tsx tests/paginas-abertas.test.ts testes-integracao/textos-das-paginas-abertas.json testes-integracao/paginas-abertas-textos.integracao.ts && git commit -q -m "A página inicial aberta e os termos de uso, com o texto que a leitura jurídica leu e a versão 1 dos termos" && git log -1 --format='%H %T %s' && test "$(git rev-parse 'HEAD^{tree}')" = 326834e1544cf4a16090d49710786b72e7b8a1f5 && echo "árvore igual à do ensaio (F2)" && test "$(git show HEAD | git patch-id --stable | cut -c1-40)" = d7ceb23bbd87cfcdf6df7fc3d9a39e69c7d5bc17 && echo "patch-id igual ao do ensaio (F2)" && git show --stat --format= HEAD | tail -1 && date -u '+%d/%m/%Y %H:%M:%SZ' || { echo "o commit da F2 falhou, ou não é igual ao do ensaio: pare"; exit 1; }
```

Esperado: o commit, com a árvore `326834e1…`; "árvore igual à do ensaio (F2)"; "patch-id igual ao do ensaio (F2)"; "6
files changed, 351 insertions(+), 1 deletion(-)"; o date. Se a árvore ou o patch-id não baterem, nada mais roda: a
saída vai inteira à auditoria.

---

## F3: a política e a exclusão

**Arquivos:** os testes primeiro (dois trechos da integração das páginas abertas), depois `app/privacidade/page.tsx` e
`app/exclusao-de-dados/page.tsx`. O JSON não muda: ele já tem as quatro páginas desde a F2.

### Os testes (primeiro)

<!-- bloco: f3-integracao-textos-hoje -->
```ts
  it("a /termos", async () => {
    expect(blocos(await desenhar.termos())).toEqual(esperado("termos"));
  });
});
```

<!-- bloco: f3-integracao-textos-novo -->
```ts
  it("a /termos", async () => {
    expect(blocos(await desenhar.termos())).toEqual(esperado("termos"));
  });

  it("a política de privacidade, com o YouTube e os cookies", async () => {
    expect(blocos(await desenhar.privacidade())).toEqual(esperado("privacidade"));
  });

  it("a exclusão de dados, com o YouTube", async () => {
    expect(blocos(await desenhar.exclusao())).toEqual(esperado("exclusao"));
  });
});
```

<!-- bloco: f3-integracao-links-hoje -->
```ts
  it("a /termos liga os termos do YouTube, a política e a exclusão", async () => {
    const html = await desenhar.termos();
    for (const href of ["https://www.youtube.com/t/terms", "/privacidade", "/exclusao-de-dados"]) {
      expect(html, href).toContain(`href="${href}"`);
    }
  });
```

<!-- bloco: f3-integracao-links-novo -->
```ts
  it("a /termos liga os termos do YouTube, a política e a exclusão", async () => {
    const html = await desenhar.termos();
    for (const href of ["https://www.youtube.com/t/terms", "/privacidade", "/exclusao-de-dados"]) {
      expect(html, href).toContain(`href="${href}"`);
    }
  });

  it("a política liga os termos do YouTube, a política do Google, as permissões do Google e a exclusão", async () => {
    const html = await desenhar.privacidade();
    for (const href of [
      "https://www.youtube.com/t/terms",
      "https://policies.google.com/privacy",
      "https://security.google.com/settings/security/permissions",
      "/exclusao-de-dados",
    ]) {
      expect(html, href).toContain(`href="${href}"`);
    }
  });

  it("a exclusão liga a política e as permissões do Google", async () => {
    const html = await desenhar.exclusao();
    for (const href of ["/privacidade", "https://security.google.com/settings/security/permissions"]) {
      expect(html, href).toContain(`href="${href}"`);
    }
  });
```

- [ ] **Passo F3.1: os testes, e o vermelho medido com o código ausente**

```bash
set -o pipefail
S="C:/Users/Usuario/AppData/Local/Temp/claude/s/573732497348/scratchpad"
L="$S/youtube-2112/parte1"; P="$L/plano.md"; G="$S/ytx"; RAMO=youtube-parte1
cd "$G" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
test -z "$(git status --porcelain -uall)" || { echo "a árvore não está limpa: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
test -e .env.local && test ! -s .env.local || { echo "o .env.local não está vazio: pare"; exit 1; }
docker ps --filter name=^metodochat-banco-de-teste$ --filter health=healthy --format '{{.Names}} | {{.Status}} | {{.Ports}}' | grep -F '127.0.0.1:5434->5432/tcp' || { echo "o banco de teste não está de pé e saudável no 127.0.0.1:5434: pare"; exit 1; }
U="postgresql://postgres:postgres@127.0.0.1:5434/metodochat_testes"
case "$U" in "postgresql://postgres:postgres@127.0.0.1:5434/"*) echo "a integração vai ao 127.0.0.1:5434";; *) echo "a URL não é a do container: pare"; exit 1;; esac
node "$L/aplicar-trecho.mjs" "$P" testes-integracao/paginas-abertas-textos.integracao.ts f3-integracao-textos-hoje f3-integracao-textos-novo f3-integracao-links-hoje f3-integracao-links-novo || exit 1
DATABASE_URL_TESTES="$U" npx --no-install vitest run --config vitest.integracao.config.ts testes-integracao/paginas-abertas-textos.integracao.ts > "$L/exec-f3-vermelho-integracao.log" 2>&1; echo "integração: $?"
sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f3-vermelho-integracao.log" | grep -E "rede-global\] ALVO|^\s*(Test Files|Tests)\s|^\s*×"
date -u '+%d/%m/%Y %H:%M:%SZ'
```

Esperado: "TROCADO: testes-integracao/paginas-abertas-textos.integracao.ts (…; fim de linha LF)"; "integração: 1", o
"[rede-global] ALVO: banco de TESTE…", quatro "×" (a política e a exclusão inteiras, que ainda não têm o YouTube nem
os cookies; e os links das duas, que ainda não ligam o Google), "Test Files 1 failed (1)" e "Tests 4 failed | 5 passed
(9)"; o date.

### O código

<!-- bloco: f3-privacidade-youtube-hoje -->
```tsx
      <p>
        Para apagar: o administrador usa o &quot;Desconectar&quot; na Configuração, ou você faz o pedido de
        exclusão (abaixo). O aplicativo apaga a autorização e para de usá-la; no LinkedIn, ela vence sozinha em
        até 60 dias.
      </p>

      <h2 className="titulo text-lg font-semibold text-zinc-900 dark:text-zinc-100">Uso dos dados</h2>
```

<!-- bloco: f3-privacidade-youtube-novo -->
```tsx
      <p>
        Para apagar: o administrador usa o &quot;Desconectar&quot; na Configuração, ou você faz o pedido de
        exclusão (abaixo). O aplicativo apaga a autorização e para de usá-la; no LinkedIn, ela vence sozinha em
        até 60 dias.
      </p>

      {/* O YOUTUBE (docs/specs/2026-12-17-youtube.md, §1, o 777 e o 800): o texto que a auditoria aprovou e a leitura
          jurídica leu em 21/12/2026, palavra por palavra (testes-integracao/paginas-abertas-textos.integracao.ts). A
          seção vem antes de o YouTube funcionar no painel: ela diz o que acontece quando o dono conecta um canal, e o
          app do Google pede a política com ela antes da conexão (a Parte 2). O que o painel guarda e por quanto tempo
          é o da spec, §2 e §8. */}
      <h2 className="titulo text-lg font-semibold text-zinc-900 dark:text-zinc-100">YouTube</h2>
      <p>
        Quando o dono de um canal do YouTube conecta o canal pelo link de convite, este aplicativo passa a usar os
        YouTube API Services. Ao conectar, ele aceita os Termos de Serviço do YouTube (
        <a href="https://www.youtube.com/t/terms" className="text-tinta underline dark:text-tinta-escuro">
          https://www.youtube.com/t/terms
        </a>
        ), e os dados que o Google trata seguem a Política de Privacidade do Google (
        <a href="https://policies.google.com/privacy" className="text-tinta underline dark:text-tinta-escuro">
          https://policies.google.com/privacy
        </a>
        ).
      </p>
      <p>
        O que o aplicativo guarda: o identificador e o nome do canal e a autorização que o Google entrega. Quando um
        vídeo é publicado, ele guarda também o identificador do vídeo e o público com que o YouTube o publicou. O
        título, a descrição e as respostas sobre crianças e sobre IA são escritos pela equipe da conta no painel.
      </p>
      <p>
        Para que: só para enviar ao canal os vídeos que a equipe da conta agenda no painel, mostrar no painel o nome do
        canal e o andamento de cada envio, e conferir, de tempos em tempos, que a autorização continua valendo.
      </p>
      <p>
        Quem vê: o dono do canal, a equipe da conta que ele autorizou no convite e a operação do painel (o suporte e a
        auditoria), que vê o andamento dos envios. Os dados do YouTube não são vendidos nem compartilhados com
        terceiros, fora os serviços que guardam e rodam o painel. O vídeo, o título e a descrição vão só ao YouTube.
      </p>
      <p>
        Por quanto tempo: o identificador do vídeo e o público com que ele saiu são apagados 30 dias depois da
        publicação. O nome do canal e a autorização são conferidos de novo no Google pelo menos a cada 30 dias. Se a
        autorização deixar de valer, o aplicativo apaga a conexão do canal na hora em que percebe.
      </p>
      <p>Para apagar:</p>
      <ul className="list-disc space-y-1 pl-5">
        <li>
          o administrador usa o &quot;Desconectar&quot; na Configuração: o aplicativo cancela a autorização no Google e
          apaga na hora os dados do canal;
        </li>
        <li>
          o dono do canal pode tirar o acesso a qualquer momento na página de permissões da conta do Google (
          <a
            href="https://security.google.com/settings/security/permissions"
            className="text-tinta underline dark:text-tinta-escuro"
          >
            https://security.google.com/settings/security/permissions
          </a>
          ). O aplicativo percebe e apaga os dados do canal em até 30 dias;
        </li>
        <li>
          ou você faz o pedido de exclusão (
          <a href="/exclusao-de-dados" className="text-tinta underline dark:text-tinta-escuro">
            /exclusao-de-dados
          </a>
          ), atendido em até 7 dias.
        </li>
      </ul>
      <p>
        Apagar os dados deste aplicativo não apaga nada no YouTube: os vídeos já publicados continuam no canal, e só o
        dono os apaga pelo YouTube.
      </p>

      <h2 className="titulo text-lg font-semibold text-zinc-900 dark:text-zinc-100">Uso dos dados</h2>
```

<!-- bloco: f3-privacidade-cookies-hoje -->
```tsx
      <h2 className="titulo text-lg font-semibold text-zinc-900 dark:text-zinc-100">Armazenamento</h2>
      <p>
        Os dados ficam em banco de dados PostgreSQL protegido, acessível apenas pelo servidor do
        aplicativo. O acesso ao painel é protegido por senha.
      </p>
```

<!-- bloco: f3-privacidade-cookies-novo -->
```tsx
      <h2 className="titulo text-lg font-semibold text-zinc-900 dark:text-zinc-100">Armazenamento</h2>
      <p>
        Os dados ficam em banco de dados PostgreSQL protegido, acessível apenas pelo servidor do
        aplicativo. O acesso ao painel é protegido por senha.
      </p>

      {/* OS COOKIES (o 806): a seção vale para a página inteira, e não só para o YouTube. O login do painel grava o
          cookie da sessão, e o link de convite de todas as redes grava os cookies que concluem a conexão. */}
      <h2 className="titulo text-lg font-semibold text-zinc-900 dark:text-zinc-100">Cookies</h2>
      <p>
        O aplicativo grava cookies no navegador de quem entra no painel e de quem abre um link de convite, só para
        manter a pessoa conectada e para concluir a conexão da rede com segurança. Ele não usa cookies de anúncio nem
        de rastreamento.
      </p>
```

<!-- bloco: f3-exclusao-hoje -->
```tsx
        apagá-los na hora, pelo &quot;Desconectar&quot; da Configuração.
      </p>
    </article>
```

<!-- bloco: f3-exclusao-novo -->
```tsx
        apagá-los na hora, pelo &quot;Desconectar&quot; da Configuração.
      </p>
      {/* O YOUTUBE (docs/specs/2026-12-17-youtube.md, §1 e §8): o texto que a auditoria aprovou e a leitura jurídica leu
          em 21/12/2026 (testes-integracao/paginas-abertas-textos.integracao.ts). A exclusão cancela a autorização no
          Google, e o Desconectar também (a spec, §3). */}
      <p>
        Se você conectou um canal do YouTube a este aplicativo, ele guarda o identificador e o nome do canal, a
        autorização que o Google entrega e, por até 30 dias depois de cada publicação, o identificador do vídeo e o
        público com que ele saiu. A exclusão apaga esses dados em até 7 dias e cancela a autorização no Google. O
        administrador também pode apagá-los na hora, pelo &quot;Desconectar&quot; da Configuração, e você pode tirar o
        acesso pela página de permissões da sua conta do Google (
        <a
          href="https://security.google.com/settings/security/permissions"
          className="text-tinta underline dark:text-tinta-escuro"
        >
          https://security.google.com/settings/security/permissions
        </a>
        ). Apagar os dados deste aplicativo não apaga nada no YouTube: os vídeos já publicados continuam no seu canal.
      </p>
    </article>
```

- [ ] **Passo F3.2: o código, o verde, as integrações das páginas abertas, as duas suítes sem banco, o lint, a varredura
  e a guarda**

As duas integrações de hoje que leem estas páginas (`privacidade-linkedin` e `privacidade-dados-coletados`) rodam
junto: as frases delas não mudam, e o caso "sem revoga" da exclusão continua valendo (o parágrafo novo diz "cancela").

```bash
set -o pipefail
S="C:/Users/Usuario/AppData/Local/Temp/claude/s/573732497348/scratchpad"
L="$S/youtube-2112/parte1"; P="$L/plano.md"; G="$S/ytx"; RAMO=youtube-parte1
cd "$G" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
test -e .env.local && test ! -s .env.local || { echo "o .env.local não está vazio: pare"; exit 1; }
docker ps --filter name=^metodochat-banco-de-teste$ --filter health=healthy --format '{{.Names}} | {{.Status}} | {{.Ports}}' | grep -F '127.0.0.1:5434->5432/tcp' || { echo "o banco de teste não está de pé e saudável no 127.0.0.1:5434: pare"; exit 1; }
U="postgresql://postgres:postgres@127.0.0.1:5434/metodochat_testes"
case "$U" in "postgresql://postgres:postgres@127.0.0.1:5434/"*) echo "a integração vai ao 127.0.0.1:5434";; *) echo "a URL não é a do container: pare"; exit 1;; esac
node "$L/aplicar-trecho.mjs" "$P" app/privacidade/page.tsx f3-privacidade-youtube-hoje f3-privacidade-youtube-novo f3-privacidade-cookies-hoje f3-privacidade-cookies-novo || exit 1
node "$L/aplicar-trecho.mjs" "$P" app/exclusao-de-dados/page.tsx f3-exclusao-hoje f3-exclusao-novo || exit 1
DATABASE_URL_TESTES="$U" npx --no-install vitest run --config vitest.integracao.config.ts testes-integracao/paginas-abertas-textos.integracao.ts testes-integracao/privacidade-linkedin.integracao.ts testes-integracao/privacidade-dados-coletados.integracao.ts > "$L/exec-f3-verde-integracao.log" 2>&1; echo "integração: $?"
sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f3-verde-integracao.log" | grep -E "rede-global\] ALVO|^\s*(Test Files|Tests)\s|FAIL|×"
npm test > "$L/exec-f3-puros.log" 2>&1; echo "puros: $?"; sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f3-puros.log" | grep -E "^\s*(Test Files|Tests)\s|^\s*×"
npm run test:dom > "$L/exec-f3-tela.log" 2>&1; echo "tela: $?"; sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f3-tela.log" | grep -E "^\s*(Test Files|Tests)\s|^\s*×"
npx --no-install tsc --noEmit; echo "tsc: $?"
npx --no-install eslint app/privacidade/page.tsx app/exclusao-de-dados/page.tsx testes-integracao/paginas-abertas-textos.integracao.ts; echo "eslint: $?"
node "$L/varrer-texto.mjs" app/privacidade/page.tsx app/exclusao-de-dados/page.tsx testes-integracao/paginas-abertas-textos.integracao.ts || exit 1
node "$L/guarda-youtube-v2.mjs" "$G" f3 "$RAMO"; echo "guarda: $?"
date -u '+%d/%m/%Y %H:%M:%SZ'
```

Esperado: "TROCADO: app/privacidade/page.tsx (…; 77 -> 152 linhas, fim de linha LF)" e "TROCADO:
app/exclusao-de-dados/page.tsx (…; 40 -> 57 linhas, fim de linha LF)"; "integração: 0", o "[rede-global] ALVO: banco
de TESTE…", "Test Files 3 passed (3)" e "Tests 15 passed (15)" (os 9 novos, os 2 do LinkedIn e os 4 da prospecção);
"puros: 0" e "tela: 0", com as contagens da F2 (175/4063 e 39/387); "tsc: 0"; "eslint: 0"; três "limpo … (LF)"; a
guarda com os onze "dentro", "guarda (f3): só o previsto" e 0; o date.

- [ ] **Passo F3.3: o commit (um comando à parte)**

```bash
set -o pipefail
cd "C:/Users/Usuario/AppData/Local/Temp/claude/s/573732497348/scratchpad/ytx" || exit 1
test "$(git branch --show-current)" = youtube-parte1 && git add app/privacidade/page.tsx app/exclusao-de-dados/page.tsx testes-integracao/paginas-abertas-textos.integracao.ts && git commit -q -m "A política de privacidade e a exclusão de dados ganham o YouTube, e a política ganha os cookies" && git log -1 --format='%H %T %s' && test "$(git rev-parse 'HEAD^{tree}')" = 76ec9b355a130ebd4381293570e942312ab2bb12 && echo "árvore igual à do ensaio (F3)" && test "$(git show HEAD | git patch-id --stable | cut -c1-40)" = 6245a33522e4c74af0232fe36bb3991f27772f69 && echo "patch-id igual ao do ensaio (F3)" && git show --stat --format= HEAD | tail -1 && date -u '+%d/%m/%Y %H:%M:%SZ' || { echo "o commit da F3 falhou, ou não é igual ao do ensaio: pare"; exit 1; }
```

Esperado: o commit, com a árvore `76ec9b35…`; "árvore igual à do ensaio (F3)"; "patch-id igual ao do ensaio (F3)"; "3
files changed, 119 insertions(+)"; o date. Se a árvore ou o patch-id não baterem, nada mais roda: a saída vai inteira à
auditoria.

---

## Passo D: a data da Versão 1 (só se o dia do merge não for 21/12)

A caixa do "Li, pode executar" pergunta ao Victor o dia do merge. Se for 21/12/2026, este passo não roda: a data da
F2 já é a dele. Se for outro dia (em dezembro ou depois, até em janeiro), o bloco troca a data no `lib/termos.ts`, num
commit só dela, antes do push. A `NOVA` é a data inteira do dia que o Victor marcou, por extenso (por exemplo, "5 de
janeiro de 2027"), escrita no bloco antes do "pode" da auditoria; o bloco a confere pela mesma expressão do caso da
integração (o dia, o mês por extenso e o ano). A data de hoje sai do próprio `lib/termos.ts`, e não de um valor fixo.
O patch-id deste commit não tem ensaio: ele é medido e vai à auditoria. Se o merge passar para outro dia depois do
push, o Envio 7 roda este mesmo bloco de novo, só com a `NOVA` trocada.

```bash
set -o pipefail
S="C:/Users/Usuario/AppData/Local/Temp/claude/s/573732497348/scratchpad"
L="$S/youtube-2112/parte1"; G="$S/ytx"; RAMO=youtube-parte1
NOVA="__ de ____ de 20__"
cd "$G" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
test -z "$(git status --porcelain -uall)" || { echo "a árvore não está limpa: pare"; exit 1; }
node -e 'const MESES="janeiro|fevereiro|mar\u00e7o|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro";const d=process.argv[1];if(!new RegExp(`^([1-9]|[12][0-9]|3[01]) de (${MESES}) de 20[0-9]{2}$`).test(d)){console.log("a data nova não tem a forma do caso da integração: pare");process.exit(1)}console.log("a data nova: "+d)' "$NOVA" || exit 1
test "$(grep -c 'data: "' lib/termos.ts)" = 1 || { echo "a linha da data não aparece uma vez no lib/termos.ts: pare"; exit 1; }
HOJE="$(grep -o 'data: "[^"]*"' lib/termos.ts | sed 's/^data: "//; s/"$//')"
echo "a data de hoje no lib/termos.ts: $HOJE"
test -n "$HOJE" && test "$HOJE" != "$NOVA" || { echo "a data de hoje está vazia ou já é a nova: pare"; exit 1; }
node -e 'const fs=require("fs");const f="lib/termos.ts";const a=fs.readFileSync(f,"utf8");const b=a.replace(`data: "${process.argv[1]}"`,`data: "${process.argv[2]}"`);if(a===b){console.log("nada trocado: pare");process.exit(1)}fs.writeFileSync(f,b);console.log("TROCADO: lib/termos.ts")' "$HOJE" "$NOVA" || exit 1
grep -n "data:" lib/termos.ts
git diff --numstat; echo "(acima: 1 1 lib/termos.ts)"
node "$L/varrer-texto.mjs" lib/termos.ts || exit 1
node "$L/guarda-youtube-v2.mjs" "$G" f3 "$RAMO"; echo "guarda: $?"
date -u '+%d/%m/%Y %H:%M:%SZ'
```

Esperado: "a data nova: …" (a do dia marcado); "a data de hoje no lib/termos.ts: 21 de dezembro de 2026" (ou, no
Envio 7, a que o Passo D pôs); "TROCADO: lib/termos.ts"; a linha `data: "<a data nova>"`; "1 1 lib/termos.ts" e nada
mais; "limpo … (LF)"; a guarda com os onze "dentro" (o `lib/termos.ts` segue com 5 linhas novas) e 0; o date. O caso
da integração que exige a data por extenso roda no Passo 3.1, sobre o estado final. O "ç" de "março" vai no roteiro
como `\u00e7`, para não depender da codificação da linha de comando; a data nova chega pelo argumento.

O commit (um comando à parte):

```bash
set -o pipefail
cd "C:/Users/Usuario/AppData/Local/Temp/claude/s/573732497348/scratchpad/ytx" || exit 1
test "$(git branch --show-current)" = youtube-parte1 && git add lib/termos.ts && git commit -q -m "A data da versão 1 dos termos de uso passa a ser o dia do merge" && git log -1 --format='%H %T %s' && git show HEAD | git patch-id --stable && git show --stat --format= HEAD | tail -1 && date -u '+%d/%m/%Y %H:%M:%SZ' || { echo "o commit da data falhou: pare"; exit 1; }
```

Esperado: o commit, com a árvore; o patch-id (medido, vai à auditoria); "1 file changed, 1 insertion(+), 1
deletion(-)"; o date.

---

## Passo 3: o estado final, inteiro

- [ ] **Passo 3.1: a integração inteira, no banco de teste**

```bash
set -o pipefail
S="C:/Users/Usuario/AppData/Local/Temp/claude/s/573732497348/scratchpad"
L="$S/youtube-2112/parte1"; G="$S/ytx"; RAMO=youtube-parte1
cd "$G" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
test -z "$(git status --porcelain -uall)" || { echo "a árvore não está limpa: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
test -e .env.local && test ! -s .env.local || { echo "o .env.local não está vazio: pare"; exit 1; }
docker ps --filter name=^metodochat-banco-de-teste$ --filter health=healthy --format '{{.Names}} | {{.Status}} | {{.Ports}}' | grep -F '127.0.0.1:5434->5432/tcp' || { echo "o banco de teste não está de pé e saudável no 127.0.0.1:5434: pare"; exit 1; }
U="postgresql://postgres:postgres@127.0.0.1:5434/metodochat_testes"
case "$U" in "postgresql://postgres:postgres@127.0.0.1:5434/"*) echo "a integração vai ao 127.0.0.1:5434";; *) echo "a URL não é a do container: pare"; exit 1;; esac
DATABASE_URL_TESTES="$U" npx --no-install vitest run --config vitest.integracao.config.ts > "$L/exec-final-integracao.log" 2>&1; echo "integração inteira: $?"
sed 's/\x1b\[[0-9;]*m//g' "$L/exec-final-integracao.log" | grep -E "rede-global\] ALVO|^\s*(Test Files|Tests)\s|FAIL|×"
date -u '+%d/%m/%Y %H:%M:%SZ'
```

Esperado: "nenhuma variável com URL de banco"; a linha do container; "a integração vai ao 127.0.0.1:5434";
"integração inteira: 0", o "[rede-global] ALVO: banco de TESTE…", "Test Files 86 passed (86)" e "Tests 1080 passed | 8
skipped (1088)", como no ensaio; nenhum "FAIL" e nenhum "×"; o date. Os 8 pulados são os de "Restrições globais"; um
número diferente de pulados é divergência.

- [ ] **Passo 3.2: parar o banco de teste**

```bash
set -o pipefail
S="C:/Users/Usuario/AppData/Local/Temp/claude/s/573732497348/scratchpad"
G="$S/ytx"; RAMO=youtube-parte1
cd "$G" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
docker ps -a --filter name=^metodochat-banco-de-teste$ --format '{{.Names}} | {{.Status}} | projeto={{.Label "com.docker.compose.project"}}' | grep -F 'projeto=ytx' || { echo "o banco de teste não é o do projeto ytx: pare"; exit 1; }
npm run banco:teste:parar 2>&1 | tail -8; echo "parar: $?"
docker ps -a --filter name=^metodochat-banco-de-teste$ --format '{{.Names}}'; echo "(acima: o banco de teste; vazio = parado e apagado)"
test -z "$(docker ps -a --filter name=^metodochat-banco-de-teste$ --format '{{.Names}}')" || { echo "o banco de teste não saiu: pare"; exit 1; }
docker ps --format '{{.Names}}' | sort; echo "(acima: os containers de pé, todos de outros projetos)"
date -u '+%d/%m/%Y %H:%M:%SZ'
```

Esperado: a linha do container com `projeto=ytx`; a saída do `docker compose down -v`: o container e a rede
`ytx_default` saem (o compose usa `tmpfs`, sem volume, `docker-compose.yml:46`; o 815); "parar: 0"; nada antes do
"(acima: o banco de teste; …)"; os containers dos outros projetos de pé, sem mudança; o date. Depois deste passo, o
aviso ao Victor de que ele pode fechar o Docker Desktop, em texto, lido antes pela auditoria.

- [ ] **Passo 3.3: o `npm run verify` na cópia, sem banco, e a prova de que o diff não toca o banco**

O `verify` roda o lint, os tipos, os puros, a tela, a varredura e o `build`. O `build` começa pelo
`scripts/migrar.mjs --aplicar`, que, sem `VERCEL_ENV` e com o `.env.local` presente, pula sem abrir conexão ("MIGRAÇÃO
PULADA", `scripts/migrar.mjs:299-319`). O bloco confere as duas coisas antes.

```bash
set -o pipefail
S="C:/Users/Usuario/AppData/Local/Temp/claude/s/573732497348/scratchpad"
L="$S/youtube-2112/parte1"; G="$S/ytx"; RAMO=youtube-parte1; BASE=f426faae5a0962d0fa255a5bd336c803fe7c8ecc
cd "$G" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
test -z "$(git status --porcelain -uall)" || { echo "a árvore não está limpa: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
test -z "${VERCEL_ENV:-}" || { echo "o VERCEL_ENV existe neste ambiente: pare"; exit 1; }
test -e .env.local && test ! -s .env.local || { echo "o .env.local não está vazio: pare"; exit 1; }
git diff --stat "$BASE" HEAD -- migrations lib/db.ts; echo "(acima: o diff em migrations/ e lib/db.ts; vazio = não toca)"
test -z "$(git diff --name-only "$BASE" HEAD -- migrations lib/db.ts '*.sql')" || { echo "o diff toca o banco: pare"; exit 1; }
npm run verify > "$L/exec-final-verify.log" 2>&1; echo "verify: $?"
sed 's/\x1b\[[0-9;]*m//g' "$L/exec-final-verify.log" | grep -E "^\s*(Test Files|Tests)\s|^\s*×|MIGRAÇÃO PULADA|Compiled successfully|^npm (ERR|error)"
git status --porcelain -uall; echo "(status acima; vazio = limpo)"
node "$L/guarda-youtube-v2.mjs" "$G" f3 "$RAMO"; echo "guarda: $?"
git log --format='%h %s' "$BASE..HEAD"
date -u '+%d/%m/%Y %H:%M:%SZ'
```

Esperado: "nenhuma variável com URL de banco"; nada antes do "(acima: o diff em migrations/…)"; "verify: 0"; as linhas
dos puros (175/4063) e da tela (39/387); "MIGRAÇÃO PULADA"; o "Compiled successfully" do build; nenhum "×" e nenhum
"npm ERR"; nada antes do "(status acima; …)"; a guarda com os onze "dentro" e 0; os três commits das fases (quatro, com
o da data); o date. Um caso que cai por tempo é divergência (o 743).

---

## Passo 4: o plano, num commit próprio (o último antes do push)

O plano vai ao repositório como `docs/plans/2026-12-21-youtube-parte-1.md`, igual ao `$L/plano.md` aprovado (o sha256
da v3 que a auditoria aplicou do zero). Ele não traz caminho do scratchpad com dado de cliente, nem conta de verdade: a
varredura confere.

```bash
set -o pipefail
S="C:/Users/Usuario/AppData/Local/Temp/claude/s/573732497348/scratchpad"
L="$S/youtube-2112/parte1"; P="$L/plano.md"; G="$S/ytx"; RAMO=youtube-parte1; D=docs/plans/2026-12-21-youtube-parte-1.md
SHA=__
cd "$G" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
test -z "$(git status --porcelain -uall)" || { echo "a árvore não está limpa: pare"; exit 1; }
test "$(sha256sum < "$P" | cut -c1-64)" = "$SHA" || { echo "o plano não é o aprovado: pare"; exit 1; }
test ! -e "$D" || { echo "o $D já existe: pare"; exit 1; }
cp "$P" "$D" && cmp "$P" "$D" && echo "copiado, igual" || { echo "a cópia do plano falhou: pare"; exit 1; }
node "$L/varrer-texto.mjs" "$D" || exit 1
git status --porcelain -uall; echo "(acima: só ?? $D)"
date -u '+%d/%m/%Y %H:%M:%SZ'
```

Esperado: "copiado, igual"; "limpo … (LF)"; só "?? docs/plans/2026-12-21-youtube-parte-1.md"; o date. O `SHA` é o
sha256 da v3 aprovada, escrito no bloco antes do "pode".

O commit (um comando à parte):

```bash
set -o pipefail
cd "C:/Users/Usuario/AppData/Local/Temp/claude/s/573732497348/scratchpad/ytx" || exit 1
test "$(git branch --show-current)" = youtube-parte1 && git add docs/plans/2026-12-21-youtube-parte-1.md && git commit -q -m "O plano da Parte 1 do YouTube, as páginas abertas, como a auditoria aprovou" && git log -1 --format='%H %T %s' && test "$(git show --name-only --format= HEAD)" = docs/plans/2026-12-21-youtube-parte-1.md && echo "o commit toca só o plano" && git show HEAD | git patch-id --stable && git show --stat --format= HEAD | tail -1 && git log --format='%h %s' f426faa..HEAD && date -u '+%d/%m/%Y %H:%M:%SZ' || { echo "o commit do plano falhou: pare"; exit 1; }
```

Esperado: o commit, com a árvore; "o commit toca só o plano"; o patch-id; "1 file changed, N insertions(+)" (N = o
`wc -l` da v3); os quatro (ou cinco) commits desde a spec; o date.

---

## As mutações (só no ensaio)

A execução não roda as mutações: elas rodaram no ensaio (o V2.2 e o V2.3, em "O ensaio, medido"), sobre o mesmo
conteúdo que a execução repete (a árvore de cada fase igual). O roteiro e a tabela ficam aqui como o registro do que
foi provado.

Cada mutação muda um arquivo da cópia (ou cria um), roda os testes ditos, confere que caíram EXATAMENTE os casos da
tabela, e devolve o arquivo byte a byte. Depois de cada uma, a cópia tem de ficar limpa (o `git status` vazio, contra o
commit da F3); no fim do bloco, a guarda v2 da f3 sai com 0. As da integração rodam com o banco de teste de pé. O
roteiro é o `mutar-youtube.mjs`, abaixo; as trocas de cada mutação estão escritas nele, letra por letra.

| # | A mutação | O que tem de cair |
|---|---|---|
| M1 | `proxy.ts`: o `"/sobre",` sai da `PUBLIC_PREFIXES` | `proxy-ordem` (os públicos) e `paginas-abertas` (as duas, e as listas iguais) |
| M2 | `proxy.ts`: o `"/termos",` sai da `PUBLIC_PREFIXES` | os mesmos três |
| M3 | `proxy.ts:50` (a `:45` antes da F1): a conferência vira `pathname.startsWith(p)`, sem a barra | `proxy-ordem` (os vizinhos) |
| M4 | `app/app-shell.tsx`: o `"/sobre"` sai da `PUBLIC_PATHS` | `paginas-abertas` (as duas, e as listas iguais) |
| M5 | `app/app-shell.tsx`: a `PUBLIC_PATHS` ganha `"/sobre-x"` | `paginas-abertas` (as listas iguais) |
| M6 | uma página filha: `app/sobre/x/page.tsx` | `paginas-abertas` (a pasta só com a página) |
| M7 | uma rota: `app/termos/route.ts` | `paginas-abertas` (a pasta só com a página) |
| M8 | `app/termos/page.tsx`: um `"use server";` na primeira linha | `paginas-abertas` (sem action) |
| M9 | `app/sobre/page.tsx`: "Em breve," vira "Já" | integração (a /sobre) |
| M10 | `app/termos/page.tsx`: o item 8 sai | integração (a /termos) |
| M11 | `app/termos/page.tsx`: o `href` dos termos do YouTube troca, e o texto do link não | integração (os links da /termos) |
| M12 | `lib/termos.ts`: a data vira `"[a data em que a página for ao ar]"` | integração (a data e o colchete) |
| M13 | `app/privacidade/page.tsx`: a seção "Cookies" sai (o título e o parágrafo; o comentário fica) | integração (a política) |
| M14 | `app/privacidade/page.tsx`: o "Para que" e o "Quem vê" trocam de lugar | integração (a política) |
| M15 | `app/privacidade/page.tsx`: um espaço entre o parêntese e o link da exclusão | integração (a política) |
| M16 | `app/exclusao-de-dados/page.tsx`: "(novo) " no começo do parágrafo do YouTube | integração (a exclusão, e a data e a marca) |
| M17 | `app/exclusao-de-dados/page.tsx`: o `href` das permissões do Google sai, e o texto do link fica | integração (os links da exclusão) |
| M18 | o JSON: "sem robô de navegador" vira "sem robô do navegador" | o `conferir-textos.mjs` e a integração (a /sobre) |
| M19 | o JSON: os "Links" da /sobre voltam a ser uma lista, como na v4 | o `conferir-textos.mjs` (o bloco a bloco) |
| M20 | `app/privacidade/page.tsx`: o "Para que" e o "Quem vê" num `<p>` só (o 812) | integração (a política) |

---

### O roteiro das mutações

<!-- bloco: mutar-youtube.mjs -->
```js
// As mutações da Parte 1 do YouTube (21/12, a v2 do plano). Cada mutação muda um arquivo da cópia (ou cria um), roda os
// testes dela, confere que caíram EXATAMENTE os casos previstos (nem um a mais, nem um a menos, nenhum por tempo e
// nenhum arquivo caído sem caso), e devolve o arquivo byte a byte. Antes das mutações, uma rodada sem mutação de cada
// tipo pedido prova que tudo passa. Depois de cada uma, a cópia tem de estar limpa (o git status vazio). Na primeira
// divergência, devolve o arquivo e para, com 1.
// Os testes rodam pelo node, com o vitest da cópia (sem npx e sem shell), um de cada vez. Os puros rodam sem nenhuma
// variável com URL de banco; a integração roda só com a DATABASE_URL_TESTES do container de teste. O resultado de cada
// rodada (o JSON do vitest e a saída) fica na pasta de saída, que não pode existir antes.
// Uso: node mutar-youtube.mjs <raiz-da-copia> <texto-lido.txt> <textos-v4.md> <pasta-de-saida> <M1> [M2 ...]
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmdirSync, unlinkSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const RAMO = "ensaio-youtube-1";
const URL_TESTES = "postgresql://postgres:postgres@127.0.0.1:5434/metodochat_testes";
const ARQUIVOS = {
  puros: ["tests/proxy-ordem.test.ts", "tests/paginas-abertas.test.ts"],
  integracao: ["testes-integracao/paginas-abertas-textos.integracao.ts"],
};
const JSON_TEXTOS = "testes-integracao/textos-das-paginas-abertas.json";
const CONFERIR = join(dirname(fileURLToPath(import.meta.url)), "conferir-textos.mjs");
const PRIV = "app/privacidade/page.tsx";
const EXCL = "app/exclusao-de-dados/page.tsx";
const TERMOS = "app/termos/page.tsx";

// Os títulos dos casos, como estão nos testes.
const CASO = {
  publicos: "deixa os caminhos públicos passarem sem consultar a sessão",
  vizinhos: "os vizinhos da /sobre e da /termos continuam pedindo a sessão",
  abrem: "a /sobre e a /termos abrem sem a sessão e sem o menu",
  iguais: "as páginas que o porteiro abre são as que a casca desenha sem o menu",
  pasta: "a pasta da /sobre e a da /termos têm só a página, sem rota, sem página filha e sem action",
  sobre: "a /sobre",
  termos: "a /termos",
  politica: "a política de privacidade, com o YouTube e os cookies",
  exclusao: "a exclusão de dados, com o YouTube",
  linksTermos: "a /termos liga os termos do YouTube, a política e a exclusão",
  linksExclusao: "a exclusão liga a política e as permissões do Google",
  data: "os termos são a versão 1, com uma data por extenso, e nenhuma página aberta mostra colchete, chave ou (novo)",
};

const linhas = (...l) => `${l.join("\n")}\n`;
const PARA_QUE = linhas(
  "      <p>",
  "        Para que: só para enviar ao canal os vídeos que a equipe da conta agenda no painel, mostrar no painel o nome do",
  "        canal e o andamento de cada envio, e conferir, de tempos em tempos, que a autorização continua valendo.",
  "      </p>"
);
const QUEM_VE = linhas(
  "      <p>",
  "        Quem vê: o dono do canal, a equipe da conta que ele autorizou no convite e a operação do painel (o suporte e a",
  "        auditoria), que vê o andamento dos envios. Os dados do YouTube não são vendidos nem compartilhados com",
  "        terceiros, fora os serviços que guardam e rodam o painel. O vídeo, o título e a descrição vão só ao YouTube.",
  "      </p>"
);

// Cada mutação: as trocas ([arquivo, de, para]; o "de" tem de aparecer uma vez só no arquivo) ou o arquivo novo
// ([arquivo, conteúdo]), e o que tem de cair: nos puros e na integração, os títulos dos casos; na conferência, o true.
const MUTACOES = {
  M1: { trocas: [["proxy.ts", '  "/sobre",\n', ""]], caem: { puros: [CASO.publicos, CASO.abrem, CASO.iguais] } },
  M2: { trocas: [["proxy.ts", '  "/termos",\n', ""]], caem: { puros: [CASO.publicos, CASO.abrem, CASO.iguais] } },
  M3: {
    trocas: [
      [
        "proxy.ts",
        "PUBLIC_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`))",
        "PUBLIC_PREFIXES.some((p) => pathname.startsWith(p))",
      ],
    ],
    caem: { puros: [CASO.vizinhos] },
  },
  M4: {
    trocas: [["app/app-shell.tsx", '"/convite", "/sobre", "/termos"]', '"/convite", "/termos"]']],
    caem: { puros: [CASO.abrem, CASO.iguais] },
  },
  M5: {
    trocas: [["app/app-shell.tsx", '"/sobre", "/termos"];', '"/sobre", "/termos", "/sobre-x"];']],
    caem: { puros: [CASO.iguais] },
  },
  M6: {
    novo: ["app/sobre/x/page.tsx", linhas("export default function Filha() {", "  return null;", "}")],
    caem: { puros: [CASO.pasta] },
  },
  M7: {
    novo: ["app/termos/route.ts", linhas("export function GET() {", '  return new Response("x");', "}")],
    caem: { puros: [CASO.pasta] },
  },
  M8: {
    trocas: [[TERMOS, 'import { getConfig } from "@/lib/db";\n', '"use server";\nimport { getConfig } from "@/lib/db";\n']],
    caem: { puros: [CASO.pasta] },
  },
  M9: { trocas: [["app/sobre/page.tsx", "no LinkedIn. Em breve,", "no LinkedIn. Já"]], caem: { integracao: [CASO.sobre] } },
  M10: {
    trocas: [
      [
        TERMOS,
        linhas(
          "      <p>",
          "        <strong>8. Mudanças nestes termos.</strong> Uma versão nova tem número e data novos. Quem usa o painel aceita a",
          "        versão nova antes de publicar de novo no YouTube.",
          "      </p>"
        ),
        "",
      ],
    ],
    caem: { integracao: [CASO.termos] },
  },
  M11: {
    trocas: [
      [
        TERMOS,
        '<a href="https://www.youtube.com/t/terms" className={LINK}>',
        '<a href="https://www.youtube.com/t/termos" className={LINK}>',
      ],
    ],
    caem: { integracao: [CASO.linksTermos] },
  },
  M12: {
    trocas: [["lib/termos.ts", 'data: "21 de dezembro de 2026"', 'data: "[a data em que a página for ao ar]"']],
    caem: { integracao: [CASO.data] },
  },
  M13: {
    trocas: [
      [
        PRIV,
        linhas(
          '      <h2 className="titulo text-lg font-semibold text-zinc-900 dark:text-zinc-100">Cookies</h2>',
          "      <p>",
          "        O aplicativo grava cookies no navegador de quem entra no painel e de quem abre um link de convite, só para",
          "        manter a pessoa conectada e para concluir a conexão da rede com segurança. Ele não usa cookies de anúncio nem",
          "        de rastreamento.",
          "      </p>"
        ),
        "",
      ],
    ],
    caem: { integracao: [CASO.politica] },
  },
  M14: { trocas: [[PRIV, PARA_QUE + QUEM_VE, QUEM_VE + PARA_QUE]], caem: { integracao: [CASO.politica] } },
  M15: {
    trocas: [[PRIV, "ou você faz o pedido de exclusão (\n", 'ou você faz o pedido de exclusão ({" "}\n']],
    caem: { integracao: [CASO.politica] },
  },
  M16: {
    trocas: [[EXCL, "        Se você conectou um canal do YouTube", "        (novo) Se você conectou um canal do YouTube"]],
    caem: { integracao: [CASO.exclusao, CASO.data] },
  },
  M17: {
    trocas: [[EXCL, '          href="https://security.google.com/settings/security/permissions"\n', ""]],
    caem: { integracao: [CASO.linksExclusao] },
  },
  M18: {
    trocas: [[JSON_TEXTOS, "sem robô de navegador.", "sem robô do navegador."]],
    caem: { conferir: true, integracao: [CASO.sobre] },
  },
  M19: {
    trocas: [
      [
        JSON_TEXTOS,
        '    "Links: Política de Privacidade (/privacidade), Termos de Uso (/termos), Exclusão de Dados (/exclusao-de-dados) e Entrar no painel (/entrar)."\n',
        linhas(
          '    "Links:",',
          '    "Política de Privacidade (/privacidade)",',
          '    "Termos de Uso (/termos)",',
          '    "Exclusão de Dados (/exclusao-de-dados)",',
          '    "Entrar no painel (/entrar)"'
        ),
      ],
    ],
    caem: { conferir: true },
  },
  M20: {
    trocas: [[PRIV, "valendo.\n      </p>\n      <p>\n        Quem vê:", "valendo.\n        Quem vê:"]],
    caem: { integracao: [CASO.politica] },
  },
};

const [copia, texto, v4, saida, ...ids] = process.argv.slice(2);
if (!copia || !texto || !v4 || !saida || ids.length === 0 || ids.some((id) => !MUTACOES[id])) {
  console.error("uso: node mutar-youtube.mjs <raiz-da-copia> <texto-lido.txt> <textos-v4.md> <pasta-de-saida> <M1> [M2 ...]");
  process.exit(1);
}
const parar = (m) => {
  console.log(`PARADO: ${m}`);
  process.exit(1);
};
if (existsSync(saida)) parar(`${saida} já existe`);
const git = (...a) => execFileSync("git", ["-C", copia, ...a], { encoding: "utf8" });
if (git("branch", "--show-current").trim() !== RAMO) parar(`a cópia não está no ramo ${RAMO}`);
const sujeira = () => git("status", "--porcelain", "-uall");
if (sujeira() !== "") parar(`a cópia não está limpa:\n${sujeira()}`);
mkdirSync(saida, { recursive: true });

const SEM_BANCO = Object.fromEntries(
  Object.entries(process.env).filter(([k, v]) => k !== "DATABASE_URL_TESTES" && !/^postgres(ql)?:\/\//i.test(v ?? ""))
);
const AMBIENTE = { puros: SEM_BANCO, integracao: { ...SEM_BANCO, DATABASE_URL_TESTES: URL_TESTES } };
const VITEST = join(copia, "node_modules", "vitest", "vitest.mjs");

/** Roda um tipo de teste e devolve os títulos dos casos caídos, ou o motivo de a rodada não valer. */
function rodar(tipo, rotulo) {
  const json = join(saida, `${rotulo}-${tipo}.json`);
  const config = tipo === "integracao" ? ["--config", "vitest.integracao.config.ts"] : [];
  const r = spawnSync(
    process.execPath,
    [VITEST, "run", ...config, ...ARQUIVOS[tipo], "--reporter=json", `--outputFile=${json}`],
    { cwd: copia, env: AMBIENTE[tipo], encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }
  );
  const fala = `${r.stdout ?? ""}${r.stderr ?? ""}`;
  writeFileSync(join(saida, `${rotulo}-${tipo}.log`), fala);
  if (tipo === "integracao" && !fala.includes("[rede-global] ALVO: banco de TESTE")) {
    return { erro: "a integração não disse que o alvo é o banco de TESTE" };
  }
  if (!existsSync(json)) return { erro: `o vitest não gravou o resultado (saiu com ${r.status})` };
  const res = JSON.parse(readFileSync(json, "utf8"));
  if (res.testResults.length !== ARQUIVOS[tipo].length) {
    return { erro: `rodaram ${res.testResults.length} arquivo(s), e não ${ARQUIVOS[tipo].length}` };
  }
  const casos = res.testResults.flatMap((f) => f.assertionResults);
  const caidos = casos.filter((c) => c.status === "failed");
  const semCaso = res.testResults.filter((f) => f.status === "failed" && !f.assertionResults.some((c) => c.status === "failed"));
  if (semCaso.length) return { erro: `um arquivo caiu sem caso: ${semCaso.map((f) => f.message).join(" | ")}` };
  const outros = casos.filter((c) => c.status !== "passed" && c.status !== "failed");
  if (outros.length) return { erro: `${outros.length} caso(s) nem passaram nem caíram (${outros.map((c) => c.status).join(", ")})` };
  if (caidos.some((c) => c.failureMessages.some((m) => /timed out/i.test(m)))) return { erro: "um caso caiu por tempo (o 743)" };
  if ((caidos.length === 0) !== (r.status === 0)) return { erro: `o vitest saiu com ${r.status}, com ${caidos.length} caso(s) caído(s)` };
  return { total: casos.length, caidos: caidos.map((c) => c.title).sort() };
}

/** Roda a conferência dos textos contra o JSON da cópia; devolve o código e a última linha. */
function conferir(rotulo) {
  const r = spawnSync(process.execPath, [CONFERIR, texto, v4, join(copia, JSON_TEXTOS)], { encoding: "utf8" });
  const fala = `${r.stdout ?? ""}${r.stderr ?? ""}`;
  writeFileSync(join(saida, `${rotulo}-conferir.log`), fala);
  return { status: r.status, ultima: fala.trim().split("\n").pop() };
}

/** Faz as trocas e o arquivo novo, guardando antes o que for preciso para desfazer. Devolve o problema, ou null. */
function aplicar(m, desfazer) {
  for (const [arquivo, de, para] of m.trocas ?? []) {
    const caminho = join(copia, arquivo);
    const bytes = readFileSync(caminho);
    const fonte = bytes.toString("utf8");
    const vezes = fonte.split(de).length - 1;
    if (vezes !== 1) return `${arquivo}: o trecho aparece ${vezes} vez(es), e não 1`;
    if (!desfazer.some((d) => d.caminho === caminho)) desfazer.push({ caminho, bytes });
    writeFileSync(caminho, fonte.replace(de, () => para));
  }
  if (m.novo) {
    const [arquivo, conteudo] = m.novo;
    const caminho = join(copia, arquivo);
    if (existsSync(caminho)) return `${arquivo} já existe`;
    const pastas = [];
    for (let p = dirname(caminho); !existsSync(p); p = dirname(p)) pastas.push(p);
    mkdirSync(dirname(caminho), { recursive: true });
    desfazer.push({ caminho, novo: true, pastas });
    writeFileSync(caminho, conteudo);
  }
  return null;
}

/** Devolve cada arquivo como estava: os mudados byte a byte, e o novo apagado, com as pastas que nasceram com ele. */
function devolver(desfazer) {
  for (const d of [...desfazer].reverse()) {
    if (d.novo) {
      unlinkSync(d.caminho);
      for (const p of d.pastas) rmdirSync(p);
    } else {
      writeFileSync(d.caminho, d.bytes);
    }
  }
}

// A rodada sem mutação, de cada tipo pedido.
const tipos = new Set(ids.flatMap((id) => Object.keys(MUTACOES[id].caem)));
for (const tipo of ["puros", "integracao"]) {
  if (!tipos.has(tipo)) continue;
  const r = rodar(tipo, "M0");
  if (r.erro || r.caidos.length) parar(`a rodada sem mutação (${tipo}) não passou: ${r.erro ?? r.caidos.join(" | ")}`);
  console.log(`M0 (${tipo}): ${r.total} casos, todos passaram`);
}
if (tipos.has("conferir")) {
  const c = conferir("M0");
  if (c.status !== 0 || c.ultima !== "textos: igual") parar(`a conferência sem mutação saiu com ${c.status}: ${c.ultima}`);
  console.log(`M0 (conferir): ${c.ultima}`);
}

// As mutações, uma de cada vez.
let mordidas = 0;
for (const id of ids) {
  const m = MUTACOES[id];
  const desfazer = [];
  const problemas = [];
  const relato = [];
  try {
    const problema = aplicar(m, desfazer);
    if (problema) {
      problemas.push(problema);
    } else {
      for (const tipo of ["puros", "integracao"]) {
        if (!m.caem[tipo]) continue;
        const r = rodar(tipo, id);
        const esperado = [...m.caem[tipo]].sort();
        if (r.erro) problemas.push(`${tipo}: ${r.erro}`);
        else if (JSON.stringify(r.caidos) !== JSON.stringify(esperado)) {
          problemas.push(`${tipo}: caíram [${r.caidos.join(" | ")}], e o plano diz [${esperado.join(" | ")}]`);
        } else relato.push(`${tipo} caíram ${r.caidos.length} de ${r.total}: ${r.caidos.join(" | ")}`);
      }
      if (m.caem.conferir) {
        const c = conferir(id);
        if (c.status !== 1 || !/^textos: \d+ diferença\(s\)$/.test(c.ultima)) problemas.push(`conferir: saiu com ${c.status}: ${c.ultima}`);
        else relato.push(`conferir: ${c.ultima}`);
      }
    }
  } finally {
    devolver(desfazer);
  }
  const resto = sujeira();
  if (resto !== "") parar(`depois da ${id}, a cópia não ficou limpa:\n${resto}`);
  if (problemas.length) parar(`a ${id} não mordeu como o plano diz:\n  ${problemas.join("\n  ")}\n  (cada rodada está em ${saida})`);
  console.log(`${id} mordeu: ${relato.join("; ")}`);
  mordidas++;
}
console.log(`mutações: ${mordidas} de ${ids.length} morderam, e a cópia ficou limpa`);
```

### A guarda v2

A v1 com a tabela dos tamanhos que o ensaio mediu (as guardas da F1, da F2 e da F3, às 15:28:54Z, 16:31:21Z e
16:35:33Z), por fase. Um arquivo previsto com outro tamanho é desvio. O ramo e a base vêm do ensaio, e a versão final
pode dar outros (a execução tem o seu ramo, e a base dela é o commit antes da F1).

<!-- bloco: guarda-youtube-v2.mjs -->
```js
// A guarda do diff da Parte 1 do YouTube, a v2 (21/12): a v1 com os tamanhos que o ensaio mediu. Só lê. Confere, na
// cópia dada, o que mudou contra a base: nenhum arquivo fora do plano até a fase dada, todo arquivo previsto até ela
// mudado, e cada um com o tamanho da tabela da fase (as linhas postas e tiradas, do git diff --numstat, e as linhas de
// um arquivo novo ainda fora do índice).
// Uso: node guarda-youtube-v2.mjs <raiz-da-copia> <fase> [<ramo> <base>]
//   (a fase: f1, f2 ou f3; sem o ramo e a base, valem os do ensaio: ensaio-youtube-1 e a f426faa)
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const TAMANHOS = {
  f1: {
    "app/app-shell.tsx": "4 2",
    "proxy.ts": "5 0",
    "tests/paginas-abertas.test.ts": "51 0",
    "tests/proxy-ordem.test.ts": "22 1",
  },
  f2: {
    "app/app-shell.tsx": "4 2",
    "app/sobre/page.tsx": "73 0",
    "app/termos/page.tsx": "83 0",
    "lib/termos.ts": "5 0",
    "proxy.ts": "5 0",
    "testes-integracao/paginas-abertas-textos.integracao.ts": "115 0",
    "testes-integracao/textos-das-paginas-abertas.json": "65 0",
    "tests/paginas-abertas.test.ts": "60 0",
    "tests/proxy-ordem.test.ts": "22 1",
  },
  f3: {
    "app/app-shell.tsx": "4 2",
    "app/exclusao-de-dados/page.tsx": "17 0",
    "app/privacidade/page.tsx": "75 0",
    "app/sobre/page.tsx": "73 0",
    "app/termos/page.tsx": "83 0",
    "lib/termos.ts": "5 0",
    "proxy.ts": "5 0",
    "testes-integracao/paginas-abertas-textos.integracao.ts": "142 0",
    "testes-integracao/textos-das-paginas-abertas.json": "65 0",
    "tests/paginas-abertas.test.ts": "60 0",
    "tests/proxy-ordem.test.ts": "22 1",
  },
};

const [copia, fase, ramoPedido = "ensaio-youtube-1", base = "f426faae5a0962d0fa255a5bd336c803fe7c8ecc"] =
  process.argv.slice(2);
if (!copia || !TAMANHOS[fase]) {
  console.error(`uso: node guarda-youtube-v2.mjs <raiz-da-copia> <${Object.keys(TAMANHOS).join(" | ")}> [<ramo> <base>]`);
  process.exit(1);
}
const git = (...args) => execFileSync("git", ["-C", copia, ...args], { encoding: "utf8" });

const ramo = git("branch", "--show-current").trim();
if (ramo !== ramoPedido) {
  console.log(`guarda (${fase}): FORA, a cópia está no ramo "${ramo}", e não no ${ramoPedido}`);
  process.exit(1);
}
const previstos = TAMANHOS[fase];

const mudados = new Map();
for (const linha of git("diff", "--no-renames", "--numstat", base).split("\n").filter(Boolean)) {
  const [postas, tiradas, ...caminho] = linha.split("\t");
  mudados.set(caminho.join("\t"), `${postas} ${tiradas}`);
}
for (const caminho of git("ls-files", "--others", "--exclude-standard").split("\n").filter(Boolean)) {
  const linhas = (readFileSync(join(copia, caminho), "utf8").match(/\n/g) ?? []).length;
  mudados.set(caminho, `${linhas} 0`);
}

let desvios = 0;
for (const [caminho, tamanho] of [...mudados].sort(([a], [b]) => a.localeCompare(b))) {
  const esperado = previstos[caminho];
  if (esperado === undefined) {
    console.log(`FORA DO PLANO: ${caminho} (${tamanho})`);
    desvios++;
  } else if (tamanho !== esperado) {
    console.log(`TAMANHO DIFERENTE: ${caminho} (medido ${tamanho}; o plano diz ${esperado})`);
    desvios++;
  } else {
    console.log(`  dentro: ${caminho} (${tamanho})`);
  }
}
for (const caminho of Object.keys(previstos).sort()) {
  if (!mudados.has(caminho)) {
    console.log(`NÃO MUDOU, e devia: ${caminho}`);
    desvios++;
  }
}
console.log(desvios ? `guarda (${fase}): FORA, ${desvios} desvio(s)` : `guarda (${fase}): só o previsto`);
process.exit(desvios ? 1 : 0);
```

---

## O ensaio, medido (21/12/2026, a v1.1 e a v2)

Na cópia `yt`, ramo `ensaio-youtube-1`, saído da `f426faa`. Horas em UTC, do `date -u` de cada bloco. Os blocos do
ensaio estão nas versões guardadas (`antes/plano-v1.1.md` e `antes/plano-v2.md`); nesta v3, os mesmos blocos estão
com a cópia e o ramo da execução.

| Passo | Hora | O que deu |
|---|---|---|
| 0.1 | 15:23:00Z | os cinco roteiros, com os sha256 da auditoria; a sintaxe ok |
| 1.1 | 15:24:11Z | a cópia, `npm ci` (next 16.4.6, vitest 4.1.12), status vazio; a guarda v1 na cópia limpa: 4 desvios e 1, o esperado |
| 1.2 | 15:26:09Z | a base: puros B=174 arquivos e C=4058 casos; tela D=39 e E=387 |
| F1.1 | 15:26:45Z | o vermelho: `Tests 2 failed \| 4 passed (6)` (os públicos do porteiro; "a /sobre e a /termos abrem…") |
| F1.2 | 15:28:54Z | o verde: 6 de 6; puros 175/4062; tela 39/387; eslint 0; quatro "limpo"; guarda f1 0 |
| F1.3 | 15:30:33Z | o commit `d93dac91e7c8ca18cb64513e6f151fad6ab424b3`, árvore `1d65e2b5192c14e0981935ae5f066277856b9420`, 4 arquivos, 82(+) 3(−) |
| F2.0 | 16:26:34Z | o banco de teste de pé (`healthy`, `127.0.0.1:5434`, `projeto=yt`), nada com o nome antes |
| F2.1 | 16:27:19Z | "textos: igual" (o JSON com o sha256 `ba010238…`); o vermelho dos puros `Tests 1 failed \| 3 passed (4)` (a pasta); a integração caiu ao carregar (`@/app/sobre/page`), `Tests 5 skipped (5)` |
| F2.2 | 16:31:21Z | o verde: a integração 5 de 5; puros 175/4063; tela 39/387; tsc 0; eslint 0; seis "limpo"; guarda f2 0 |
| F2.3 | 16:31:59Z | o commit `b7e662fc7ffbae663a7022c6a51b674b22435c11`, árvore `326834e1544cf4a16090d49710786b72e7b8a1f5`, 6 arquivos, 351(+) 1(−) |
| F3.1 | 16:32:11Z | o vermelho: `Tests 4 failed \| 5 passed (9)` (a política, a exclusão e os links das duas) |
| F3.2 | 16:35:33Z | o verde: 3 arquivos da integração, 15 de 15; puros 175/4063; tela 39/387; tsc 0; eslint 0; três "limpo"; guarda f3 0; a política N=152 linhas, a exclusão M=57 |
| F3.3 | 16:36:12Z | o commit `8e4889bd15d5c44d1582dc8c76c7fef028ac82bd`, árvore `76ec9b355a130ebd4381293570e942312ab2bb12`, 3 arquivos, 119(+) |
| V2.0 | 16:46:33Z | os dois roteiros novos (`guarda-youtube-v2.mjs`, 89 linhas, `f7eb025f…`; `mutar-youtube.mjs`, 325 linhas, `be56ebbf…`), iguais aos da extração da auditoria |
| V2.1 | 16:46:38Z | a guarda v2 na f3: os onze "dentro" e 0; na f2: "FORA, 3 desvio(s)" e 1, o esperado (a exclusão e a política fora do plano da f2, e a integração com 142 0 onde a f2 diz 115 0) |
| V2.2 | 16:47:02Z | M0 dos puros 7 de 7; as mutações M1 a M8: 8 de 8 morderam, a cópia limpa, a guarda f3 0 |
| V2.3 | 16:47:46Z | M0 da integração 9 de 9 e a conferência "igual"; M9 a M20: 12 de 12 morderam (a M16 com 2 casos; a M18 com a /sobre e a conferência "2 diferença(s)"; a M19 com a conferência "6 diferença(s)"), a cópia limpa, a guarda f3 0 |
| V2.4 | 16:54:48Z | a integração inteira: `Test Files 86 passed (86)` e `Tests 1080 passed \| 8 skipped (1088)`; os 8 pulados são os de "Restrições globais" |
| V2.5 | 16:55:06Z | o banco de teste parado: o container e a rede `yt_default` saíram (sem volume: o compose usa `tmpfs`, o 815); os containers dos outros projetos sem mudança |
| V2.6 | 17:00:06Z | o verify: 0; puros 175/4063; tela 39/387; "MIGRAÇÃO PULADA"; "Compiled successfully in 13.2s"; o status vazio |

Os patch-ids (`git show HEAD | git patch-id --stable`), que a execução tem de repetir:

| Fase | patch-id |
|---|---|
| F1 | `d7dc5c0b68b32f302cbaafb7bee1c5371826fb0b` |
| F2 | `d7ceb23bbd87cfcdf6df7fc3d9a39e69c7d5bc17` |
| F3 | `6245a33522e4c74af0232fe36bb3991f27772f69` |

A HIPÓTESE do F2.1 ("caídos ou pulados") deu "pulados": com o `@/app/sobre/page` ausente, o arquivo caiu ao carregar,
e os cinco casos saíram como pulados. Os avisos "LF will be replaced by CRLF" dos `git add` são os do 633: o `git add`
não reescreveu nada (os "limpo (LF)" e o CR=0 da auditoria).

---

## Antes da execução: a caixa do Victor

Primeiro, **a auditoria aplica esta v3 do zero**, na pasta dela, numa cópia limpa saída da `f426faa`, com o ramo e a
cópia com nomes dela (veja "Restrições globais"), do Passo 0 ao Passo 3, sem o Passo D e sem o Passo 4, e compara as árvores e os patch-ids das três fases com os da tabela do
começo. Só então vai ao Victor a caixa do "Li, pode executar". O texto dela vai antes à auditoria, com o essencial
dentro:
- o que a entrega faz, em poucas linhas: a página inicial aberta (`/sobre`) e os termos de uso (`/termos`), que abrem
  sem login; o YouTube na política de privacidade e na exclusão de dados; os cookies na política; nenhum código do
  YouTube ainda;
- que esta caixa é a aprovação que vale: uma mensagem em outra conversa não conta;
- **o dia do merge**, numa pergunta própria: hoje (21/12) ou outro dia. A data da "Versão 1" dos termos é a desse dia
  (o Passo D);
- o que vem depois: o push, com a caixa dele; a olhada na prévia, em que ele abre as quatro páginas; o PR; e o merge,
  feito por ele, com os passos;
- a primeira hora no ar (o 361): se o merge for perto do fim do dia, ele fica para o dia seguinte, e a data dos termos
  muda junto (o Envio 7).

Depois da caixa, a hora mandada à auditoria e o "pode" dela para o Passo 0.1 (na pasta do DEV) e o Passo 1. A
execução anda bloco a bloco: F1, F2 (com o Docker aberto pelo Victor, pedido em texto lido antes pela auditoria), F3,
o Passo D (só se o dia não for 21/12), o Passo 3 e o Passo 4.

---

## O envio: o push, a prévia, o PR e o merge

O envio segue o da prospecção (`docs/plans/2026-12-08-prospeccao-por-ramo.md`, "O envio"), com as mesmas lições: a
leitura da produção pela Vercel (o 308), a mensagem do merge igual ao título do PR (o 305), o e-mail do merge (o 318
e o 333), as duas leituras da primeira hora com hora certa (o 306 e o 361), a caixa do merge antes de o Victor receber
o link do PR (o 480), e a conta do `gh` conferida antes do PR (o 766). A auditoria só usa ferramentas de leitura. Os
blocos do envio levam o sha do último commit da execução, que só existe depois dela: cada um vai à auditoria na hora,
com o sha dentro, e o "pode" vale para ele. Todo texto ao Victor vai antes à auditoria. A leitura jurídica já voltou,
sem mudança (21/12, às 14:42:09Z): não há passo de leitura jurídica no envio.

**Envio 1: a conferência antes do push.** Ela se repete, igual, antes do PR e antes da caixa do merge. Na cópia `ytx`:
- a `origin/main` ainda na `e858aea` (o pai da `f426faa`);
- o ramo `youtube-parte1`, com 5 commits sobre a `origin/main` (a spec, as três fases e o plano), ou 6 com o da data;
- só o autor da máquina, e só e-mail `users.noreply.github.com`;
- zero `Co-Authored-By` nas mensagens;
- o status limpo;
- nenhuma URL de banco, host do Supabase, @ de conta de verdade nem o nome do canal da empresa no diff do ramo.

**Envio 2: o push do ramo,** com a caixa do Victor (toda publicação é avisada antes). O ramo é novo: o bloco confere
antes que ele não existe no GitHub (`git ls-remote --exit-code origin refs/heads/youtube-parte1` sai com 2). O push é
`git push origin refs/heads/youtube-parte1:refs/heads/youtube-parte1`, sem `-u` (nada de `git config` na worktree).

**Envio 3: a prévia.** A auditoria lê o build da prévia: o commit do ramo, "Detected Next.js version: 16.4.6",
"MIGRAÇÃO PULADA" e nenhuma linha de nível error.

**Envio 4: a olhada na prévia.** Antes de escrever os passos de tela, o DEV mede, só lendo e com o comando antes à
auditoria, se a prévia do projeto pede o login da Vercel (a proteção dos deployments, pela configuração do projeto no
conector ou no CLI). Se não pedir, o Victor abre numa janela anônima. Se pedir, ele abre numa janela normal, logado
na Vercel: o domínio da prévia não tem a sessão do painel, e as páginas abertas não pedem a senha do painel. Os
passos vão à auditoria de qualquer jeito. Quem abre é o Victor:
1. abrir `/sobre` e ver a página inicial, sem o menu do painel e sem pedir a senha;
2. abrir `/termos` e ver os termos, com "Versão 1" e a data do dia marcado;
3. abrir `/privacidade` e ver as seções "YouTube" e "Cookies";
4. abrir `/exclusao-de-dados` e ver o parágrafo do YouTube;
5. abrir um endereço vizinho, `/sobrenome`, e ver que ele leva à tela de entrar.
Nada é gravado: as quatro páginas só mostram texto.

**Envio 5: o PR,** com a caixa do Victor. Antes, o `gh api user --jq .login` comparado com o autor do PR anterior
(o #50), com "pare" se forem diferentes (o 766). O título é a mensagem do merge (o 305). O corpo vai à auditoria com o
sha256, sem arroba solta, sem e-mail, sem conta, sem nome de pessoa, sem rodapé de IA e sem `Co-Authored-By`. Ele diz
o que a entrega faz, que a leitura jurídica leu os textos, e os números do ensaio e da execução. A conferência do
Envio 1 roda de novo. Depois, o `gh pr create --base main --head youtube-parte1`, com o título e o `--body-file` do
corpo, e o sha do corpo conferido na mesma linha. Ao Victor vai só "o PR #N está aberto", sem o link (o 480).

**Envio 6: antes do merge.** O merge publica na produção. Vale a ordem:
1. a conferência do Envio 1, de novo;
2. o commit provado é o que vai ao merge: o `git rev-parse HEAD` da cópia, o `git ls-remote` do ramo e o
   `gh pr view youtube-parte1 --json headRefOid --jq .headRefOid` dão o mesmo commit;
3. **a caixa do merge**, com o essencial dentro: a mensagem do merge é o título do PR (o 768); o "Keep my email
   addresses private" do GitHub tem de continuar ligado (o 333); a primeira hora, que fecha 1 hora depois do merge (o
   767 e o 361);
4. a hora mandada à auditoria;
5. a linha de base, pela Vercel (o 308): o último deploy de produção READY (na `e858aea`), nenhum build em andamento,
   o log do build dele, e os erros de execução desde 30 min antes;
6. o "pode" da auditoria. **Só então** o link do PR vai ao Victor, junto com os passos do merge (o 480). O merge é do
   Victor, no GitHub. A caixa seguinte é de resultado, depois de ele dizer que terminou.

**Envio 7: se o dia do merge mudar.** Se o merge passar para outro dia depois do push, o Passo D roda de novo, antes
da caixa do merge, só com a `NOVA` trocada pelo dia novo (a data de hoje sai do próprio `lib/termos.ts`), e o commit vai ao ramo por um push
novo, com a caixa do Victor. A conferência do Envio 1 e o Envio 3 rodam de novo sobre ele.

**Envio 8: o deploy do merge,** lido pela auditoria: o deploy novo de produção READY, no sha do merge; no log do
build, o commit do merge, "Detected Next.js version: 16.4.6" e nenhuma linha de nível error. O DEV confere, só
lendo, no domínio de produção e sem cookie (o 357), que a `/sobre`, a `/termos`, a `/privacidade` e a
`/exclusao-de-dados` dão 200, e que a `/sobrenome` leva ao `/entrar` (o bloco vai antes à auditoria). O merge não tem
e-mail pessoal (`git log -1 --format='%ae %ce' <sha do merge> | sed 's/[^ ]*@/@/g'` mostra só domínios do GitHub). Se o
build cair, a produção fica no deploy anterior, e o caso vai à caixa, com o log.

**Envio 9: a primeira hora (o 306 e o 361).** O DEV anota as duas horas, contadas do READY: +15 min e +50 min. Em
cada uma, a auditoria lê os erros de execução (nível error/fatal), e o DEV cobra a leitura. As duas horas vão ao
relatório. Passa com zero, ou só com o que já estava na linha de base. Se divergir, pare e avise.

---

## A limpeza

Depois da primeira hora fechada, com a caixa do Victor e o "pode" da auditoria para cada item:
- as cópias `yt` (o ensaio) e `ytx` (a execução), pelo `git worktree remove`, e os ramos `ensaio-youtube-1` e
  `youtube-parte1` desta máquina; o ramo `youtube`, que tem só a spec, já no merge;
- o ramo `youtube-parte1` no GitHub, se o Victor não o apagou no merge;
- as pastas `mutacoes-puros` e `mutacoes-integracao` em `youtube-2112/parte1/`;
- as prévias da Vercel do ramo, pelo `vercel remove <endereço>` (a memória "Apagar um deployment de prévia");
- a cópia e o ramo da aplicação do zero da auditoria (como `aud-youtube-parte1`), na pasta dela, com o "pode" dela.
