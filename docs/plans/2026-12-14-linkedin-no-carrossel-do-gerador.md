# O LinkedIn no carrossel do gerador: o plano

> **Para quem executa:** o plano anda fase por fase, com o vermelho antes do verde, e cada bloco de comandos só roda
> com o "pode" da auditoria. Os passos usam caixas (`- [ ]`) para o acompanhamento.

**Objetivo:** o cartão Publicar do carrossel do gerador ganha a caixinha "LinkedIn". Marcada, o mesmo clique põe na
fila o post do Instagram, como hoje, e o do LinkedIn, com os mesmos slides: um documento PDF no carrossel e uma imagem
no post de um slide. A caixinha só liga no carrossel sem palavra-chave, sem post do LinkedIn deste carrossel na fila
ou publicado, e com a conexão do LinkedIn da conta na validade.

**Arquitetura:** as regras moram em `lib/bonus/publicar-linkedin.ts`, puro e com caso, e as frases em
`lib/bonus/publicar-textos.ts`. A cópia dos slides para o LinkedIn é uma irmã da cópia do gerador
(`lib/bonus/publicar-bucket.ts`), com a regra do PDF. O `publicarNaFila` (`lib/bonus/publicar-processo.ts`) põe a
linha `publicacao_linkedin` antes da do Instagram, na ordem de Publicações, e guarda o id dela em
`arte.linkedin.linhas` (a B3 do achado 730). O cartão recebe tudo decidido do servidor. O dreno, o motor, a lista de
tipos, o envio ao LinkedIn, a cópia de Publicações e a tela de Publicações não mudam.

**Pilha:** Next.js 16.4.6 e Vitest 4.1.12, as do lock (os puros, a tela em jsdom e a integração no container
`postgres:17.6-alpine`).

**Nascido em:** 14/12/2026, sobre a `main` em `c8b9a6c3b8bd22a43f9188c1b6fac0cdfda4b3d6` (o merge do #49). A spec é a
`docs/specs/2026-12-14-linkedin-no-carrossel-do-gerador.md`: a v2 do scratchpad (`carrossel-linkedin/`, sha256
`6b4d2543…`, 171 linhas, nenhum CR), aprovada pela auditoria e pelo Victor. Ela vai igual ao repositório na F0, e os
desvios dela ficam escritos aqui, em "Os desvios da spec".

**O que o Victor decidiu pela caixa, em 14/12** (horas em UTC, do registro da conversa do DEV, a c6a37278):
- às 13:02:03, "Próximo": "LinkedIn no carrossel (Recomendado)" (:560);
- às 13:06:28, "Onde": "No cartão Publicar (Recomendado)" (:820);
- às 13:08:01, "Redes": "Instagram sempre (Recomendado)" (:907);
- às 13:09:46, "Palavra": "Só o sem palavra (Recomendado)" (:1020);
- às 13:11:47, "Texto": "Legenda e campo opcional (Recomendado)" (:1067);
- às 13:20:11, "Spec": "Aprovo, pode seguir (Recomendado)" (:1358);
- às 13:47:20, "Trava": "Travar o LinkedIn (Recomendado)" (:1969), o caso que a spec não previu (o 730).

**A ordem deste plano.** Pelo guia (COMECE-AQUI.md:150-156), o ensaio vem antes do plano final. A v1 (14:15Z,
`93e4aa0c…`, em `antes/plano-v1.md`) trouxe o Passo 0, o Passo 1, a F0 e a F1, e o ensaio as fez (a tabela em "O que o
ensaio já fez"). A v2 (`acff3d36…`, em `antes/plano-v2.md`) trouxe a F2, a guarda v2, que exige os tamanhos, e a
resposta ao 731 (a frase do teto), e o ensaio a fez. A v3 (`282357d4…`, em `antes/plano-v3.md`) trouxe a F3 (o
servidor e a integração) e a guarda v3, e o ensaio a fez. A v4 (`f07b2170…`, em `antes/plano-v4.md`) trouxe a F4 (a
tela) e a F5 (o guia), com a guarda v4; a auditoria a aprovou às 17:36:37Z, com dois achados da classe ANOTAR, e nenhum
bloco dela rodou. A v5 (`88e99572…`, em `antes/plano-v5.md`) adotou os dois antes do primeiro bloco da F4: o 735 (o
caso "sem post do LinkedIn" procura qualquer frase do estado, e não só as que começam por "o post") e o 736 (a
caixinha e o campo voltam ao começo depois do clique que deu certo). A guarda passou a v5, com os tamanhos novos do
cartão e do teste, e o ensaio fez a F4 e a F5. A v6 (`f095d2cc…`, em `antes/plano-v6.md`) trouxe as mutações (a seção
"As mutações", só no ensaio), com o roteiro `mutar-linkedin.mjs` e as trocas de cada uma; a auditoria a leu
(18:19:15Z, a hora corrigida no 739) com um achado da classe CORRIGIR e um da ANOTAR, e nenhum bloco dela rodou.
A v7 (`79cd61ca…`, em `antes/plano-v7.md`) adotou os dois antes do Passo M.1: o 737 (o veredito da guarda sai só do
stdout do roteiro, porque o aviso do CRLF vem no stderr) e o 738 (as linhas F4 e F5 dentro da tabela de "O que o
ensaio já fez"). O ensaio fez as mutações por ela, e as 23 morderam. A v8 (`1b4312b8…`, em `antes/plano-v8.md`)
trouxe os Passos I.1 a I.4, só no ensaio: a integração inteira e o verify inteiro sobre o estado final, na `3c39658`
(a F5), para que o Esperado do plano final saísse de uma medida, e não de uma conta (a auditoria, 18:38:47Z de 14/12).
O I.1 ao I.3 rodaram em 14/12 e o I.4 em 15/12, e todos deram o Esperado. ESTA É A v9, o plano final: a execução
escrita por inteiro, na cópia `lx` e no ramo `linkedin-no-gerador`. A auditoria a aplica do zero e compara os
patch-ids e os bytes; só então a caixa do "Li, pode executar" vai ao Victor. Uma mensagem dele fora dessa caixa não
conta como a aprovação.

**O ensaio (14/12 e 15/12):** feito na cópia `lg`, no ramo `ensaio-linkedin-no-gerador`, saído da `c8b9a6c`, com o
`npm ci` e o `.env.local` vazio, bloco a bloco, com o "pode" da auditoria. Os seis commits do ensaio, com a árvore, o
patch-id e o tamanho de cada um (medidos em 15/12, às 13:02:09Z, com `git log --format='%H %T %s'`, `git patch-id
--stable` e `git show --stat`, na `lg`):

| Fase | Commit no ensaio | Árvore | patch-id | Tamanho |
|---|---|---|---|---|
| F0 | `894851833a7bb006a8192d3bc601969d10b28b7c` | `994884b9002c49960749ef765c88f0cfcd866b2f` | `a4038adb0ef2db18a7bd53434d72f6c696ee05c4` | +171 −0 |
| F1 | `4be876e456f7cd3705d836766064d247adc0a279` | `57cab056adcb71068332aa8219e73c93c743d866` | `b042c9b148ec9da59f8a9b8e19cca5f0c5e71dde` | +596 −1 |
| F2 | `309fc6a9f26478a454bf7d8b6cecdf5792981be5` | `83615ad0a483e8ab40cf5866e93e21845798ef7b` | `a8b4059f4227f755128130c5a0a6c2202b1dd522` | +310 −3 |
| F3 | `2dda416ff58cadb602a48eb10d89b39ad6b96760` | `ca89b4171256660eee1d025ed0ae6c2cf02eb645` | `c25ae0595d85df7a308c1cf3793a57dfd27e6b6c` | +935 −15 |
| F4 | `547bdd4490454ad9f563c3bdb5b3fe6adc6565d6` | `bc58f590d028d9f9bf74f7fb240d00b434ba7db5` | `f52ab389df8f00c2db9eeaf48dfdc2de2b11a49f` | +401 −7 |
| F5 | `3c39658850142bb99b2b63fc1753e05e48170d73` | `326e74aac3e8af2f5b1381fb7ed489f33b3be83b` | `ab4cf16329eff51d6a0dfe3557d48733ddb3927d` | +2 −3 |

A F0 é a spec; a F1, as regras e as frases; a F2, a cópia dos slides para o LinkedIn; a F3, o servidor e a
integração; a F4, a tela; e a F5, o guia.

**Como a execução prova que saiu igual ao ensaio** (o 742). O patch-id ignora os espaços, e por isso não basta. Na
mesma linha de cada commit da execução vêm três conferências: o patch-id igual ao do ensaio; os bytes iguais aos do
commit do ensaio, fora o plano (`git diff --quiet <commit do ensaio> HEAD -- . ':(exclude)<o plano>'`); e, só na F0,
que vem antes do commit do plano, a árvore inteira igual (`git rev-parse HEAD^{tree}`). O `git diff` lê os commits do
ensaio pelo repositório que as duas cópias dividem: por isso o ramo `ensaio-linkedin-no-gerador` só sai na limpeza,
depois da execução.

O plano entra num commit próprio, logo depois da spec, e não tem par no ensaio: o sha256 desta v9 é conferido no `cp`
dele, e o patch-id dele é medido na aplicação do zero pela auditoria.

**O que a v9 mudou, em relação à v8:**
- a execução no lugar do ensaio: a cópia `lx`, o ramo `linkedin-no-gerador`, os registros com o prefixo `exec-`, e as
  três conferências na linha de cada commit (o 742);
- o Passo 0 com os cinco roteiros já prontos e conferidos, e a guarda v5 desde o começo, sem os passos que a trocavam
  no ensaio (os antigos F2.0, F3.0 e F4.0);
- o plano num commit próprio (o Passo 2);
- os Esperados com os números que o ensaio mediu (a base, o vermelho e o verde da F1), e não mais "o N que a base
  der";
- a guarda, desde o Passo 2, com uma linha "dentro" a mais, a do plano, conferido pelo sha256 (a guarda v5 já o
  previa, no ramo da execução);
- a integração inteira, o banco parado e o verify no fim, como os Passos I.1 a I.4 do ensaio, com os números que eles
  mediram e os avisos que o verify imprime e que não são desta entrega (o Passo 3);
- o 743: um estouro de tempo ou o caso da 012 numa cópia nova é divergência (as restrições globais);
- as mutações e o estado final do ensaio como história, sem os blocos que os rodaram (os Passos M.1 a M.5 e I.1 a
  I.4 estão na v8, em `antes/plano-v8.md`), e "O que o ensaio mediu", que junta a tabela de "O que o ensaio já fez";
- a caixa do Victor, o envio e a limpeza, no lugar de "O que falta depois do estado final".
Os blocos de código das fases (os `-hoje` e os `-novo`, os arquivos novos, a guarda, o roteiro e as trocas das
mutações) são os da v8, sem uma letra mudada.

---

## Mapa dos arquivos (o da F0 à F5)

| Arquivo | Fase | O que é |
|---|---|---|
| `docs/specs/2026-12-14-linkedin-no-carrossel-do-gerador.md` | F0 | a spec aprovada, igual (novo) |
| `docs/plans/2026-12-14-linkedin-no-carrossel-do-gerador.md` | plano | este plano, só na execução (novo) |
| `lib/bonus/publicar-linkedin.ts` | F1 | as regras puras do LinkedIn no carrossel (novo) |
| `lib/bonus/publicar-textos.ts` | F1, F2 | as frases do LinkedIn, as seis recusas novas e a frase das duas redes; na F2, a frase do teto (o 731) |
| `tests/bonus-publicar-linkedin.test.ts` | F1, F2 | os casos das regras e das frases (novo); na F2, os dois casos do teto |
| `tests/bonus-publicar-estado.test.ts` | F1 | as seis recusas novas na lista das frases únicas |
| `lib/bonus/publicar-bucket.ts` | F2 | a irmã da cópia: `copiarTodasParaOLinkedin` |
| `tests/bonus-publicar-bucket-linkedin.test.ts` | F2 | os casos da irmã, com o bucket falso (novo) |
| `lib/bonus/publicar-repositorio.ts` | F3 | os estados do LinkedIn pela lista do carrossel, a trava de novo na reserva, e o guardar e o tirar do id da linha |
| `lib/bonus/publicar-processo.ts` | F3 | o LinkedIn no `publicarNaFila`, na ordem de Publicações, e o `linkedinDoCarrossel` para a página |
| `app/bonus/publicar-actions.ts` | F3 | o pedido com o LinkedIn e a frase das duas redes |
| `tests/linkedin-token-fora-do-cliente.test.ts` | F3 | o processo na lista de quem lê só o resumo da conexão (o desvio 6) |
| `testes-integracao/bonus-publicar-linkedin.integracao.ts` | F3 | as duas redes no publicar do gerador, contra o banco de teste e o bucket falso (novo) |
| `app/bonus/[id]/carrossel/[cid]/publicacao-na-tela.ts` | F4 | o campo `linkedin` do que a página manda ao cartão |
| `app/bonus/[id]/carrossel/[cid]/revisao.tsx` | F4 | a página monta o LinkedIn pelo `linkedinDoCarrossel` (a F3) |
| `app/bonus/[id]/carrossel/[cid]/card-publicar.tsx` | F4 | o grupo "Redes", a caixinha, a nota do PDF, o campo com o contador, o botão que diz as redes e o estado do LinkedIn |
| `app/bonus/[id]/carrossel/[cid]/imagem-no-navegador.ts` | F4 | o `publicarDaTela` passa o LinkedIn adiante, só com a caixinha marcada |
| `testes-dom/bonus-card-publicar-linkedin.dom.tsx` | F4 | os casos de tela do LinkedIn no cartão (novo) |
| `COMECE-AQUI.md` | F5 | o guia: o gerador publica também no LinkedIn, e o item do LinkedIn sai de "O que vem a seguir" |

A guarda do diff (`guarda-linkedin.mjs`, a v5) confere a cada fase que só os previstos mudaram, e com os tamanhos que
o ensaio mediu em cada fase; o plano, ela o confere pela presença, e o tamanho dele, pelo sha256 do `cp`. As mutações
(só no ensaio) não trouxeram arquivo: cada uma mudou um arquivo da tabela na cópia e o devolveu.

---

## Restrições globais

- **Os caminhos.** Todo bloco começa definindo:
  - `S`, o scratchpad da sessão do DEV (a c6a37278): `C:/Users/Usuario/AppData/Local/Temp/claude/s/686132303840/scratchpad`;
  - `L`, a pasta da entrega e dos roteiros: `$S/carrossel-linkedin`; `P`, este plano: `$L/plano.md`;
  - `E`, a cópia da execução: `$S/lx` (nome curto, COMECE-AQUI.md:165). O ensaio foi na `$S/lg`. A auditoria, ao
    aplicar o plano do zero, troca `E` e `L` pelos caminhos dela.
- **O ramo da execução:** `linkedin-no-gerador`, saído da `c8b9a6c` (o Passo 1), que não existia nesta máquina nem
  no GitHub em 14/12 (medido às 14:10:49Z; o Passo 1 confere de novo). O do ensaio foi o `ensaio-linkedin-no-gerador`,
  que fica até a limpeza (o 742). Nunca commitar nem empurrar na `main`. Todo commit vem depois de `test "$(git
  branch --show-current)" = "$RAMO" &&`, e confere na mesma linha o patch-id e os bytes do commit do ensaio (o 742).
- **O autor** é o do git da máquina (Victor Souza, com o e-mail noreply do GitHub). Sem `--author`, sem rodapé de IA
  (COMECE-AQUI.md:191), e nunca `git config` numa worktree (COMECE-AQUI.md:122).
- **`git add` com o caminho de cada arquivo** (COMECE-AQUI.md:188). Nunca `-A` nem `.`.
- **Antes de cada commit,** o `varrer-texto.mjs` nos arquivos da fase, todos "limpo". O commit é um comando à parte,
  rodado depois de ler a saída dos testes.
- **A guarda do diff** (`guarda-linkedin.mjs`, a v5, contra a `c8b9a6c`) roda no fim de cada fase e sai com 0. Ela
  exige o tamanho de cada arquivo pela tabela da fase, medida no ensaio. No ramo da execução, desde a fase `plano`, ela
  conta também o plano, com a linha "dentro: docs/plans/… (…; o tamanho do plano é conferido pelo sha256)".
- **A regra de divergência:** se um sha, a guarda, a varredura, um vermelho ou uma contagem não baterem com o plano,
  pare. Não ajuste nada: mande a saída inteira à auditoria e espere.
- **Um estouro de tempo numa cópia nova (o 743).** Um caso que cai por tempo no verify, nas suítes ou na integração,
  ou o caso da 012 em `testes-integracao/migracao-dos-dados-legados.integracao.ts` (COMECE-AQUI.md:121), também é
  divergência: pare, mande a saída inteira, e rode de novo só com o "pode" da auditoria, que diz o quê (o arquivo
  sozinho e depois a suíte inteira, pela :121). Na prospecção, o verify da aplicação do zero caiu uma vez por prazo no
  teste de senha (o 642) e passou na segunda.
- **Nenhum bloco roda sem o "pode" da auditoria**, nem para testar. Um bloco que a ferramenta levar para segundo plano
  não roda de novo: espere o aviso de término e mande a saída inteira. Toda hora sai de um `date -u`.
- **`set -o pipefail`** em todo bloco com pipe (o 610), e todo teste que trava termina em `|| exit 1` (o 609).
- **A trava do banco** (os achados 351 e 371): antes de cada suíte, a linha que procura uma variável com URL de banco
  pelo VALOR. A integração só entra na F3 e na integração inteira do estado final (o Passo 3.2), e só com a
  `DATABASE_URL_TESTES` apontando para o container (COMECE-AQUI.md:112-120), uma rodada de cada vez, com o `docker ps`
  antes. No ensaio, ela entrou também nas mutações da integração (o Passo M.4 da v8).
- **As três suítes (COMECE-AQUI.md:153).** A pura (`npm test`) e a de tela (`npm run test:dom`, jsdom, sem banco)
  rodam inteiras em cada fase (o 614). A integração roda inteira na F3, que toca a fila, e no fim, sobre o estado
  final (o Passo 3.2).
- **O verify inteiro** (COMECE-AQUI.md:103: o lint, os tipos, os puros, a tela, a varredura de segredos e o build)
  rodou uma vez no ensaio, sobre o estado final (o Passo I.4 da v8), e roda de novo na execução, antes do envio (o
  Passo 3.4, o 631).
- **`npx --no-install`** sempre (o 372). O `npm` só roda como está escrito aqui.
- **Os registros com cor:** as contagens se leem sem os códigos ANSI (`sed 's/\x1b\[[0-9;]*m//g'`).
- **O DEV não usa credencial nem o banco de produção.** A cópia tem o `.env.local` VAZIO.
- **No repositório,** nenhum nome de cliente, conta, @ de verdade, e-mail ou URL interna: ele é público. Os testes usam
  nomes inventados ("Dra. Ana Souza", o mesmo da integração do LinkedIn de hoje).
- **O fim de linha.** A cópia nasce em LF (`git -c core.autocrlf=false -c core.eol=lf worktree add`,
  COMECE-AQUI.md:122). O `aplicar-trecho.mjs` mantém o fim de linha de cada arquivo, e o `extrair-bloco.mjs` grava em
  LF. O aviso "LF will be replaced by CRLF" do `git add` e do `git diff` é o do 633: nada é reescrito.
- **Os blocos `-hoje`** deste plano foram copiados da `c8b9a6c` por roteiro (`git show c8b9a6c:<arquivo>`, pelas
  linhas medidas com `grep -n`), e não à mão; os das mutações, do mesmo jeito, da `3c39658` (a F5). O
  `aplicar-trecho.mjs` para se um deles não aparecer exatamente uma vez.

---

## Os desvios da spec, escritos

1. **A cópia do LinkedIn é uma irmã da cópia do gerador, e não o `copiarTodasParaAFila`** (a spec, :90-99, deixava a
   escolha à medida). A medida pediu a irmã (a auditoria, 13:32Z, a A1): o `copiarTodasParaAFila` devolve só o número
   do slide que falhou (`lib/bonus/publicar-bucket.ts:60`), e a frase dele, que fala do Instagram (:39), nunca chega à
   tela; e o PDF do LinkedIn precisa de duas conferências antes de a linha nascer, senão o dreno encerra a linha
   depois (`lib/linkedin-fila.ts:635-644`): o JPEG que vai cru para o PDF (`vaiCruParaOLinkedin`,
   `lib/linkedin-publicacao.ts:583`, pelo `cabecalhoDoJpeg`, `lib/bonus/imagem-jpeg.ts:34`) e o teto de 15 MB somando
   os slides (`TETO_DO_CARROSSEL_NO_LINKEDIN_BYTES`, `:544`). A irmã é a F2. As frases novas, por inteiro (a do JPEG
   da F1; as duas do teto da F2, pelo 731, no item 9):
   - "Nada foi publicado: a imagem do slide 3 é um JPEG que o PDF do LinkedIn não aceita. Suba esse slide de novo em
     PNG, ou desmarque o LinkedIn para publicar só no Instagram." (o PNG passa pelo canvas do navegador e sai num JPEG
     que serve: `planoDaConversao`, `lib/publicacao.ts:951-982`);
   - "Nada foi publicado: as imagens dos slides passam de 15 MB juntas, o limite do LinkedIn neste painel. A maior
     imagem que você subiu é a do slide 4, com 3,5 MB: suba esse slide de novo menor, ou desmarque o LinkedIn para
     publicar só no Instagram.";
   - sem slide pronto: "Nada foi publicado: as imagens dos slides passam de 15 MB juntas, o limite do LinkedIn neste
     painel. Desmarque o LinkedIn para publicar só no Instagram."
   O texto do "Li, pode executar" conta isso ao Victor numa linha.
2. **O estado do LinkedIn é lido pelo id da linha, guardado em `arte.linkedin.linhas`**, e não pela chave tirada da
   reserva (a spec, :75-76): a reserva do Instagram troca a cada tentativa, e a trava se perderia (o 730, a B3).
3. **A trava** (a caixa "Trava", 13:47:20Z), que a spec não previa: a caixinha fica desligada enquanto algum post do
   LinkedIn deste carrossel estiver agendado, publicando, publicado, sumido ou num estado desconhecido, e volta a ligar
   quando todos falharam ou foram cancelados. Ela entra em segundo na ordem da caixinha (a spec, :56-63): a palavra, a
   trava e a conexão.
4. **O texto do LinkedIn é conferido pelo `problemaDoTextoDoLinkedin`** (`lib/linkedin-publicacao.ts:160`), a parte
   do texto do `recusaDoPedidoNoLinkedin` (a spec, :88). A forma e a quantidade saem do total de slides, e o id do
   envio é gerado no servidor (`novoIdDoEnvio`, `:231`). O enfileirar confere o pedido inteiro de novo
   (`lib/linkedin-fila.ts:82-84`).
5. **O publicando diz "em alguns minutos"**, e não "em instantes" (a spec, :76-77): o clique só arma o tique da linha,
   que espera ao menos 20 s (`armarOTiqueDaLinha`, `lib/queue-drain.ts:1139`), e o documento do carrossel pode pedir
   mais de uma passada.
6. **A guarda do token** (`tests/linkedin-token-fora-do-cliente.test.ts`) ganha `lib/bonus/publicar-processo.ts` na
   lista fixa de quem importa `lib/linkedin-conexoes` (a F3). O processo lê só o resumo da conexão (`resumoDaConexao`),
   como a tela de compor.
7. **O Instagram que falha com o LinkedIn já saindo** (a spec, :103-106, só previa o LinkedIn pendente): a linha do
   LinkedIn segue, e a recusa diz a frase C da auditoria, "O post do Instagram não entrou na fila, e o do LinkedIn já
   tinha começado a sair. Confira em Publicações antes de publicar de novo." O id dela fica em `arte.linkedin.linhas`,
   e a trava a segura.
8. **O 729 (ANOTAR):** a cópia do gerador não tem teto de tempo, e as cópias do LinkedIn dobram os downloads dos
   slides. A entrega não muda isso; fica escrito aqui e no PR.
9. **O 731 (a F2): a recusa do teto nomeia o maior slide PRONTO**, a imagem que a pessoa subiu, e não o maior de
   todos: a arte do Chat não se sobe de novo. Sem slide pronto (todos saem com a arte do Chat), a frase não pede para
   subir nada. A irmã recebe, de cada origem, se ela é um slide pronto (`OrigemDoLinkedin.pronto`), e devolve o maior
   deles, ou `null`; a recusa `linkedin_grande` ganha a forma `numero: null`. A frase da F1 ("A maior é a do slide
   4") troca na F2 por "A maior imagem que você subiu é a do slide 4". A recusa do JPEG só se alcança num slide pronto
   (a arte sai do canvas, um JPEG que vai como está); numa arte montada à mão, a frase dela não serve: o resíduo, na
   seção da F2.
10. **A volta do `publicarNaFila` ganha `linkedin: true` só com o LinkedIn marcado** (o desenho da v2 dizia
    `linkedin: boolean`, na F3): sem ele, a volta é a de antes, e os oito casos de hoje que a comparam inteira (sete
    em `testes-integracao/bonus-publicar-processo.integracao.ts`, nas linhas :392, :434, :458, :498, :758, :768 e
    :903, e um em `testes-integracao/bonus-imagem-processo.integracao.ts:293`) ficam sem mudança, e são a prova de que
    o publicar sem o LinkedIn é o de antes. A action escolhe a frase das duas redes por ele.

---

## Passo 0: os roteiros e a guarda do diff

Os três roteiros de antes (`extrair-bloco.mjs` `8585d040…`, de 1/12; `varrer-texto.mjs` `2e5f91e9…`, de 1/12; e
`aplicar-trecho.mjs` `2d2757bd…`, de 3/12) são os do apêndice A do plano da prospecção
(`docs/plans/2026-12-08-prospeccao-por-ramo.md`, :178-180 a tabela, e os blocos deles no apêndice), sem mudança, e
estão em `carrossel-linkedin/` desde o Passo 0.1 do ensaio. A guarda é a da prospecção, com a base, as fases e os
arquivos desta entrega. A v1 dela (83 linhas, `9971dce9…`) imprimia os tamanhos sem exigi-los, e rodou no ensaio até
a F1. A v2 (118 linhas, `3a9b1ed1…`) passou a exigir os tamanhos da tabela de cada fase, e rodou no ensaio na F2. A
v3 (127 linhas, `1bbfaf91…`) trouxe a tabela da F3, e rodou no ensaio na F3. A v4 (139 linhas, `0b560c72…`) trouxe
as tabelas da F4 e da F5, e não rodou no ensaio: os achados 735 e 736 mudaram o cartão e o teste antes. A v5, abaixo,
traz as tabelas com os tamanhos novos; no ensaio, ela entrou pelo Passo F4.0 e rodou até o I.4, e na execução ela
roda desde o começo. O `mutar-linkedin.mjs` é o do ensaio, e a execução não o roda (veja "As mutações").

| Roteiro | sha256 | Linhas |
|---|---|---|
| `extrair-bloco.mjs` | `8585d040e92f75b0c9f05fa2491cd9a34c7066bac48c4389f6466a6ce307f52a` | 37 |
| `varrer-texto.mjs` | `2e5f91e9083f4873102269ec596fe2c62f97cc47d00a310f29898f08173c9a85` | 41 |
| `aplicar-trecho.mjs` | `2d2757bdc9a3f12102eba991c9a8514caf73339c2bcfd7f09f49e207f9086b6e` | 70 |
| `guarda-linkedin.mjs` (a v5) | `19a7b5ade24e8d0c0e1ca78b1f2da5954202348b2b4d2baa61c981cef8f3ac72` | 139 |
| `mutar-linkedin.mjs` (só no ensaio) | `a3da372da2bf64d31834ba23d19a878c560bc4920c55ea358672458bcd73bb31` | 364 |

Os sha256 e as linhas foram medidos em 15/12, às 13:00Z, em `carrossel-linkedin/` (`sha256sum` e `wc -l`).

<!-- bloco: guarda-linkedin.mjs -->
```js
// A guarda do diff do LinkedIn no carrossel do gerador (14/12; a v5, com os tamanhos até a F5). Só lê. Confere, na
// cópia dada, o que mudou contra a base (a c8b9a6c, o merge do #49): nenhum arquivo fora do plano até a fase dada, todo
// arquivo previsto até ela mudado, e o tamanho de cada um igual ao da tabela da fase (as linhas postas e tiradas, do
// git diff --numstat, e as linhas de um arquivo novo ainda fora do índice). No ramo da execução (linkedin-no-gerador),
// o plano conta também, desde a fase "plano", e o tamanho dele fica fora da tabela: quem o confere é o sha256. Uma fase
// sem tabela nesta versão para com 1: a tabela dela entra na versão do plano que traz a fase.
// Uso: node guarda-linkedin.mjs <raiz-da-copia> <fase>    (a fase: spec, plano, f1, f2, f3, f4 ou f5)
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const BASE = "c8b9a6c3b8bd22a43f9188c1b6fac0cdfda4b3d6";
const PLANO = "docs/plans/2026-12-14-linkedin-no-carrossel-do-gerador.md";
const SPEC = "docs/specs/2026-12-14-linkedin-no-carrossel-do-gerador.md";
const ORDEM = ["spec", "plano", "f1", "f2", "f3", "f4", "f5"];
const DA_FASE = {
  spec: [SPEC],
  plano: [],
  f1: [
    "lib/bonus/publicar-linkedin.ts",
    "lib/bonus/publicar-textos.ts",
    "tests/bonus-publicar-linkedin.test.ts",
    "tests/bonus-publicar-estado.test.ts",
  ],
  f2: ["lib/bonus/publicar-bucket.ts", "tests/bonus-publicar-bucket-linkedin.test.ts"],
  f3: [
    "lib/bonus/publicar-repositorio.ts",
    "lib/bonus/publicar-processo.ts",
    "app/bonus/publicar-actions.ts",
    "tests/linkedin-token-fora-do-cliente.test.ts",
    "testes-integracao/bonus-publicar-linkedin.integracao.ts",
  ],
  f4: [
    "app/bonus/[id]/carrossel/[cid]/publicacao-na-tela.ts",
    "app/bonus/[id]/carrossel/[cid]/revisao.tsx",
    "app/bonus/[id]/carrossel/[cid]/card-publicar.tsx",
    "app/bonus/[id]/carrossel/[cid]/imagem-no-navegador.ts",
    "testes-dom/bonus-card-publicar-linkedin.dom.tsx",
  ],
  f5: ["COMECE-AQUI.md"],
};

// OS TAMANHOS, somados desde a base, ao fim de cada fase: "postas tiradas" de cada arquivo. Os da F0 e da F1 são os que
// o ensaio mediu (14/12, às 14:21:49Z e às 14:25:00Z), e os da F2 também (às 14:52:48Z). A F2 muda de novo dois
// arquivos da F1 (a frase do teto, o achado 731). Os da F3 também (às 16:53:25Z). Os da F4 e da F5 saem das trocas da
// v5 do plano, e o ensaio os confere.
const DA_SPEC = { [SPEC]: "171 0" };
const DA_F1 = {
  ...DA_SPEC,
  "lib/bonus/publicar-linkedin.ts": "173 0",
  "lib/bonus/publicar-textos.ts": "98 1",
  "tests/bonus-publicar-estado.test.ts": "7 0",
  "tests/bonus-publicar-linkedin.test.ts": "318 0",
};
const DA_F2 = {
  ...DA_F1,
  "lib/bonus/publicar-textos.ts": "104 1",
  "tests/bonus-publicar-linkedin.test.ts": "324 0",
  "lib/bonus/publicar-bucket.ts": "96 0",
  "tests/bonus-publicar-bucket-linkedin.test.ts": "199 0",
};
const DA_F3 = {
  ...DA_F2,
  "lib/bonus/publicar-repositorio.ts": "63 1",
  "lib/bonus/publicar-processo.ts": "195 7",
  "app/bonus/publicar-actions.ts": "11 4",
  "tests/linkedin-token-fora-do-cliente.test.ts": "6 3",
  "testes-integracao/bonus-publicar-linkedin.integracao.ts": "660 0",
};
const DA_F4 = {
  ...DA_F3,
  "app/bonus/[id]/carrossel/[cid]/publicacao-na-tela.ts": "7 0",
  "app/bonus/[id]/carrossel/[cid]/revisao.tsx": "10 1",
  "app/bonus/[id]/carrossel/[cid]/card-publicar.tsx": "98 6",
  "app/bonus/[id]/carrossel/[cid]/imagem-no-navegador.ts": "6 0",
  "testes-dom/bonus-card-publicar-linkedin.dom.tsx": "280 0",
};
const TAMANHOS = {
  spec: DA_SPEC,
  plano: DA_SPEC,
  f1: DA_F1,
  f2: DA_F2,
  f3: DA_F3,
  f4: DA_F4,
  f5: { ...DA_F4, "COMECE-AQUI.md": "2 3" },
};

const [copia, fase] = process.argv.slice(2);
if (!copia || !ORDEM.includes(fase)) {
  console.error(`uso: node guarda-linkedin.mjs <raiz-da-copia> <${ORDEM.join(" | ")}>`);
  process.exit(1);
}
if (!TAMANHOS[fase]) {
  console.log(`guarda (${fase}): FORA, os tamanhos da fase ${fase} não estão nesta versão da guarda`);
  process.exit(1);
}
const git = (...args) => execFileSync("git", ["-C", copia, ...args], { encoding: "utf8" });

const ramo = git("branch", "--show-current").trim();
const execucao = ramo === "linkedin-no-gerador";
if (!execucao && ramo !== "ensaio-linkedin-no-gerador") {
  console.log(`guarda (${fase}): FORA, a cópia está no ramo "${ramo}", e não no ensaio-linkedin-no-gerador nem no linkedin-no-gerador`);
  process.exit(1);
}
const previstos = new Set(ORDEM.slice(0, ORDEM.indexOf(fase) + 1).flatMap((f) => DA_FASE[f]));
if (execucao && ORDEM.indexOf(fase) >= ORDEM.indexOf("plano")) previstos.add(PLANO);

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
  } else if (caminho === PLANO) {
    console.log(`  dentro: ${caminho} (${tamanho}; o tamanho do plano é conferido pelo sha256)`);
  } else if (tamanho === TAMANHOS[fase][caminho]) {
    console.log(`  dentro: ${caminho} (${tamanho})`);
  } else {
    console.log(`TAMANHO: ${caminho} (${tamanho}, e a tabela da fase ${fase} diz ${TAMANHOS[fase][caminho] ?? "nada"})`);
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

- [ ] **Passo 0.1: só para quem aplica do zero: extrair os roteiros e conferir os cinco**

O `extrair-bloco.mjs` é criado a partir do bloco dele no apêndice A da prospecção
(`docs/plans/2026-12-08-prospeccao-por-ramo.md`, a seção "`extrair-bloco.mjs`"), por qualquer meio, e conferido pelo
sha256. O `varrer-texto.mjs` e o `aplicar-trecho.mjs` saem do mesmo apêndice pelo `extrair-bloco.mjs`, e a guarda e o
roteiro das mutações saem deste plano. Quem aplica do zero troca o `S` pelo scratchpad dele e o `R` pela raiz do
repositório dele (o plano da prospecção é o mesmo desde o #48; os sha256 conferem o que sai dele).

```bash
set -o pipefail
R="C:/Users/Usuario/varandas/MetodoChat"
S="C:/Users/Usuario/AppData/Local/Temp/claude/s/686132303840/scratchpad"
L="$S/carrossel-linkedin"; P="$L/plano.md"; PP="$R/docs/plans/2026-12-08-prospeccao-por-ramo.md"
cd "$L" || exit 1
test "$(sha256sum extrair-bloco.mjs | cut -c1-64)" = 8585d040e92f75b0c9f05fa2491cd9a34c7066bac48c4389f6466a6ce307f52a || { echo "o extrair-bloco.mjs não confere: pare"; exit 1; }
for r in varrer-texto aplicar-trecho guarda-linkedin mutar-linkedin; do test ! -e "$r.mjs" || { echo "o $r.mjs já existe: pare"; exit 1; }; done
for r in varrer-texto aplicar-trecho; do node extrair-bloco.mjs "$PP" "$r.mjs" "$L/$r.mjs" || exit 1; done
for r in guarda-linkedin mutar-linkedin; do node extrair-bloco.mjs "$P" "$r.mjs" "$L/$r.mjs" || exit 1; done
sha256sum extrair-bloco.mjs varrer-texto.mjs aplicar-trecho.mjs guarda-linkedin.mjs mutar-linkedin.mjs
for par in varrer-texto:2e5f91e9083f4873102269ec596fe2c62f97cc47d00a310f29898f08173c9a85 aplicar-trecho:2d2757bdc9a3f12102eba991c9a8514caf73339c2bcfd7f09f49e207f9086b6e guarda-linkedin:19a7b5ade24e8d0c0e1ca78b1f2da5954202348b2b4d2baa61c981cef8f3ac72 mutar-linkedin:a3da372da2bf64d31834ba23d19a878c560bc4920c55ea358672458bcd73bb31; do test "$(sha256sum < "${par%%:*}.mjs" | cut -c1-64)" = "${par#*:}" || { echo "o ${par%%:*}.mjs não confere: pare"; exit 1; }; done
for r in extrair-bloco varrer-texto aplicar-trecho guarda-linkedin mutar-linkedin; do node --check "$r.mjs" || { echo "a sintaxe de $r.mjs falhou: pare"; exit 1; }; done
echo "sintaxe dos cinco roteiros: ok"
date -u '+%d/%m/%Y %H:%M:%SZ'
```

Esperado: nenhuma linha "pare"; quatro "GRAVADO" (o `varrer-texto.mjs` com 41 linhas, o `aplicar-trecho.mjs` com 70,
a guarda com 139 e o roteiro das mutações com 364); os cinco sha256 da tabela; "sintaxe dos cinco roteiros: ok"; o
date.

- [ ] **Passo 0.2: só na pasta do DEV: conferir os cinco roteiros e rodar a guarda, só lendo, na cópia do ensaio**

Na pasta do DEV, os cinco já estão em `carrossel-linkedin/`, e nada é extraído de novo: o bloco só lê. A guarda roda
na `lg`, na `3c39658` (a F5 do ensaio), como no fim do Passo I.4 da v8.

```bash
set -o pipefail
S="C:/Users/Usuario/AppData/Local/Temp/claude/s/686132303840/scratchpad"
L="$S/carrossel-linkedin"; G="$S/lg"; H=3c39658850142bb99b2b63fc1753e05e48170d73
cd "$L" || exit 1
test "$(sha256sum < extrair-bloco.mjs | cut -c1-64)" = 8585d040e92f75b0c9f05fa2491cd9a34c7066bac48c4389f6466a6ce307f52a || { echo "o extrair-bloco.mjs não confere: pare"; exit 1; }
test "$(sha256sum < varrer-texto.mjs | cut -c1-64)" = 2e5f91e9083f4873102269ec596fe2c62f97cc47d00a310f29898f08173c9a85 || { echo "o varrer-texto.mjs não confere: pare"; exit 1; }
test "$(sha256sum < aplicar-trecho.mjs | cut -c1-64)" = 2d2757bdc9a3f12102eba991c9a8514caf73339c2bcfd7f09f49e207f9086b6e || { echo "o aplicar-trecho.mjs não confere: pare"; exit 1; }
test "$(sha256sum < guarda-linkedin.mjs | cut -c1-64)" = 19a7b5ade24e8d0c0e1ca78b1f2da5954202348b2b4d2baa61c981cef8f3ac72 || { echo "a guarda não é a v5: pare"; exit 1; }
test "$(sha256sum < mutar-linkedin.mjs | cut -c1-64)" = a3da372da2bf64d31834ba23d19a878c560bc4920c55ea358672458bcd73bb31 || { echo "o mutar-linkedin.mjs não confere: pare"; exit 1; }
echo "os cinco roteiros conferem"
test "$(git -C "$G" rev-parse HEAD)" = "$H" || { echo "a cópia do ensaio não está na $H: pare"; exit 1; }
node guarda-linkedin.mjs "$G" f5; echo "guarda na cópia do ensaio: $?"
git -C "$G" status --porcelain -uall; echo "(status acima; vazio = limpo)"
date -u '+%d/%m/%Y %H:%M:%SZ'
```

Esperado: "os cinco roteiros conferem"; na cópia do ensaio, os dezoito "dentro", cada um com o tamanho da tabela da
fase f5, "guarda (f5): só o previsto" e 0; "(status acima; …)" sozinho; o date.

---

## Passo 1: a cópia da execução

- [ ] **Passo 1.1: criar a cópia, no ramo `linkedin-no-gerador`, com o `.env.local` vazio e o `npm ci`, e rodar a
  guarda na cópia limpa**

O ramo é novo: o bloco confere que ele não existe nesta máquina nem no GitHub antes de criá-lo.

```bash
set -o pipefail
R="C:/Users/Usuario/varandas/MetodoChat"
S="C:/Users/Usuario/AppData/Local/Temp/claude/s/686132303840/scratchpad"
L="$S/carrossel-linkedin"; E="$S/lx"; RAMO=linkedin-no-gerador; BASE=c8b9a6c3b8bd22a43f9188c1b6fac0cdfda4b3d6
date -u '+%d/%m/%Y %H:%M:%SZ'
cd "$R" || exit 1
git fetch origin || { echo "o fetch falhou: pare"; exit 1; }
test "$(git rev-parse origin/main)" = "$BASE" || { echo "a main mudou: pare"; exit 1; }
test "$(git config user.email | sed 's/.*@//')" = users.noreply.github.com || { echo "o e-mail do git não é o noreply: pare"; exit 1; }
test ! -e "$E" || { echo "a pasta da cópia já existe: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
test -z "$(git branch --list "$RAMO")" || { echo "o ramo $RAMO já existe nesta máquina: pare"; exit 1; }
git ls-remote --exit-code origin "refs/heads/$RAMO" > /dev/null; test $? -eq 2 || { echo "o ramo $RAMO já existe no GitHub, ou o ls-remote falhou: pare"; exit 1; }
test "$(git rev-parse --verify -q ensaio-linkedin-no-gerador)" = 3c39658850142bb99b2b63fc1753e05e48170d73 || { echo "o ramo do ensaio não está na 3c39658: pare"; exit 1; }
git -c core.autocrlf=false -c core.eol=lf worktree add -b "$RAMO" "$E" "$BASE" || exit 1
cd "$E" || exit 1
: > .env.local
test -e .env.local && test ! -s .env.local || { echo "o .env.local não está vazio: pare"; exit 1; }
npm ci --no-audit --no-fund 2>&1 | tail -3 || { echo "o npm ci falhou: pare"; exit 1; }
node -p "'instalado: next ' + require('./node_modules/next/package.json').version + ' | vitest ' + require('./node_modules/vitest/package.json').version"
git status --porcelain -uall; echo "(status acima; vazio = limpo)"
node "$L/guarda-linkedin.mjs" "$E" spec; echo "guarda na cópia limpa: $?"
date -u '+%d/%m/%Y %H:%M:%SZ'
```

Esperado: os dois date; "nenhuma variável com URL de banco"; nenhuma linha "pare"; a saída do `worktree add`; o fim do
`npm ci`; "instalado: next 16.4.6 | vitest 4.1.12" (as do lock, como no ensaio); nada antes do "(status acima; vazio =
limpo)" (o `.env.local` está no `.gitignore`, :34); e, na cópia limpa, "NÃO MUDOU, e devia:
docs/specs/2026-12-14-linkedin-no-carrossel-do-gerador.md", "guarda (spec): FORA, 1 desvio(s)" e 1. Esse 1 é o
esperado: prova que a guarda acusa um previsto que não mudou.

- [ ] **Passo 1.2: as duas suítes sem banco na cópia limpa, para medir a base**

A base tem de ser a do ensaio (o Passo 1.2 da v8, às 14:19:35Z de 14/12): as fases somam a ela os casos de cada uma.

```bash
set -o pipefail
S="C:/Users/Usuario/AppData/Local/Temp/claude/s/686132303840/scratchpad"
L="$S/carrossel-linkedin"; E="$S/lx"; RAMO=linkedin-no-gerador
cd "$E" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
test -z "$(git status --porcelain -uall)" || { echo "a árvore não está limpa: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
npm test > "$L/exec-base-puros.log" 2>&1; echo "puros: $?"; sed 's/\x1b\[[0-9;]*m//g' "$L/exec-base-puros.log" | grep -E "^\s*(Test Files|Tests)\s"
npm run test:dom > "$L/exec-base-tela.log" 2>&1; echo "tela: $?"; sed 's/\x1b\[[0-9;]*m//g' "$L/exec-base-tela.log" | grep -E "^\s*(Test Files|Tests)\s"
date -u '+%d/%m/%Y %H:%M:%SZ'
```

Esperado: "nenhuma variável com URL de banco"; "puros: 0", "Test Files 172 passed (172)" e "Tests 4018 passed (4018)"
(os 172 `tests/*.test.ts` da `c8b9a6c`); "tela: 0", "Test Files 38 passed (38)" e "Tests 370 passed (370)" (os 38
`testes-dom/*.dom.tsx`); o date. Outro número é divergência.

---

## F0: a spec, num commit próprio

A spec aprovada (`$L/2026-12-14-linkedin-no-carrossel-do-gerador.md`, sha256 `6b4d2543…`, 171 linhas) entra em
`docs/specs/2026-12-14-linkedin-no-carrossel-do-gerador.md` sem mudança. Os desvios dela estão neste plano.

- [ ] **Passo F0.1: copiar a spec, varrer e guardar**

```bash
set -o pipefail
S="C:/Users/Usuario/AppData/Local/Temp/claude/s/686132303840/scratchpad"
L="$S/carrossel-linkedin"; E="$S/lx"; RAMO=linkedin-no-gerador
SPEC=docs/specs/2026-12-14-linkedin-no-carrossel-do-gerador.md
cd "$E" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
test -z "$(git status --porcelain -uall)" || { echo "a árvore não está limpa: pare"; exit 1; }
test "$(sha256sum "$L/2026-12-14-linkedin-no-carrossel-do-gerador.md" | cut -c1-64)" = 6b4d25438d34b2adf6f01dca56dcd85a6b58c1fa546aca18367ed062e334125c || { echo "a spec do scratchpad não é a aprovada: pare"; exit 1; }
test ! -e "$SPEC" || { echo "a spec já existe na cópia: pare"; exit 1; }
cp "$L/2026-12-14-linkedin-no-carrossel-do-gerador.md" "$SPEC" && cmp "$L/2026-12-14-linkedin-no-carrossel-do-gerador.md" "$SPEC" || { echo "a cópia da spec falhou: pare"; exit 1; }
node -e 'const t=require("fs").readFileSync(process.argv[1],"utf8").split("\n"); const m=Math.max(...t.map(l=>l.length)); console.log("maior linha da spec:", m); if(m>120){console.log("linha acima de 120: pare");process.exit(1)}' "$SPEC" || exit 1
node "$L/varrer-texto.mjs" "$SPEC" || exit 1
node "$L/guarda-linkedin.mjs" "$E" spec; echo "guarda: $?"
date -u '+%d/%m/%Y %H:%M:%SZ'
```

Esperado: nenhuma linha "pare"; "maior linha da spec: 119"; "limpo … (LF)"; a guarda com o "dentro" da spec
(`171 0`), "guarda (spec): só o previsto" e 0; o date.

- [ ] **Passo F0.2: o commit (um comando à parte)**

```bash
set -o pipefail
cd "C:/Users/Usuario/AppData/Local/Temp/claude/s/686132303840/scratchpad/lx" || exit 1
test "$(git branch --show-current)" = linkedin-no-gerador && git add docs/specs/2026-12-14-linkedin-no-carrossel-do-gerador.md && git commit -q -m "A spec do LinkedIn no carrossel do gerador: a caixinha no cartão Publicar, só no carrossel sem palavra-chave" && git log -1 --format='%h %s' && test "$(git show HEAD | git patch-id --stable | cut -c1-40)" = a4038adb0ef2db18a7bd53434d72f6c696ee05c4 && echo "patch-id igual ao do ensaio (F0, a4038adb…)" && git diff --quiet 894851833a7bb006a8192d3bc601969d10b28b7c HEAD -- . ':(exclude)docs/plans/2026-12-14-linkedin-no-carrossel-do-gerador.md' && echo "bytes iguais aos do ensaio (F0, 8948518…)" && test "$(git rev-parse 'HEAD^{tree}')" = 994884b9002c49960749ef765c88f0cfcd866b2f && echo "árvore igual à do ensaio (F0, 994884b9…)" && git show --stat --format= HEAD | tail -1 && git hash-object docs/specs/2026-12-14-linkedin-no-carrossel-do-gerador.md && date -u '+%d/%m/%Y %H:%M:%SZ' || { echo "o commit da F0 falhou: pare"; exit 1; }
```

Esperado: o commit; "patch-id igual ao do ensaio (F0, a4038adb…)"; "bytes iguais aos do ensaio (F0, 8948518…)";
"árvore igual à do ensaio (F0, 994884b9…)"; "1 file changed, 171 insertions(+)"; o blob da spec, que a auditoria
compara com o da `lg`; o date.

---

## Passo 2: este plano, num commit próprio

Só na execução: no ensaio, o plano não entrou na cópia. O plano que vai ao repositório é esta v9, o arquivo que a
auditoria leu e aplicou do zero, conferido pelo sha256 que ela mediu. Desde aqui, a árvore da execução tem o plano a
mais que a do ensaio, e por isso as fases seguintes conferem os bytes sem ele, e não a árvore.

- [ ] **Passo 2.1: o plano em `docs/plans/`, a varredura e a guarda**

```bash
set -o pipefail
S="C:/Users/Usuario/AppData/Local/Temp/claude/s/686132303840/scratchpad"
L="$S/carrossel-linkedin"; P="$L/plano.md"; E="$S/lx"; RAMO=linkedin-no-gerador
PL=docs/plans/2026-12-14-linkedin-no-carrossel-do-gerador.md
cd "$E" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
test -z "$(git status --porcelain -uall)" || { echo "a árvore não está limpa: pare"; exit 1; }
test ! -e "$PL" || { echo "o plano já existe na cópia: pare"; exit 1; }
cp "$P" "$PL" && cmp "$P" "$PL" && sha256sum "$PL" || { echo "a cópia do plano falhou: pare"; exit 1; }
node "$L/varrer-texto.mjs" "$PL" || exit 1
node "$L/guarda-linkedin.mjs" "$E" plano; echo "guarda: $?"
date -u '+%d/%m/%Y %H:%M:%SZ'
```

Esperado: o sha256 desta v9, o mesmo da trava do "pode" deste bloco (o plano não pode trazer o próprio sha256; o `cmp`
prova que a cópia é igual ao `$P` travado); "limpo … (LF)"; a guarda com o "dentro" do plano ("o tamanho do plano é
conferido pelo sha256") e o da spec (`171 0`), "guarda (plano): só o previsto" e 0; o date.

- [ ] **Passo 2.2: o commit do plano (um comando à parte)**

```bash
set -o pipefail
cd "C:/Users/Usuario/AppData/Local/Temp/claude/s/686132303840/scratchpad/lx" || exit 1
test "$(git branch --show-current)" = linkedin-no-gerador && git add docs/plans/2026-12-14-linkedin-no-carrossel-do-gerador.md && git commit -q -m "O plano do LinkedIn no carrossel do gerador: o ensaio de 14/12 e 15/12, as fases e o envio" && git log -1 --format='%h %s' && git show HEAD | git patch-id --stable && git show --stat --format= HEAD | tail -1 && date -u '+%d/%m/%Y %H:%M:%SZ' || { echo "o commit do plano falhou: pare"; exit 1; }
```

Esperado: o commit; um patch-id, comparado com o que a auditoria mediu ao aplicar o plano do zero; "1 file changed"
com as linhas desta v9; o date.

---

## F1: as regras e as frases, puras

**Arquivos:** os testes primeiro (`tests/bonus-publicar-linkedin.test.ts`, novo, e a lista das recusas em
`tests/bonus-publicar-estado.test.ts`), depois `lib/bonus/publicar-linkedin.ts` (novo) e `lib/bonus/publicar-textos.ts`.

**O que ela entrega às outras fases** (os nomes e os tipos que a F2 a F4 usam):
- de `lib/bonus/publicar-linkedin.ts`:
  - `type FormaDoCarrosselNoLinkedin` ("imagem" | "carrossel") e `formaNoLinkedinDoCarrossel(total)`;
  - `linhasDoLinkedinDaArte(arte): string[] | "estranha"`, o leitor de `arte.linkedin.linhas`;
  - `type EstadoNoLinkedin` e `estadoNoLinkedin(linha: LinhaDaFila | null, agora: Date)`;
  - `linkedinTravado(estados | "estranha"): boolean`;
  - `type CaixinhaDoLinkedin` e `caixinhaDoLinkedin({ palavra, travado, conexao, agoraMs })`;
  - `recusaDaCaixinhaDoLinkedin(caixinha desligada): RecusaDaPublicacaoDoCarrossel`;
  - `type LinkedinNaTela` e `linkedinNaTela({ palavra, total, legenda, conexao, estados, agora })`;
- de `lib/bonus/publicar-textos.ts`:
  - `FRASE_DO_LINKEDIN_COM_PALAVRA` (a frase da spec, :59-60) e `FRASE_DO_LINKEDIN_QUE_JA_SAIU` (a da caixa "Trava");
  - `textoDoPerfilNoLinkedin(nome)`, `textoDoEstadoNoLinkedin(e)` e `tomDoEstadoNoLinkedin(e)`;
  - as recusas `linkedin_com_palavra`, `linkedin_travado`, `linkedin` (com o texto), `linkedin_jpeg` (com o slide),
    `linkedin_grande` (com o maior slide e os bytes dele) e `linkedin_seguiu` (a frase C), cada uma com a sua frase;
  - `textoDaPublicacaoNasDuasRedes(agendada)`. A `textoDaPublicacaoMandada` não muda: a frase de uma rede só sai igual
    (`tests/bonus-publicar-paginas.test.ts:81` lê a chamada dela na action).

`arte.linkedin` tem a forma `{ "linhas": ["<id da linha da fila>", …] }`: só a F3 a grava, e nenhuma escrita de hoje
no `arte` a toca (a medida do 730: os inserts gravam só a conta, e todos os updates fazem merge ou tiram só a própria
chave).

### Os testes (primeiro)

<!-- bloco: teste-publicar-linkedin -->
```ts
import { describe, expect, it } from "vitest";
import { fmtDate } from "@/lib/format";
import { disponibilidadeDoLinkedin } from "@/lib/linkedin-publicacao";
import type { LinhaDaFila } from "@/lib/bonus/publicar-estado";
import {
  caixinhaDoLinkedin,
  estadoNoLinkedin,
  formaNoLinkedinDoCarrossel,
  linhasDoLinkedinDaArte,
  linkedinNaTela,
  linkedinTravado,
  recusaDaCaixinhaDoLinkedin,
  type EstadoNoLinkedin,
} from "@/lib/bonus/publicar-linkedin";
import {
  FRASE_DO_LINKEDIN_COM_PALAVRA,
  FRASE_DO_LINKEDIN_QUE_JA_SAIU,
  textoDaPublicacaoMandada,
  textoDaPublicacaoNasDuasRedes,
  textoDaRecusaDaPublicacaoDoCarrossel,
  textoDoEstadoNoLinkedin,
  textoDoPerfilNoLinkedin,
  tomDoEstadoNoLinkedin,
} from "@/lib/bonus/publicar-textos";

// O LINKEDIN NO CARROSSEL DO GERADOR (docs/specs/2026-12-14-linkedin-no-carrossel-do-gerador.md): a forma, as
// linhas guardadas na arte (a B3 do achado 730), o estado de cada linha, a trava (a caixa "Trava"), a caixinha (as
// caixas "Palavra" e "Trava", e a regra de Publicações) e as frases.

const AGORA = new Date("2026-12-14T15:00:00Z");
const antes = (ms: number) => new Date(AGORA.getTime() - ms);
const depois = (ms: number) => new Date(AGORA.getTime() + ms);
const DIA_MS = 86_400_000;
const ID_1 = "3f8a2c1e-5b7d-4e9f-8a6b-1c2d3e4f5a6b";
const ID_2 = "9b1c7e2a-4d3f-4a8b-9c6d-0e1f2a3b4c5d";

const linha = (p: Partial<LinhaDaFila> = {}): LinhaDaFila => ({
  id: ID_1,
  status: "pending",
  not_before: depois(3_600_000),
  sent_at: null,
  error: null,
  ...p,
});
const conexao = (dias: number) => ({ nome: "Dra. Ana Souza", expira_em: new Date(AGORA.getTime() + dias * DIA_MS) });
const motivoDe = (d: ReturnType<typeof disponibilidadeDoLinkedin>) => (d.disponivel ? "" : d.motivo);

const TODOS: EstadoNoLinkedin[] = [
  { tipo: "agendado", quando: depois(3_600_000), filaId: ID_1 },
  { tipo: "publicando", filaId: ID_1 },
  { tipo: "publicado", em: antes(60_000), filaId: ID_1 },
  { tipo: "publicado", em: null, filaId: ID_1 },
  { tipo: "falhou", motivo: "o LinkedIn recusou o documento.", filaId: ID_1 },
  { tipo: "falhou", motivo: null, filaId: ID_1 },
  { tipo: "cancelado", filaId: ID_1 },
  { tipo: "sumido" },
  { tipo: "desconhecido", filaId: ID_1 },
];

describe("a forma do carrossel no LinkedIn", () => {
  it("o post de um slide vai como imagem, e o de 2 a 10 como carrossel (o PDF de Publicações)", () => {
    expect(formaNoLinkedinDoCarrossel(1)).toBe("imagem");
    expect(formaNoLinkedinDoCarrossel(2)).toBe("carrossel");
    expect(formaNoLinkedinDoCarrossel(10)).toBe("carrossel");
  });
});

describe("as linhas do LinkedIn guardadas na arte", () => {
  it("sem a chave, nenhuma linha", () => {
    expect(linhasDoLinkedinDaArte({})).toEqual([]);
    expect(linhasDoLinkedinDaArte({ publicacao: { chave: "pub:1:carrossel:a,b" } })).toEqual([]);
    expect(linhasDoLinkedinDaArte(null)).toEqual([]);
  });

  it("os ids, na ordem em que entraram", () => {
    expect(linhasDoLinkedinDaArte({ linkedin: { linhas: [ID_1, ID_2] } })).toEqual([ID_1, ID_2]);
    expect(linhasDoLinkedinDaArte({ linkedin: { linhas: [] } })).toEqual([]);
  });

  it("a forma estranha é estranha, e não vazia: o que não se reconhece trava", () => {
    for (const linkedin of [null, "x", [ID_1], {}, { linhas: "x" }, { linhas: [ID_1, 7] }, { linhas: ["fila-1"] }]) {
      expect(linhasDoLinkedinDaArte({ linkedin }), JSON.stringify(linkedin)).toBe("estranha");
    }
  });
});

describe("o estado de uma linha do LinkedIn", () => {
  it("pendente com a hora no futuro e sem motivo é agendado", () => {
    expect(estadoNoLinkedin(linha(), AGORA)).toEqual({ tipo: "agendado", quando: depois(3_600_000), filaId: ID_1 });
  });

  it("pendente com a hora vencida, pendente com o motivo de uma nova tentativa, ou enviando, é publicando", () => {
    expect(estadoNoLinkedin(linha({ not_before: antes(1_000) }), AGORA)).toEqual({ tipo: "publicando", filaId: ID_1 });
    const processando = "o LinkedIn ainda está processando o documento; o post sai na próxima consulta";
    expect(estadoNoLinkedin(linha({ error: processando }), AGORA)).toEqual({ tipo: "publicando", filaId: ID_1 });
    expect(estadoNoLinkedin(linha({ status: "sending", not_before: antes(1_000) }), AGORA)).toEqual({
      tipo: "publicando",
      filaId: ID_1,
    });
  });

  it("enviado é publicado, com a hora; falhou leva o motivo; pulado é cancelado", () => {
    expect(estadoNoLinkedin(linha({ status: "sent", sent_at: antes(60_000) }), AGORA)).toEqual({
      tipo: "publicado",
      em: antes(60_000),
      filaId: ID_1,
    });
    expect(estadoNoLinkedin(linha({ status: "failed", error: "o LinkedIn recusou" }), AGORA)).toEqual({
      tipo: "falhou",
      motivo: "o LinkedIn recusou",
      filaId: ID_1,
    });
    expect(estadoNoLinkedin(linha({ status: "skipped" }), AGORA)).toEqual({ tipo: "cancelado", filaId: ID_1 });
  });

  it("a linha que não existe mais sumiu, e um status que o Chat não conhece é desconhecido", () => {
    expect(estadoNoLinkedin(null, AGORA)).toEqual({ tipo: "sumido" });
    expect(estadoNoLinkedin(linha({ status: "novo" }), AGORA)).toEqual({ tipo: "desconhecido", filaId: ID_1 });
  });
});

describe("a trava do LinkedIn (a caixa “Trava”)", () => {
  const falhou: EstadoNoLinkedin = { tipo: "falhou", motivo: null, filaId: ID_1 };
  const cancelado: EstadoNoLinkedin = { tipo: "cancelado", filaId: ID_2 };

  it("livre sem post no LinkedIn, ou com todos falhados ou cancelados", () => {
    expect(linkedinTravado([])).toBe(false);
    expect(linkedinTravado([falhou])).toBe(false);
    expect(linkedinTravado([falhou, cancelado])).toBe(false);
  });

  it("um post agendado, publicando, publicado, sumido ou desconhecido trava, mesmo depois de um falhado", () => {
    for (const e of TODOS.filter((x) => x.tipo !== "falhou" && x.tipo !== "cancelado")) {
      expect(linkedinTravado([e]), e.tipo).toBe(true);
      expect(linkedinTravado([falhou, e]), e.tipo).toBe(true);
    }
  });

  it("a lista estranha trava", () => {
    expect(linkedinTravado("estranha")).toBe(true);
  });
});

describe("a caixinha do LinkedIn", () => {
  const base = { palavra: null, travado: false, conexao: conexao(30), agoraMs: AGORA.getTime() };

  it("liga sem palavra-chave, sem trava e com a conexão na validade, com o nome do perfil", () => {
    expect(caixinhaDoLinkedin(base)).toEqual({ ligada: true, nome: "Dra. Ana Souza" });
  });

  it("a palavra-chave desliga primeiro, com a frase da spec, mesmo travada e sem conexão", () => {
    expect(caixinhaDoLinkedin({ ...base, palavra: "GUIA", travado: true, conexao: null })).toEqual({
      ligada: false,
      por: "palavra",
      motivo: FRASE_DO_LINKEDIN_COM_PALAVRA,
    });
  });

  it("a trava desliga em segundo, com a frase da caixa, mesmo sem conexão", () => {
    expect(caixinhaDoLinkedin({ ...base, travado: true, conexao: null })).toEqual({
      ligada: false,
      por: "travado",
      motivo: FRASE_DO_LINKEDIN_QUE_JA_SAIU,
    });
  });

  it("sem conexão, ou com ela vencida, as frases de Publicações", () => {
    const sem = motivoDe(disponibilidadeDoLinkedin(null, AGORA.getTime()));
    const vencida = motivoDe(disponibilidadeDoLinkedin(conexao(-1), AGORA.getTime()));
    expect(sem).toContain("não tem LinkedIn conectado");
    expect(vencida).toContain("venceu");
    expect(caixinhaDoLinkedin({ ...base, conexao: null })).toEqual({ ligada: false, por: "conexao", motivo: sem });
    expect(caixinhaDoLinkedin({ ...base, conexao: conexao(-1) })).toEqual({ ligada: false, por: "conexao", motivo: vencida });
  });

  it("a recusa do servidor: uma por motivo, e a da conexão leva a frase dela", () => {
    expect(recusaDaCaixinhaDoLinkedin({ ligada: false, por: "palavra", motivo: FRASE_DO_LINKEDIN_COM_PALAVRA })).toEqual({
      motivo: "linkedin_com_palavra",
    });
    expect(recusaDaCaixinhaDoLinkedin({ ligada: false, por: "travado", motivo: FRASE_DO_LINKEDIN_QUE_JA_SAIU })).toEqual({
      motivo: "linkedin_travado",
    });
    expect(recusaDaCaixinhaDoLinkedin({ ligada: false, por: "conexao", motivo: "Outra frase." })).toEqual({
      motivo: "linkedin",
      texto: "Outra frase.",
    });
    expect(textoDaRecusaDaPublicacaoDoCarrossel({ motivo: "linkedin_com_palavra" })).toBe(FRASE_DO_LINKEDIN_COM_PALAVRA);
    expect(textoDaRecusaDaPublicacaoDoCarrossel({ motivo: "linkedin_travado" })).toBe(FRASE_DO_LINKEDIN_QUE_JA_SAIU);
    expect(textoDaRecusaDaPublicacaoDoCarrossel({ motivo: "linkedin", texto: "Outra frase." })).toBe("Outra frase.");
  });
});

describe("o LinkedIn no cartão", () => {
  const base = { palavra: null, total: 6, legenda: "A legenda salva.", conexao: conexao(30), agora: AGORA };
  const falhou: EstadoNoLinkedin = { tipo: "falhou", motivo: null, filaId: ID_1 };

  it("sem post no LinkedIn: a caixinha ligada, a forma, a legenda salva e nenhum estado", () => {
    expect(linkedinNaTela({ ...base, estados: [] })).toEqual({
      caixinha: { ligada: true, nome: "Dra. Ana Souza" },
      forma: "carrossel",
      legenda: "A legenda salva.",
      estado: null,
    });
    expect(linkedinNaTela({ ...base, total: 1, estados: [] }).forma).toBe("imagem");
  });

  it("o estado é o do último post, e um falhado antes dele não trava sozinho", () => {
    const agendado: EstadoNoLinkedin = { tipo: "agendado", quando: depois(3_600_000), filaId: ID_2 };
    const dois = linkedinNaTela({ ...base, estados: [falhou, agendado] });
    expect(dois.estado).toEqual({ texto: textoDoEstadoNoLinkedin(agendado), tom: "ok", filaId: ID_2 });
    expect(dois.caixinha).toEqual({ ligada: false, por: "travado", motivo: FRASE_DO_LINKEDIN_QUE_JA_SAIU });
    const um = linkedinNaTela({ ...base, estados: [falhou] });
    expect(um.estado).toEqual({ texto: textoDoEstadoNoLinkedin(falhou), tom: "erro", filaId: ID_1 });
    expect(um.caixinha).toEqual({ ligada: true, nome: "Dra. Ana Souza" });
  });

  it("a lista estranha trava e mostra o estado desconhecido, sem link", () => {
    const t = linkedinNaTela({ ...base, estados: "estranha" });
    expect(t.caixinha).toEqual({ ligada: false, por: "travado", motivo: FRASE_DO_LINKEDIN_QUE_JA_SAIU });
    expect(t.estado).toEqual({ texto: textoDoEstadoNoLinkedin({ tipo: "desconhecido", filaId: null }), tom: "erro", filaId: null });
  });

  it("o post que sumiu trava, e não tem link", () => {
    const t = linkedinNaTela({ ...base, estados: [falhou, { tipo: "sumido" }] });
    expect(t.caixinha.ligada).toBe(false);
    expect(t.estado).toEqual({ texto: textoDoEstadoNoLinkedin({ tipo: "sumido" }), tom: "erro", filaId: null });
  });

  it("com palavra-chave, a caixinha desliga pela palavra, mesmo sem post e sem conexão", () => {
    expect(linkedinNaTela({ ...base, palavra: "GUIA", conexao: null, estados: [] }).caixinha).toEqual({
      ligada: false,
      por: "palavra",
      motivo: FRASE_DO_LINKEDIN_COM_PALAVRA,
    });
  });
});

describe("as frases do LinkedIn no cartão", () => {
  it("cada estado tem frase própria, começada por “No LinkedIn, ” e terminada em ponto", () => {
    const frases = TODOS.map(textoDoEstadoNoLinkedin);
    for (const f of frases) {
      expect(f).toMatch(/^No LinkedIn, /);
      expect(f).toMatch(/\.$/);
    }
    expect(new Set(frases).size).toBe(frases.length);
  });

  it("o agendado e o publicado dizem a hora de Brasília; o falhou diz o motivo, sem ponto dobrado", () => {
    expect(textoDoEstadoNoLinkedin({ tipo: "agendado", quando: depois(3_600_000), filaId: ID_1 })).toBe(
      `No LinkedIn, o post está agendado para ${fmtDate(depois(3_600_000))} (horário de Brasília).`
    );
    expect(textoDoEstadoNoLinkedin({ tipo: "publicado", em: antes(60_000), filaId: ID_1 })).toBe(
      `No LinkedIn, o post saiu em ${fmtDate(antes(60_000))}.`
    );
    expect(textoDoEstadoNoLinkedin({ tipo: "falhou", motivo: "o LinkedIn recusou o documento.", filaId: ID_1 })).toBe(
      "No LinkedIn, o post não saiu: o LinkedIn recusou o documento."
    );
  });

  // O DESVIO 5 DA SPEC (o plano, "Os desvios da spec"): a spec dizia "em instantes"; o clique só arma o tique da
  // linha, que espera ao menos 20 s, e o documento do carrossel pode pedir mais de uma passada.
  it("o publicando diz “em alguns minutos”, e não “em instantes”", () => {
    const f = textoDoEstadoNoLinkedin({ tipo: "publicando", filaId: ID_1 });
    expect(f).toContain("em alguns minutos");
    expect(f).not.toContain("instantes");
  });

  it("as cores: verde no agendado e no publicado, amarelo no publicando e no cancelado, vermelho no resto", () => {
    expect(TODOS.map((e) => `${e.tipo}:${tomDoEstadoNoLinkedin(e)}`)).toEqual([
      "agendado:ok",
      "publicando:atencao",
      "publicado:ok",
      "publicado:ok",
      "falhou:erro",
      "falhou:erro",
      "cancelado:atencao",
      "sumido:erro",
      "desconhecido:erro",
    ]);
  });

  it("o perfil embaixo da caixinha ligada é a frase de Publicações", () => {
    expect(textoDoPerfilNoLinkedin("Dra. Ana Souza")).toBe("No LinkedIn, o post sai no perfil de Dra. Ana Souza.");
  });
});

describe("as recusas do LinkedIn no servidor", () => {
  it("o JPEG que o PDF não aceita diz o slide e o que fazer", () => {
    expect(textoDaRecusaDaPublicacaoDoCarrossel({ motivo: "linkedin_jpeg", numero: 3 })).toBe(
      "Nada foi publicado: a imagem do slide 3 é um JPEG que o PDF do LinkedIn não aceita. Suba esse slide de novo em PNG, ou desmarque o LinkedIn para publicar só no Instagram."
    );
  });

  it("o teto diz os 15 MB, o maior slide e o tamanho dele, e o que fazer", () => {
    expect(textoDaRecusaDaPublicacaoDoCarrossel({ motivo: "linkedin_grande", numero: 4, bytes: 3.5 * 1024 * 1024 })).toBe(
      "Nada foi publicado: as imagens dos slides passam de 15 MB juntas, o limite do LinkedIn neste painel. A maior é a do slide 4, com 3,5 MB: suba esse slide de novo menor, ou desmarque o LinkedIn para publicar só no Instagram."
    );
  });

  it("o LinkedIn que seguiu sem o Instagram (a frase C da auditoria)", () => {
    expect(textoDaRecusaDaPublicacaoDoCarrossel({ motivo: "linkedin_seguiu" })).toBe(
      "O post do Instagram não entrou na fila, e o do LinkedIn já tinha começado a sair. Confira em Publicações antes de publicar de novo."
    );
  });
});

describe("a frase do Publicar com o LinkedIn marcado", () => {
  it("diz as duas redes, e a frase de uma rede só não muda", () => {
    expect(textoDaPublicacaoNasDuasRedes(true)).toBe(
      "Agendado no Instagram e no LinkedIn. Os dois posts estão no calendário do /publicar."
    );
    expect(textoDaPublicacaoNasDuasRedes(false)).toBe(
      "Na fila do /publicar. O Instagram leva até um minuto para mostrar o post, e o do LinkedIn sai em alguns minutos."
    );
    expect(textoDaPublicacaoMandada(true)).toBe("Agendado. O post está no calendário do /publicar.");
    expect(textoDaPublicacaoMandada(false)).toBe("Na fila do /publicar. O Instagram leva até um minuto para mostrar o post.");
  });
});
```

<!-- bloco: estado-recusas-hoje -->
```ts
    { motivo: "armazenamento", texto: "Nao foi possivel assinar o upload no bucket: HTTP 500" },
  ];
```

<!-- bloco: estado-recusas-novo -->
```ts
    { motivo: "armazenamento", texto: "Nao foi possivel assinar o upload no bucket: HTTP 500" },
    // O LINKEDIN NO CARROSSEL DO GERADOR (docs/specs/2026-12-14-linkedin-no-carrossel-do-gerador.md).
    { motivo: "linkedin_com_palavra" },
    { motivo: "linkedin_travado" },
    { motivo: "linkedin", texto: "Esta conta não tem LinkedIn conectado. Quem administra o painel manda o convite pela Configuração." },
    { motivo: "linkedin_jpeg", numero: 3 },
    { motivo: "linkedin_grande", numero: 4, bytes: 3_670_016 },
    { motivo: "linkedin_seguiu" },
  ];
```

### O código

<!-- bloco: publicar-linkedin.ts -->
```ts
// O LINKEDIN NO CARROSSEL DO GERADOR (docs/specs/2026-12-14-linkedin-no-carrossel-do-gerador.md). PURO: o
// repositório lê as linhas da fila e o processo lê a conexão; estas funções decidem a forma, a trava, a caixinha e o
// estado na tela, e o cartão e o servidor leem as mesmas regras. As frases moram em publicar-textos.ts.
import { disponibilidadeDoLinkedin, type FormaNoLinkedin } from "@/lib/linkedin-publicacao";
import type { LinhaDaFila } from "./publicar-estado";
import {
  FRASE_DO_LINKEDIN_COM_PALAVRA,
  FRASE_DO_LINKEDIN_QUE_JA_SAIU,
  textoDoEstadoNoLinkedin,
  tomDoEstadoNoLinkedin,
  type RecusaDaPublicacaoDoCarrossel,
} from "./publicar-textos";
import type { TomDoQuadro } from "./textos";

/** As duas formas do carrossel do gerador no LinkedIn. */
export type FormaDoCarrosselNoLinkedin = Extract<FormaNoLinkedin, "imagem" | "carrossel">;

/**
 * A FORMA NO LINKEDIN (a spec, "O que não virou caixa"): o carrossel vai como o documento PDF de Publicações (a
 * parte 3a), e o post de um slide vai como imagem, a forma que Publicações já manda. É a mesma divisão do Instagram
 * (`formaDoCarrossel`, publicar-regras.ts).
 */
export function formaNoLinkedinDoCarrossel(total: number): FormaDoCarrosselNoLinkedin {
  return total === 1 ? "imagem" : "carrossel";
}

const ID_DA_LINHA = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const objeto = (v: unknown): Record<string, unknown> | null =>
  v !== null && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : null;

/**
 * AS LINHAS DO LINKEDIN DESTE CARROSSEL (`arte.linkedin.linhas`; a B3 do achado 730): o id de cada linha
 * `publicacao_linkedin` que um "Publicar" com o LinkedIn marcado pôs na fila, na ordem em que entraram. A trava do
 * LinkedIn não lê a reserva do Instagram (`arte.publicacao`), porque ela troca a cada tentativa. Sem a chave, nenhuma
 * linha. A FORMA ESTRANHA é "estranha", e não vazia, como em `publicacaoDaArte`: o que não se reconhece trava.
 */
export function linhasDoLinkedinDaArte(arte: unknown): string[] | "estranha" {
  const o = objeto(arte);
  if (!o || !("linkedin" in o)) return [];
  const linhas = objeto(o.linkedin)?.linhas;
  if (!Array.isArray(linhas)) return "estranha";
  const ids: string[] = [];
  for (const id of linhas) {
    if (typeof id !== "string" || !ID_DA_LINHA.test(id)) return "estranha";
    ids.push(id);
  }
  return ids;
}

export type EstadoNoLinkedin =
  | { tipo: "agendado"; quando: Date; filaId: string }
  | { tipo: "publicando"; filaId: string }
  | { tipo: "publicado"; em: Date | null; filaId: string }
  | { tipo: "falhou"; motivo: string | null; filaId: string }
  | { tipo: "cancelado"; filaId: string }
  | { tipo: "sumido" }
  | { tipo: "desconhecido"; filaId: string | null };

/**
 * O ESTADO DE UMA LINHA DO LINKEDIN, lida pelo id; `null` é a linha que não existe mais. O pendente segue o critério
 * do Instagram (o achado 100, `estadoDaPublicacao`): só a nova tentativa grava `error` numa linha pendente, e o dreno
 * do LinkedIn também o grava (o documento ainda em processamento, a passada sem tempo). Com a hora no futuro e sem
 * motivo, é o agendado; o resto do pendente é o publicando.
 *
 * A LINHA QUE SUMIU é a apagada com a conta (`deleteAccount`, lib/db.ts): o post pode ter saído, e ela trava.
 */
export function estadoNoLinkedin(linha: LinhaDaFila | null, agora: Date): EstadoNoLinkedin {
  if (!linha) return { tipo: "sumido" };
  switch (linha.status) {
    case "pending":
      return linha.not_before.getTime() > agora.getTime() && linha.error === null
        ? { tipo: "agendado", quando: linha.not_before, filaId: linha.id }
        : { tipo: "publicando", filaId: linha.id };
    case "sending":
      return { tipo: "publicando", filaId: linha.id };
    case "sent":
      return { tipo: "publicado", em: linha.sent_at, filaId: linha.id };
    case "failed":
      return { tipo: "falhou", motivo: linha.error, filaId: linha.id };
    case "skipped":
      return { tipo: "cancelado", filaId: linha.id };
    default:
      return { tipo: "desconhecido", filaId: linha.id };
  }
}

/**
 * A TRAVA DO LINKEDIN (a caixa "Trava", 14/12: "Travar o LinkedIn"): a caixinha volta a ligar só quando TODO post do
 * LinkedIn deste carrossel falhou ou foi cancelado. Como a do Instagram (`publicacaoLivre`), ela se escreve pelo que
 * libera: o agendado, o publicando, o publicado, o que sumiu, o estado que o Chat não conhece e a lista estranha
 * travam. Um post repetido sairia público no perfil de quem conectou, e só sairia de lá à mão.
 */
export function linkedinTravado(estados: readonly EstadoNoLinkedin[] | "estranha"): boolean {
  if (estados === "estranha") return true;
  return !estados.every((e) => e.tipo === "falhou" || e.tipo === "cancelado");
}

export type CaixinhaDoLinkedin =
  | { ligada: true; nome: string }
  | { ligada: false; por: "palavra" | "travado" | "conexao"; motivo: string };

/**
 * A CAIXINHA DO LINKEDIN NO CARTÃO PUBLICAR, e a mesma conferência no servidor, nesta ordem: a palavra-chave (a
 * caixa "Palavra": só o carrossel sem palavra vai ao LinkedIn); a trava (a caixa "Trava", que a spec não previa: o
 * que já saiu vem antes da conexão, porque nenhuma conexão nova o desfaz); e a conexão na validade, pela regra e com
 * as frases de Publicações (`disponibilidadeDoLinkedin`).
 */
export function caixinhaDoLinkedin(p: {
  palavra: string | null;
  travado: boolean;
  conexao: { nome: string; expira_em: Date | string } | null;
  agoraMs: number;
}): CaixinhaDoLinkedin {
  if (p.palavra !== null) return { ligada: false, por: "palavra", motivo: FRASE_DO_LINKEDIN_COM_PALAVRA };
  if (p.travado) return { ligada: false, por: "travado", motivo: FRASE_DO_LINKEDIN_QUE_JA_SAIU };
  const d = disponibilidadeDoLinkedin(p.conexao, p.agoraMs);
  return d.disponivel ? { ligada: true, nome: d.nome } : { ligada: false, por: "conexao", motivo: d.motivo };
}

/** A recusa do servidor com a caixinha desligada: uma por motivo, e a da conexão com a frase de Publicações. */
export function recusaDaCaixinhaDoLinkedin(c: Extract<CaixinhaDoLinkedin, { ligada: false }>): RecusaDaPublicacaoDoCarrossel {
  switch (c.por) {
    case "palavra":
      return { motivo: "linkedin_com_palavra" };
    case "travado":
      return { motivo: "linkedin_travado" };
    case "conexao":
      return { motivo: "linkedin", texto: c.motivo };
  }
}

/** O que o cartão Publicar recebe do servidor para o LinkedIn: tudo decidido, e a tela só desenha. */
export type LinkedinNaTela = {
  caixinha: CaixinhaDoLinkedin;
  forma: FormaDoCarrosselNoLinkedin;
  /** A legenda salva: com o campo "Texto para o LinkedIn" vazio, é ela que vai, e o contador a conta. */
  legenda: string;
  /** O último post do LinkedIn deste carrossel; `null` quando nenhum foi à fila. */
  estado: { texto: string; tom: TomDoQuadro; filaId: string | null } | null;
};

/**
 * O LINKEDIN NO CARTÃO: a caixinha, a forma, a legenda e o estado do ÚLTIMO post do LinkedIn. Um post novo só entra
 * com a trava livre, isto é, com todos os de antes falhados ou cancelados: o último é o único que pode estar vivo. A
 * lista estranha mostra o estado desconhecido, e o post que sumiu não tem link, porque não há linha para abrir.
 */
export function linkedinNaTela(p: {
  palavra: string | null;
  total: number;
  legenda: string;
  conexao: { nome: string; expira_em: Date | string } | null;
  estados: readonly EstadoNoLinkedin[] | "estranha";
  agora: Date;
}): LinkedinNaTela {
  const ultimo: EstadoNoLinkedin | null =
    p.estados === "estranha" ? { tipo: "desconhecido", filaId: null } : (p.estados[p.estados.length - 1] ?? null);
  return {
    caixinha: caixinhaDoLinkedin({
      palavra: p.palavra,
      travado: linkedinTravado(p.estados),
      conexao: p.conexao,
      agoraMs: p.agora.getTime(),
    }),
    forma: formaNoLinkedinDoCarrossel(p.total),
    legenda: p.legenda,
    estado: ultimo && {
      texto: textoDoEstadoNoLinkedin(ultimo),
      tom: tomDoEstadoNoLinkedin(ultimo),
      filaId: "filaId" in ultimo ? ultimo.filaId : null,
    },
  };
}
```

<!-- bloco: textos-import-hoje -->
```ts
import { fmtDate } from "@/lib/format";
import type { EstadoDaPublicacao, FaltaParaPublicar } from "./publicar-estado";
```

<!-- bloco: textos-import-novo -->
```ts
import { fmtDate } from "@/lib/format";
import { TETO_DO_CARROSSEL_NO_LINKEDIN_BYTES } from "@/lib/linkedin-publicacao";
import type { EstadoDaPublicacao, FaltaParaPublicar } from "./publicar-estado";
import type { EstadoNoLinkedin } from "./publicar-linkedin";
```

<!-- bloco: textos-recusas-doc-hoje -->
```ts
/** As recusas de assinar, guardar e publicar (publicar-processo.ts). */
```

<!-- bloco: textos-recusas-doc-novo -->
```ts
// ---------------------------------------------------------------------------------------------------------------
// O LINKEDIN NO CARROSSEL DO GERADOR (docs/specs/2026-12-14-linkedin-no-carrossel-do-gerador.md). As regras moram
// em publicar-linkedin.ts; as frases, aqui.
// ---------------------------------------------------------------------------------------------------------------

/** A caixinha desligada no carrossel com palavra-chave (a caixa "Palavra", 14/12): a frase da spec. */
export const FRASE_DO_LINKEDIN_COM_PALAVRA =
  "Este carrossel tem palavra-chave, e no LinkedIn o painel não responde o comentário da palavra. Só o carrossel sem palavra vai ao LinkedIn.";

/**
 * A caixinha desligada depois que o post do LinkedIn saiu ou entrou na fila (a caixa "Trava", 14/12): a frase da
 * caixa. Ela liga de novo quando todo post do LinkedIn deste carrossel falhou ou foi cancelado.
 */
export const FRASE_DO_LINKEDIN_QUE_JA_SAIU = "O post do LinkedIn deste carrossel já saiu ou está na fila. Publique de novo só no Instagram.";

/** Embaixo da caixinha ligada, o perfil em que o post sai: a frase de Publicações (app/publicar/enviador.tsx). */
export function textoDoPerfilNoLinkedin(nome: string): string {
  return `No LinkedIn, o post sai no perfil de ${nome}.`;
}

/**
 * O ESTADO DO POST DO LINKEDIN NO CARTÃO, embaixo do estado do Instagram, e nunca no lugar dele. O publicando diz "em
 * alguns minutos" (um desvio da spec, que dizia "em instantes"): o clique só arma o tique da linha, que espera ao
 * menos 20 s, e o documento do carrossel pode pedir mais de uma passada.
 */
export function textoDoEstadoNoLinkedin(e: EstadoNoLinkedin): string {
  switch (e.tipo) {
    case "agendado":
      return `No LinkedIn, o post está agendado para ${fmtDate(e.quando)} (horário de Brasília).`;
    case "publicando":
      return "No LinkedIn, o post está na fila e sai em alguns minutos. Recarregue a página para ver.";
    case "publicado":
      return e.em ? `No LinkedIn, o post saiu em ${fmtDate(e.em)}.` : "No LinkedIn, o post saiu.";
    case "falhou":
      return e.motivo
        ? `No LinkedIn, o post não saiu: ${e.motivo.replace(/\.$/, "")}.`
        : "No LinkedIn, o post não saiu, e a fila não disse o motivo.";
    case "cancelado":
      return "No LinkedIn, o post foi cancelado e não saiu.";
    case "sumido":
      return "No LinkedIn, o registro do post saiu da fila. A conta foi desconectada? A caixinha do LinkedIn segue desligada, para não publicar duas vezes.";
    case "desconhecido":
      return "No LinkedIn, o post está num estado que o Chat não reconhece. A caixinha do LinkedIn segue desligada: avise quem cuida do Chat.";
  }
}

/** A cor do estado do LinkedIn, pela régua do Instagram (`tomDoEstadoDaPublicacao`). */
export function tomDoEstadoNoLinkedin(e: EstadoNoLinkedin): TomDoQuadro {
  switch (e.tipo) {
    case "agendado":
    case "publicado":
      return "ok";
    case "publicando":
    case "cancelado":
      return "atencao";
    default:
      return "erro";
  }
}

const TETO_DO_LINKEDIN_EM_MB = TETO_DO_CARROSSEL_NO_LINKEDIN_BYTES / (1024 * 1024);

/** "3,5" para 3,5 MB: o tamanho do maior slide na frase do teto do LinkedIn. */
const emMb = (bytes: number) => (bytes / (1024 * 1024)).toFixed(1).replace(".", ",");

/** As recusas de assinar, guardar e publicar (publicar-processo.ts). */
```

<!-- bloco: textos-recusas-fim-hoje -->
```ts
  | { motivo: "armazenamento"; texto: string };
```

<!-- bloco: textos-recusas-fim-novo -->
```ts
  | { motivo: "armazenamento"; texto: string }
  // O LINKEDIN NO CARROSSEL DO GERADOR: a caixinha que o servidor confere de novo (a palavra, a trava e a conexão ou o
  // texto), a cópia que o PDF não aceita (o JPEG e o teto), e o Instagram que falhou com o LinkedIn já saindo.
  | { motivo: "linkedin_com_palavra" }
  | { motivo: "linkedin_travado" }
  | { motivo: "linkedin"; texto: string }
  | { motivo: "linkedin_jpeg"; numero: number }
  | { motivo: "linkedin_grande"; numero: number; bytes: number }
  | { motivo: "linkedin_seguiu" };
```

<!-- bloco: textos-switch-fim-hoje -->
```ts
    case "armazenamento":
      return `Não consegui falar com o armazenamento das imagens: ${r.texto.replace(/\.$/, "")}.`;
  }
}
```

<!-- bloco: textos-switch-fim-novo -->
```ts
    case "armazenamento":
      return `Não consegui falar com o armazenamento das imagens: ${r.texto.replace(/\.$/, "")}.`;
    case "linkedin_com_palavra":
      return FRASE_DO_LINKEDIN_COM_PALAVRA;
    case "linkedin_travado":
      return FRASE_DO_LINKEDIN_QUE_JA_SAIU;
    case "linkedin":
      return r.texto;
    case "linkedin_jpeg":
      return `Nada foi publicado: a imagem do slide ${r.numero} é um JPEG que o PDF do LinkedIn não aceita. Suba esse slide de novo em PNG, ou desmarque o LinkedIn para publicar só no Instagram.`;
    case "linkedin_grande":
      return `Nada foi publicado: as imagens dos slides passam de ${TETO_DO_LINKEDIN_EM_MB} MB juntas, o limite do LinkedIn neste painel. A maior é a do slide ${r.numero}, com ${emMb(r.bytes)} MB: suba esse slide de novo menor, ou desmarque o LinkedIn para publicar só no Instagram.`;
    case "linkedin_seguiu":
      return "O post do Instagram não entrou na fila, e o do LinkedIn já tinha começado a sair. Confira em Publicações antes de publicar de novo.";
  }
}
```

<!-- bloco: textos-mandada-hoje -->
```ts
/** O "Publicar" deu certo: o post está na fila, e não publicado ainda. */
export function textoDaPublicacaoMandada(agendada: boolean): string {
  return agendada
    ? "Agendado. O post está no calendário do /publicar."
    : "Na fila do /publicar. O Instagram leva até um minuto para mostrar o post.";
}
```

<!-- bloco: textos-mandada-novo -->
```ts
/** O "Publicar" deu certo: o post está na fila, e não publicado ainda. */
export function textoDaPublicacaoMandada(agendada: boolean): string {
  return agendada
    ? "Agendado. O post está no calendário do /publicar."
    : "Na fila do /publicar. O Instagram leva até um minuto para mostrar o post.";
}

/**
 * O "Publicar" com o LinkedIn marcado deu certo: os dois posts estão na fila, com a mesma hora. O do LinkedIn sai "em
 * alguns minutos" (o desvio 5 da spec). A frase de uma rede só (`textoDaPublicacaoMandada`) não muda.
 */
export function textoDaPublicacaoNasDuasRedes(agendada: boolean): string {
  return agendada
    ? "Agendado no Instagram e no LinkedIn. Os dois posts estão no calendário do /publicar."
    : "Na fila do /publicar. O Instagram leva até um minuto para mostrar o post, e o do LinkedIn sai em alguns minutos.";
}
```

- [ ] **Passo F1.1: os testes, e o vermelho medido com o código ausente**

```bash
set -o pipefail
S="C:/Users/Usuario/AppData/Local/Temp/claude/s/686132303840/scratchpad"
L="$S/carrossel-linkedin"; P="$L/plano.md"; E="$S/lx"; RAMO=linkedin-no-gerador
cd "$E" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
test -z "$(git status --porcelain -uall)" || { echo "a árvore não está limpa: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
node "$L/extrair-bloco.mjs" "$P" teste-publicar-linkedin "$E/tests/bonus-publicar-linkedin.test.ts" || exit 1
node "$L/aplicar-trecho.mjs" "$P" tests/bonus-publicar-estado.test.ts estado-recusas-hoje estado-recusas-novo || exit 1
npx --no-install vitest run tests/bonus-publicar-linkedin.test.ts tests/bonus-publicar-estado.test.ts > "$L/exec-f1-vermelho.log" 2>&1; echo "vitest: $?"
sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f1-vermelho.log" | grep -E "^\s*(Test Files|Tests)\s|^\s*(×|✗|FAIL)|publicar-linkedin" | head -20
date -u '+%d/%m/%Y %H:%M:%SZ'
```

Esperado: "nenhuma variável com URL de banco"; "GRAVADO: …/tests/bonus-publicar-linkedin.test.ts
(318 linhas, do bloco "teste-publicar-linkedin")"; "TROCADO: tests/bonus-publicar-estado.test.ts
(estado-recusas-hoje -> estado-recusas-novo; 466 -> 473 linhas, fim de linha LF)"; "vitest: 1"; "Test Files 2 failed
(2)"; o arquivo novo cai ao carregar, porque `@/lib/bonus/publicar-linkedin` não existe (a linha FAIL dele cita o
módulo, e o vitest o conta como "(0 test)"); no do estado, cai um caso só, "toda recusa tem frase própria, terminada
em ponto" (as seis recusas novas não têm frase, e a função devolve `undefined`), e a linha "Tests" diz "Tests 1 failed
| 55 passed (56)", como no ensaio (`ensaio-f1-vermelho.log`); o date. Outro número é divergência.

- [ ] **Passo F1.2: o código, o verde, o typecheck, o lint, os puros, a varredura e a guarda**

```bash
set -o pipefail
S="C:/Users/Usuario/AppData/Local/Temp/claude/s/686132303840/scratchpad"
L="$S/carrossel-linkedin"; P="$L/plano.md"; E="$S/lx"; RAMO=linkedin-no-gerador
cd "$E" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
node "$L/extrair-bloco.mjs" "$P" publicar-linkedin.ts "$E/lib/bonus/publicar-linkedin.ts" || exit 1
node "$L/aplicar-trecho.mjs" "$P" lib/bonus/publicar-textos.ts textos-import-hoje textos-import-novo textos-recusas-doc-hoje textos-recusas-doc-novo textos-recusas-fim-hoje textos-recusas-fim-novo textos-switch-fim-hoje textos-switch-fim-novo textos-mandada-hoje textos-mandada-novo || exit 1
npx --no-install vitest run tests/bonus-publicar-linkedin.test.ts tests/bonus-publicar-estado.test.ts > "$L/exec-f1-verde.log" 2>&1; echo "vitest: $?"
sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f1-verde.log" | grep -E "^\s*(Test Files|Tests)\s"
npm run typecheck > "$L/exec-f1-tsc.log" 2>&1; echo "typecheck: $?"
npm run lint > "$L/exec-f1-lint.log" 2>&1; echo "lint: $?"; wc -l < "$L/exec-f1-lint.log"
npm test > "$L/exec-f1-puros.log" 2>&1; echo "puros: $?"; sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f1-puros.log" | grep -E "^\s*(Test Files|Tests)\s"
node "$L/varrer-texto.mjs" lib/bonus/publicar-linkedin.ts lib/bonus/publicar-textos.ts tests/bonus-publicar-linkedin.test.ts tests/bonus-publicar-estado.test.ts || exit 1
node "$L/guarda-linkedin.mjs" "$E" f1; echo "guarda: $?"
date -u '+%d/%m/%Y %H:%M:%SZ'
```

Esperado: "nenhuma variável com URL de banco"; "GRAVADO: …/lib/bonus/publicar-linkedin.ts
(173 linhas, do bloco "publicar-linkedin.ts")"; "TROCADO: lib/bonus/publicar-textos.ts
(textos-import-hoje -> textos-import-novo; textos-recusas-doc-hoje -> textos-recusas-doc-novo; textos-recusas-fim-hoje
-> textos-recusas-fim-novo; textos-switch-fim-hoje -> textos-switch-fim-novo; textos-mandada-hoje ->
textos-mandada-novo; 337 -> 434 linhas, fim de linha LF)"; "vitest: 0", "Test Files 2 passed (2)" e "Tests 86 passed
(86)" (os 30 casos novos e os 56 do arquivo do estado, como no ensaio); "typecheck: 0"; "lint: 0" e 4 (o registro só
com o cabeçalho do `npm run`, como o `ensaio-f1-lint.log`); "puros: 0", "Test Files 173 passed (173)" e "Tests 4048
passed (4048)" (os 4018 da base mais os 30); "limpo" nos quatro (LF); a guarda com os seis "dentro" (a spec, o plano e
os quatro da fase), cada um com o tamanho da tabela da fase f1 e o plano "conferido pelo sha256", "guarda (f1): só o
previsto" e 0; o date.

- [ ] **Passo F1.2b: a suíte de tela (o 614)**

```bash
set -o pipefail
S="C:/Users/Usuario/AppData/Local/Temp/claude/s/686132303840/scratchpad"
L="$S/carrossel-linkedin"; E="$S/lx"; RAMO=linkedin-no-gerador
cd "$E" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
npm run test:dom > "$L/exec-f1-tela.log" 2>&1; echo "tela: $?"
sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f1-tela.log" | grep -E "^\s*(Test Files|Tests)\s"
date -u '+%d/%m/%Y %H:%M:%SZ'
```

Esperado: "nenhuma variável com URL de banco"; "tela: 0"; "Test Files 38 passed (38)" e "Tests 370 passed (370)", os
da base (a F1 não acrescenta caso de tela, e o cartão ainda não importa nada novo); o date. Outro número é
divergência.

- [ ] **Passo F1.3: o commit (um comando à parte)**

```bash
set -o pipefail
cd "C:/Users/Usuario/AppData/Local/Temp/claude/s/686132303840/scratchpad/lx" || exit 1
test "$(git branch --show-current)" = linkedin-no-gerador && git add lib/bonus/publicar-linkedin.ts lib/bonus/publicar-textos.ts tests/bonus-publicar-linkedin.test.ts tests/bonus-publicar-estado.test.ts && git commit -q -m "As regras e as frases do LinkedIn no carrossel do gerador: a forma, a trava, a caixinha e o estado" -m "Puro, sem tela e sem servidor. A caixinha liga só sem palavra-chave, sem post do LinkedIn vivo deste carrossel e com a conexão na validade, nessa ordem. As recusas novas do publicar e a frase das duas redes entram junto." && git log -1 --format='%h %s' && test "$(git show HEAD | git patch-id --stable | cut -c1-40)" = b042c9b148ec9da59f8a9b8e19cca5f0c5e71dde && echo "patch-id igual ao do ensaio (F1, b042c9b1…)" && git diff --quiet 4be876e456f7cd3705d836766064d247adc0a279 HEAD -- . ':(exclude)docs/plans/2026-12-14-linkedin-no-carrossel-do-gerador.md' && echo "bytes iguais aos do ensaio, fora o plano (F1, 4be876e…)" && git show --stat --format= HEAD | tail -1 && date -u '+%d/%m/%Y %H:%M:%SZ' || { echo "o commit da F1 falhou: pare"; exit 1; }
```

Esperado: o commit; "patch-id igual ao do ensaio (F1, b042c9b1…)"; "bytes iguais aos do ensaio, fora o plano (F1,
4be876e…)"; "4 files changed, 596 insertions(+), 1 deletion(-)"; o date.

---

## F2: a cópia dos slides para o LinkedIn

**Arquivos:** os testes primeiro (`tests/bonus-publicar-bucket-linkedin.test.ts`, novo, com o `fetch` falso pelo
`vi.stubGlobal`, como `tests/bonus-publicar-bucket.test.ts`; e o caso do teto em `tests/bonus-publicar-linkedin.test.ts`);
depois o código (`lib/bonus/publicar-bucket.ts`, a irmã, e `lib/bonus/publicar-textos.ts`, a frase do teto).

**O que a F2 prova.**
- `copiarTodasParaOLinkedin(origens, conta, forma)` baixa todas as origens antes de subir qualquer uma. A que não
  baixa, a vazia e a acima de 8 MB (`COPIA_MAX_BYTES`, `lib/bonus/publicar-bucket.ts:25`) são a recusa `copia`, com o
  slide, e nada sobe.
- No carrossel (o documento PDF), o JPEG que o PDF não leva como está (o CMYK, o de 12 bits, o sem perda, o
  aritmético e o que nem é JPEG) é a recusa `jpeg`, com o slide, e nada sobe; o cinza, o estendido e o progressivo
  passam (a regra é a do dreno: `vaiCruParaOLinkedin`, `lib/linkedin-publicacao.ts:583`, e `pdfDeFotos`,
  `lib/pdf-de-fotos.ts:28`).
- No carrossel, os slides acima de 15 MB juntos são a recusa `grande`, com o maior slide PRONTO, e não a arte do Chat
  (o 731); com 15 MB juntos, no limite, passam (o dreno recusa só o que passa do teto: `lib/linkedin-fila.ts:635`); sem
  slide pronto, a recusa não nomeia slide.
- O post de um slide vai como imagem, sem o PDF: as conferências do documento não valem para ele.
- Uma subida que falha tira do bucket as que subiram, e a recusa diz o slide.
- A frase do teto diz "A maior imagem que você subiu é a do slide N" e, sem slide pronto, não pede para subir nada.

**Por que a frase do teto muda na F2, e não na F1** (o 731): a F1 já está no ensaio (`4be876e`), e quem escolhe o
slide da frase é a irmã. Mudam o tipo (`linkedin_grande` ganha a forma `numero: null`) e o `case` dela; o caso da F1
que lê a frase antiga (`tests/bonus-publicar-linkedin.test.ts:294-298`) troca junto. A recusa da F1 com o número
(`tests/bonus-publicar-estado.test.ts:353`) continua valendo, sem mudança.

**A arte do Chat e o JPEG.** A recusa `jpeg` só se alcança num slide pronto: a arte é o PNG do `ImageResponse`
(`lib/bonus/arte-desenho.tsx:1`), e o `prepararImagem` (`app/bonus/[id]/carrossel/[cid]/imagem-no-navegador.ts:108-119`)
leva todo PNG ao canvas (`MIMES_QUE_O_CANVAS_CONVERTE`, `lib/publicacao.ts:914`, e `planoDaConversao`, `:951-982`), de
onde sai um JPEG baseline de cor de tela, que vai como está. Só um pedido montado à mão leva uma arte que o PDF não aceita, e aí a frase ("Suba esse slide
de novo em PNG") não serve: o resíduo, escrito.

### Os testes (primeiro)

O arquivo novo: a cópia do LinkedIn, com o bucket falso. O byte 20 de cada JPEG falso guarda o número do slide, para
o caso da subida que falha achar a subida de cada um (o `cabecalhoDoJpeg` lê só os 12 primeiros).

<!-- bloco: teste-publicar-bucket-linkedin -->
```ts
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// A CÓPIA DOS SLIDES PARA O LINKEDIN (docs/specs/2026-12-14-linkedin-no-carrossel-do-gerador.md). A linha do LinkedIn
// leva cópias próprias dos slides: a cópia baixa todas, confere o que o PDF do carrossel pede (o JPEG que vai como está
// e o teto de 15 MB) e só então sobe. O `fetch` é falso, como em tests/bonus-publicar-bucket.test.ts: nada sai desta
// máquina, e cada chamada fica anotada.

process.env.SUPABASE_URL = "https://exemplo.supabase.co";
process.env.SUPABASE_SERVICE_ROLE_KEY = "chave-de-teste-que-nao-vale-nada";
process.env.SUPABASE_BUCKET = "MetodoChat";

const { copiarTodasParaOLinkedin, COPIA_MAX_BYTES } = await import("@/lib/bonus/publicar-bucket");

const CONTA = "17841400000000001";
const BASE = "https://exemplo.supabase.co/storage/v1";
const MB = 1024 * 1024;
const uuid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;

/** O slide pronto mora em `bonus` (a imagem que a pessoa subiu); a arte do Chat, em `bonus-fila`. */
const origem = (numero: number, pronto: boolean) => ({
  numero,
  caminho: `${CONTA}/${pronto ? "bonus" : "bonus-fila"}/${uuid(numero)}.jpg`,
  pronto,
});

/**
 * Um JPEG com o segmento SOF logo depois do começo (FF D8): o processo, a precisão, 1080×1350 e os componentes dados,
 * completado com zeros até o tamanho pedido. O byte 20 guarda o número do slide, para achar a subida de cada um.
 */
function jpeg(
  slide: number,
  o: { marcador?: number; precisao?: number; componentes?: number; bytes?: number } = {}
): Uint8Array<ArrayBuffer> {
  const { marcador = 0xc0, precisao = 8, componentes = 3, bytes = 64 } = o;
  const b = new Uint8Array(bytes);
  b.set([0xff, 0xd8, 0xff, marcador, 0x00, 0x11, precisao, 0x05, 0x46, 0x04, 0x38, componentes]);
  b[20] = slide;
  return b;
}

type Chamada = { metodo: string; url: string; cabecalhos: Record<string, string>; corpo: unknown };
let chamadas: Chamada[];
let guardadas: Map<string, Uint8Array<ArrayBuffer>>;
let responder: (c: Chamada) => Response;

beforeEach(() => {
  chamadas = [];
  guardadas = new Map();
  responder = (c) => {
    if (c.metodo === "POST" && c.url.includes("/object/upload/sign/")) {
      const caminho = c.url.split("/object/upload/sign/MetodoChat/")[1];
      return Response.json({ url: `/object/upload/sign/MetodoChat/${caminho}?token=t`, token: "t" });
    }
    if (c.metodo === "GET") {
      const b = guardadas.get(c.url.split("/object/public/MetodoChat/")[1]);
      return b ? new Response(b, { status: 200, headers: { "content-type": "image/jpeg" } }) : new Response("not found", { status: 400 });
    }
    return new Response("{}", { status: 200 });
  };
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init: RequestInit = {}) => {
      const c: Chamada = {
        metodo: init.method ?? "GET",
        url: String(url),
        cabecalhos: Object.fromEntries(new Headers(init.headers).entries()),
        corpo: init.body,
      };
      chamadas.push(c);
      return responder(c);
    })
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
});

const metodos = () => chamadas.map((c) => c.metodo);
const subidas = () => chamadas.filter((c) => c.metodo === "PUT");
const caminhoDaSubida = (c: Chamada) => c.url.split("MetodoChat/")[1].split("?")[0];
const slideDaSubida = (c: Chamada) => (c.corpo as Uint8Array)[20];

describe("a cópia dos slides para o LinkedIn", () => {
  it("no carrossel, cada slide ganha uma cópia própria em bonus-fila, com os bytes dele", async () => {
    const origens = [origem(1, false), origem(2, true), origem(3, true)];
    for (const o of origens) guardadas.set(o.caminho, jpeg(o.numero));
    const r = await copiarTodasParaOLinkedin(origens, CONTA, "carrossel");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    // O GET público, sem a chave: o mesmo endereço da cópia do gerador.
    const baixadas = chamadas.filter((c) => c.metodo === "GET");
    expect(baixadas.map((c) => c.url).sort()).toEqual(origens.map((o) => `${BASE}/object/public/MetodoChat/${o.caminho}`).sort());
    for (const c of baixadas) expect(c.cabecalhos.apikey).toBeUndefined();
    expect(Object.keys(r.copias)).toEqual(["1", "2", "3"]);
    for (const o of origens) {
      const copia = r.copias[o.numero];
      expect(copia).toMatch(new RegExp(`^${CONTA}/bonus-fila/[0-9a-f-]{36}\\.jpg$`));
      expect(copia).not.toBe(o.caminho);
      const subida = subidas().find((c) => caminhoDaSubida(c) === copia);
      expect(subida?.cabecalhos["content-type"]).toBe("image/jpeg");
      expect(subida?.cabecalhos.authorization).toBeUndefined();
      expect(Array.from(subida?.corpo as Uint8Array)).toEqual(Array.from(jpeg(o.numero)));
    }
    expect(new Set(Object.values(r.copias)).size).toBe(3);
  });

  it("a origem que não baixa, a vazia e a acima de 8 MB são recusa da cópia, com o slide, e nada sobe", async () => {
    expect(COPIA_MAX_BYTES).toBe(8 * MB);
    const origens = [origem(1, false), origem(2, true), origem(3, true)];
    for (const terceira of [null, new Uint8Array(0), jpeg(3, { bytes: COPIA_MAX_BYTES + 1 })]) {
      chamadas.length = 0;
      guardadas.clear();
      guardadas.set(origens[0].caminho, jpeg(1));
      guardadas.set(origens[1].caminho, jpeg(2));
      if (terceira) guardadas.set(origens[2].caminho, terceira);
      expect(await copiarTodasParaOLinkedin(origens, CONTA, "carrossel")).toEqual({ ok: false, motivo: "copia", numero: 3 });
      expect(metodos()).toEqual(["GET", "GET", "GET"]);
    }
  });

  it("no carrossel, o JPEG que o PDF não leva como está é recusado com o slide, e nada sobe", async () => {
    const png = new Uint8Array(64);
    png.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    const tortos = [
      jpeg(2, { componentes: 4 }), // o CMYK de gráfica
      jpeg(2, { precisao: 12 }), // 12 bits
      jpeg(2, { marcador: 0xc3 }), // sem perda
      jpeg(2, { marcador: 0xc9 }), // aritmético
      png, // nem é JPEG
    ];
    const origens = [origem(1, false), origem(2, true), origem(3, true)];
    for (const torto of tortos) {
      chamadas.length = 0;
      guardadas.set(origens[0].caminho, jpeg(1));
      guardadas.set(origens[1].caminho, torto);
      guardadas.set(origens[2].caminho, jpeg(3));
      expect(await copiarTodasParaOLinkedin(origens, CONTA, "carrossel")).toEqual({ ok: false, motivo: "jpeg", numero: 2 });
      expect(metodos()).toEqual(["GET", "GET", "GET"]);
    }
  });

  it("no carrossel, o cinza, o estendido e o progressivo vão como estão para o PDF, e passam", async () => {
    const origens = [origem(1, true), origem(2, true), origem(3, true)];
    guardadas.set(origens[0].caminho, jpeg(1, { componentes: 1 }));
    guardadas.set(origens[1].caminho, jpeg(2, { marcador: 0xc1 }));
    guardadas.set(origens[2].caminho, jpeg(3, { marcador: 0xc2 }));
    expect((await copiarTodasParaOLinkedin(origens, CONTA, "carrossel")).ok).toBe(true);
    expect(subidas()).toHaveLength(3);
  });

  it("no carrossel, os slides acima de 15 MB juntos são recusados pelo maior slide pronto, e não pela arte do Chat (achado 731)", async () => {
    const origens = [origem(1, false), origem(2, true), origem(3, true), origem(4, true)];
    // A arte do slide 1 é a maior de todas, mas não se sobe de novo; a maior imagem que a pessoa subiu é a do slide 3.
    guardadas.set(origens[0].caminho, jpeg(1, { bytes: 6 * MB }));
    guardadas.set(origens[1].caminho, jpeg(2, { bytes: 3 * MB }));
    guardadas.set(origens[2].caminho, jpeg(3, { bytes: 3 * MB + 1 }));
    guardadas.set(origens[3].caminho, jpeg(4, { bytes: 3 * MB }));
    expect(await copiarTodasParaOLinkedin(origens, CONTA, "carrossel")).toEqual({
      ok: false,
      motivo: "grande",
      maior: { numero: 3, bytes: 3 * MB + 1 },
    });
    expect(metodos()).toEqual(["GET", "GET", "GET", "GET"]);
  });

  it("no carrossel, os slides com 15 MB juntos, no limite, passam", async () => {
    const origens = [origem(1, false), origem(2, true), origem(3, true)];
    for (const o of origens) guardadas.set(o.caminho, jpeg(o.numero, { bytes: 5 * MB }));
    expect((await copiarTodasParaOLinkedin(origens, CONTA, "carrossel")).ok).toBe(true);
    expect(subidas()).toHaveLength(3);
  });

  it("sem slide pronto, a recusa do teto não nomeia slide: a arte do Chat não se sobe de novo (achado 731)", async () => {
    const origens = [origem(1, false), origem(2, false), origem(3, false)];
    for (const o of origens) guardadas.set(o.caminho, jpeg(o.numero, { bytes: 5 * MB + 1 }));
    expect(await copiarTodasParaOLinkedin(origens, CONTA, "carrossel")).toEqual({ ok: false, motivo: "grande", maior: null });
    expect(subidas()).toHaveLength(0);
  });

  it("o post de um slide vai como imagem, sem o PDF: as conferências do documento não valem para ele", async () => {
    const unica = origem(1, true);
    guardadas.set(unica.caminho, jpeg(1, { componentes: 4 }));
    expect((await copiarTodasParaOLinkedin([unica], CONTA, "imagem")).ok).toBe(true);
    expect(metodos()).toEqual(["GET", "POST", "PUT"]);
  });

  it("se uma subida falha, as que já subiram saem do bucket, e a recusa diz o slide", async () => {
    const origens = [origem(1, false), origem(2, true), origem(3, true)];
    for (const o of origens) guardadas.set(o.caminho, jpeg(o.numero));
    const original = responder;
    responder = (c) => (c.metodo === "PUT" && slideDaSubida(c) === 2 ? new Response("{}", { status: 403 }) : original(c));
    expect(await copiarTodasParaOLinkedin(origens, CONTA, "carrossel")).toEqual({ ok: false, motivo: "copia", numero: 2 });
    const subiram = subidas().filter((c) => slideDaSubida(c) !== 2).map(caminhoDaSubida);
    const apagadas = chamadas.filter((c) => c.metodo === "DELETE").map((c) => c.url.split("MetodoChat/")[1]);
    expect(subiram).toHaveLength(2);
    expect(apagadas.sort()).toEqual(subiram.sort());
  });
});
```

O caso do teto da F1 (`tests/bonus-publicar-linkedin.test.ts:294-298`), como está no `4be876e`:

<!-- bloco: teste-teto-hoje -->
```ts
  it("o teto diz os 15 MB, o maior slide e o tamanho dele, e o que fazer", () => {
    expect(textoDaRecusaDaPublicacaoDoCarrossel({ motivo: "linkedin_grande", numero: 4, bytes: 3.5 * 1024 * 1024 })).toBe(
      "Nada foi publicado: as imagens dos slides passam de 15 MB juntas, o limite do LinkedIn neste painel. A maior é a do slide 4, com 3,5 MB: suba esse slide de novo menor, ou desmarque o LinkedIn para publicar só no Instagram."
    );
  });
```

<!-- bloco: teste-teto-novo -->
```ts
  it("o teto diz os 15 MB, o maior slide pronto e o tamanho dele, e o que fazer (achado 731)", () => {
    expect(textoDaRecusaDaPublicacaoDoCarrossel({ motivo: "linkedin_grande", numero: 4, bytes: 3.5 * 1024 * 1024 })).toBe(
      "Nada foi publicado: as imagens dos slides passam de 15 MB juntas, o limite do LinkedIn neste painel. A maior imagem que você subiu é a do slide 4, com 3,5 MB: suba esse slide de novo menor, ou desmarque o LinkedIn para publicar só no Instagram."
    );
  });

  it("sem slide pronto, o teto não pede para subir nada: a arte do Chat não se sobe de novo (achado 731)", () => {
    expect(textoDaRecusaDaPublicacaoDoCarrossel({ motivo: "linkedin_grande", numero: null })).toBe(
      "Nada foi publicado: as imagens dos slides passam de 15 MB juntas, o limite do LinkedIn neste painel. Desmarque o LinkedIn para publicar só no Instagram."
    );
  });
```

### O código

`lib/bonus/publicar-bucket.ts`: os imports (`:1-3`) e a irmã, logo depois do `copiarTodasParaAFila` (`:51-63`), que
não muda. As duas funções de dentro (baixar e subir) repetem o GET e o PUT do `copiarParaAFila` (`:34-45`), com frases
que não falam do Instagram; o `copiarParaAFila` também não muda.

<!-- bloco: bucket-import-hoje -->
```ts
import "server-only";
import { apagarObjeto, pastaDaConta, urlAssinadaDeUpload, urlPublicaDoObjeto } from "@/lib/bucket";
import { caminhoDaImagem, type DestinoDaImagem } from "./publicar-regras";
```

<!-- bloco: bucket-import-novo -->
```ts
import "server-only";
import { apagarObjeto, pastaDaConta, urlAssinadaDeUpload, urlPublicaDoObjeto } from "@/lib/bucket";
import { TETO_DO_CARROSSEL_NO_LINKEDIN_BYTES, vaiCruParaOLinkedin } from "@/lib/linkedin-publicacao";
import { cabecalhoDoJpeg } from "./imagem-jpeg";
import type { FormaDoCarrosselNoLinkedin } from "./publicar-linkedin";
import { caminhoDaImagem, type DestinoDaImagem } from "./publicar-regras";
```

<!-- bloco: bucket-todas-fim-hoje -->
```ts
    return { ok: false, numero: origens[falhou].numero };
  }
  return { ok: true, copias: Object.fromEntries(origens.map((o, i) => [o.numero, feitas[i]])) };
}
```

<!-- bloco: bucket-todas-fim-novo -->
```ts
    return { ok: false, numero: origens[falhou].numero };
  }
  return { ok: true, copias: Object.fromEntries(origens.map((o, i) => [o.numero, feitas[i]])) };
}

// ---------------------------------------------------------------------------------------------------------------
// A CÓPIA DOS SLIDES PARA O LINKEDIN (docs/specs/2026-12-14-linkedin-no-carrossel-do-gerador.md)
// ---------------------------------------------------------------------------------------------------------------

/**
 * UMA ORIGEM DA CÓPIA DO LINKEDIN: o slide, o caminho no bucket e de onde ele vem. O slide PRONTO é a imagem que a
 * pessoa subiu (guardada em `bonus`); o outro sai com a arte do Chat, que o navegador subiu para esta publicação (em
 * `bonus-fila`). Só o pronto pode ser subido de novo, menor: é ele que a recusa do teto nomeia (achado 731).
 */
export type OrigemDoLinkedin = { numero: number; caminho: string; pronto: boolean };

/** A volta da cópia do LinkedIn: a cópia de cada slide, ou o que impediu, com o slide. */
export type CopiaDoLinkedin =
  | { ok: true; copias: Record<number, string> }
  | { ok: false; motivo: "copia" | "jpeg"; numero: number }
  | { ok: false; motivo: "grande"; maior: { numero: number; bytes: number } | null };

/**
 * A CÓPIA DOS SLIDES PARA O LINKEDIN, irmã de `copiarTodasParaAFila`, que não muda. A linha do LinkedIn leva cópias
 * próprias: o dreno apaga a mídia de cada linha depois de publicar (`limparOBucket`, lib/queue-drain.ts), a do
 * LinkedIn também (lib/linkedin-fila.ts), e as duas linhas não podem dividir um arquivo. Três passos, nesta ordem:
 *   1. BAIXA TODAS, ao mesmo tempo, pelo endereço público, com o teto de bytes da cópia do gerador;
 *   2. SÓ NO CARROSSEL (o documento PDF), confere o que o dreno encerraria depois de a linha nascer: cada JPEG tem de
 *      ir como está para o PDF (`vaiCruParaOLinkedin`, a regra de lib/pdf-de-fotos.ts), e os slides juntos cabem no
 *      teto. O post de um slide vai como imagem, sem o PDF, e não passa por aqui;
 *   3. SÓ ENTÃO SOBE cada uma num caminho novo de `bonus-fila`, na pasta da conta; se uma falha, as que já subiram
 *      saem do bucket.
 * Uma recusa dos passos 1 e 2 não subiu nada.
 */
export async function copiarTodasParaOLinkedin(
  origens: OrigemDoLinkedin[],
  conta: string,
  forma: FormaDoCarrosselNoLinkedin
): Promise<CopiaDoLinkedin> {
  const baixadas = await Promise.allSettled(origens.map((o) => baixarParaOLinkedin(o.caminho)));
  const naoBaixou = baixadas.findIndex((r) => r.status === "rejected");
  if (naoBaixou >= 0) return { ok: false, motivo: "copia", numero: origens[naoBaixou].numero };
  const bytes = baixadas.flatMap((r) => (r.status === "fulfilled" ? [r.value] : []));

  if (forma === "carrossel") {
    const torto = bytes.findIndex((b) => !vaiCruParaOLinkedin(cabecalhoDoJpeg(b)));
    if (torto >= 0) return { ok: false, motivo: "jpeg", numero: origens[torto].numero };
    if (bytes.reduce((soma, b) => soma + b.length, 0) > TETO_DO_CARROSSEL_NO_LINKEDIN_BYTES) {
      return { ok: false, motivo: "grande", maior: maiorSlidePronto(origens, bytes) };
    }
  }

  const subidas = await Promise.allSettled(bytes.map((b) => subirParaOLinkedin(b, conta)));
  const feitas = subidas.flatMap((r) => (r.status === "fulfilled" ? [r.value] : []));
  const naoSubiu = subidas.findIndex((r) => r.status === "rejected");
  if (naoSubiu >= 0) {
    await apagarSemDerrubar(feitas);
    return { ok: false, motivo: "copia", numero: origens[naoSubiu].numero };
  }
  return { ok: true, copias: Object.fromEntries(origens.map((o, i) => [o.numero, feitas[i]])) };
}

/** Baixa pelo endereço público (o mesmo GET da cópia do gerador), com o teto de bytes dela. Lança com o que falhou. */
async function baixarParaOLinkedin(origem: string): Promise<Uint8Array<ArrayBuffer>> {
  const baixada = await fetch(urlPublicaDoObjeto(origem), { cache: "no-store" });
  if (!baixada.ok) throw new Error(`a imagem do slide não foi encontrada no armazenamento (HTTP ${baixada.status})`);
  const bytes = new Uint8Array(await baixada.arrayBuffer());
  if (bytes.length === 0 || bytes.length > COPIA_MAX_BYTES) {
    throw new Error(`a imagem do slide tem um tamanho que a cópia não aceita (${bytes.length} bytes)`);
  }
  return bytes;
}

/**
 * Sobe num caminho novo de `bonus-fila`, na pasta da conta, com o mesmo PUT de `image/jpeg` da cópia do gerador. A
 * URL assinada nunca entra na frase, porque o token vai nela.
 */
async function subirParaOLinkedin(bytes: Uint8Array<ArrayBuffer>, conta: string): Promise<string> {
  const { caminho, url } = await assinarCaminho(conta, "fila");
  const subida = await fetch(url, { method: "PUT", headers: { "Content-Type": "image/jpeg" }, body: bytes });
  if (!subida.ok) throw new Error(`o armazenamento recusou a cópia (HTTP ${subida.status})`);
  return caminho;
}

/**
 * O MAIOR SLIDE PRONTO e os bytes dele, ou `null` quando todos saem com a arte do Chat (achado 731): a arte não se
 * sobe de novo, e a recusa do teto não pede isso. No empate, o primeiro.
 */
function maiorSlidePronto(origens: OrigemDoLinkedin[], bytes: Uint8Array[]): { numero: number; bytes: number } | null {
  let maior: { numero: number; bytes: number } | null = null;
  for (let i = 0; i < origens.length; i++) {
    if (origens[i].pronto && (maior === null || bytes[i].length > maior.bytes)) {
      maior = { numero: origens[i].numero, bytes: bytes[i].length };
    }
  }
  return maior;
}
```

`lib/bonus/publicar-textos.ts`: o tipo da recusa do teto (`:326-327`) e o `case` dela (`:390-391`), como estão no
`4be876e`.

<!-- bloco: textos-grande-tipo-hoje -->
```ts
  | { motivo: "linkedin_grande"; numero: number; bytes: number }
  | { motivo: "linkedin_seguiu" };
```

<!-- bloco: textos-grande-tipo-novo -->
```ts
  | { motivo: "linkedin_grande"; numero: number; bytes: number }
  // O teto sem slide pronto (achado 731): todos saem com a arte do Chat, e a frase não pede para subir nada.
  | { motivo: "linkedin_grande"; numero: null }
  | { motivo: "linkedin_seguiu" };
```

<!-- bloco: textos-grande-frase-hoje -->
```ts
    case "linkedin_grande":
      return `Nada foi publicado: as imagens dos slides passam de ${TETO_DO_LINKEDIN_EM_MB} MB juntas, o limite do LinkedIn neste painel. A maior é a do slide ${r.numero}, com ${emMb(r.bytes)} MB: suba esse slide de novo menor, ou desmarque o LinkedIn para publicar só no Instagram.`;
```

<!-- bloco: textos-grande-frase-novo -->
```ts
    case "linkedin_grande":
      // O achado 731: a frase nomeia o maior slide PRONTO, a imagem que a pessoa subiu e pode subir de novo menor. Sem
      // slide pronto, todos saem com a arte do Chat, e ela não pede para subir nada.
      return r.numero === null
        ? `Nada foi publicado: as imagens dos slides passam de ${TETO_DO_LINKEDIN_EM_MB} MB juntas, o limite do LinkedIn neste painel. Desmarque o LinkedIn para publicar só no Instagram.`
        : `Nada foi publicado: as imagens dos slides passam de ${TETO_DO_LINKEDIN_EM_MB} MB juntas, o limite do LinkedIn neste painel. A maior imagem que você subiu é a do slide ${r.numero}, com ${emMb(r.bytes)} MB: suba esse slide de novo menor, ou desmarque o LinkedIn para publicar só no Instagram.`;
```

- [ ] **Passo F2.1: os testes, e o vermelho medido com o código ausente**

```bash
set -o pipefail
S="C:/Users/Usuario/AppData/Local/Temp/claude/s/686132303840/scratchpad"
L="$S/carrossel-linkedin"; P="$L/plano.md"; E="$S/lx"; RAMO=linkedin-no-gerador
cd "$E" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
test -z "$(git status --porcelain -uall)" || { echo "a árvore não está limpa: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
node "$L/extrair-bloco.mjs" "$P" teste-publicar-bucket-linkedin "$E/tests/bonus-publicar-bucket-linkedin.test.ts" || exit 1
node "$L/aplicar-trecho.mjs" "$P" tests/bonus-publicar-linkedin.test.ts teste-teto-hoje teste-teto-novo || exit 1
npx --no-install vitest run tests/bonus-publicar-bucket-linkedin.test.ts tests/bonus-publicar-linkedin.test.ts > "$L/exec-f2-vermelho.log" 2>&1; echo "vitest: $?"
sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f2-vermelho.log" | grep -E "^\s*(Test Files|Tests)\s|^\s*❯ tests/\S+ \(|^\s*×" | head -20
date -u '+%d/%m/%Y %H:%M:%SZ'
```

Esperado: "nenhuma variável com URL de banco"; "GRAVADO: …/tests/bonus-publicar-bucket-linkedin.test.ts
(199 linhas, do bloco "teste-publicar-bucket-linkedin")"; "TROCADO:
tests/bonus-publicar-linkedin.test.ts (teste-teto-hoje -> teste-teto-novo; 318 -> 324 linhas, fim de linha LF)";
"vitest: 1"; "❯ tests/bonus-publicar-bucket-linkedin.test.ts (9 tests | 9 failed)" e
"❯ tests/bonus-publicar-linkedin.test.ts (31 tests | 2 failed)", em qualquer ordem; onze linhas "×" (os nove casos do
arquivo novo e os dois do teto); "Test Files 2 failed (2)"; "Tests 11 failed | 29 passed (40)"; o date. HIPÓTESE: o
módulo carrega, porque `lib/bonus/publicar-bucket.ts` existe, e cada caso do arquivo novo cai sozinho, porque
`copiarTodasParaOLinkedin` não é função; os dois do teto caem pela frase (a forma sem número sai com "slide null" e
"NaN MB"). Se o vitest recusar o arquivo novo inteiro ao carregar, é divergência: a saída vai à auditoria.

- [ ] **Passo F2.2: o código, o verde, o typecheck, o lint, os puros, a varredura e a guarda**

```bash
set -o pipefail
S="C:/Users/Usuario/AppData/Local/Temp/claude/s/686132303840/scratchpad"
L="$S/carrossel-linkedin"; P="$L/plano.md"; E="$S/lx"; RAMO=linkedin-no-gerador
cd "$E" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
node "$L/aplicar-trecho.mjs" "$P" lib/bonus/publicar-bucket.ts bucket-import-hoje bucket-import-novo bucket-todas-fim-hoje bucket-todas-fim-novo || exit 1
node "$L/aplicar-trecho.mjs" "$P" lib/bonus/publicar-textos.ts textos-grande-tipo-hoje textos-grande-tipo-novo textos-grande-frase-hoje textos-grande-frase-novo || exit 1
npx --no-install vitest run tests/bonus-publicar-bucket-linkedin.test.ts tests/bonus-publicar-linkedin.test.ts tests/bonus-publicar-bucket.test.ts tests/bonus-publicar-estado.test.ts > "$L/exec-f2-verde.log" 2>&1; echo "vitest: $?"
sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f2-verde.log" | grep -E "^\s*(Test Files|Tests)\s"
npm run typecheck > "$L/exec-f2-tsc.log" 2>&1; echo "typecheck: $?"
npm run lint > "$L/exec-f2-lint.log" 2>&1; echo "lint: $?"; wc -l < "$L/exec-f2-lint.log"
npm test > "$L/exec-f2-puros.log" 2>&1; echo "puros: $?"; sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f2-puros.log" | grep -E "^\s*(Test Files|Tests)\s"
node "$L/varrer-texto.mjs" lib/bonus/publicar-bucket.ts lib/bonus/publicar-textos.ts tests/bonus-publicar-bucket-linkedin.test.ts tests/bonus-publicar-linkedin.test.ts || exit 1
node "$L/guarda-linkedin.mjs" "$E" f2; echo "guarda: $?"
date -u '+%d/%m/%Y %H:%M:%SZ'
```

Esperado: "nenhuma variável com URL de banco"; "TROCADO: lib/bonus/publicar-bucket.ts (bucket-import-hoje ->
bucket-import-novo; bucket-todas-fim-hoje -> bucket-todas-fim-novo; 78 -> 174 linhas, fim de linha LF)";
"TROCADO: lib/bonus/publicar-textos.ts (textos-grande-tipo-hoje -> textos-grande-tipo-novo; textos-grande-frase-hoje ->
textos-grande-frase-novo; 434 -> 440 linhas, fim de linha LF)"; "vitest: 0", "Test Files 4 passed (4)" e
"Tests 104 passed (104)" (os 9 do arquivo novo, os 31 do LinkedIn, os 8
da cópia do gerador, que não muda, e os 56 do estado); "typecheck: 0"; "lint: 0"
e 4 (o registro só com o cabeçalho do `npm run`, como o da F1); "puros: 0", "Test Files 174 passed (174)" e
"Tests 4058 passed (4058)" (os 4048 da F1 mais os 9 do arquivo novo e o 1 novo do teto); "limpo" nos quatro (LF); a
guarda com os oito "dentro" (os sete da fase f2, cada um com o tamanho da tabela dela, e o plano, "conferido pelo
sha256"), "guarda (f2): só o previsto" e 0; o date.

- [ ] **Passo F2.2b: a suíte de tela (o 614)**

```bash
set -o pipefail
S="C:/Users/Usuario/AppData/Local/Temp/claude/s/686132303840/scratchpad"
L="$S/carrossel-linkedin"; E="$S/lx"; RAMO=linkedin-no-gerador
cd "$E" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
npm run test:dom > "$L/exec-f2-tela.log" 2>&1; echo "tela: $?"
sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f2-tela.log" | grep -E "^\s*(Test Files|Tests)\s"
date -u '+%d/%m/%Y %H:%M:%SZ'
```

Esperado: "nenhuma variável com URL de banco"; "tela: 0"; "Test Files 38 passed (38)" e "Tests 370 passed (370)", os
da base e da F1 (a F2 não acrescenta caso de tela); o date. Outro número é divergência.

- [ ] **Passo F2.3: o commit (um comando à parte)**

```bash
set -o pipefail
cd "C:/Users/Usuario/AppData/Local/Temp/claude/s/686132303840/scratchpad/lx" || exit 1
test "$(git branch --show-current)" = linkedin-no-gerador && git add lib/bonus/publicar-bucket.ts lib/bonus/publicar-textos.ts tests/bonus-publicar-bucket-linkedin.test.ts tests/bonus-publicar-linkedin.test.ts && git commit -q -m "A cópia dos slides para o LinkedIn: baixa todas, confere o JPEG e o teto do documento e só então sobe" -m "Uma irmã da cópia do gerador, que não muda. No carrossel, o JPEG que o PDF não leva como está e os slides acima de 15 MB juntos são recusados antes de subir qualquer cópia; o post de um slide vai como imagem, sem essas conferências. A recusa do teto nomeia o maior slide que a pessoa subiu e, sem slide pronto, não pede para subir nada." && git log -1 --format='%h %s' && test "$(git show HEAD | git patch-id --stable | cut -c1-40)" = a8b4059f4227f755128130c5a0a6c2202b1dd522 && echo "patch-id igual ao do ensaio (F2, a8b4059f…)" && git diff --quiet 309fc6a9f26478a454bf7d8b6cecdf5792981be5 HEAD -- . ':(exclude)docs/plans/2026-12-14-linkedin-no-carrossel-do-gerador.md' && echo "bytes iguais aos do ensaio, fora o plano (F2, 309fc6a…)" && git show --stat --format= HEAD | tail -1 && date -u '+%d/%m/%Y %H:%M:%SZ' || { echo "o commit da F2 falhou: pare"; exit 1; }
```

Esperado: o commit; "patch-id igual ao do ensaio (F2, a8b4059f…)"; "bytes iguais aos do ensaio, fora o plano (F2,
309fc6a…)"; "4 files changed, 310 insertions(+), 3 deletions(-)"; o date.

---

## F3: o servidor e a integração

**Arquivos:** os testes primeiro (`tests/linkedin-token-fora-do-cliente.test.ts`, a lista fixa e o laço do resumo; e
`testes-integracao/bonus-publicar-linkedin.integracao.ts`, novo, no molde de
`testes-integracao/bonus-publicar-processo.integracao.ts`, com o bucket falso no loopback); depois o código
(`lib/bonus/publicar-repositorio.ts`, `lib/bonus/publicar-processo.ts` e `app/bonus/publicar-actions.ts`).

**O que a F3 prova.**
- Com a caixinha marcada, o mesmo "Publicar" põe na fila as duas linhas: a `publicacao_linkedin`, com cópias próprias
  dos slides (nunca um arquivo do Instagram), na ordem dos slides, com a forma do total (o documento no carrossel, a
  imagem no post de um slide), o texto próprio aparado ou a legenda, a hora pedida e a chave pelos caminhos do
  Instagram; e a do Instagram, como antes. O id da linha do LinkedIn vai para `arte.linkedin.linhas`.
- A caixinha é conferida de novo no servidor, antes de gravar qualquer coisa: a palavra-chave, a trava e a conexão
  na validade (as frases de Publicações), e o texto acima do limite. Uma recusa aqui só tira do bucket as artes que o
  navegador subiu.
- A trava: o post do LinkedIn agendado, saindo ou publicado recusa; com todos falhados ou cancelados, a caixinha liga
  de novo, e a lista ganha o id novo no fim. A trava é conferida de novo dentro da reserva, com a linha do carrossel
  travada: o post do LinkedIn de outro clique, entrando entre a conferência de fora e a reserva, também recusa.
- A cópia do LinkedIn que recusa (o JPEG que o PDF não aceita, o teto pelo maior slide pronto, a cópia que falha), a
  linha do LinkedIn que não entra e o id que não se guarda: nada fica no banco nem em `bonus-fila`, e a reserva é
  desfeita.
- O Instagram que não entra: com a linha do LinkedIn ainda pendente, ela é desfeita, as cópias dela saem e o id sai da
  lista; com ela já saindo, ela segue com as cópias, o id fica e trava, e a recusa é a `linkedin_seguiu`.
- No "agora", o clique arma o tique da linha do LinkedIn e depois drena uma vez, a do clique, que não a pega (a 3a-0).
- Dois cliques juntos: um post em cada rede, e o bucket só com o que as duas linhas usam.
- O apagar do carrossel com a linha do LinkedIn na fila: o carrossel sai, e a linha do LinkedIn e as cópias dela
  ficam (`lib/bonus/apagar-carrossel.ts:72`, o `caminhosNaFila`; as cópias nem estão na `arte`).
- Sem a caixinha marcada, o publicar é o de antes: uma linha só, e a volta sem o campo do LinkedIn (o desvio 10).
- O `linkedinDoCarrossel` dá à página a caixinha, a forma, a legenda e o estado do último post do LinkedIn, e `null`
  sem a conta gravada.

**As escolhas da F3** (o desenho da v2, com o que a escrita do código decidiu):
1. **O repositório** ganha `estadosDoLinkedinNa(consulta, arte)` e `estadosDoLinkedin(arte)` (a de fora de
   transação, como o `estadoDoCarrossel`, `lib/bonus/publicar-repositorio.ts:51`): os ids da lista são lidos de uma vez,
   pelo `unnest … with ordinality`, na ordem da lista, só do tipo `publicacao_linkedin` e com o `now()` do banco; a
   linha que não existe é a que sumiu. Ganha também `guardarLinhaDoLinkedin(id, chave, filaId)`, com o `where` da
   marca de enfileirada (`:178`), e `tirarLinhaDoLinkedin(id, filaId)`. Toda escrita na `arte` segue a regra do
   arquivo: `arte || …` junta as chaves, e nenhuma outra escrita do carrossel apaga a `linkedin`.
2. **A reserva** (`reservarPublicacao`, `:139`) ganha o quinto parâmetro, `{ linkedin?: boolean }`, e a conferência
   da trava do LinkedIn pela mesma `tx`, logo depois da do Instagram. Sem ele, ela é a de antes.
3. **O processo**, na ordem de Publicações (`app/publicar/actions.ts:299`, o comentário da ordem de
   `publicarNasDuasRedes`): a caixinha e o texto depois da legenda; as cópias do Instagram e a reserva, como antes,
   com o quinto parâmetro; as cópias do LinkedIn; a linha dele (`enqueuePublicacaoNoLinkedin`,
   `lib/linkedin-fila.ts:74`, com `caminhosDaChave` e o `novoIdDoEnvio()`) e o guardar do id; a linha do Instagram,
   com a mesma chamada de antes (`tests/bonus-publicar-paginas.test.ts:55`); o desfazer do LinkedIn se o Instagram não
   entra (`desfazerLinhaDoLinkedin`, `lib/linkedin-fila.ts:135`); a marca de enfileirada; e, no "agora", o tique da
   linha do LinkedIn antes do dreno do clique, que continua a única chamada a `drenar` no arquivo
   (`tests/dreno-com-prazo.test.ts:178`). A conexão é lida só pelo resumo (`resumoDaConexao`), e a validade conta
   pelo relógio do servidor, como em Publicações (`disponibilidadeDoLinkedin`, `lib/linkedin-publicacao.ts:248`).
4. **Dois parâmetros novos só para o teste,** como o `enfileirar` e o `drenar` de antes: `enfileirarNoLinkedin` e
   `armarOTique`. A integração não tem QStash, e o tique de verdade não deixa rastro que o teste leia.
5. **A action** lê `p.linkedin`: ausente ou nulo é só o Instagram; um objeto com `texto` em texto é o LinkedIn
   marcado; o resto é o "pedido incompleto" (`TEXTO_PEDIDO_INVALIDO`). Ele entra no `publicarNaFila` por uma
   variável, porque `tests/dreno-com-prazo.test.ts:177` lê a chamada sem chave dentro dela, e a action não lê nenhum
   `.conta` (`tests/bonus-publicar-paginas.test.ts:39`). A frase do sucesso é a das duas redes quando a volta diz
   `linkedin: true`.
6. **O resíduo, escrito:** se o id não se guarda no carrossel (o `where` não acha a reserva desta tentativa, ou o
   banco falha) e a linha do LinkedIn já saiu da espera, ela segue sem o id, e o Instagram também: a trava e o estado
   do cartão não a veem. Para isso acontecer, a reserva teria de trocar de dono entre a linha do LinkedIn e o guardar,
   o que pede uma reserva desta tentativa com mais de dez minutos, ou o banco falhar bem ali.
7. **A integração inteira** foi medida pela última vez no ensaio da prospecção, com 84 arquivos e "Tests 1050 passed |
   8 skipped (1058)" (`docs/plans/2026-12-08-prospeccao-por-ramo.md:3539`). Dali até a `c8b9a6c`, só o `COMECE-AQUI.md`
   mudou (`git diff --stat 58e9aab c8b9a6c`), e a F0 a F2 não tocam a integração. Depois da F3, o esperado é esse
   número com o arquivo novo: 85 arquivos e "Tests 1071 passed | 8 skipped (1079)", e o ensaio o mediu assim (o
   Passo F3.4, em 356,04 s). Outro número é divergência.
8. **O Docker.** O banco de teste precisa do Docker Desktop aberto, que não abre sozinho nesta máquina. O pedido ao
   Victor, com o texto, passa antes pela auditoria. O container sobe pela pasta da cópia (o projeto do compose é
   `lx`; no ensaio, foi `lg`) e para por ela no fim da F3 (COMECE-AQUI.md:120).

### Os testes (primeiro)

A lista fixa de quem importa o repositório da conexão ganha o processo, e o laço do "só o resumo" também:

<!-- bloco: token-lista-hoje -->
```ts
    // A parte 2a: a tela de compor e a action de publicar leem só o resumo (a disponibilidade do LinkedIn).
    expect(importam).toEqual([
      "app/publicar/actions.ts",
      "app/publicar/novo/page.tsx",
      "app/setup/actions.ts",
      "app/setup/page.tsx",
      "lib/convites-repositorio.ts",
      "lib/linkedin-fila.ts",
    ]);
  }, 60_000);

  it("a tela de compor e a action de publicar leem só o resumo", () => {
    for (const rel of ["app/publicar/actions.ts", "app/publicar/novo/page.tsx"]) {
```

<!-- bloco: token-lista-novo -->
```ts
    // A parte 2a: a tela de compor e a action de publicar leem só o resumo (a disponibilidade do LinkedIn). O LinkedIn
    // no carrossel do gerador (docs/specs/2026-12-14-linkedin-no-carrossel-do-gerador.md): o processo da publicação do
    // carrossel também, para a caixinha do cartão e a conferência de novo no publicar.
    expect(importam).toEqual([
      "app/publicar/actions.ts",
      "app/publicar/novo/page.tsx",
      "app/setup/actions.ts",
      "app/setup/page.tsx",
      "lib/bonus/publicar-processo.ts",
      "lib/convites-repositorio.ts",
      "lib/linkedin-fila.ts",
    ]);
  }, 60_000);

  it("a tela de compor, a action de publicar e o processo do carrossel leem só o resumo", () => {
    for (const rel of ["app/publicar/actions.ts", "app/publicar/novo/page.tsx", "lib/bonus/publicar-processo.ts"]) {
```

O arquivo novo da integração. Os nomes são inventados, e a conta é a dos outros testes do gerador. O JPEG falso é o
da F2, com o byte 20 marcando de onde a imagem veio (o slide, ou 100 mais o slide na arte do Chat), para achar cada
cópia.

<!-- bloco: teste-publicar-linkedin-integracao -->
```ts
// O LINKEDIN NO CARROSSEL DO GERADOR CONTRA O BANCO E UM BUCKET FALSO
// (docs/specs/2026-12-14-linkedin-no-carrossel-do-gerador.md).
//
// A FORMA É A DE `bonus-publicar-processo.integracao.ts`: o bucket é um servidor HTTP nesta máquina, as três variáveis
// do Supabase apontam para ele, e o `beforeAll` recusa rodar se a `SUPABASE_URL` não for loopback. **Nada sobe para o
// Supabase de verdade, e nada é publicado no Instagram nem no LinkedIn**: as duas linhas ficam na fila do banco de
// teste, o dreno é um falso que só anota a chamada, e o tique da linha do LinkedIn também.
//
// O que este arquivo prende é a COSTURA das duas redes no publicar do gerador: a caixinha conferida de novo no
// servidor; a ordem entre as cópias, a reserva, a linha do LinkedIn, o id guardado no carrossel e a linha do
// Instagram; e o que sobra no banco e no bucket em cada falha. A conta, a pessoa e os textos são inventados.
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { TextoDeCarrossel, TextoDePost } from "@/lib/bonus/carrossel-texto";
import { bancoDescartavel } from "./harness";

type ModuloProcesso = typeof import("@/lib/bonus/publicar-processo");
type ModuloRepo = typeof import("@/lib/bonus/carrossel-repositorio");
type ModuloRegras = typeof import("@/lib/bonus/publicar-regras");
type ModuloSlides = typeof import("@/lib/bonus/arte-slides");
type ModuloApagar = typeof import("@/lib/bonus/apagar-carrossel");
type ModuloFilaDoLinkedin = typeof import("@/lib/linkedin-fila");
type ContaDoCabecalho = import("@/lib/bonus/arte-conta").ContaDoCabecalho;
type Resultado = Awaited<ReturnType<ModuloProcesso["publicarNaFila"]>>;

const banco = bancoDescartavel();
const q = (texto: string, params: unknown[] = []) => banco.db().sql().query(texto, params) as Promise<Record<string, unknown>[]>;

const CONTA = "17841400000000001";
const CHAVE_DO_BUCKET_FALSO = "chave-de-servico-inventada-para-o-teste";
const BUCKET = "MetodoChatDeTeste";
const DECLARADO = { nome: "slide.jpg", mime: "image/jpeg", bytes: 1000, largura: 1080, altura: 1350 };
const MB = 1024 * 1024;

const slide = (i: number) => ({
  titulo: `Passo ${i} do atendimento`,
  texto: `Texto do passo ${i}, com mais de trinta caracteres para caber no slide.`,
});
// O CARROSSEL SEM PALAVRA-CHAVE: a chamada pede para salvar, e não para comentar.
const TEXTO: TextoDeCarrossel = {
  tipo: "carrossel",
  titulo: "Como responder rápido sem parecer robô",
  gancho: "Responder rápido não é responder igual para todo mundo.",
  slides: [slide(1), slide(2), slide(3)],
  chamada: "Salve este carrossel para usar no próximo atendimento.",
  legenda: "Cinco passos para responder rápido no WhatsApp sem perder o jeito de gente. Salve para consultar depois.",
};
const POST: TextoDePost = {
  tipo: "post",
  titulo: "Como responder rápido sem parecer robô",
  texto: "Responder rápido não é responder igual para todo mundo. Um passo muda o atendimento inteiro.",
  chamada: "Salve este post para usar no próximo atendimento.",
  legenda: TEXTO.legenda,
};
// 5 slides: o 1 (gancho) e o 5 (chamada) são "só texto"; o 2, o 3 e o 4 têm espaço de imagem.
const ARTE = { conta: CONTA, nome: "Dra. Ana Souza", arroba: "clinica.inventada", soTexto: [1, 5] };

/**
 * Um JPEG que o PDF do LinkedIn leva como está: o segmento SOF logo depois do começo, baseline (C0), 8 bits, 1080×1350
 * e três componentes, completado com zeros até o tamanho pedido (o molde de tests/bonus-publicar-bucket-linkedin.test.ts).
 * O byte 20 marca de onde a imagem veio, para achar cada cópia. O marcador C3 (sem perda) é o que o PDF não aceita.
 */
function jpeg(marca: number, o: { bytes?: number; marcador?: number } = {}): Uint8Array<ArrayBuffer> {
  const b = new Uint8Array(o.bytes ?? 64);
  b.set([0xff, 0xd8, 0xff, o.marcador ?? 0xc0, 0x00, 0x11, 8, 0x05, 0x46, 0x04, 0x38, 3]);
  b[20] = marca;
  return b;
}
/** A marca da imagem guardada no slide n é n; a da arte do Chat subida para o slide n é 100 + n. */
const marcaDaArte = (n: number) => 100 + n;

// O BUCKET FALSO: os objetos ficam num Map, e cada chamada fica anotada. `aoBaixar` roda uma vez, na primeira leitura
// pública seguinte: é a janela entre a conferência de fora e a reserva, enquanto as cópias do Instagram baixam.
const bucket = {
  objetos: new Map<string, Uint8Array>(),
  chamadas: [] as string[],
  recusarLeitura: new Set<string>(),
  aoBaixar: null as null | (() => Promise<void>),
};
let servidor: Server;
let processo: ModuloProcesso;
let repo: ModuloRepo;
let regras: ModuloRegras;
let slides: ModuloSlides;
let apagar: ModuloApagar;
let filaDoLinkedin: ModuloFilaDoLinkedin;
let contas: ContaDoCabecalho[];
let ordem: string[];
const drenar = async (o: { inicioDaFuncaoMs: number; doClique: boolean }) => {
  ordem.push(`dreno doClique=${o.doClique}`);
};
const armarOTique = async (id: string) => {
  ordem.push(`tique ${id}`);
};

beforeAll(async () => {
  servidor = createServer(async (req, res) => {
    const u = new URL(req.url ?? "/", "http://127.0.0.1");
    const corpo: Buffer[] = [];
    for await (const parte of req) corpo.push(parte as Buffer);
    const responder = (status: number, json: unknown) => {
      res.writeHead(status, { "content-type": "application/json" });
      res.end(JSON.stringify(json));
    };
    const depois = (prefixo: string) => decodeURIComponent(u.pathname.slice(prefixo.length));
    const comChave = () => req.headers["apikey"] === CHAVE_DO_BUCKET_FALSO;

    if (req.method === "GET" && u.pathname === `/storage/v1/bucket/${BUCKET}`) {
      if (!comChave()) return responder(401, { message: "sem apikey" });
      return responder(200, { file_size_limit: 52428800 });
    }
    const assinar = `/storage/v1/object/upload/sign/${BUCKET}/`;
    if (req.method === "POST" && u.pathname.startsWith(assinar)) {
      if (!comChave()) return responder(401, { message: "sem apikey" });
      const caminho = depois(assinar);
      bucket.chamadas.push(`assinou ${caminho}`);
      return responder(200, { url: `/object/upload/sign/${BUCKET}/${caminho}?token=tk`, token: "tk" });
    }
    if (req.method === "PUT" && u.pathname.startsWith(assinar)) {
      if (u.searchParams.get("token") !== "tk") return responder(400, { message: "sem token" });
      const caminho = depois(assinar);
      bucket.chamadas.push(`subiu ${caminho}`);
      bucket.objetos.set(caminho, new Uint8Array(Buffer.concat(corpo)));
      return responder(200, { Key: caminho });
    }
    const publico = `/storage/v1/object/public/${BUCKET}/`;
    if (req.method === "GET" && u.pathname.startsWith(publico)) {
      const caminho = depois(publico);
      bucket.chamadas.push(`baixou ${caminho}`);
      const antes = bucket.aoBaixar;
      bucket.aoBaixar = null;
      if (antes) await antes();
      const objeto = bucket.objetos.get(caminho);
      if (!objeto || bucket.recusarLeitura.has(caminho)) return responder(400, { message: "Object not found" });
      res.writeHead(200, { "content-type": "image/jpeg" });
      return res.end(Buffer.from(objeto));
    }
    const objeto = `/storage/v1/object/${BUCKET}/`;
    if (req.method === "DELETE" && u.pathname.startsWith(objeto)) {
      if (!comChave()) return responder(401, { message: "sem apikey" });
      const caminho = depois(objeto);
      bucket.chamadas.push(`apagou ${caminho}`);
      return bucket.objetos.delete(caminho) ? responder(200, {}) : responder(400, { message: "Object not found" });
    }
    responder(404, { message: `o bucket falso nao conhece ${req.method} ${u.pathname}` });
  });
  await new Promise<void>((pronto) => servidor.listen(0, "127.0.0.1", pronto));
  process.env.SUPABASE_URL = `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`;
  process.env.SUPABASE_SERVICE_ROLE_KEY = CHAVE_DO_BUCKET_FALSO;
  process.env.SUPABASE_BUCKET = BUCKET;
  // Sem token, `scheduleTick` não sai da máquina: o agendado fica na fila do banco de teste.
  delete process.env.QSTASH_TOKEN;
  if (!/^http:\/\/127\.0\.0\.1:\d+$/.test(process.env.SUPABASE_URL ?? "")) {
    throw new Error("RECUSADO: a SUPABASE_URL desta rodada nao e loopback. Sem isso, este teste escreveria no bucket de verdade.");
  }

  processo = await import("@/lib/bonus/publicar-processo");
  repo = await import("@/lib/bonus/carrossel-repositorio");
  regras = await import("@/lib/bonus/publicar-regras");
  slides = await import("@/lib/bonus/arte-slides");
  apagar = await import("@/lib/bonus/apagar-carrossel");
  filaDoLinkedin = await import("@/lib/linkedin-fila");
  await banco.db().upsertAccount({
    ig_user_id: CONTA,
    username: "clinica.inventada",
    name: "Dra. Ana Souza",
    profile_picture_url: null,
    access_token: "token-que-nao-vale-nada",
    token_expires_at: null,
  });
  contas = await repo.contasParaArte();
});

afterAll(async () => {
  delete process.env.SUPABASE_URL;
  delete process.env.SUPABASE_SERVICE_ROLE_KEY;
  delete process.env.SUPABASE_BUCKET;
  await new Promise<void>((pronto) => servidor.close(() => pronto()));
});

/** A conexão do LinkedIn da conta, com a validade dada em dias (negativa: vencida). */
async function conectarOLinkedin(dias: number): Promise<void> {
  await q(`delete from linkedin_conexoes`);
  await q(
    `insert into linkedin_conexoes (account_id, pessoa_id, nome, access_token, expira_em)
     values ($1, 'pessoaInventadaDoGerador', 'Dra. Ana Souza', 'AQVautorizacaoInventadaQueNaoValeNada', now() + $2::int * interval '1 day')`,
    [CONTA, dias]
  );
}

beforeEach(async () => {
  await q(`delete from queue`);
  await q(`delete from carrosseis_gerados`);
  await conectarOLinkedin(60);
  bucket.objetos.clear();
  bucket.chamadas = [];
  bucket.recusarLeitura.clear();
  bucket.aoBaixar = null;
  ordem = [];
});

/** Um carrossel avulso do texto livre; sem palavra-chave, a não ser que se peça uma. */
async function carrossel(
  o: { palavra?: string; arte?: Record<string, unknown>; texto?: TextoDeCarrossel | TextoDePost } = {}
): Promise<string> {
  const texto = o.texto ?? TEXTO;
  const total = texto.tipo === "post" ? 1 : texto.slides.length + 2;
  const [c] = (await q(
    `insert into carrosseis_gerados (origem, total_slides, palavra, acao_da_chamada, contexto, estado, gerado, arte)
     values ('livre', $1, $2, $3, $4::jsonb, 'pronto', $5::jsonb, $6::jsonb) returning id`,
    [
      total,
      o.palavra ?? null,
      o.palavra ? null : "salvar",
      { tipo: "livre", tema: "Atendimento", conteudo: "Como responder rápido no WhatsApp sem parecer robô." },
      texto,
      o.arte ?? ARTE,
    ]
  )) as { id: string }[];
  return c.id;
}

/** Assina, sobe pelo PUT de verdade (no bucket falso) e devolve o caminho. */
async function subir(id: string, numero: number, destino: "slide" | "fila", bytes: Uint8Array<ArrayBuffer>): Promise<string> {
  const a = await processo.assinarImagem({ id, numero, destino, arquivo: DECLARADO, contas });
  if (!a.ok) throw new Error(`assinar recusou: ${a.recusa.motivo}`);
  const r = await fetch(a.url, { method: "PUT", headers: { "Content-Type": "image/jpeg" }, body: bytes });
  if (!r.ok) throw new Error(`o PUT falhou: ${r.status}`);
  return a.caminho;
}

/** O carrossel com as imagens do Canva guardadas nos slides com espaço (2, 3 e 4); `bytes` troca a de um slide. */
async function comImagens(
  o: { palavra?: string; bytes?: Record<number, Uint8Array<ArrayBuffer>> } = {}
): Promise<{ id: string; guardadas: Record<number, string> }> {
  const id = await carrossel({ palavra: o.palavra });
  const guardadas: Record<number, string> = {};
  for (const n of [2, 3, 4]) {
    guardadas[n] = await subir(id, n, "slide", o.bytes?.[n] ?? jpeg(n));
    const g = await processo.guardarImagem({ id, numero: n, caminho: guardadas[n], contas });
    if (!g.ok) throw new Error(`guardar recusou: ${g.recusa.motivo}`);
  }
  return { id, guardadas };
}

const versaoDo = (n: number) => regras.versaoDoTextoDoSlide(slides.slidesDoTexto(TEXTO)[n - 1]);

/** As artes "Só texto" (1 e 5), subidas como o navegador sobe na hora de publicar. */
async function artesDe(id: string) {
  return Promise.all(
    [1, 5].map(async (n) => ({ numero: n, caminho: await subir(id, n, "fila", jpeg(marcaDaArte(n))), versao: versaoDo(n) }))
  );
}

type Linha = {
  id: string;
  account_id: string;
  payload: { forma: string; caminhos: string[]; legenda?: string; texto?: string };
  dedupe_key: string;
  status: string;
  not_before: Date;
  error: string | null;
};
async function linhas(kind: "publicacao" | "publicacao_linkedin"): Promise<Linha[]> {
  return (await q(
    `select id, account_id, payload, dedupe_key, status, not_before, error from queue where kind = $1 order by created_at`,
    [kind]
  )) as unknown as Linha[];
}

async function arteDe(id: string): Promise<Record<string, unknown>> {
  const [l] = (await q(`select arte from carrosseis_gerados where id = $1`, [id])) as { arte: Record<string, unknown> }[];
  return l.arte;
}
const linhasNoCarrossel = async (id: string) => ((await arteDe(id)).linkedin as { linhas?: unknown } | undefined)?.linhas;
const daFila = () => [...bucket.objetos.keys()].filter((k) => k.startsWith(`${CONTA}/bonus-fila/`)).sort();
const recusaDe = (r: Resultado) => (r.ok ? null : r.recusa);
const amanha = () => new Date(Date.now() + 86_400_000);

/** Nada desta tentativa ficou: nenhuma linha, nada em `bonus-fila`, nenhuma reserva e nenhum id do LinkedIn. */
async function nadaFicou(id: string): Promise<void> {
  expect(await linhas("publicacao")).toEqual([]);
  expect(await linhas("publicacao_linkedin")).toEqual([]);
  expect(daFila()).toEqual([]);
  expect(regras.publicacaoDaArte(await arteDe(id))).toBeNull();
  expect(await linhasNoCarrossel(id)).toBeUndefined();
}

describe("publicar com o LinkedIn marcado", () => {
  it("agendado: as duas linhas; a do LinkedIn com cópias próprias na ordem dos slides, a legenda, a chave pelos caminhos do Instagram e o id no carrossel", async () => {
    const { id, guardadas } = await comImagens();
    const artes = await artesDe(id);
    const quando = amanha();
    const r = await processo.publicarNaFila({ id, quando, artes, contas, linkedin: { texto: "" }, drenar, armarOTique });
    expect(r).toEqual({ ok: true, quando, jaVale: false, linkedin: true });

    const [ig, ...outrasDoInstagram] = await linhas("publicacao");
    const [li, ...outrasDoLinkedin] = await linhas("publicacao_linkedin");
    expect([outrasDoInstagram, outrasDoLinkedin]).toEqual([[], []]);
    expect([ig.account_id, ig.payload.forma, ig.payload.legenda]).toEqual([CONTA, "carrossel", TEXTO.legenda]);
    expect([li.account_id, li.payload.forma, li.payload.texto, li.status]).toEqual([CONTA, "carrossel", TEXTO.legenda, "pending"]);
    expect(li.not_before.getTime()).toBe(quando.getTime());
    expect(li.dedupe_key).toBe(`pub-linkedin:${CONTA}:carrossel:${ig.payload.caminhos.join(",")}`);

    // AS CÓPIAS PRÓPRIAS: nenhum arquivo do Instagram, todas em bonus-fila, cada uma com os bytes do seu slide (a arte
    // nos slides 1 e 5, a imagem guardada nos 2 a 4), e as guardadas ficam.
    const doLinkedin = li.payload.caminhos;
    expect(doLinkedin).toHaveLength(5);
    for (const c of doLinkedin) {
      expect(c).toMatch(new RegExp(`^${CONTA}/bonus-fila/[0-9a-f-]{36}\\.jpg$`));
      expect(ig.payload.caminhos).not.toContain(c);
    }
    expect(doLinkedin.map((c) => bucket.objetos.get(c)?.[20])).toEqual([marcaDaArte(1), 2, 3, 4, marcaDaArte(5)]);
    for (const n of [2, 3, 4]) expect(bucket.objetos.has(guardadas[n])).toBe(true);
    expect(daFila()).toEqual([...ig.payload.caminhos, ...doLinkedin].sort());

    expect(await linhasNoCarrossel(id)).toEqual([li.id]);
    expect(regras.publicacaoDaArte(await arteDe(id))).toMatchObject({ chave: ig.dedupe_key });
    // Agendado: nem o tique do clique, nem o dreno.
    expect(ordem).toEqual([]);
  });

  it("agora: as duas linhas valendo; o clique arma o tique da linha do LinkedIn e depois drena uma vez, a do clique, que não a pega", async () => {
    const { id } = await comImagens();
    const r = await processo.publicarNaFila({ id, quando: null, artes: await artesDe(id), contas, linkedin: { texto: "" }, drenar, armarOTique });
    expect(r).toEqual({ ok: true, quando: null, jaVale: true, linkedin: true });
    const [li] = await linhas("publicacao_linkedin");
    expect(ordem).toEqual([`tique ${li.id}`, "dreno doClique=true"]);
    expect(li.status).toBe("pending");
  });

  it("o texto próprio vai ao LinkedIn, aparado, e o Instagram segue com a legenda; o campo só com espaços leva a legenda", async () => {
    const proprio = await comImagens();
    const texto = "Um texto só para o LinkedIn, escrito por quem publica, com outro tom.";
    const r1 = await processo.publicarNaFila({
      id: proprio.id,
      quando: amanha(),
      artes: await artesDe(proprio.id),
      contas,
      linkedin: { texto: `  ${texto}  ` },
      drenar,
      armarOTique,
    });
    expect(r1.ok).toBe(true);
    expect((await linhas("publicacao_linkedin"))[0].payload.texto).toBe(texto);
    expect((await linhas("publicacao"))[0].payload.legenda).toBe(TEXTO.legenda);

    const vazio = await comImagens();
    const r2 = await processo.publicarNaFila({
      id: vazio.id,
      quando: amanha(),
      artes: await artesDe(vazio.id),
      contas,
      linkedin: { texto: "   " },
      drenar,
      armarOTique,
    });
    expect(r2.ok).toBe(true);
    expect((await linhas("publicacao_linkedin"))[1].payload.texto).toBe(TEXTO.legenda);
  });

  it("o texto acima do limite do LinkedIn é recusado antes de gravar, com a frase de Publicações", async () => {
    const { id } = await comImagens();
    const r = await processo.publicarNaFila({ id, quando: null, artes: await artesDe(id), contas, linkedin: { texto: "a".repeat(3001) }, drenar, armarOTique });
    expect(recusaDe(r)).toEqual({
      motivo: "linkedin",
      texto: "O texto passa de 3.000 caracteres no LinkedIn, onde as hashtags e alguns sinais contam mais. Encurte o texto.",
    });
    await nadaFicou(id);
  });

  it("com palavra-chave, o LinkedIn é recusado no servidor e nada é gravado; sem ele, o Instagram publica", async () => {
    const { id } = await comImagens({ palavra: "ATENDER" });
    const r = await processo.publicarNaFila({ id, quando: null, artes: await artesDe(id), contas, linkedin: { texto: "" }, drenar, armarOTique });
    expect(recusaDe(r)).toEqual({ motivo: "linkedin_com_palavra" });
    await nadaFicou(id);
    expect((await processo.publicarNaFila({ id, quando: amanha(), artes: await artesDe(id), contas, drenar, armarOTique })).ok).toBe(true);
    expect([(await linhas("publicacao")).length, (await linhas("publicacao_linkedin")).length]).toEqual([1, 0]);
  });

  it("sem LinkedIn conectado, e com a conexão vencida, a recusa é a frase de Publicações, e nada é gravado", async () => {
    const { id } = await comImagens();
    await q(`delete from linkedin_conexoes`);
    const sem = await processo.publicarNaFila({ id, quando: null, artes: await artesDe(id), contas, linkedin: { texto: "" }, drenar, armarOTique });
    expect(recusaDe(sem)).toEqual({
      motivo: "linkedin",
      texto: "Esta conta não tem LinkedIn conectado. Quem administra o painel manda o convite pela Configuração.",
    });
    await nadaFicou(id);

    await conectarOLinkedin(-1);
    const vencida = await processo.publicarNaFila({ id, quando: null, artes: await artesDe(id), contas, linkedin: { texto: "" }, drenar, armarOTique });
    expect(recusaDe(vencida)).toEqual({
      motivo: "linkedin",
      texto: "O LinkedIn de Dra. Ana Souza venceu. Quem administra o painel manda o convite de novo pela Configuração.",
    });
    await nadaFicou(id);
  });

  it("a trava: o post do LinkedIn agendado ou publicado recusa a caixinha; com todos falhados ou cancelados, ela liga de novo", async () => {
    const { id } = await comImagens();
    const comLinkedin = async () =>
      processo.publicarNaFila({ id, quando: amanha(), artes: await artesDe(id), contas, linkedin: { texto: "" }, drenar, armarOTique });
    expect((await comLinkedin()).ok).toBe(true);
    const [primeira] = await linhas("publicacao_linkedin");

    // O Instagram falhou depois, e o LinkedIn segue agendado: o Instagram fica livre, e o LinkedIn trava.
    await q(`update queue set status = 'failed', error = 'falhou no teste' where kind = 'publicacao'`);
    expect(recusaDe(await comLinkedin())).toEqual({ motivo: "linkedin_travado" });
    await q(`update queue set status = 'sent', sent_at = now() where kind = 'publicacao_linkedin'`);
    expect(recusaDe(await comLinkedin())).toEqual({ motivo: "linkedin_travado" });
    expect([(await linhas("publicacao")).length, (await linhas("publicacao_linkedin")).length]).toEqual([1, 1]);

    // Todos falhados: liga de novo, e a lista ganha o segundo id, no fim.
    await q(`update queue set status = 'failed', error = 'falhou no teste' where kind = 'publicacao_linkedin'`);
    expect((await comLinkedin()).ok).toBe(true);
    const [, segunda] = await linhas("publicacao_linkedin");
    expect(await linhasNoCarrossel(id)).toEqual([primeira.id, segunda.id]);

    // Todos cancelados (o Instagram também, para ele ficar livre): liga de novo.
    await q(`update queue set status = 'skipped' where status = 'pending'`);
    expect((await comLinkedin()).ok).toBe(true);
    const [, , terceira] = await linhas("publicacao_linkedin");
    expect(await linhasNoCarrossel(id)).toEqual([primeira.id, segunda.id, terceira.id]);
  });

  it("a trava conferida de novo dentro da reserva: o post do LinkedIn que entra entre a conferência e a reserva recusa, e nada desta tentativa fica", async () => {
    const { id } = await comImagens();
    const artes = await artesDe(id);
    let outra = "";
    // As cópias do Instagram baixam as imagens guardadas depois da conferência de fora e antes da reserva: é aí que o
    // post do LinkedIn de outro clique entra na fila e no carrossel.
    bucket.aoBaixar = async () => {
      const [l] = (await q(
        `insert into queue (account_id, kind, payload, dedupe_key) values ($1, 'publicacao_linkedin', $2::jsonb, 'pub-linkedin:outro-clique') returning id`,
        [CONTA, { forma: "carrossel", caminhos: [`${CONTA}/bonus-fila/outro-a.jpg`, `${CONTA}/bonus-fila/outro-b.jpg`], texto: "Outro clique." }]
      )) as { id: string }[];
      outra = l.id;
      await q(
        `update carrosseis_gerados set arte = arte || jsonb_build_object('linkedin', jsonb_build_object('linhas', jsonb_build_array($2::text))) where id = $1`,
        [id, outra]
      );
    };
    const r = await processo.publicarNaFila({ id, quando: null, artes, contas, linkedin: { texto: "" }, drenar, armarOTique });
    expect(recusaDe(r)).toEqual({ motivo: "linkedin_travado" });
    expect(await linhas("publicacao")).toEqual([]);
    expect((await linhas("publicacao_linkedin")).map((l) => l.id)).toEqual([outra]);
    expect(daFila()).toEqual([]);
    expect(regras.publicacaoDaArte(await arteDe(id))).toBeNull();
  });

  it("o slide pronto num JPEG que o PDF não aceita: a recusa diz o slide, e nada fica; as guardadas ficam", async () => {
    const { id, guardadas } = await comImagens({ bytes: { 3: jpeg(3, { marcador: 0xc3 }) } });
    const r = await processo.publicarNaFila({ id, quando: null, artes: await artesDe(id), contas, linkedin: { texto: "" }, drenar, armarOTique });
    expect(recusaDe(r)).toEqual({ motivo: "linkedin_jpeg", numero: 3 });
    await nadaFicou(id);
    for (const n of [2, 3, 4]) expect(bucket.objetos.has(guardadas[n])).toBe(true);
  });

  it("os slides acima de 15 MB juntos: a recusa nomeia o maior slide pronto, com os bytes dele, e nada fica", async () => {
    const maior = Math.round(7.7 * MB);
    const { id } = await comImagens({ bytes: { 2: jpeg(2, { bytes: Math.round(7.6 * MB) }), 3: jpeg(3, { bytes: maior }) } });
    const r = await processo.publicarNaFila({ id, quando: null, artes: await artesDe(id), contas, linkedin: { texto: "" }, drenar, armarOTique });
    expect(recusaDe(r)).toEqual({ motivo: "linkedin_grande", numero: 3, bytes: maior });
    await nadaFicou(id);
  });

  it("a cópia do LinkedIn que falha: a recusa diz o slide, a reserva é desfeita, e nada fica", async () => {
    const { id } = await comImagens();
    const artes = await artesDe(id);
    // A arte do slide 5 não se lê: o Instagram não a baixa (ela vai como está), e a cópia do LinkedIn baixa.
    bucket.recusarLeitura.add(artes[1].caminho);
    const r = await processo.publicarNaFila({ id, quando: null, artes, contas, linkedin: { texto: "" }, drenar, armarOTique });
    expect(recusaDe(r)).toEqual({ motivo: "copia", numero: 5 });
    await nadaFicou(id);
  });

  it("a linha do LinkedIn que não entra: a recusa é a da fila, e nada fica", async () => {
    const { id } = await comImagens();
    const r = await processo.publicarNaFila({
      id,
      quando: null,
      artes: await artesDe(id),
      contas,
      linkedin: { texto: "" },
      drenar,
      armarOTique,
      enfileirarNoLinkedin: async () => ({ entrou: false as const }),
    });
    expect(recusaDe(r)).toEqual({ motivo: "fila" });
    await nadaFicou(id);
  });

  it("o id que não se guarda no carrossel: a linha do LinkedIn, ainda pendente, é desfeita, e as cópias e as artes saem", async () => {
    const { id } = await comImagens();
    const r = await processo.publicarNaFila({
      id,
      quando: null,
      artes: await artesDe(id),
      contas,
      linkedin: { texto: "" },
      drenar,
      armarOTique,
      // A reserva troca de dono entre a linha do LinkedIn e o guardar do id: o `where` do guardar não a acha.
      enfileirarNoLinkedin: async (...a) => {
        const entrou = await filaDoLinkedin.enqueuePublicacaoNoLinkedin(...a);
        await q(`update carrosseis_gerados set arte = jsonb_set(arte, '{publicacao,chave}', '"pub:de-outra-tentativa"') where id = $1`, [id]);
        return entrou;
      },
    });
    expect(recusaDe(r)).toEqual({ motivo: "fila" });
    const [li, ...outras] = await linhas("publicacao_linkedin");
    expect(outras).toEqual([]);
    expect([li.status, li.error]).toEqual(["skipped", filaDoLinkedin.MOTIVO_DESFEITO_PELO_INSTAGRAM]);
    expect(await linhas("publicacao")).toEqual([]);
    expect(daFila()).toEqual([]);
    expect(await linhasNoCarrossel(id)).toBeUndefined();
  });

  it("o Instagram que não entra com o LinkedIn pendente: a linha do LinkedIn é desfeita, as cópias dela saem, o id sai da lista, e a reserva é desfeita", async () => {
    const { id } = await comImagens();
    const r = await processo.publicarNaFila({
      id,
      quando: amanha(),
      artes: await artesDe(id),
      contas,
      linkedin: { texto: "" },
      drenar,
      armarOTique,
      enfileirar: async () => ({ entrou: false as const }),
    });
    expect(recusaDe(r)).toEqual({ motivo: "fila" });
    const [li] = await linhas("publicacao_linkedin");
    expect([li.status, li.error]).toEqual(["skipped", filaDoLinkedin.MOTIVO_DESFEITO_PELO_INSTAGRAM]);
    expect(await linhas("publicacao")).toEqual([]);
    expect(daFila()).toEqual([]);
    expect(await linhasNoCarrossel(id)).toEqual([]);
    expect(regras.publicacaoDaArte(await arteDe(id))).toBeNull();
  });

  it("o Instagram que não entra com o LinkedIn já saindo: a linha segue com as cópias, o id fica na lista e trava, e a recusa diz isso", async () => {
    const { id } = await comImagens();
    const r = await processo.publicarNaFila({
      id,
      quando: null,
      artes: await artesDe(id),
      contas,
      linkedin: { texto: "" },
      drenar,
      armarOTique,
      // Um dreno pega a linha do LinkedIn antes de a do Instagram falhar.
      enfileirar: async () => {
        await q(`update queue set status = 'sending' where kind = 'publicacao_linkedin'`);
        return { entrou: false as const };
      },
    });
    expect(recusaDe(r)).toEqual({ motivo: "linkedin_seguiu" });
    const [li] = await linhas("publicacao_linkedin");
    expect(li.status).toBe("sending");
    expect(daFila()).toEqual([...li.payload.caminhos].sort());
    expect(await linhasNoCarrossel(id)).toEqual([li.id]);
    expect(regras.publicacaoDaArte(await arteDe(id))).toBeNull();
    expect(ordem).toEqual([]);
    const denovo = await processo.publicarNaFila({ id, quando: null, artes: await artesDe(id), contas, linkedin: { texto: "" }, drenar, armarOTique });
    expect(recusaDe(denovo)).toEqual({ motivo: "linkedin_travado" });
  });

  it("dois cliques juntos com o LinkedIn: um post em cada rede, e o bucket só com o que as duas linhas usam", async () => {
    const { id } = await comImagens();
    const [artesA, artesB] = [await artesDe(id), await artesDe(id)];
    const [a, b] = await Promise.all([
      processo.publicarNaFila({ id, quando: amanha(), artes: artesA, contas, linkedin: { texto: "" }, drenar, armarOTique }),
      processo.publicarNaFila({ id, quando: amanha(), artes: artesB, contas, linkedin: { texto: "" }, drenar, armarOTique }),
    ]);
    expect([a.ok, b.ok].sort()).toEqual([false, true]);
    expect(recusaDe(a.ok ? b : a)?.motivo).toBe("travado");
    const [ig, ...maisDoInstagram] = await linhas("publicacao");
    const [li, ...maisDoLinkedin] = await linhas("publicacao_linkedin");
    expect([maisDoInstagram, maisDoLinkedin]).toEqual([[], []]);
    expect(daFila()).toEqual([...ig.payload.caminhos, ...li.payload.caminhos].sort());
  });

  it("o post de um slide vai ao LinkedIn como imagem, sem as conferências do documento", async () => {
    const id = await carrossel({ arte: { ...ARTE, soTexto: [] }, texto: POST });
    // Um JPEG que o PDF não aceitaria: a imagem não passa pelo PDF.
    const caminho = await subir(id, 1, "slide", jpeg(1, { marcador: 0xc3 }));
    const g = await processo.guardarImagem({ id, numero: 1, caminho, contas });
    expect(g.ok).toBe(true);
    const r = await processo.publicarNaFila({ id, quando: amanha(), artes: [], contas, linkedin: { texto: "" }, drenar, armarOTique });
    expect(r.ok).toBe(true);
    const [ig] = await linhas("publicacao");
    const [li] = await linhas("publicacao_linkedin");
    expect([ig.payload.forma, li.payload.forma]).toEqual(["imagem", "imagem"]);
    expect(li.payload.caminhos).toHaveLength(1);
    expect(li.payload.caminhos[0]).not.toBe(ig.payload.caminhos[0]);
    expect(li.dedupe_key).toBe(`pub-linkedin:${CONTA}:imagem:${ig.payload.caminhos[0]}`);
  });

  it("o apagar do carrossel com a linha do LinkedIn na fila: o carrossel sai, e a linha do LinkedIn e as cópias dela ficam", async () => {
    const { id, guardadas } = await comImagens();
    expect(
      (await processo.publicarNaFila({ id, quando: amanha(), artes: await artesDe(id), contas, linkedin: { texto: "" }, drenar, armarOTique })).ok
    ).toBe(true);
    // O Instagram cancelado em Publicações: o carrossel fica livre para apagar, e o LinkedIn segue agendado.
    await q(`update queue set status = 'skipped' where kind = 'publicacao'`);
    expect(await apagar.apagarCarrossel(id)).toEqual({ ok: true });
    expect(await q(`select 1 from carrosseis_gerados where id = $1`, [id])).toEqual([]);
    const [li] = await linhas("publicacao_linkedin");
    expect(li.status).toBe("pending");
    for (const c of li.payload.caminhos) expect(bucket.objetos.has(c)).toBe(true);
    for (const n of [2, 3, 4]) expect(bucket.objetos.has(guardadas[n])).toBe(false);
  });
});

describe("sem o LinkedIn marcado, o publicar é o de antes", () => {
  it("uma linha só, a do Instagram, e a volta sem o campo do LinkedIn, com a conexão na validade", async () => {
    for (const linkedin of [undefined, null]) {
      await q(`delete from queue`);
      const { id } = await comImagens();
      ordem = [];
      const r = await processo.publicarNaFila({ id, quando: null, artes: await artesDe(id), contas, linkedin, drenar, armarOTique });
      expect(r).toEqual({ ok: true, quando: null, jaVale: true });
      expect([(await linhas("publicacao")).length, (await linhas("publicacao_linkedin")).length]).toEqual([1, 0]);
      expect(await linhasNoCarrossel(id)).toBeUndefined();
      expect(ordem).toEqual(["dreno doClique=true"]);
    }
  });
});

describe("o LinkedIn do carrossel para a página", () => {
  it("a caixinha ligada com o perfil, a forma, a legenda e nenhum estado; depois do publicar, travada, com o estado do post", async () => {
    const { id } = await comImagens();
    const antes = await processo.linkedinDoCarrossel((await repo.lerCarrossel(id))!);
    expect(antes).toEqual({
      caixinha: { ligada: true, nome: "Dra. Ana Souza" },
      forma: "carrossel",
      legenda: TEXTO.legenda,
      estado: null,
    });
    expect((await processo.publicarNaFila({ id, quando: amanha(), artes: await artesDe(id), contas, linkedin: { texto: "" }, drenar, armarOTique })).ok).toBe(
      true
    );
    const [li] = await linhas("publicacao_linkedin");
    const depois = await processo.linkedinDoCarrossel((await repo.lerCarrossel(id))!);
    expect(depois?.caixinha).toMatchObject({ ligada: false, por: "travado" });
    expect(depois?.estado).toMatchObject({ filaId: li.id, tom: "ok" });
    expect(depois?.estado?.texto).toMatch(/^No LinkedIn, o post está agendado para /);
  });

  it("com palavra-chave, a caixinha desligada pela palavra; sem a conta gravada, nada", async () => {
    const comPalavra = await carrossel({ palavra: "ATENDER" });
    expect((await processo.linkedinDoCarrossel((await repo.lerCarrossel(comPalavra))!))?.caixinha).toMatchObject({
      ligada: false,
      por: "palavra",
    });
    const semConta = await carrossel({ arte: { soTexto: [1, 5] } });
    expect(await processo.linkedinDoCarrossel((await repo.lerCarrossel(semConta))!)).toBeNull();
  });
});
```

### O código

**`lib/bonus/publicar-repositorio.ts`:** o import das regras do LinkedIn; os estados; a trava de novo na reserva; e o
guardar e o tirar do id.

<!-- bloco: repo-import-hoje -->
```ts
import { estadoDaPublicacao, publicacaoLivre, type EstadoDaPublicacao, type LinhaDaFila } from "./publicar-estado";
```

<!-- bloco: repo-import-novo -->
```ts
import { estadoDaPublicacao, publicacaoLivre, type EstadoDaPublicacao, type LinhaDaFila } from "./publicar-estado";
import { estadoNoLinkedin, linhasDoLinkedinDaArte, linkedinTravado, type EstadoNoLinkedin } from "./publicar-linkedin";
```

<!-- bloco: repo-estado-hoje -->
```ts
/** O estado para a página, fora de transação. */
export async function estadoDoCarrossel(arte: unknown): Promise<EstadoDaPublicacao> {
  return estadoDaPublicacaoNa(sql(), arte);
}
```

<!-- bloco: repo-estado-novo -->
```ts
/** O estado para a página, fora de transação. */
export async function estadoDoCarrossel(arte: unknown): Promise<EstadoDaPublicacao> {
  return estadoDaPublicacaoNa(sql(), arte);
}

/**
 * OS ESTADOS DOS POSTS DO LINKEDIN de um carrossel (docs/specs/2026-12-14-linkedin-no-carrossel-do-gerador.md), pela
 * `arte` dele: cada id de `arte.linkedin.linhas` é lido na fila, só do tipo `publicacao_linkedin`, na ordem da lista e
 * com o relógio do banco. A linha que não existe mais é a que sumiu. A lista estranha não lê nada, e trava.
 */
export async function estadosDoLinkedinNa(consulta: Consulta, arte: unknown): Promise<EstadoNoLinkedin[] | "estranha"> {
  const ids = linhasDoLinkedinDaArte(arte);
  if (ids === "estranha") return "estranha";
  if (ids.length === 0) return [];
  const linhas = (await consulta.query(
    `select now() as agora, q.id, q.status, q.not_before, q.sent_at, q.error
       from unnest($1::uuid[]) with ordinality as l(id, ordem)
       left join queue q on q.id = l.id and q.kind = 'publicacao_linkedin'
      order by l.ordem`,
    [ids]
  )) as ({ agora: Date } & Partial<LinhaDaFila>)[];
  return linhas.map((r) =>
    estadoNoLinkedin(
      r.id
        ? { id: r.id, status: r.status ?? "", not_before: r.not_before as Date, sent_at: r.sent_at ?? null, error: r.error ?? null }
        : null,
      r.agora
    )
  );
}

/** Os estados do LinkedIn para a página e para a conferência de antes das cópias, fora de transação. */
export async function estadosDoLinkedin(arte: unknown): Promise<EstadoNoLinkedin[] | "estranha"> {
  return estadosDoLinkedinNa(sql(), arte);
}
```

<!-- bloco: repo-reserva-hoje -->
```ts
 * fila, para os caminhos dela saírem do bucket.
 */
export async function reservarPublicacao(
  id: string,
  conferido: ConferidoParaPublicar,
  chave: string,
  caminhos: string[]
): Promise<{ ok: true; legenda: string; velha: PublicacaoGuardada | null } | Recusa> {
  if (!ehIdDeBonus(id)) return recusa({ motivo: "nao_pronto" });
  return sql().begin(async (tx) => {
    const [linha] = (await tx.query(`select * from carrosseis_gerados where id = $1 for update`, [id])) as LinhaDoCarrossel[];
    const texto = linha?.estado === "pronto" ? textoDaLinhaDoCarrossel(linha) : null;
    if (!linha || !texto) return recusa({ motivo: "nao_pronto" });
    const estado = await estadoDaPublicacaoNa(tx, linha.arte);
    if (!publicacaoLivre(estado)) return recusa({ motivo: "travado", estado });
```

<!-- bloco: repo-reserva-novo -->
```ts
 * fila, para os caminhos dela saírem do bucket.
 *
 * COM O LINKEDIN MARCADO (`{ linkedin: true }`), a trava do LinkedIn é conferida de novo aqui, pela mesma transação:
 * o processo já a conferiu antes das cópias, e esta fecha a janela entre aquela e a reserva (dois cliques quase
 * juntos, com o Instagram do primeiro falhando depois de a linha do LinkedIn dele já ter saído).
 */
export async function reservarPublicacao(
  id: string,
  conferido: ConferidoParaPublicar,
  chave: string,
  caminhos: string[],
  opcoes: { linkedin?: boolean } = {}
): Promise<{ ok: true; legenda: string; velha: PublicacaoGuardada | null } | Recusa> {
  if (!ehIdDeBonus(id)) return recusa({ motivo: "nao_pronto" });
  return sql().begin(async (tx) => {
    const [linha] = (await tx.query(`select * from carrosseis_gerados where id = $1 for update`, [id])) as LinhaDoCarrossel[];
    const texto = linha?.estado === "pronto" ? textoDaLinhaDoCarrossel(linha) : null;
    if (!linha || !texto) return recusa({ motivo: "nao_pronto" });
    const estado = await estadoDaPublicacaoNa(tx, linha.arte);
    if (!publicacaoLivre(estado)) return recusa({ motivo: "travado", estado });
    if (opcoes.linkedin && linkedinTravado(await estadosDoLinkedinNa(tx, linha.arte))) return recusa({ motivo: "linkedin_travado" });
```

<!-- bloco: repo-fim-hoje -->
```ts
/** Desfaz a reserva que não entrou na fila, só se ela ainda for a desta tentativa. */
export async function desfazerReserva(id: string, chave: string): Promise<void> {
  await sql().query(`update carrosseis_gerados set arte = arte - 'publicacao' where id = $1 and arte->'publicacao'->>'chave' = $2`, [
    id,
    chave,
  ]);
}
```

<!-- bloco: repo-fim-novo -->
```ts
/** Desfaz a reserva que não entrou na fila, só se ela ainda for a desta tentativa. */
export async function desfazerReserva(id: string, chave: string): Promise<void> {
  await sql().query(`update carrosseis_gerados set arte = arte - 'publicacao' where id = $1 and arte->'publicacao'->>'chave' = $2`, [
    id,
    chave,
  ]);
}

/**
 * GUARDA A LINHA DO LINKEDIN NO CARROSSEL, no fim de `arte.linkedin.linhas` (a trava e o estado no cartão), só se a
 * reserva ainda for a desta tentativa: o mesmo `where` da marca de enfileirada. Devolve falso quando não guardou.
 */
export async function guardarLinhaDoLinkedin(id: string, chave: string, filaId: string): Promise<boolean> {
  const linhas = (await sql().query(
    `update carrosseis_gerados
        set arte = arte || jsonb_build_object('linkedin', jsonb_build_object('linhas',
              coalesce(arte->'linkedin'->'linhas', '[]'::jsonb) || to_jsonb($3::text)))
      where id = $1 and arte->'publicacao'->>'chave' = $2 returning id`,
    [id, chave, filaId]
  )) as { id: string }[];
  return linhas.length > 0;
}

/** Tira a linha do LinkedIn da lista do carrossel, quando ela foi desfeita antes de sair: ela nunca entrou de fato. */
export async function tirarLinhaDoLinkedin(id: string, filaId: string): Promise<void> {
  await sql().query(
    `update carrosseis_gerados set arte = jsonb_set(arte, '{linkedin,linhas}', (arte->'linkedin'->'linhas') - $2::text)
      where id = $1 and jsonb_typeof(arte->'linkedin'->'linhas') = 'array'`,
    [id, filaId]
  );
}
```

**`lib/bonus/publicar-processo.ts`:** os imports; o comentário e os parâmetros do `publicarNaFila`; a caixinha e o
texto depois da legenda; o quinto parâmetro da reserva; as cópias, a linha e o id do LinkedIn antes da linha do
Instagram; o Instagram que não entra; o tique no "agora"; e a volta, com a recusa da cópia e o `linkedinDoCarrossel`.

<!-- bloco: processo-import-hoje -->
```ts
import { enqueuePublicacao, type ResultadoDaPublicacao } from "@/lib/engine";
import {
  decisaoDeAssinatura,
  problemaDaLegenda,
  recusaDaQuantidade,
  textoDaRecusaDaPublicacao,
  textoDoProblemaDaLegenda,
} from "@/lib/publicacao";
import { drainQueue } from "@/lib/queue-drain";
import { resolverConta, type ContaDoCabecalho } from "./arte-conta";
import { comEspaco, ehCapa, escolhasDaArte, type EscolhasDaArte } from "./arte-escolhas";
import { slidesDoTexto, type SlideParaArte } from "./arte-slides";
import { cabecalhoParaVersao, versoesDosSlides } from "./arte-tela";
import type { LinhaDoCarrossel } from "./carrossel-linha";
import { lerCarrossel } from "./carrossel-repositorio";
import { textoDaLinhaDoCarrossel } from "./carrossel-tela";
import type { TextoDoCarrossel } from "./carrossel-texto";
import { apagarSemDerrubar, assinarCaminho, copiarTodasParaAFila } from "./publicar-bucket";
import { slidesQueSaemCortados } from "./publicar-cabimento";
import { publicacaoLivre } from "./publicar-estado";
import {
  caminhosNaFila,
  desfazerReserva,
  estadoDoCarrossel,
  gravarImagemDoSlide,
  marcarEnfileirada,
  reservarPublicacao,
} from "./publicar-repositorio";
```

<!-- bloco: processo-import-novo -->
```ts
import { enqueuePublicacao, type ResultadoDaPublicacao } from "@/lib/engine";
import { resumoDaConexao } from "@/lib/linkedin-conexoes";
import { desfazerLinhaDoLinkedin, enqueuePublicacaoNoLinkedin, type ResultadoDoLinkedin } from "@/lib/linkedin-fila";
import { novoIdDoEnvio, problemaDoTextoDoLinkedin, textoDaRecusaNoLinkedin } from "@/lib/linkedin-publicacao";
import {
  decisaoDeAssinatura,
  problemaDaLegenda,
  recusaDaQuantidade,
  textoDaRecusaDaPublicacao,
  textoDoProblemaDaLegenda,
} from "@/lib/publicacao";
import { armarOTiqueDaLinha, drainQueue } from "@/lib/queue-drain";
import { textoQueVaiAoLinkedin } from "@/lib/redes-do-post";
import { resolverConta, type ContaDoCabecalho } from "./arte-conta";
import { comEspaco, ehCapa, escolhasDaArte, type EscolhasDaArte } from "./arte-escolhas";
import { slidesDoTexto, type SlideParaArte } from "./arte-slides";
import { cabecalhoParaVersao, versoesDosSlides } from "./arte-tela";
import type { LinhaDoCarrossel } from "./carrossel-linha";
import { lerCarrossel } from "./carrossel-repositorio";
import { textoDaLinhaDoCarrossel } from "./carrossel-tela";
import type { TextoDoCarrossel } from "./carrossel-texto";
import {
  apagarSemDerrubar,
  assinarCaminho,
  copiarTodasParaAFila,
  copiarTodasParaOLinkedin,
  type CopiaDoLinkedin,
} from "./publicar-bucket";
import { slidesQueSaemCortados } from "./publicar-cabimento";
import { publicacaoLivre } from "./publicar-estado";
import {
  caixinhaDoLinkedin,
  formaNoLinkedinDoCarrossel,
  linkedinNaTela,
  linkedinTravado,
  recusaDaCaixinhaDoLinkedin,
  type LinkedinNaTela,
} from "./publicar-linkedin";
import {
  caminhosNaFila,
  desfazerReserva,
  estadoDoCarrossel,
  estadosDoLinkedin,
  gravarImagemDoSlide,
  guardarLinhaDoLinkedin,
  marcarEnfileirada,
  reservarPublicacao,
  tirarLinhaDoLinkedin,
} from "./publicar-repositorio";
```

<!-- bloco: processo-parametros-hoje -->
```ts
 * `enfileirar` e `drenar` entram por parâmetro só para o teste: em produção são as do /publicar.
 *
 * `inicioDaFuncaoMs` é o começo da action que publica (a 3a-0; o 223): a hora de parar do dreno é contada dele. O
 * dreno daqui é o de um clique, sem o post do LinkedIn (o 224). Sem o começo, vale a hora desta chamada.
 */
export async function publicarNaFila(p: {
  id: string;
  quando: Date | null;
  artes: ArteSubida[];
  contas: ContaDoCabecalho[];
  inicioDaFuncaoMs?: number;
  enfileirar?: typeof enqueuePublicacao;
  drenar?: (opcoes: { inicioDaFuncaoMs: number; doClique: boolean }) => Promise<unknown>;
}): Promise<{ ok: true; quando: Date | null; jaVale: boolean } | Recusa> {
  const inicioDaFuncaoMs = p.inicioDaFuncaoMs ?? Date.now();
  const enfileirar = p.enfileirar ?? enqueuePublicacao;
  const drenar = p.drenar ?? drainQueue;
```

<!-- bloco: processo-parametros-novo -->
```ts
 * O LINKEDIN (docs/specs/2026-12-14-linkedin-no-carrossel-do-gerador.md, "Por dentro"), com a caixinha marcada
 * (`linkedin`, com o texto próprio, vazio quando vai a legenda), na ordem de Publicações (app/publicar/actions.ts,
 * `publicarNasDuasRedes`): a caixinha e o texto conferidos antes de gravar; a reserva, que confere a trava do LinkedIn
 * de novo; as cópias próprias do LinkedIn; a linha dele, com o id guardado no carrossel; e só então a do Instagram.
 * Se o Instagram não entra, a linha do LinkedIn é desfeita se ainda estiver pendente. No "agora", o clique só arma o
 * tique da linha do LinkedIn: o dreno do clique não a pega. Sem `linkedin`, tudo é como antes, e a volta também.
 *
 * `enfileirar`, `drenar`, `enfileirarNoLinkedin` e `armarOTique` entram por parâmetro só para o teste: em produção são
 * as do /publicar.
 *
 * `inicioDaFuncaoMs` é o começo da action que publica (a 3a-0; o 223): a hora de parar do dreno é contada dele. O
 * dreno daqui é o de um clique, sem o post do LinkedIn (o 224). Sem o começo, vale a hora desta chamada.
 */
export async function publicarNaFila(p: {
  id: string;
  quando: Date | null;
  artes: ArteSubida[];
  contas: ContaDoCabecalho[];
  linkedin?: { texto: string } | null;
  inicioDaFuncaoMs?: number;
  enfileirar?: typeof enqueuePublicacao;
  drenar?: (opcoes: { inicioDaFuncaoMs: number; doClique: boolean }) => Promise<unknown>;
  enfileirarNoLinkedin?: typeof enqueuePublicacaoNoLinkedin;
  armarOTique?: (id: string) => Promise<void>;
}): Promise<{ ok: true; quando: Date | null; jaVale: boolean; linkedin?: true } | Recusa> {
  const inicioDaFuncaoMs = p.inicioDaFuncaoMs ?? Date.now();
  const enfileirar = p.enfileirar ?? enqueuePublicacao;
  const drenar = p.drenar ?? drainQueue;
  const enfileirarNoLinkedin = p.enfileirarNoLinkedin ?? enqueuePublicacaoNoLinkedin;
  const armarOTique = p.armarOTique ?? armarOTiqueDaLinha;
```

<!-- bloco: processo-legenda-hoje -->
```ts
  if (problema) {
    await descartar();
    return recusa({ motivo: "legenda", texto: textoDoProblemaDaLegenda(problema) });
  }
```

<!-- bloco: processo-legenda-novo -->
```ts
  if (problema) {
    await descartar();
    return recusa({ motivo: "legenda", texto: textoDoProblemaDaLegenda(problema) });
  }

  // O LINKEDIN, CONFERIDO ANTES DE GRAVAR (a spec, "Por dentro", passo 1): a caixinha de novo, pelas regras do cartão (a
  // palavra-chave, a trava e a conexão na validade, lida só pelo resumo), e o texto que vai, o próprio ou a legenda. Uma
  // recusa aqui só tira do bucket as artes que o navegador subiu.
  const formaNoLinkedin = formaNoLinkedinDoCarrossel(total);
  let textoDoLinkedin: string | null = null;
  if (p.linkedin) {
    const caixinha = caixinhaDoLinkedin({
      palavra: c.linha.palavra,
      travado: linkedinTravado(await estadosDoLinkedin(c.linha.arte)),
      conexao: await resumoDaConexao(c.conta),
      agoraMs: Date.now(),
    });
    if (!caixinha.ligada) {
      await descartar();
      return recusa(recusaDaCaixinhaDoLinkedin(caixinha));
    }
    const texto = textoQueVaiAoLinkedin({ legenda, textoProprio: p.linkedin.texto });
    const problemaNoLinkedin = problemaDoTextoDoLinkedin(texto, formaNoLinkedin);
    if (problemaNoLinkedin) {
      await descartar();
      return recusa({
        motivo: "linkedin",
        texto: textoDaRecusaNoLinkedin(problemaNoLinkedin === "vazio" ? "texto_vazio" : "texto_longo"),
      });
    }
    textoDoLinkedin = texto;
  }
```

<!-- bloco: processo-reserva-hoje -->
```ts
    chave,
    caminhos
  );
  if (!reserva.ok) {
```

<!-- bloco: processo-reserva-novo -->
```ts
    chave,
    caminhos,
    { linkedin: textoDoLinkedin !== null }
  );
  if (!reserva.ok) {
```

<!-- bloco: processo-linkedin-hoje -->
```ts
    await apagarSemDerrubar(reserva.velha.caminhos.filter((x) => !daVelhaNaFila.includes(x) && !caminhos.includes(x)));
  }

  let r: ResultadoDaPublicacao = { entrou: false };
```

<!-- bloco: processo-linkedin-novo -->
```ts
    await apagarSemDerrubar(reserva.velha.caminhos.filter((x) => !daVelhaNaFila.includes(x) && !caminhos.includes(x)));
  }

  // O LINKEDIN, ANTES DO INSTAGRAM (a spec, "Por dentro", passos 3 e 4). AS CÓPIAS são próprias, porque o dreno apaga
  // a mídia de cada linha depois de publicar, e saem das mesmas origens das do Instagram, nunca das cópias dele: do
  // slide pronto, a imagem guardada; do que sai com a arte do Chat, a arte que o navegador subiu. A LINHA leva as
  // cópias, e a chave pelos caminhos do Instagram, como em Publicações: cada tentativa faz cópias novas. O id dela vai
  // para o carrossel (`arte.linkedin.linhas`) antes de a do Instagram entrar. Em qualquer falha daqui, nada fica: a
  // reserva é desfeita, e as cópias das duas redes e as artes saem do bucket.
  let linkedin: { id: string; jaVale: boolean; copias: string[] } | null = null;
  if (textoDoLinkedin !== null) {
    const copiasDoLinkedin = await copiarTodasParaOLinkedin(
      c.slides.map((s) =>
        desenhados.includes(s.numero)
          ? { numero: s.numero, caminho: artes.get(s.numero) as string, pronto: false }
          : { numero: s.numero, caminho: imagens[s.numero].caminho, pronto: true }
      ),
      c.conta,
      formaNoLinkedin
    );
    if (!copiasDoLinkedin.ok) {
      await desfazerReserva(p.id, chave);
      await descartar(Object.values(copiadas.copias));
      return recusa(recusaDaCopiaDoLinkedin(copiasDoLinkedin));
    }
    const copias = c.slides.map((s) => copiasDoLinkedin.copias[s.numero]);
    const desfazerTudo = async () => {
      await desfazerReserva(p.id, chave);
      await descartar([...Object.values(copiadas.copias), ...copias]);
    };
    let li: ResultadoDoLinkedin = { entrou: false };
    try {
      li = await enfileirarNoLinkedin(
        c.conta,
        { forma: formaNoLinkedin, caminhos: copias, texto: textoDoLinkedin, idDoEnvio: novoIdDoEnvio() },
        p.quando,
        { caminhosDaChave: caminhos }
      );
    } catch {
      li = { entrou: false };
    }
    if (!li.entrou) {
      await desfazerTudo();
      return recusa({ motivo: "fila" });
    }
    let guardou = false;
    try {
      guardou = await guardarLinhaDoLinkedin(p.id, chave, li.id);
    } catch {
      guardou = false;
    }
    if (!guardou) {
      let desfez = false;
      try {
        desfez = await desfazerLinhaDoLinkedin(li.id);
      } catch {
        desfez = false;
      }
      if (desfez) {
        await desfazerTudo();
        return recusa({ motivo: "fila" });
      }
      // O RESÍDUO, ESCRITO NO PLANO: o id não foi guardado e a linha já tinha saído da espera. O post do LinkedIn segue,
      // e o do Instagram também; só a trava e o estado no cartão não o veem.
    }
    linkedin = { id: li.id, jaVale: li.jaVale, copias };
  }

  let r: ResultadoDaPublicacao = { entrou: false };
```

<!-- bloco: processo-instagram-hoje -->
```ts
  if (!r.entrou) {
    await desfazerReserva(p.id, chave);
    await descartar(Object.values(copiadas.copias));
    return recusa({ motivo: "fila" });
  }
```

<!-- bloco: processo-instagram-novo -->
```ts
  if (!r.entrou) {
    // O INSTAGRAM QUE NÃO ENTROU, COM O LINKEDIN JÁ NA FILA (achados 192 e 199, como em Publicações): a linha do
    // LinkedIn é desfeita só se ainda estiver pendente, e só então as cópias dela saem e o id sai da lista. Se um dreno
    // já a pegou, ela segue com as cópias, o id fica na lista (a trava a segura), e a recusa diz isso.
    let seguiu = false;
    if (linkedin) {
      let desfez = false;
      try {
        desfez = await desfazerLinhaDoLinkedin(linkedin.id);
      } catch {
        desfez = false;
      }
      if (desfez) {
        await apagarSemDerrubar(linkedin.copias);
        try {
          await tirarLinhaDoLinkedin(p.id, linkedin.id);
        } catch {
          // A linha desfeita fica na lista como cancelada, e cancelada não trava.
        }
      } else {
        seguiu = true;
      }
    }
    await desfazerReserva(p.id, chave);
    await descartar(Object.values(copiadas.copias));
    return recusa(seguiu ? { motivo: "linkedin_seguiu" } : { motivo: "fila" });
  }
```

<!-- bloco: processo-agora-hoje -->
```ts
  // 99). O que ainda não vale não drena.
  if (r.jaVale) {
```

<!-- bloco: processo-agora-novo -->
```ts
  // 99). O que ainda não vale não drena.
  //
  // O LINKEDIN NÃO SAI NESTE CLIQUE (a spec, "O que não virou caixa"): o documento pede uma passada que não cabe aqui.
  // O clique só arma o tique da linha dele, como o vídeo de Publicações, e o dreno do clique abaixo não a pega. A
  // linha agendada já ganhou o tique dela ao entrar.
  if (linkedin?.jaVale) await armarOTique(linkedin.id);
  if (r.jaVale) {
```

<!-- bloco: processo-fim-hoje -->
```ts
  return { ok: true, quando: p.quando, jaVale: r.jaVale };
}
```

<!-- bloco: processo-fim-novo -->
```ts
  return { ok: true, quando: p.quando, jaVale: r.jaVale, ...(linkedin ? { linkedin: true as const } : {}) };
}

/** A recusa da cópia do LinkedIn, na língua do cartão: o teto nomeia o maior slide pronto, ou nenhum (o achado 731). */
function recusaDaCopiaDoLinkedin(c: Extract<CopiaDoLinkedin, { ok: false }>): RecusaDaPublicacaoDoCarrossel {
  switch (c.motivo) {
    case "copia":
      return { motivo: "copia", numero: c.numero };
    case "jpeg":
      return { motivo: "linkedin_jpeg", numero: c.numero };
    case "grande":
      return c.maior ? { motivo: "linkedin_grande", numero: c.maior.numero, bytes: c.maior.bytes } : { motivo: "linkedin_grande", numero: null };
  }
}

/**
 * O LINKEDIN DO CARROSSEL PARA A PÁGINA (o cartão Publicar): a caixinha, a forma, a legenda e o estado do último post,
 * pelas regras de publicar-linkedin.ts, que o servidor confere de novo no publicar. A conexão vem só pelo resumo, o
 * nome e o vencimento, nunca com a autorização (tests/linkedin-token-fora-do-cliente.test.ts). Sem o carrossel pronto,
 * ou sem a conta gravada, `null`: o cartão não mostra o LinkedIn.
 */
export async function linkedinDoCarrossel(linha: LinhaDoCarrossel): Promise<LinkedinNaTela | null> {
  const texto = linha.estado === "pronto" ? textoDaLinhaDoCarrossel(linha) : null;
  const { conta } = escolhasDaArte(linha.arte, linha.total_slides);
  if (!texto || !conta) return null;
  const [estados, conexao] = await Promise.all([estadosDoLinkedin(linha.arte), resumoDaConexao(conta)]);
  return linkedinNaTela({
    palavra: linha.palavra,
    total: linha.total_slides,
    legenda: texto.legenda.trim(),
    conexao,
    estados,
    agora: new Date(),
  });
}
```

**`app/bonus/publicar-actions.ts`:** o import da frase das duas redes; o comentário; e o pedido com o LinkedIn.

<!-- bloco: actions-import-hoje -->
```ts
  TEXTO_PEDIDO_INVALIDO,
  textoDaPublicacaoMandada,
  textoDaRecusaDaPublicacaoDoCarrossel,
```

<!-- bloco: actions-import-novo -->
```ts
  TEXTO_PEDIDO_INVALIDO,
  textoDaPublicacaoMandada,
  textoDaPublicacaoNasDuasRedes,
  textoDaRecusaDaPublicacaoDoCarrossel,
```

<!-- bloco: actions-doc-hoje -->
```ts
/**
 * PUBLICAR OU AGENDAR. A hora é lida pelas mesmas funções puras do /publicar (o "agora" ou a data e
 * hora com o fuso do navegador), e o resto é o processo.
 */
```

<!-- bloco: actions-doc-novo -->
```ts
/**
 * PUBLICAR OU AGENDAR. A hora é lida pelas mesmas funções puras do /publicar (o "agora" ou a data e
 * hora com o fuso do navegador), e o resto é o processo.
 *
 * O LINKEDIN (docs/specs/2026-12-14-linkedin-no-carrossel-do-gerador.md): o pedido o leva só com a caixinha marcada,
 * com o texto próprio (vazio, vai a legenda). Ausente ou nulo, o pedido é o de antes, só o Instagram; torto, é
 * recusado. A caixinha, a conta e a conexão são conferidas de novo no processo, e nada disso vem do navegador.
 */
```

<!-- bloco: actions-chamada-hoje -->
```ts
  const r = await publicarNaFila({ id: p.id, quando: momento.quando, artes, contas: await cabecalhosDoLogin(), inicioDaFuncaoMs });
  return r.ok
    ? { tom: "ok", texto: textoDaPublicacaoMandada(!r.jaVale), em }
    : { tom: "erro", texto: textoDaRecusaDaPublicacaoDoCarrossel(r.recusa), em };
```

<!-- bloco: actions-chamada-novo -->
```ts
  const pedidoDoLinkedin = p.linkedin === undefined || p.linkedin === null ? null : registro(p.linkedin);
  if (pedidoDoLinkedin && typeof pedidoDoLinkedin.texto !== "string") return { tom: "erro", texto: TEXTO_PEDIDO_INVALIDO, em };
  const linkedin = pedidoDoLinkedin && { texto: String(pedidoDoLinkedin.texto) };
  const r = await publicarNaFila({ id: p.id, quando: momento.quando, artes, contas: await cabecalhosDoLogin(), linkedin, inicioDaFuncaoMs });
  if (!r.ok) return { tom: "erro", texto: textoDaRecusaDaPublicacaoDoCarrossel(r.recusa), em };
  return { tom: "ok", texto: r.linkedin ? textoDaPublicacaoNasDuasRedes(!r.jaVale) : textoDaPublicacaoMandada(!r.jaVale), em };
```

- [ ] **Passo F3.1: subir o banco de teste, pela pasta da cópia**

Só depois de o Victor abrir o Docker Desktop (o texto do pedido passa antes pela auditoria). O container nasce no
projeto do compose da pasta da cópia, `lx`, e para por ela no Passo F3.6.

```bash
set -o pipefail
S="C:/Users/Usuario/AppData/Local/Temp/claude/s/686132303840/scratchpad"
E="$S/lx"; RAMO=linkedin-no-gerador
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
date -u '+%d/%m/%Y %H:%M:%SZ'
```

Esperado: "nenhuma variável com URL de banco"; nada com o nome antes ("(acima: …)" sozinho), a porta 5434 livre, a
saída do `docker compose up -d --wait`, e o container "healthy", no `127.0.0.1:5434->5432/tcp`, com `projeto=lx`; o
date.

- [ ] **Passo F3.2: os testes, e o vermelho medido com o código ausente**

```bash
set -o pipefail
S="C:/Users/Usuario/AppData/Local/Temp/claude/s/686132303840/scratchpad"
L="$S/carrossel-linkedin"; P="$L/plano.md"; E="$S/lx"; RAMO=linkedin-no-gerador
cd "$E" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
test -z "$(git status --porcelain -uall)" || { echo "a árvore não está limpa: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
test -e .env.local && test ! -s .env.local || { echo "o .env.local não está vazio: pare"; exit 1; }
docker ps --filter name=^metodochat-banco-de-teste$ --filter health=healthy --format '{{.Names}} | {{.Status}} | {{.Ports}}' | grep -F '127.0.0.1:5434->5432/tcp' || { echo "o banco de teste não está de pé e saudável no 127.0.0.1:5434: pare"; exit 1; }
U="postgresql://postgres:postgres@127.0.0.1:5434/metodochat_testes"
case "$U" in "postgresql://postgres:postgres@127.0.0.1:5434/"*) echo "a integração vai ao 127.0.0.1:5434";; *) echo "a URL não é a do container: pare"; exit 1;; esac
node "$L/aplicar-trecho.mjs" "$P" tests/linkedin-token-fora-do-cliente.test.ts token-lista-hoje token-lista-novo || exit 1
node "$L/extrair-bloco.mjs" "$P" teste-publicar-linkedin-integracao "$E/testes-integracao/bonus-publicar-linkedin.integracao.ts" || exit 1
npx --no-install vitest run tests/linkedin-token-fora-do-cliente.test.ts > "$L/exec-f3-vermelho-puros.log" 2>&1; echo "vitest: $?"
sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f3-vermelho-puros.log" | grep -E "^\s*(Test Files|Tests)\s|^\s*❯ tests/\S+ \(|^\s*×"
DATABASE_URL_TESTES="$U" npx --no-install vitest run --config vitest.integracao.config.ts testes-integracao/bonus-publicar-linkedin.integracao.ts > "$L/exec-f3-vermelho-integracao.log" 2>&1; echo "integração: $?"
sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f3-vermelho-integracao.log" | grep -E "rede-global\] ALVO|^\s*(Test Files|Tests)\s|^\s*×"
date -u '+%d/%m/%Y %H:%M:%SZ'
```

Esperado: "nenhuma variável com URL de banco"; a linha do container; "a integração vai ao 127.0.0.1:5434"; "TROCADO:
tests/linkedin-token-fora-do-cliente.test.ts (token-lista-hoje -> token-lista-novo; 77 -> 80 linhas, fim
de linha LF)"; "GRAVADO: …/testes-integracao/bonus-publicar-linkedin.integracao.ts
(660 linhas, do bloco "teste-publicar-linkedin-integracao")"; "vitest: 1",
"❯ tests/linkedin-token-fora-do-cliente.test.ts (5 tests | 2 failed)", dois "×" (a lista fixa, sem o processo, e o
"só o resumo", porque o processo ainda não chama o `resumoDaConexao`), "Test Files 1 failed (1)" e "Tests 2 failed | 3
passed (5)"; "integração: 1", "[rede-global] ALVO: banco de TESTE (DATABASE_URL_TESTES)…", vinte "×", "Test Files 1
failed (1)" e "Tests 20 failed | 1 passed (21)"; o date. HIPÓTESE: o arquivo novo carrega, porque o processo existe;
o código de hoje ignora o `linkedin`, e cada caso cai sozinho (a volta sem o `linkedin: true`, a recusa que não vem,
a linha do LinkedIn que não existe, ou o `linkedinDoCarrossel` que não é função). O único que passa é o da regressão,
"uma linha só, a do Instagram…", que já vale hoje. Se o vitest recusar o arquivo inteiro ao carregar, ou outro caso
passar, é divergência: a saída vai à auditoria.

- [ ] **Passo F3.3: o código, o verde, o typecheck, o lint, os puros, a varredura e a guarda**

```bash
set -o pipefail
S="C:/Users/Usuario/AppData/Local/Temp/claude/s/686132303840/scratchpad"
L="$S/carrossel-linkedin"; P="$L/plano.md"; E="$S/lx"; RAMO=linkedin-no-gerador
cd "$E" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
test -e .env.local && test ! -s .env.local || { echo "o .env.local não está vazio: pare"; exit 1; }
docker ps --filter name=^metodochat-banco-de-teste$ --filter health=healthy --format '{{.Names}} | {{.Status}} | {{.Ports}}' | grep -F '127.0.0.1:5434->5432/tcp' || { echo "o banco de teste não está de pé e saudável no 127.0.0.1:5434: pare"; exit 1; }
U="postgresql://postgres:postgres@127.0.0.1:5434/metodochat_testes"
case "$U" in "postgresql://postgres:postgres@127.0.0.1:5434/"*) echo "a integração vai ao 127.0.0.1:5434";; *) echo "a URL não é a do container: pare"; exit 1;; esac
node "$L/aplicar-trecho.mjs" "$P" lib/bonus/publicar-repositorio.ts repo-import-hoje repo-import-novo repo-estado-hoje repo-estado-novo repo-reserva-hoje repo-reserva-novo repo-fim-hoje repo-fim-novo || exit 1
node "$L/aplicar-trecho.mjs" "$P" lib/bonus/publicar-processo.ts processo-import-hoje processo-import-novo processo-parametros-hoje processo-parametros-novo processo-legenda-hoje processo-legenda-novo processo-reserva-hoje processo-reserva-novo processo-linkedin-hoje processo-linkedin-novo processo-instagram-hoje processo-instagram-novo processo-agora-hoje processo-agora-novo processo-fim-hoje processo-fim-novo || exit 1
node "$L/aplicar-trecho.mjs" "$P" app/bonus/publicar-actions.ts actions-import-hoje actions-import-novo actions-doc-hoje actions-doc-novo actions-chamada-hoje actions-chamada-novo || exit 1
npx --no-install vitest run tests/linkedin-token-fora-do-cliente.test.ts > "$L/exec-f3-verde-puros.log" 2>&1; echo "vitest: $?"
sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f3-verde-puros.log" | grep -E "^\s*(Test Files|Tests)\s"
DATABASE_URL_TESTES="$U" npx --no-install vitest run --config vitest.integracao.config.ts testes-integracao/bonus-publicar-linkedin.integracao.ts > "$L/exec-f3-verde-integracao.log" 2>&1; echo "integração: $?"
sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f3-verde-integracao.log" | grep -E "rede-global\] ALVO|^\s*(Test Files|Tests)\s|FAIL|×"
npm run typecheck > "$L/exec-f3-tsc.log" 2>&1; echo "typecheck: $?"
npm run lint > "$L/exec-f3-lint.log" 2>&1; echo "lint: $?"; wc -l < "$L/exec-f3-lint.log"
npm test > "$L/exec-f3-puros.log" 2>&1; echo "puros: $?"; sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f3-puros.log" | grep -E "^\s*(Test Files|Tests)\s"
node "$L/varrer-texto.mjs" lib/bonus/publicar-repositorio.ts lib/bonus/publicar-processo.ts app/bonus/publicar-actions.ts tests/linkedin-token-fora-do-cliente.test.ts testes-integracao/bonus-publicar-linkedin.integracao.ts || exit 1
node "$L/guarda-linkedin.mjs" "$E" f3; echo "guarda: $?"
date -u '+%d/%m/%Y %H:%M:%SZ'
```

Esperado: "nenhuma variável com URL de banco"; a linha do container; "a integração vai ao 127.0.0.1:5434"; "TROCADO:
lib/bonus/publicar-repositorio.ts (repo-import-hoje -> repo-import-novo; repo-estado-hoje -> repo-estado-novo;
repo-reserva-hoje -> repo-reserva-novo; repo-fim-hoje -> repo-fim-novo; 193 -> 255 linhas, fim de
linha LF)"; "TROCADO: lib/bonus/publicar-processo.ts (processo-import-hoje -> processo-import-novo;
processo-parametros-hoje -> processo-parametros-novo; processo-legenda-hoje -> processo-legenda-novo;
processo-reserva-hoje -> processo-reserva-novo; processo-linkedin-hoje -> processo-linkedin-novo;
processo-instagram-hoje -> processo-instagram-novo; processo-agora-hoje -> processo-agora-novo; processo-fim-hoje ->
processo-fim-novo; 369 -> 557 linhas, fim de linha LF)"; "TROCADO: app/bonus/publicar-actions.ts
(actions-import-hoje -> actions-import-novo; actions-doc-hoje -> actions-doc-novo; actions-chamada-hoje ->
actions-chamada-novo; 106 -> 113 linhas, fim de linha LF)"; "vitest: 0", "Test
Files 1 passed (1)" e "Tests 5 passed (5)"; "integração: 0", o "[rede-global] ALVO: banco de TESTE…", "Test Files 1
passed (1)" e "Tests 21 passed (21)", nenhum FAIL nem ×; "typecheck: 0"; "lint: 0" e 4 (o registro só com o
cabeçalho do `npm run`); "puros: 0", "Test Files 174 passed (174)" e "Tests 4058 passed (4058)" (os da F2: a F3 troca
dois casos da guarda do token e não acrescenta caso puro); "limpo" nos cinco (LF); a guarda com os treze "dentro", o
plano ("conferido pelo sha256") e os doze da fase f3, cada um com o tamanho da tabela dela (os sete da F2 e
`app/bonus/publicar-actions.ts` `11 4`,
`lib/bonus/publicar-processo.ts` `195 7`, `lib/bonus/publicar-repositorio.ts`
`63 1`, `testes-integracao/bonus-publicar-linkedin.integracao.ts`
`660 0` e `tests/linkedin-token-fora-do-cliente.test.ts`
`6 3`), "guarda (f3): só o previsto" e 0; o date. Um erro de tipo,
um aviso do lint ou um caso caído é divergência: a saída vai à auditoria antes de qualquer conserto.

- [ ] **Passo F3.3b: a suíte de tela (o 614)**

```bash
set -o pipefail
S="C:/Users/Usuario/AppData/Local/Temp/claude/s/686132303840/scratchpad"
L="$S/carrossel-linkedin"; E="$S/lx"; RAMO=linkedin-no-gerador
cd "$E" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
npm run test:dom > "$L/exec-f3-tela.log" 2>&1; echo "tela: $?"
sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f3-tela.log" | grep -E "^\s*(Test Files|Tests)\s"
date -u '+%d/%m/%Y %H:%M:%SZ'
```

Esperado: "nenhuma variável com URL de banco"; "tela: 0"; "Test Files 38 passed (38)" e "Tests 370 passed (370)", os
da base (a F3 não acrescenta caso de tela); o date. Outro número é divergência.

- [ ] **Passo F3.4: a integração inteira (a F3 toca a fila)**

Uma rodada só, com o container de pé. Se o bloco for para segundo plano, ele não roda de novo: espere o aviso de
término e mande a saída inteira.

```bash
set -o pipefail
S="C:/Users/Usuario/AppData/Local/Temp/claude/s/686132303840/scratchpad"
L="$S/carrossel-linkedin"; E="$S/lx"; RAMO=linkedin-no-gerador
cd "$E" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
test -e .env.local && test ! -s .env.local || { echo "o .env.local não está vazio: pare"; exit 1; }
docker ps --filter name=^metodochat-banco-de-teste$ --filter health=healthy --format '{{.Names}} | {{.Status}} | {{.Ports}}' | grep -F '127.0.0.1:5434->5432/tcp' || { echo "o banco de teste não está de pé e saudável no 127.0.0.1:5434: pare"; exit 1; }
U="postgresql://postgres:postgres@127.0.0.1:5434/metodochat_testes"
case "$U" in "postgresql://postgres:postgres@127.0.0.1:5434/"*) echo "a integração vai ao 127.0.0.1:5434";; *) echo "a URL não é a do container: pare"; exit 1;; esac
echo "arquivos de integração: $(ls testes-integracao/*.integracao.ts | wc -l)"
DATABASE_URL_TESTES="$U" npm run test:integracao > "$L/exec-f3-integracao.log" 2>&1; echo "integração: $?"
sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f3-integracao.log" | grep -E "rede-global\]|^\s*(Test Files|Tests|Duration)\s|FAIL|×"
date -u '+%d/%m/%Y %H:%M:%SZ'
```

Esperado: "nenhuma variável com URL de banco"; a linha do container; "a integração vai ao 127.0.0.1:5434"; "arquivos de
integração: 85"; "integração: 0"; as três linhas do "[rede-global]" (o ALVO de TESTE, e "nenhum schema teste_tmp_*"
antes e depois da rodada); "Test Files 85 passed (85)" e "Tests 1071 passed | 8 skipped (1079)" (a escolha 7, como no
ensaio); a linha "Duration", perto dos 356 s do ensaio; nenhum FAIL nem ×; o date. Se cair qualquer caso, inclusive o
da 012 em `migracao-dos-dados-legados` (COMECE-AQUI.md:121), ou se um caso estourar o prazo, pare e mande a saída
antes de rodar de novo (o 743); o banco fica de pé até a auditoria ler.

- [ ] **Passo F3.5: o commit (um comando à parte)**

```bash
set -o pipefail
cd "C:/Users/Usuario/AppData/Local/Temp/claude/s/686132303840/scratchpad/lx" || exit 1
test "$(git branch --show-current)" = linkedin-no-gerador && git add lib/bonus/publicar-repositorio.ts lib/bonus/publicar-processo.ts app/bonus/publicar-actions.ts tests/linkedin-token-fora-do-cliente.test.ts testes-integracao/bonus-publicar-linkedin.integracao.ts && git commit -q -m "O publicar do gerador põe o post do LinkedIn na fila junto com o do Instagram, com a caixinha conferida de novo no servidor" -m "A linha do LinkedIn entra antes da do Instagram, com cópias próprias dos slides e a chave pelos caminhos do Instagram, e o id dela fica no carrossel, para a trava e o estado no cartão. Se o Instagram não entra, a linha do LinkedIn é desfeita enquanto ainda espera. No agora, o clique só arma o tique da linha do LinkedIn. Sem a caixinha marcada, o publicar é o de antes." && git log -1 --format='%h %s' && test "$(git show HEAD | git patch-id --stable | cut -c1-40)" = c25ae0595d85df7a308c1cf3793a57dfd27e6b6c && echo "patch-id igual ao do ensaio (F3, c25ae059…)" && git diff --quiet 2dda416ff58cadb602a48eb10d89b39ad6b96760 HEAD -- . ':(exclude)docs/plans/2026-12-14-linkedin-no-carrossel-do-gerador.md' && echo "bytes iguais aos do ensaio, fora o plano (F3, 2dda416…)" && git show --stat --format= HEAD | tail -1 && date -u '+%d/%m/%Y %H:%M:%SZ' || { echo "o commit da F3 falhou: pare"; exit 1; }
```

Esperado: o commit; "patch-id igual ao do ensaio (F3, c25ae059…)"; "bytes iguais aos do ensaio, fora o plano (F3,
2dda416…)"; "5 files changed, 935 insertions(+), 15 deletions(-)"; o date.

- [ ] **Passo F3.6: parar o banco de teste, pela mesma pasta**

```bash
set -o pipefail
S="C:/Users/Usuario/AppData/Local/Temp/claude/s/686132303840/scratchpad"
E="$S/lx"
cd "$E" || exit 1
docker ps --filter name=^metodochat-banco-de-teste$ --format '{{.Names}} | {{.Status}} | projeto={{.Label "com.docker.compose.project"}}' | grep -F 'projeto=lx' || { echo "o container de pé não é o do projeto lx: pare"; exit 1; }
npm run banco:teste:parar; echo "banco:teste:parar: $?"
docker ps -a --filter name=^metodochat-banco-de-teste$ --format '{{.Names}} | {{.Status}}'; echo "(acima: o que sobrou com o nome; vazio = nada)"
git status --porcelain -uall; echo "(status acima; vazio = limpo)"
date -u '+%d/%m/%Y %H:%M:%SZ'
```

Esperado: a linha do container de pé, com `projeto=lx`; a saída do `docker compose down -v` (o container e a rede
`lx_default` removidos; nenhum volume, porque o dado fica em `tmpfs`, `docker-compose.yml:46-47`);
"banco:teste:parar: 0"; nada com o nome depois ("(acima: …)" sozinho); "(status acima; …)" sozinho; o date. O Docker
Desktop fica aberto: fechá-lo é do Victor.

---

## F4: a tela

**Arquivos:** o teste primeiro (`testes-dom/bonus-card-publicar-linkedin.dom.tsx`, novo, no molde de
`testes-dom/bonus-card-publicar.dom.tsx`); depois o código, na pasta `app/bonus/[id]/carrossel/[cid]/`:
`publicacao-na-tela.ts`, `revisao.tsx`, `card-publicar.tsx` e `imagem-no-navegador.ts`. A F4 não toca a fila nem o
banco: sem Docker, e a integração não roda aqui (ela roda inteira no fim, as restrições).

**O que a F4 prova.**
- Sem `publicacao.linkedin` (a conta sem o LinkedIn gravado), o cartão é o de antes: nem o grupo "Redes", e o botão
  diz "Publicar". Os casos de tela de hoje, sem o campo (`testes-dom/bonus-card-publicar.dom.tsx` e os outros quatro
  de `testes-dom/` que leem o `publicacao-na-tela.ts` ou o `imagem-no-navegador.ts`), não mudam, e são a prova.
- Com ele, o grupo "Redes": o "Instagram" marcado e travado; a caixinha "LinkedIn" desmarcada, com o perfil embaixo,
  ou desligada, com o motivo embaixo (a palavra-chave, sem conexão, a conexão vencida e a trava do post que já saiu);
  e o botão "Publicar no Instagram".
- Marcada: a nota do PDF só no carrossel (o post de um slide vai como imagem); o campo "Texto para o LinkedIn
  (opcional)" com a nota da legenda; o contador, que conta a legenda com o campo vazio e o texto do campo quando ele
  tem texto; e o botão "Publicar no Instagram e no LinkedIn", ou "Agendar no Instagram e no LinkedIn".
- O texto acima de 3.000 fica com a frase do `texto_longo` e trava o botão; encurtado, destrava.
- O pedido leva `linkedin: { texto }`, com o texto do campo como foi escrito, só com a caixinha marcada. Sem marcar,
  desmarcada de novo ou desligada, o pedido é o de hoje, sem o campo (`testes-dom/bonus-card-publicar.dom.tsx:90`).
- Depois do clique que deu certo, a caixinha volta desmarcada e o campo sai (o 736).
- O estado do LinkedIn fica embaixo do do Instagram, com o link "Ver o post do LinkedIn no /publicar"; o post que
  sumiu da fila aparece sem link; sem post do LinkedIn, nenhuma frase do estado dele (o 735: nenhuma frase que comece
  por "No LinkedIn,").

**As escolhas da F4:**
1. **A página monta o LinkedIn junto com as imagens,** no mesmo `Promise.all` do `ultimasDoCarrossel` e do
   `imagensNasUltimas24h`, pelo `linkedinDoCarrossel` da F3 (`lib/bonus/publicar-processo.ts:544`), que lê a conexão
   só pelo resumo e devolve `null` sem a conta gravada. A `revisao.tsx` é do servidor; o cartão, de cliente, recebe
   tudo decidido.
2. **O cartão só importa o que o navegador pode ler:** as frases e as contas de `lib/linkedin-publicacao.ts` e de
   `lib/redes-do-post.ts`, as mesmas do `app/publicar/enviador.tsx` (:62 e :76). Nenhum dos dois importa a conexão, e
   o primeiro caso de `tests/linkedin-token-fora-do-cliente.test.ts` prova isso a cada rodada dos puros.
3. **O LinkedIn marcado de fato** é a caixinha ligada E marcada: a desligada nunca conta, nem se a página recarregar
   com ela desligada depois de marcada.
4. **O texto conta pelas mesmas funções do servidor:** `textoQueVaiAoLinkedin` (`lib/redes-do-post.ts:98`) e
   `problemaDoTextoDoLinkedin` (`lib/linkedin-publicacao.ts:160`). Só o "longo" trava o botão. O vazio, com a legenda
   vazia, é a recusa do servidor no clique (a F3).
5. **O pedido leva o texto do campo cru,** e o servidor o apara (a F3).
6. **O "Instagram" é uma caixinha marcada e travada** (a caixa "Redes": "Instagram sempre"): ela só mostra.
7. **O botão diz as redes desde que o grupo aparece** (`textoDoBotaoDePublicar`, `lib/redes-do-post.ts:193`, o mesmo
   de Publicações): "Publicar no Instagram" com o LinkedIn desmarcado. Sem o grupo, "Publicar", como hoje.
8. **O link do post do LinkedIn** diz "Ver o post do LinkedIn no /publicar", para não repetir o "Ver no /publicar"
   do Instagram, que fica na tela ao mesmo tempo.
9. **Depois do "ok", a caixinha e o campo voltam ao começo** (o 736), antes do `router.refresh()`. Sem isso, se a
   caixinha ligasse de novo sem a página remontar (o post do LinkedIn que falhou, com o Instagram livre), ela
   apareceria marcada e com o texto do clique de antes.

### O teste (primeiro)

Os nomes são inventados. O que a página manda sai das regras de verdade (`linkedinNaTela`, a F1); as actions e o
roteador são falsos.

<!-- bloco: teste-card-publicar-linkedin -->
```tsx
import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import CardPublicar from "@/app/bonus/[id]/carrossel/[cid]/card-publicar";
import type { PublicacaoNaTela } from "@/app/bonus/[id]/carrossel/[cid]/publicacao-na-tela";
import { linkedinNaTela, type EstadoNoLinkedin } from "@/lib/bonus/publicar-linkedin";
import type { SlidesCortados } from "@/lib/bonus/publicar-cabimento";
import {
  FRASE_DO_LINKEDIN_COM_PALAVRA,
  FRASE_DO_LINKEDIN_QUE_JA_SAIU,
  textoDoEstadoNoLinkedin,
  textoDoPerfilNoLinkedin,
  type AvisoDaPublicacao,
} from "@/lib/bonus/publicar-textos";
import {
  disponibilidadeDoLinkedin,
  NOTA_DO_CARROSSEL_NO_LINKEDIN,
  NOTA_DO_CONTADOR_DO_LINKEDIN,
  tamanhoDoTextoNoLinkedin,
  textoDaRecusaNoLinkedin,
} from "@/lib/linkedin-publicacao";
import { NOTA_DA_LEGENDA_NO_LINKEDIN } from "@/lib/redes-do-post";

// O LINKEDIN NO CARTÃO PUBLICAR (docs/specs/2026-12-14-linkedin-no-carrossel-do-gerador.md, "O cartão Publicar"): o
// grupo "Redes", com o "Instagram" marcado e travado e a caixinha "LinkedIn", ligada ou desligada com o motivo; com
// ela marcada, a nota do carrossel, o "Texto para o LinkedIn" com o contador, e o botão que diz as redes; o pedido com o
// LinkedIn só quando ela está marcada; e o estado das duas redes. O que a página manda sai das regras de verdade
// (`linkedinNaTela`); as actions e o roteador são falsos. Os nomes são inventados.

const refresh = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));

const CARROSSEL = "1a2b3c4d-5e6f-4a1b-8c2d-3e4f5a6b7c8d";
const CAMINHO = `/carrosseis/${CARROSSEL}`;
const FILA_DO_LINKEDIN = "2b3c4d5e-6f7a-4b2c-9d3e-4f5a6b7c8d9e";
const TODAS = {
  1: { url: "u1", versao: "t1", jeito: "slide" as const },
  2: { url: "u2", versao: "t2", jeito: "slide" as const },
  3: { url: "u3", versao: "t3", jeito: "slide" as const },
};
const NADA_CORTADO: SlidesCortados = { slides: [], soTextoResolve: [] };
const LEGENDA = "Três jeitos de trazer o cliente de volta.";
const NOME = "Dra. Ana Souza";
const CONECTADO = { nome: NOME, expira_em: new Date(Date.now() + 30 * 86_400_000) };
const FUSO = String(new Date().getTimezoneOffset());

beforeEach(() => {
  refresh.mockReset();
});

/** O LinkedIn que a página manda, pelas regras de verdade: sem palavra, conectado e sem post, salvo o que se pedir. */
function linkedin(p: Partial<Parameters<typeof linkedinNaTela>[0]> = {}) {
  return linkedinNaTela({ palavra: null, total: 3, legenda: LEGENDA, conexao: CONECTADO, estados: [], agora: new Date(), ...p });
}

function renderizar(p: Partial<PublicacaoNaTela> = {}, extra: { total?: number; respostas?: AvisoDaPublicacao[] } = {}) {
  const pedidos: unknown[] = [];
  const respostas = extra.respostas ?? [];
  const total = extra.total ?? 3;
  const imagens = Object.fromEntries(Object.entries(TODAS).slice(0, total));
  const completa: PublicacaoNaTela = {
    acaoDaAssinatura: async () => ({ ok: false, texto: "não devia assinar" }),
    acaoDaImagem: async () => ({ tom: "erro", texto: "não devia guardar", em: 1 }),
    acaoDaPublicacao: async (pedido: unknown) => {
      pedidos.push(pedido);
      return respostas.shift() ?? { tom: "ok", texto: "Na fila do /publicar.", em: 1 };
    },
    imagens,
    versoesDoTexto: ["t1", "t2", "t3"].slice(0, total),
    travado: null,
    origem: "gravada",
    arroba: "clinica.inventada",
    estado: { texto: null, tom: null, filaId: null, livre: true },
    avisoDoCalendario: null,
    ...p,
  };
  render(
    <CardPublicar
      publicacao={completa}
      caminho={CAMINHO}
      carrosselId={CARROSSEL}
      total={total}
      soTexto={[]}
      imagens={imagens}
      versoesDaMiniatura={["a1", "b1", "c1"].slice(0, total)}
      slidesNaoSalvos={[]}
      legendaNaoSalva={false}
      cortados={NADA_CORTADO}
    />
  );
  return pedidos;
}

const caixinha = (rede: "Instagram" | "LinkedIn") => screen.getByLabelText(rede) as HTMLInputElement;
const botao = () => screen.getByRole("button") as HTMLButtonElement;
const campo = () => screen.queryByLabelText("Texto para o LinkedIn (opcional)") as HTMLTextAreaElement | null;
const clicar = async () => {
  await act(async () => {
    fireEvent.click(botao());
  });
};

describe("sem o LinkedIn na página, o cartão é o de antes", () => {
  it("nem o grupo Redes nem a caixinha, e o botão diz só Publicar", () => {
    renderizar();
    expect(screen.queryByText("Redes")).toBeNull();
    expect(screen.queryByLabelText("LinkedIn")).toBeNull();
    expect(botao().textContent).toBe("Publicar");
  });
});

describe("a caixinha ligada", () => {
  it("o Instagram marcado e travado; o LinkedIn desmarcado, com o perfil embaixo; sem a nota nem o campo", () => {
    renderizar({ linkedin: linkedin() });
    expect(screen.getByText("Redes")).toBeTruthy();
    expect(caixinha("Instagram").checked).toBe(true);
    expect(caixinha("Instagram").disabled).toBe(true);
    expect(caixinha("LinkedIn").checked).toBe(false);
    expect(caixinha("LinkedIn").disabled).toBe(false);
    expect(screen.getByText(textoDoPerfilNoLinkedin(NOME))).toBeTruthy();
    expect(screen.queryByText(NOTA_DO_CARROSSEL_NO_LINKEDIN)).toBeNull();
    expect(campo()).toBeNull();
    expect(botao().textContent).toBe("Publicar no Instagram");
  });

  it("sem marcar, o pedido é o de antes, sem o campo do LinkedIn", async () => {
    const pedidos = renderizar({ linkedin: linkedin() });
    await clicar();
    expect(pedidos).toEqual([{ id: CARROSSEL, quando: "agora", dataHora: "", fuso: FUSO, artes: [] }]);
  });

  it("marcada no carrossel: a nota do PDF, o campo com a nota da legenda, o contador da legenda e o botão das duas redes", () => {
    renderizar({ linkedin: linkedin() });
    fireEvent.click(caixinha("LinkedIn"));
    expect(caixinha("LinkedIn").checked).toBe(true);
    expect(screen.getByText(NOTA_DO_CARROSSEL_NO_LINKEDIN)).toBeTruthy();
    expect(campo()?.value).toBe("");
    expect(screen.getByText(NOTA_DA_LEGENDA_NO_LINKEDIN)).toBeTruthy();
    expect(screen.getByText(NOTA_DO_CONTADOR_DO_LINKEDIN)).toBeTruthy();
    expect(screen.getByText(`${tamanhoDoTextoNoLinkedin(LEGENDA)}/3000`)).toBeTruthy();
    expect(botao().textContent).toBe("Publicar no Instagram e no LinkedIn");
  });

  it("o campo vazio manda o texto vazio, e o servidor leva a legenda", async () => {
    const pedidos = renderizar({ linkedin: linkedin() }, { respostas: [{ tom: "ok", texto: "Na fila nas duas redes.", em: 2 }] });
    fireEvent.click(caixinha("LinkedIn"));
    await clicar();
    expect(pedidos).toEqual([{ id: CARROSSEL, quando: "agora", dataHora: "", fuso: FUSO, artes: [], linkedin: { texto: "" } }]);
    expect(screen.getByText("Na fila nas duas redes.")).toBeTruthy();
    expect(refresh).toHaveBeenCalledTimes(1);
    expect(caixinha("LinkedIn").checked).toBe(false);
    expect(campo()).toBeNull();
  });

  it("o texto próprio vai como foi escrito, e o contador passa a contá-lo", async () => {
    const pedidos = renderizar({ linkedin: linkedin() });
    fireEvent.click(caixinha("LinkedIn"));
    fireEvent.change(campo()!, { target: { value: "  Um texto só do LinkedIn #clientes  " } });
    expect(screen.getByText(`${tamanhoDoTextoNoLinkedin("Um texto só do LinkedIn #clientes")}/3000`)).toBeTruthy();
    await clicar();
    expect(pedidos).toEqual([
      { id: CARROSSEL, quando: "agora", dataHora: "", fuso: FUSO, artes: [], linkedin: { texto: "  Um texto só do LinkedIn #clientes  " } },
    ]);
  });

  it("agendar com o LinkedIn: o botão diz Agendar nas duas redes, e o pedido leva a hora e o LinkedIn", async () => {
    const pedidos = renderizar({ linkedin: linkedin() });
    fireEvent.click(caixinha("LinkedIn"));
    fireEvent.click(screen.getByLabelText("Agendar"));
    fireEvent.change(screen.getByLabelText("Data e hora"), { target: { value: "2026-12-20T18:00" } });
    expect(botao().textContent).toBe("Agendar no Instagram e no LinkedIn");
    await clicar();
    expect(pedidos).toEqual([
      { id: CARROSSEL, quando: "depois", dataHora: "2026-12-20T18:00", fuso: FUSO, artes: [], linkedin: { texto: "" } },
    ]);
  });

  it("desmarcar tira a nota e o campo, e o pedido volta a ser o de antes", async () => {
    const pedidos = renderizar({ linkedin: linkedin() });
    fireEvent.click(caixinha("LinkedIn"));
    fireEvent.change(campo()!, { target: { value: "Um texto que não vai." } });
    fireEvent.click(caixinha("LinkedIn"));
    expect(screen.queryByText(NOTA_DO_CARROSSEL_NO_LINKEDIN)).toBeNull();
    expect(campo()).toBeNull();
    expect(botao().textContent).toBe("Publicar no Instagram");
    await clicar();
    expect(pedidos).toEqual([{ id: CARROSSEL, quando: "agora", dataHora: "", fuso: FUSO, artes: [] }]);
  });

  it("o texto acima do limite fica vermelho e trava o botão; encurtado, destrava", () => {
    renderizar({ linkedin: linkedin() });
    fireEvent.click(caixinha("LinkedIn"));
    fireEvent.change(campo()!, { target: { value: "a".repeat(3001) } });
    expect(screen.getByText(textoDaRecusaNoLinkedin("texto_longo"))).toBeTruthy();
    expect(screen.getByText("3001/3000")).toBeTruthy();
    expect(botao().disabled).toBe(true);
    fireEvent.change(campo()!, { target: { value: "a".repeat(3000) } });
    expect(screen.queryByText(textoDaRecusaNoLinkedin("texto_longo"))).toBeNull();
    expect(botao().disabled).toBe(false);
  });

  it("o post de um slide vai como imagem: marcado, sem a nota do PDF", () => {
    renderizar({ linkedin: linkedin({ total: 1 }) }, { total: 1 });
    fireEvent.click(caixinha("LinkedIn"));
    expect(screen.queryByText(NOTA_DO_CARROSSEL_NO_LINKEDIN)).toBeNull();
    expect(campo()).toBeTruthy();
    expect(botao().textContent).toBe("Publicar no Instagram e no LinkedIn");
  });
});

describe("a caixinha desligada, com o motivo embaixo", () => {
  const VENCIDA = { nome: NOME, expira_em: new Date(Date.now() - 86_400_000) };
  const motivo = (d: ReturnType<typeof disponibilidadeDoLinkedin>) => (d.disponivel ? "" : d.motivo);
  const CASOS: [string, Partial<Parameters<typeof linkedinNaTela>[0]>, string][] = [
    ["com palavra-chave", { palavra: "SUMIDO" }, FRASE_DO_LINKEDIN_COM_PALAVRA],
    ["sem LinkedIn conectado", { conexao: null }, motivo(disponibilidadeDoLinkedin(null, Date.now()))],
    ["com a conexão vencida", { conexao: VENCIDA }, motivo(disponibilidadeDoLinkedin(VENCIDA, Date.now()))],
  ];

  it.each(CASOS)("%s: travada, com a frase, e o clique não manda o LinkedIn", async (_nome, p, frase) => {
    expect(frase).not.toBe("");
    const pedidos = renderizar({ linkedin: linkedin(p) });
    expect(caixinha("LinkedIn").disabled).toBe(true);
    expect(caixinha("LinkedIn").checked).toBe(false);
    expect(screen.getByText(frase)).toBeTruthy();
    expect(screen.queryByText(textoDoPerfilNoLinkedin(NOME))).toBeNull();
    fireEvent.click(caixinha("LinkedIn"));
    expect(campo()).toBeNull();
    expect(botao().textContent).toBe("Publicar no Instagram");
    await clicar();
    expect(pedidos).toEqual([{ id: CARROSSEL, quando: "agora", dataHora: "", fuso: FUSO, artes: [] }]);
  });

  it("travada pelo post que já saiu: a frase da trava, e o estado do post do LinkedIn em cima", () => {
    const publicado: EstadoNoLinkedin = { tipo: "publicado", em: new Date("2026-12-14T15:00:00Z"), filaId: FILA_DO_LINKEDIN };
    renderizar({
      estado: { texto: "Não publicou: a Meta recusou. Dá para publicar de novo.", tom: "erro", filaId: "f1", livre: true },
      linkedin: linkedin({ estados: [publicado] }),
    });
    expect(caixinha("LinkedIn").disabled).toBe(true);
    expect(screen.getByText(FRASE_DO_LINKEDIN_QUE_JA_SAIU)).toBeTruthy();
    expect(screen.getByText(textoDoEstadoNoLinkedin(publicado))).toBeTruthy();
    expect(botao().disabled).toBe(false);
  });
});

describe("o estado das duas redes, depois do clique", () => {
  it("cada rede com o seu estado e o seu post no /publicar, sem o botão", () => {
    const agendado: EstadoNoLinkedin = { tipo: "agendado", quando: new Date("2026-12-20T21:00:00Z"), filaId: FILA_DO_LINKEDIN };
    renderizar({
      estado: { texto: "Agendado para 20/12/2026, 18:00 (horário de Brasília).", tom: "ok", filaId: "f1", livre: false },
      linkedin: linkedin({ estados: [agendado] }),
    });
    expect(screen.getByText("Agendado para 20/12/2026, 18:00 (horário de Brasília).")).toBeTruthy();
    expect(screen.getByText(textoDoEstadoNoLinkedin(agendado))).toBeTruthy();
    expect(screen.getByRole("link", { name: "Ver no /publicar" }).getAttribute("href")).toBe("/publicar/post/f1");
    expect(screen.getByRole("link", { name: "Ver o post do LinkedIn no /publicar" }).getAttribute("href")).toBe(
      `/publicar/post/${FILA_DO_LINKEDIN}`
    );
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.queryByLabelText("LinkedIn")).toBeNull();
  });

  it("o post do LinkedIn que sumiu da fila: o estado, sem o link", () => {
    renderizar({
      estado: { texto: "Agendado para 20/12/2026, 18:00 (horário de Brasília).", tom: "ok", filaId: "f1", livre: false },
      linkedin: linkedin({ estados: [{ tipo: "sumido" }] }),
    });
    expect(screen.getByText(textoDoEstadoNoLinkedin({ tipo: "sumido" }))).toBeTruthy();
    expect(screen.queryByRole("link", { name: "Ver o post do LinkedIn no /publicar" })).toBeNull();
  });

  it("sem post do LinkedIn, nenhum estado dele", () => {
    renderizar({
      estado: { texto: "Agendado para 20/12/2026, 18:00 (horário de Brasília).", tom: "ok", filaId: "f1", livre: false },
      linkedin: linkedin(),
    });
    expect(screen.queryByText(/^No LinkedIn,/)).toBeNull();
    expect(screen.queryByRole("link", { name: "Ver o post do LinkedIn no /publicar" })).toBeNull();
  });
});
```

### O código

**`app/bonus/[id]/carrossel/[cid]/publicacao-na-tela.ts`:** o tipo do LinkedIn e o campo.

<!-- bloco: tela-import-hoje -->
```ts
import type { JeitoDaImagem } from "@/lib/bonus/publicar-regras";
```

<!-- bloco: tela-import-novo -->
```ts
import type { LinkedinNaTela } from "@/lib/bonus/publicar-linkedin";
import type { JeitoDaImagem } from "@/lib/bonus/publicar-regras";
```

<!-- bloco: tela-campo-hoje -->
```ts
  /** O criador de imagem (Etapa 6). */
  imagemGerada?: ImagemGeradaNaTela;
};
```

<!-- bloco: tela-campo-novo -->
```ts
  /** O criador de imagem (Etapa 6). */
  imagemGerada?: ImagemGeradaNaTela;
  /**
   * O LINKEDIN NO CARTÃO (docs/specs/2026-12-14-linkedin-no-carrossel-do-gerador.md): a caixinha, a forma, a legenda e
   * o estado do último post, decididos no servidor (`linkedinDoCarrossel`). Sem ele, o cartão é o de antes, só com o
   * Instagram.
   */
  linkedin?: LinkedinNaTela | null;
};
```

**`app/bonus/[id]/carrossel/[cid]/revisao.tsx`:** o import, o parágrafo do comentário, o `linkedinDoCarrossel` no
`Promise.all` e o campo.

<!-- bloco: revisao-import-hoje -->
```tsx
import { capaDaArte, fotosDaArte, imagensDaArte, jeitoDoCaminho, versaoDoTextoDoSlide } from "@/lib/bonus/publicar-regras";
```

<!-- bloco: revisao-import-novo -->
```tsx
import { linkedinDoCarrossel } from "@/lib/bonus/publicar-processo";
import { capaDaArte, fotosDaArte, imagensDaArte, jeitoDoCaminho, versaoDoTextoDoSlide } from "@/lib/bonus/publicar-regras";
```

<!-- bloco: revisao-doc-hoje -->
```tsx
 * slides com uma geração em andamento, lidos de `imagens_geradas` pelo relógio do banco.
 */
```

<!-- bloco: revisao-doc-novo -->
```tsx
 * slides com uma geração em andamento, lidos de `imagens_geradas` pelo relógio do banco.
 *
 * O LINKEDIN (docs/specs/2026-12-14-linkedin-no-carrossel-do-gerador.md) também: a caixinha, a forma, a legenda e o
 * estado do último post, pelo `linkedinDoCarrossel`, que lê a conexão só pelo resumo. Sem a conta gravada, nada.
 */
```

<!-- bloco: revisao-promise-hoje -->
```tsx
  const [{ agora, linhas: geradas }, hojeDeImagens] = await Promise.all([ultimasDoCarrossel(carrossel.id), imagensNasUltimas24h()]);
```

<!-- bloco: revisao-promise-novo -->
```tsx
  const [{ agora, linhas: geradas }, hojeDeImagens, linkedin] = await Promise.all([
    ultimasDoCarrossel(carrossel.id),
    imagensNasUltimas24h(),
    linkedinDoCarrossel(carrossel),
  ]);
```

<!-- bloco: revisao-campo-hoje -->
```tsx
        .map((l) => l.numero),
    },
  };
```

<!-- bloco: revisao-campo-novo -->
```tsx
        .map((l) => l.numero),
    },
    linkedin,
  };
```

**`app/bonus/[id]/carrossel/[cid]/card-publicar.tsx`:** os imports; o parágrafo do comentário; o estado da caixinha
e do campo, o texto que conta e a trava do texto longo; o LinkedIn no pedido, e a volta da caixinha e do campo ao
começo depois do "ok" (o 736); o estado do LinkedIn embaixo do do Instagram; o grupo "Redes" e o campo; e o botão.

<!-- bloco: card-import-hoje -->
```tsx
import { alertError, alertOk, alertWarn, btnPrimary, card, hint, input, link } from "@/app/ui";
import type { SlidesCortados } from "@/lib/bonus/publicar-cabimento";
import { artesParaPublicar, faltasParaPublicar } from "@/lib/bonus/publicar-estado";
import { textoDaFalta, type AvisoDaPublicacao } from "@/lib/bonus/publicar-textos";
import type { TomDoQuadro } from "@/lib/bonus/textos";
import { publicarDaTela } from "./imagem-no-navegador";
```

<!-- bloco: card-import-novo -->
```tsx
import { alertError, alertOk, alertWarn, btnPrimary, card, fieldError, hint, input, label, link, muted, numero } from "@/app/ui";
import type { SlidesCortados } from "@/lib/bonus/publicar-cabimento";
import { artesParaPublicar, faltasParaPublicar } from "@/lib/bonus/publicar-estado";
import { textoDaFalta, textoDoPerfilNoLinkedin, type AvisoDaPublicacao } from "@/lib/bonus/publicar-textos";
import type { TomDoQuadro } from "@/lib/bonus/textos";
import {
  LIMITE_DO_TEXTO_DO_LINKEDIN,
  NOTA_DO_CARROSSEL_NO_LINKEDIN,
  NOTA_DO_CONTADOR_DO_LINKEDIN,
  problemaDoTextoDoLinkedin,
  tamanhoDoTextoNoLinkedin,
  textoDaRecusaNoLinkedin,
} from "@/lib/linkedin-publicacao";
import { NOTA_DA_LEGENDA_NO_LINKEDIN, textoDoBotaoDePublicar, textoQueVaiAoLinkedin } from "@/lib/redes-do-post";
import { publicarDaTela } from "./imagem-no-navegador";
```

<!-- bloco: card-doc-hoje -->
```tsx
// post é novo, e ninguém liga a automação da palavra nele sozinho. A página decide quando ele aparece.
const QUADRO: Record<TomDoQuadro, string> = { ok: alertOk, atencao: alertWarn, erro: alertError };
```

<!-- bloco: card-doc-novo -->
```tsx
// post é novo, e ninguém liga a automação da palavra nele sozinho. A página decide quando ele aparece.
//
// O LINKEDIN (docs/specs/2026-12-14-linkedin-no-carrossel-do-gerador.md), só quando a página o manda
// (`publicacao.linkedin`): o grupo "Redes", com o "Instagram" marcado e travado (a caixa "Redes": ele sai sempre) e
// a caixinha "LinkedIn", que liga pelo que o servidor decidiu e, desligada, diz o motivo. Marcada, a nota do
// carrossel, o "Texto para o LinkedIn" (opcional) com o contador, e o botão que diz as redes, como em Publicações. O
// texto longo trava o botão; o vazio, o servidor recusa no clique. O estado do post do LinkedIn fica embaixo do do
// Instagram, e nunca no lugar dele.
const QUADRO: Record<TomDoQuadro, string> = { ok: alertOk, atencao: alertWarn, erro: alertError };
```

<!-- bloco: card-estado-hoje -->
```tsx
  const [pendente, iniciar] = useTransition();
  const { estado } = publicacao;
  const faltas = faltasParaPublicar({ total, soTexto, imagens, capa, origem: publicacao.origem, slidesNaoSalvos, legendaNaoSalva, cortados });
  const travado = pendente || faltas.length > 0 || (quando === "depois" && !dataHora);
```

<!-- bloco: card-estado-novo -->
```tsx
  const [pendente, iniciar] = useTransition();
  const [noLinkedin, setNoLinkedin] = useState(false);
  const [textoProprio, setTextoProprio] = useState("");
  const { estado, linkedin } = publicacao;
  const faltas = faltasParaPublicar({ total, soTexto, imagens, capa, origem: publicacao.origem, slidesNaoSalvos, legendaNaoSalva, cortados });
  // O LINKEDIN MARCADO DE FATO: só com a caixinha ligada. A desligada nunca conta como marcada, mesmo que tenha sido
  // marcada antes de a página recarregar com ela desligada.
  const linkedinMarcado = linkedin && linkedin.caixinha.ligada && noLinkedin ? linkedin : null;
  // O texto conta como o LinkedIn conta, pela mesma função do servidor (o achado 212): o campo, ou a legenda salva.
  const textoDoLinkedin = linkedinMarcado ? textoQueVaiAoLinkedin({ legenda: linkedinMarcado.legenda, textoProprio }) : "";
  const textoLongoNoLinkedin = linkedinMarcado !== null && problemaDoTextoDoLinkedin(textoDoLinkedin, linkedinMarcado.forma) === "longo";
  const travado = pendente || faltas.length > 0 || (quando === "depois" && !dataHora) || textoLongoNoLinkedin;
```

<!-- bloco: card-pedido-hoje -->
```tsx
        assinar: publicacao.acaoDaAssinatura,
        publicar: publicacao.acaoDaPublicacao,
      });
      setAviso(r);
      if (r.tom === "ok") router.refresh();
```

<!-- bloco: card-pedido-novo -->
```tsx
        assinar: publicacao.acaoDaAssinatura,
        publicar: publicacao.acaoDaPublicacao,
        linkedin: linkedinMarcado ? { texto: textoProprio } : null,
      });
      setAviso(r);
      if (r.tom === "ok") {
        // A caixinha e o campo voltam ao começo (o achado 736): se ela ligar de novo sem a página remontar (o post do
        // LinkedIn que falhou, com o Instagram livre), ela não aparece marcada, nem com o texto do clique de antes.
        setNoLinkedin(false);
        setTextoProprio("");
        router.refresh();
      }
```

<!-- bloco: card-links-hoje -->
```tsx
        </a>
      )}
      {publicacao.avisoDoCalendario && <p className={hint}>{publicacao.avisoDoCalendario}</p>}
```

<!-- bloco: card-links-novo -->
```tsx
        </a>
      )}
      {linkedin?.estado && (
        <>
          <p className={QUADRO[linkedin.estado.tom]}>{linkedin.estado.texto}</p>
          {linkedin.estado.filaId && (
            <a href={`/publicar/post/${linkedin.estado.filaId}`} className={link}>
              Ver o post do LinkedIn no /publicar
            </a>
          )}
        </>
      )}
      {publicacao.avisoDoCalendario && <p className={hint}>{publicacao.avisoDoCalendario}</p>}
```

<!-- bloco: card-redes-hoje -->
```tsx
          )}
          <fieldset className="flex flex-wrap items-center gap-4 text-sm">
```

<!-- bloco: card-redes-novo -->
```tsx
          )}
          {linkedin && (
            <fieldset className="space-y-2">
              <legend className={label}>Redes</legend>
              <div className="flex flex-wrap gap-4 text-sm">
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked readOnly disabled />
                  Instagram
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={linkedinMarcado !== null}
                    disabled={pendente || !linkedin.caixinha.ligada}
                    onChange={(e) => setNoLinkedin(e.target.checked)}
                  />
                  LinkedIn
                </label>
              </div>
              <p className={hint}>
                {linkedin.caixinha.ligada ? textoDoPerfilNoLinkedin(linkedin.caixinha.nome) : linkedin.caixinha.motivo}
              </p>
              {linkedinMarcado?.forma === "carrossel" && <p className={hint}>{NOTA_DO_CARROSSEL_NO_LINKEDIN}</p>}
            </fieldset>
          )}
          {linkedinMarcado && (
            <div>
              <label className={label} htmlFor="texto_linkedin">
                Texto para o LinkedIn (opcional)
              </label>
              <p className={hint}>{NOTA_DA_LEGENDA_NO_LINKEDIN}</p>
              <textarea
                id="texto_linkedin"
                rows={4}
                value={textoProprio}
                disabled={pendente}
                onChange={(e) => setTextoProprio(e.target.value)}
                className={input}
                placeholder="Vazio, vai a legenda."
              />
              <div className="mt-1.5 flex items-start justify-between gap-3">
                <p className={textoLongoNoLinkedin ? fieldError : hint}>
                  {textoLongoNoLinkedin ? textoDaRecusaNoLinkedin("texto_longo") : NOTA_DO_CONTADOR_DO_LINKEDIN}
                </p>
                <p className={`shrink-0 text-xs ${numero} ${muted}`}>
                  {tamanhoDoTextoNoLinkedin(textoDoLinkedin)}/{LIMITE_DO_TEXTO_DO_LINKEDIN}
                </p>
              </div>
            </div>
          )}
          <fieldset className="flex flex-wrap items-center gap-4 text-sm">
```

<!-- bloco: card-botao-hoje -->
```tsx
            {pendente ? "Publicando…" : "Publicar"}
```

<!-- bloco: card-botao-novo -->
```tsx
            {pendente
              ? "Publicando…"
              : textoDoBotaoDePublicar({ comRedes: !!linkedin, instagram: true, linkedin: linkedinMarcado !== null, agendar: quando === "depois" })}
```

**`app/bonus/[id]/carrossel/[cid]/imagem-no-navegador.ts`:** o parágrafo do comentário do `publicarDaTela`, o
parâmetro e o campo no pedido.

<!-- bloco: navegador-doc-hoje -->
```ts
 * componente, para o relógio não ser lido durante o desenho da tela.
 */
```

<!-- bloco: navegador-doc-novo -->
```ts
 * componente, para o relógio não ser lido durante o desenho da tela.
 *
 * O LINKEDIN (docs/specs/2026-12-14-linkedin-no-carrossel-do-gerador.md) vai no pedido só com a caixinha marcada, com o
 * texto do campo como está: o servidor confere a caixinha de novo e decide entre ele e a legenda. Sem ele, o pedido é
 * o de antes, sem o campo.
 */
```

<!-- bloco: navegador-param-hoje -->
```ts
  publicar: (pedido: unknown) => Promise<AvisoDaPublicacao>;
}): Promise<AvisoDaPublicacao> {
```

<!-- bloco: navegador-param-novo -->
```ts
  publicar: (pedido: unknown) => Promise<AvisoDaPublicacao>;
  linkedin?: { texto: string } | null;
}): Promise<AvisoDaPublicacao> {
```

<!-- bloco: navegador-pedido-hoje -->
```ts
    artes: artes.artes,
  });
```

<!-- bloco: navegador-pedido-novo -->
```ts
    artes: artes.artes,
    ...(p.linkedin ? { linkedin: { texto: p.linkedin.texto } } : {}),
  });
```

- [ ] **Passo F4.1: o teste, e o vermelho medido com o código ausente**

```bash
set -o pipefail
S="C:/Users/Usuario/AppData/Local/Temp/claude/s/686132303840/scratchpad"
L="$S/carrossel-linkedin"; P="$L/plano.md"; E="$S/lx"; RAMO=linkedin-no-gerador
cd "$E" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
test -z "$(git status --porcelain -uall)" || { echo "a árvore não está limpa: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
node "$L/extrair-bloco.mjs" "$P" teste-card-publicar-linkedin "$E/testes-dom/bonus-card-publicar-linkedin.dom.tsx" || exit 1
npx --no-install vitest run --config vitest.dom.config.ts testes-dom/bonus-card-publicar-linkedin.dom.tsx > "$L/exec-f4-vermelho.log" 2>&1; echo "vitest: $?"
sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f4-vermelho.log" | grep -E "^\s*(Test Files|Tests)\s|^\s*❯ testes-dom/\S+ \(|^\s*×"
date -u '+%d/%m/%Y %H:%M:%SZ'
```

Esperado: "nenhuma variável com URL de banco"; "GRAVADO: …/testes-dom/bonus-card-publicar-linkedin.dom.tsx
(280 linhas, do bloco "teste-card-publicar-linkedin")"; "vitest: 1";
"❯ testes-dom/bonus-card-publicar-linkedin.dom.tsx (17 tests | 14 failed)"; catorze "×"; "Test Files 1 failed (1)" e
"Tests 14 failed | 3 passed (17)"; o date. HIPÓTESE: o arquivo carrega, porque tudo o que ele importa existe desde a
F1 (o campo `linkedin` é só tipo, e o esbuild o tira); o cartão de hoje ignora o `publicacao.linkedin`, e cada caso
cai no primeiro "Redes", caixinha "LinkedIn" ou estado do LinkedIn que não aparece. Os três que passam são os que já
valem hoje: "nem o grupo Redes nem a caixinha, e o botão diz só Publicar", "sem marcar, o pedido é o de antes, sem o
campo do LinkedIn" e "sem post do LinkedIn, nenhum estado dele". Se o vitest recusar o arquivo inteiro ao carregar, ou
outro caso passar, é divergência: a saída vai à auditoria.

- [ ] **Passo F4.2: o código, o verde, o typecheck, o lint, os puros, a varredura e a guarda**

```bash
set -o pipefail
S="C:/Users/Usuario/AppData/Local/Temp/claude/s/686132303840/scratchpad"
L="$S/carrossel-linkedin"; P="$L/plano.md"; E="$S/lx"; RAMO=linkedin-no-gerador
D="app/bonus/[id]/carrossel/[cid]"
cd "$E" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
node "$L/aplicar-trecho.mjs" "$P" "$D/publicacao-na-tela.ts" tela-import-hoje tela-import-novo tela-campo-hoje tela-campo-novo || exit 1
node "$L/aplicar-trecho.mjs" "$P" "$D/revisao.tsx" revisao-import-hoje revisao-import-novo revisao-doc-hoje revisao-doc-novo revisao-promise-hoje revisao-promise-novo revisao-campo-hoje revisao-campo-novo || exit 1
node "$L/aplicar-trecho.mjs" "$P" "$D/card-publicar.tsx" card-import-hoje card-import-novo card-doc-hoje card-doc-novo card-estado-hoje card-estado-novo card-pedido-hoje card-pedido-novo card-links-hoje card-links-novo card-redes-hoje card-redes-novo card-botao-hoje card-botao-novo || exit 1
node "$L/aplicar-trecho.mjs" "$P" "$D/imagem-no-navegador.ts" navegador-doc-hoje navegador-doc-novo navegador-param-hoje navegador-param-novo navegador-pedido-hoje navegador-pedido-novo || exit 1
npx --no-install vitest run --config vitest.dom.config.ts testes-dom/bonus-card-publicar-linkedin.dom.tsx > "$L/exec-f4-verde.log" 2>&1; echo "vitest: $?"
sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f4-verde.log" | grep -E "^\s*(Test Files|Tests)\s|FAIL|×"
npm run typecheck > "$L/exec-f4-tsc.log" 2>&1; echo "typecheck: $?"
npm run lint > "$L/exec-f4-lint.log" 2>&1; echo "lint: $?"; wc -l < "$L/exec-f4-lint.log"
npm test > "$L/exec-f4-puros.log" 2>&1; echo "puros: $?"; sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f4-puros.log" | grep -E "^\s*(Test Files|Tests)\s"
node "$L/varrer-texto.mjs" "$D/publicacao-na-tela.ts" "$D/revisao.tsx" "$D/card-publicar.tsx" "$D/imagem-no-navegador.ts" testes-dom/bonus-card-publicar-linkedin.dom.tsx || exit 1
node "$L/guarda-linkedin.mjs" "$E" f4; echo "guarda: $?"
date -u '+%d/%m/%Y %H:%M:%SZ'
```

Esperado: "nenhuma variável com URL de banco"; "TROCADO: app/bonus/[id]/carrossel/[cid]/publicacao-na-tela.ts
(tela-import-hoje -> tela-import-novo; tela-campo-hoje -> tela-campo-novo; 49 -> 56 linhas,
fim de linha LF)"; "TROCADO: app/bonus/[id]/carrossel/[cid]/revisao.tsx (revisao-import-hoje -> revisao-import-novo;
revisao-doc-hoje -> revisao-doc-novo; revisao-promise-hoje -> revisao-promise-novo; revisao-campo-hoje ->
revisao-campo-novo; 130 -> 139 linhas, fim de linha LF)"; "TROCADO:
app/bonus/[id]/carrossel/[cid]/card-publicar.tsx (card-import-hoje -> card-import-novo; card-doc-hoje ->
card-doc-novo; card-estado-hoje -> card-estado-novo; card-pedido-hoje -> card-pedido-novo; card-links-hoje ->
card-links-novo; card-redes-hoje -> card-redes-novo; card-botao-hoje -> card-botao-novo; 144 ->
236 linhas, fim de linha LF)"; "TROCADO: app/bonus/[id]/carrossel/[cid]/imagem-no-navegador.ts
(navegador-doc-hoje -> navegador-doc-novo; navegador-param-hoje -> navegador-param-novo; navegador-pedido-hoje ->
navegador-pedido-novo; 337 -> 343 linhas, fim de linha LF)"; "vitest: 0", "Test
Files 1 passed (1)" e "Tests 17 passed (17)", nenhum FAIL nem ×; "typecheck: 0"; "lint: 0" e 4 (o registro só com o
cabeçalho do `npm run`); "puros: 0", "Test Files 174 passed (174)" e "Tests 4058 passed (4058)" (os da F3: a F4 não
acrescenta caso puro, e os que leem a página e o cartão pelo texto, como `tests/bonus-capa-paginas.test.ts:92-96` e
`tests/bonus-imagem-paginas.test.ts:102-107`, seguem valendo); "limpo" nos cinco (LF); a guarda com os dezoito
"dentro", o plano ("conferido pelo sha256") e os dezessete da fase f4, cada um com o tamanho da tabela dela (os doze
da F3 e
`app/bonus/[id]/carrossel/[cid]/card-publicar.tsx` `98 6`,
`app/bonus/[id]/carrossel/[cid]/imagem-no-navegador.ts` `6 0`,
`app/bonus/[id]/carrossel/[cid]/publicacao-na-tela.ts` `7 0`,
`app/bonus/[id]/carrossel/[cid]/revisao.tsx` `10 1` e
`testes-dom/bonus-card-publicar-linkedin.dom.tsx` `280 0`), "guarda
(f4): só o previsto" e 0; o date. Um erro de tipo, um aviso do lint ou um caso caído é divergência: a saída vai à
auditoria antes de qualquer conserto.

- [ ] **Passo F4.2b: a suíte de tela inteira (o 614)**

```bash
set -o pipefail
S="C:/Users/Usuario/AppData/Local/Temp/claude/s/686132303840/scratchpad"
L="$S/carrossel-linkedin"; E="$S/lx"; RAMO=linkedin-no-gerador
cd "$E" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
npm run test:dom > "$L/exec-f4-tela.log" 2>&1; echo "tela: $?"
sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f4-tela.log" | grep -E "^\s*(Test Files|Tests)\s"
date -u '+%d/%m/%Y %H:%M:%SZ'
```

Esperado: "nenhuma variável com URL de banco"; "tela: 0"; "Test Files 39 passed (39)" e "Tests 387 passed (387)" (a
base, 38 arquivos e 370 casos, mais o arquivo novo, com 17); o date. Outro número é divergência: um caso de hoje que
caia prova que o cartão sem o LinkedIn mudou.

- [ ] **Passo F4.3: o commit (um comando à parte)**

```bash
set -o pipefail
cd "C:/Users/Usuario/AppData/Local/Temp/claude/s/686132303840/scratchpad/lx" || exit 1
test "$(git branch --show-current)" = linkedin-no-gerador && git add "app/bonus/[id]/carrossel/[cid]/publicacao-na-tela.ts" "app/bonus/[id]/carrossel/[cid]/revisao.tsx" "app/bonus/[id]/carrossel/[cid]/card-publicar.tsx" "app/bonus/[id]/carrossel/[cid]/imagem-no-navegador.ts" testes-dom/bonus-card-publicar-linkedin.dom.tsx && git commit -q -m "O cartão Publicar do carrossel ganha a caixinha do LinkedIn, com o texto próprio, o contador e o estado das duas redes" -m "A página manda o LinkedIn decidido no servidor, e o cartão só desenha: o Instagram marcado e travado, a caixinha ligada ou desligada com o motivo, a nota do PDF no carrossel, o campo com o contador e o botão que diz as redes. O pedido leva o LinkedIn só com a caixinha marcada, e o texto acima do limite trava o botão. Sem a conta do LinkedIn gravada, o cartão é o de antes." && git log -1 --format='%h %s' && test "$(git show HEAD | git patch-id --stable | cut -c1-40)" = f52ab389df8f00c2db9eeaf48dfdc2de2b11a49f && echo "patch-id igual ao do ensaio (F4, f52ab389…)" && git diff --quiet 547bdd4490454ad9f563c3bdb5b3fe6adc6565d6 HEAD -- . ':(exclude)docs/plans/2026-12-14-linkedin-no-carrossel-do-gerador.md' && echo "bytes iguais aos do ensaio, fora o plano (F4, 547bdd4…)" && git show --stat --format= HEAD | tail -1 && git status --porcelain -uall && echo "(status acima; vazio = limpo)" && date -u '+%d/%m/%Y %H:%M:%SZ' || { echo "o commit da F4 falhou: pare"; exit 1; }
```

Esperado: o commit; "patch-id igual ao do ensaio (F4, f52ab389…)"; "bytes iguais aos do ensaio, fora o plano (F4,
547bdd4…)"; "5 files changed, 401 insertions(+), 7 deletions(-)"; "(status acima; …)" sozinho; o date.

---

## F5: o guia

**Arquivo:** `COMECE-AQUI.md`. Sem caso novo: o guia não é código, e nenhum teste o lê (só um comentário o cita,
`tests/baixar-pelo-link-acoes.test.ts:62`). As duas suítes sem banco rodam mesmo assim (o 614).

- A linha do gerador na tabela das áreas (:32) diz que o carrossel sai no Instagram e, sem palavra-chave, também no
  LinkedIn.
- O item 1 de "O que vem a seguir" (:216), o LinkedIn no carrossel do gerador, sai, e o 2 (as outras redes) vira o 1.

<!-- bloco: guia-linha-hoje -->
```md
| **Bônus e carrosséis** (`/bonus`, `/carrosseis`) | O gerador com IA: escreve o bônus (prompt) e o carrossel, gera a arte e a capa, publica o bônus no Método Labs (outro projeto da casa) e o carrossel no Instagram. |
```

<!-- bloco: guia-linha-novo -->
```md
| **Bônus e carrosséis** (`/bonus`, `/carrosseis`) | O gerador com IA: escreve o bônus (prompt) e o carrossel, gera a arte e a capa, publica o bônus no Método Labs (outro projeto da casa) e o carrossel no Instagram e, sem palavra-chave, também no LinkedIn. |
```

<!-- bloco: guia-proximo-hoje -->
```md
1. **O LinkedIn no carrossel do gerador:** hoje o carrossel do gerador sai só no Instagram.
2. **As outras redes.** Uma pesquisa de 06/11, ainda a conferir, aponta que o TikTok veta ferramenta de agência, que o X cobra por post e que o YouTube só aceita vídeo. Cada rede começa por um desenho com o Victor.
```

<!-- bloco: guia-proximo-novo -->
```md
1. **As outras redes.** Uma pesquisa de 06/11, ainda a conferir, aponta que o TikTok veta ferramenta de agência, que o X cobra por post e que o YouTube só aceita vídeo. Cada rede começa por um desenho com o Victor.
```

- [ ] **Passo F5.1: a troca, as duas suítes sem banco, a varredura e a guarda**

```bash
set -o pipefail
S="C:/Users/Usuario/AppData/Local/Temp/claude/s/686132303840/scratchpad"
L="$S/carrossel-linkedin"; P="$L/plano.md"; E="$S/lx"; RAMO=linkedin-no-gerador
cd "$E" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
test -z "$(git status --porcelain -uall)" || { echo "a árvore não está limpa: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
node "$L/aplicar-trecho.mjs" "$P" COMECE-AQUI.md guia-linha-hoje guia-linha-novo guia-proximo-hoje guia-proximo-novo || exit 1
npm test > "$L/exec-f5-puros.log" 2>&1; echo "puros: $?"; sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f5-puros.log" | grep -E "^\s*(Test Files|Tests)\s"
npm run test:dom > "$L/exec-f5-tela.log" 2>&1; echo "tela: $?"; sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f5-tela.log" | grep -E "^\s*(Test Files|Tests)\s"
node "$L/varrer-texto.mjs" COMECE-AQUI.md || exit 1
node "$L/guarda-linkedin.mjs" "$E" f5; echo "guarda: $?"
date -u '+%d/%m/%Y %H:%M:%SZ'
```

Esperado: "nenhuma variável com URL de banco"; "TROCADO: COMECE-AQUI.md (guia-linha-hoje -> guia-linha-novo;
guia-proximo-hoje -> guia-proximo-novo; 291 -> 290 linhas, fim de linha LF)"; "puros: 0",
"Test Files 174 passed (174)" e "Tests 4058 passed (4058)"; "tela: 0", "Test Files 39 passed (39)" e "Tests 387
passed (387)" (os da F4); "limpo COMECE-AQUI.md (LF)"; a guarda com os dezenove "dentro", o plano ("conferido pelo
sha256") e os dezoito da fase f5, o guia com `2 3`, "guarda (f5): só o previsto" e 0; o date.

- [ ] **Passo F5.2: o commit (um comando à parte)**

```bash
set -o pipefail
cd "C:/Users/Usuario/AppData/Local/Temp/claude/s/686132303840/scratchpad/lx" || exit 1
test "$(git branch --show-current)" = linkedin-no-gerador && git add COMECE-AQUI.md && git commit -q -m "O guia diz que o gerador publica o carrossel também no LinkedIn, quando ele não tem palavra-chave" -m "A linha do gerador na tabela das áreas conta o LinkedIn, e o item dele sai de O que vem a seguir: as outras redes passam a ser o primeiro." && git log -1 --format='%h %s' && test "$(git show HEAD | git patch-id --stable | cut -c1-40)" = ab4cf16329eff51d6a0dfe3557d48733ddb3927d && echo "patch-id igual ao do ensaio (F5, ab4cf163…)" && git diff --quiet 3c39658850142bb99b2b63fc1753e05e48170d73 HEAD -- . ':(exclude)docs/plans/2026-12-14-linkedin-no-carrossel-do-gerador.md' && echo "bytes iguais aos do ensaio, fora o plano (F5, 3c39658…)" && git show --stat --format= HEAD | tail -1 && git status --porcelain -uall && echo "(status acima; vazio = limpo)" && date -u '+%d/%m/%Y %H:%M:%SZ' || { echo "o commit da F5 falhou: pare"; exit 1; }
```

Esperado: o commit; "patch-id igual ao do ensaio (F5, ab4cf163…)"; "bytes iguais aos do ensaio, fora o plano (F5,
3c39658…)"; "1 file changed, 2 insertions(+), 3 deletions(-)"; "(status acima; …)" sozinho; o date. O ramo tem agora
sete commits sobre a `c8b9a6c`: a spec, o plano e as cinco fases.

---

## Passo 3: a integração inteira, o banco parado e o verify

Na cópia `lx`, depois do commit da F5, como os Passos I.1 a I.4 do ensaio (na v8). A HEAD é conferida pelo patch-id da
F5 (`ab4cf163…`) e pelos bytes da `3c39658`, fora o plano: o sha do commit da execução não é o do ensaio. A
integração e o verify levam uns 6 minutos cada (no ensaio, a integração inteira do I.2 levou 361,25 s, e o verify
do I.4 terminou em menos de 5 minutos: o "pode" às 12:54:03Z e o date do fim às 12:58:38Z de 15/12): se um bloco for
para segundo plano, ele não roda de novo; espere o aviso de término e mande a saída inteira. Nada roda na cópia nem
no banco enquanto um deles corre.

- [ ] **Passo 3.1: subir o banco de teste, pela pasta da cópia**

Só com o Docker Desktop aberto (se ele estiver fechado, o pedido ao Victor passa antes pela auditoria). O container
nasce no projeto do compose da pasta da cópia, `lx`, como no Passo F3.1, e para por ela no Passo 3.3.

```bash
set -o pipefail
S="C:/Users/Usuario/AppData/Local/Temp/claude/s/686132303840/scratchpad"
E="$S/lx"; RAMO=linkedin-no-gerador; PF5=ab4cf16329eff51d6a0dfe3557d48733ddb3927d; F5=3c39658850142bb99b2b63fc1753e05e48170d73
cd "$E" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
test "$(git show HEAD | git patch-id --stable | cut -c1-40)" = "$PF5" || { echo "a HEAD não é o commit da F5: pare"; exit 1; }
git diff --quiet "$F5" HEAD -- . ':(exclude)docs/plans/2026-12-14-linkedin-no-carrossel-do-gerador.md' || { echo "a HEAD não tem os bytes da F5 do ensaio: pare"; exit 1; }
test -z "$(git status --porcelain -uall)" || { echo "a árvore não está limpa: pare"; exit 1; }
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
saída do `docker compose up -d --wait`, e o container "healthy", no `127.0.0.1:5434->5432/tcp`, com `projeto=lx`; o
date.

- [ ] **Passo 3.2: a integração inteira, no estado final**

Uma rodada só, com o container de pé.

```bash
set -o pipefail
S="C:/Users/Usuario/AppData/Local/Temp/claude/s/686132303840/scratchpad"
L="$S/carrossel-linkedin"; E="$S/lx"; RAMO=linkedin-no-gerador; PF5=ab4cf16329eff51d6a0dfe3557d48733ddb3927d; F5=3c39658850142bb99b2b63fc1753e05e48170d73
cd "$E" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
test "$(git show HEAD | git patch-id --stable | cut -c1-40)" = "$PF5" || { echo "a HEAD não é o commit da F5: pare"; exit 1; }
git diff --quiet "$F5" HEAD -- . ':(exclude)docs/plans/2026-12-14-linkedin-no-carrossel-do-gerador.md' || { echo "a HEAD não tem os bytes da F5 do ensaio: pare"; exit 1; }
test -z "$(git status --porcelain -uall)" || { echo "a árvore não está limpa: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
test -e .env.local && test ! -s .env.local || { echo "o .env.local não está vazio: pare"; exit 1; }
docker ps --filter name=^metodochat-banco-de-teste$ --filter health=healthy --format '{{.Names}} | {{.Status}} | {{.Ports}}' | grep -F '127.0.0.1:5434->5432/tcp' || { echo "o banco de teste não está de pé e saudável no 127.0.0.1:5434: pare"; exit 1; }
U="postgresql://postgres:postgres@127.0.0.1:5434/metodochat_testes"
case "$U" in "postgresql://postgres:postgres@127.0.0.1:5434/"*) echo "a integração vai ao 127.0.0.1:5434";; *) echo "a URL não é a do container: pare"; exit 1;; esac
test ! -e "$L/exec-fim-integracao.log" || { echo "o exec-fim-integracao.log já existe: pare"; exit 1; }
echo "arquivos de integração: $(ls testes-integracao/*.integracao.ts | wc -l)"
DATABASE_URL_TESTES="$U" npm run test:integracao > "$L/exec-fim-integracao.log" 2>&1; echo "integração: $?"
sed 's/\x1b\[[0-9;]*m//g' "$L/exec-fim-integracao.log" | grep -E "rede-global\]|^\s*(Test Files|Tests|Duration)\s|FAIL|×"
date -u '+%d/%m/%Y %H:%M:%SZ'
```

Esperado: "nenhuma variável com URL de banco"; a linha do container; "a integração vai ao 127.0.0.1:5434"; "arquivos de
integração: 85"; "integração: 0"; as três linhas do "[rede-global]" (o ALVO de TESTE, e "nenhum schema teste_tmp_*"
antes e depois da rodada); "Test Files 85 passed (85)" e "Tests 1071 passed | 8 skipped (1079)", como no Passo I.2 do
ensaio; a linha "Duration", perto dos 361,25 s do ensaio; nenhum FAIL nem ×; o date. Se cair qualquer caso,
inclusive o da 012 em `migracao-dos-dados-legados`, ou se um caso estourar o prazo, pare e mande a saída inteira antes
de rodar de novo (COMECE-AQUI.md:121 e o 743); o banco fica de pé até a auditoria ler.

- [ ] **Passo 3.3: parar o banco de teste, pela mesma pasta**

```bash
set -o pipefail
S="C:/Users/Usuario/AppData/Local/Temp/claude/s/686132303840/scratchpad"
E="$S/lx"
cd "$E" || exit 1
docker ps --filter name=^metodochat-banco-de-teste$ --format '{{.Names}} | {{.Status}} | projeto={{.Label "com.docker.compose.project"}}' | grep -F 'projeto=lx' || { echo "o container de pé não é o do projeto lx: pare"; exit 1; }
npm run banco:teste:parar; echo "banco:teste:parar: $?"
docker ps -a --filter name=^metodochat-banco-de-teste$ --format '{{.Names}} | {{.Status}}'; echo "(acima: o que sobrou com o nome; vazio = nada)"
git status --porcelain -uall; echo "(status acima; vazio = limpo)"
date -u '+%d/%m/%Y %H:%M:%SZ'
```

Esperado: a linha do container de pé, com `projeto=lx`; a saída do `docker compose down -v` (o container e a rede
`lx_default` removidos; nenhum volume, porque o dado fica em `tmpfs`, `docker-compose.yml:46-47`); "banco:teste:parar:
0"; nada com o nome depois ("(acima: …)" sozinho); "(status acima; …)" sozinho; o date. O Docker Desktop fica aberto:
fechá-lo é do Victor.

- [ ] **Passo 3.4: o verify inteiro e a guarda no estado final (o 631)**

O verify (`package.json:19`: o lint, os tipos, os puros, a tela, a varredura de segredos e o build) é a regra do
COMECE-AQUI.md:103, e roda como no Passo I.4 do ensaio, com o `env -u CLAUDECODE -u AI_AGENT`. O build é seguro na
cópia: com o `.env.local` presente e vazio e sem a `VERCEL_ENV`, o `scripts/migrar.mjs` escreve "MIGRAÇÃO PULADA" e
sai com 0, sem abrir conexão (`scripts/migrar.mjs:299-318`; a linha da `VERCEL_ENV` abaixo para antes, se ela
existir); a `.next` e o `next-env.d.ts` estão no `.gitignore`. Sem banco: o verify não roda a integração.

```bash
set -o pipefail
S="C:/Users/Usuario/AppData/Local/Temp/claude/s/686132303840/scratchpad"
L="$S/carrossel-linkedin"; E="$S/lx"; RAMO=linkedin-no-gerador; PF5=ab4cf16329eff51d6a0dfe3557d48733ddb3927d; F5=3c39658850142bb99b2b63fc1753e05e48170d73
BASE=c8b9a6c3b8bd22a43f9188c1b6fac0cdfda4b3d6
cd "$E" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
test "$(git show HEAD | git patch-id --stable | cut -c1-40)" = "$PF5" || { echo "a HEAD não é o commit da F5: pare"; exit 1; }
git diff --quiet "$F5" HEAD -- . ':(exclude)docs/plans/2026-12-14-linkedin-no-carrossel-do-gerador.md' || { echo "a HEAD não tem os bytes da F5 do ensaio: pare"; exit 1; }
test -z "$(git status --porcelain -uall)" || { echo "a árvore não está limpa: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
test -e .env.local && test ! -s .env.local || { echo "o .env.local não está vazio: pare"; exit 1; }
test -z "${VERCEL_ENV+x}" || { echo "a VERCEL_ENV existe neste ambiente: pare"; exit 1; }
test ! -e "$L/exec-fim-verify.log" || { echo "o exec-fim-verify.log já existe: pare"; exit 1; }
env -u CLAUDECODE -u AI_AGENT npm run verify > "$L/exec-fim-verify.log" 2>&1; echo "verify: $?"
sed 's/\x1b\[[0-9;]*m//g' "$L/exec-fim-verify.log" | grep -n -E "Next\.js 16\.4\.[0-9]+|MIGRAÇÃO PULADA|VERCEL_ENV: ausente|^\s*(Test Files|Tests)\s|VAZAMENTOS|Compiled successfully"
git diff --stat -- AGENTS.md tsconfig.json next-env.d.ts; echo "(diff acima; vazio = intocados)"
git diff --shortstat "$BASE" HEAD -- . ':(exclude)docs/plans/2026-12-14-linkedin-no-carrossel-do-gerador.md'
node "$L/guarda-linkedin.mjs" "$E" f5; echo "guarda: $?"
git status --porcelain -uall; echo "(status acima; vazio = limpo)"
date -u '+%d/%m/%Y %H:%M:%SZ'
```

Esperado: "nenhuma variável com URL de banco"; "verify: 0"; no log, os puros com "Test Files 174 passed (174)" e
"Tests 4058 passed (4058)" e a tela com "Test Files 39 passed (39)" e "Tests 387 passed (387)"; quatro linhas
"VAZAMENTOS:" com o 0 no fim, depois de uma fila de espaços, como saem (o 632); "MIGRAÇÃO PULADA — este não é um
deploy de produção." e "VERCEL_ENV: ausente"; "▲ Next.js 16.4.6 (Turbopack)" e "✓ Compiled successfully in …"; o diff
de `AGENTS.md`, `tsconfig.json` e `next-env.d.ts` vazio; "18 files changed, 2412 insertions(+), 26 deletions(-)" (o
ramo, sem o plano, como no ensaio); a guarda com os dezenove "dentro" (o plano e os dezoito da fase f5), "guarda (f5):
só o previsto" e 0; o status vazio; o date. No ensaio (o `ensaio-fim-verify.log`, 473 linhas), o grep deu as linhas
260, 261, 325, 326, 342, 347, 361, 366, 388, 389, 396 e 401; na execução, os números das linhas podem mudar um pouco,
e o texto não.

O log tem avisos que não são desta entrega, e não param o bloco (no ensaio, eles saíram iguais; o `git diff --stat
c8b9a6c 3c39658 -- lib/steps.ts lib/conexao.ts package.json` é vazio, medido em 15/12 às 13:12:01Z):
- duas vezes, o aviso do Vite sobre o `configLoader: 'native'` ("ESM syntax in a file loaded as CommonJS", do
  `vitest.config.ts` e do `vitest.dom.config.ts`), que termina em "Set `VITE_CONFIG_NATIVE_IGNORE_WARNING=true` to
  suppress this warning." (no ensaio, as linhas 19 e 272);
- duas vezes, o `[MODULE_TYPELESS_PACKAGE_JSON] Warning` do Node, sobre o `lib/steps.ts` e o `lib/conexao.ts` (no
  ensaio, as linhas 376 e 384).
Um erro do lint, dos tipos ou do build, um "VAZAMENTOS:" diferente de 0, ou um caso que cai por tempo, é divergência:
a saída vai à auditoria antes de qualquer conserto (o 743).

---

## As mutações (só no ensaio)

**Só no ensaio,** na cópia `lg`, na `3c39658` (a F5), em 14/12, como as da prospecção
(`docs/plans/2026-12-08-prospeccao-por-ramo.md`, "As mutações"). As 23 morderam (veja "O que o ensaio mediu"). A
execução NÃO as roda: o patch-id e os bytes iguais em cada commit provam que o código é o mesmo que mordeu. O roteiro e
as trocas ficam aqui como história. Os blocos dos passos que as rodaram (M.1 a M.5, com a cópia `lg` e o ramo
`ensaio-linkedin-no-gerador`) estão na v8 do plano (`carrossel-linkedin/antes/plano-v8.md`, `1b4312b8…`). Cada uma
estragou uma trava num arquivo da entrega, rodou só o arquivo de teste dela, conferiu que o caso nomeado caiu e
devolveu o arquivo. A volta foi provada a cada mutação: pelo sha256 do arquivo devolvido, pela guarda do diff na fase
f5, que saiu com 0, e pelo `git status` vazio, na `3c39658`.

O `mutar-linkedin.mjs`, no molde do `mutar-prospeccao.mjs` (8/12), roda o arquivo de teste de cada mutação ANTES e
exige o verde, guarda os bytes e o sha256 do arquivo que ela estraga, aplica as trocas pelo `aplicar-trecho.mjs` (cada
trecho de hoje aparece uma vez, como linhas inteiras), mostra o diff, roda o teste de novo e diz se cada caso que tinha
de cair caiu. Depois, devolve os bytes (também quando algo falha), confere o sha256, roda a guarda f5 e o `git status`.
As 14 dos testes puros e de tela rodaram no Passo M.2, sem banco. As 9 da integração rodaram no Passo M.4, com o banco
de teste de pé pela pasta da cópia (M.3) e parado por ela no fim (M.5). O roteiro não lê o `.env.local`, tira a
`DATABASE_URL` do ambiente do `vitest`, e só passa a `DATABASE_URL_TESTES` à integração se ela apontar para o
`127.0.0.1:5434`. Uma rodada de integração de cada vez.

| NN | O que estraga | Arquivo | Teste (suíte) | O caso que tem de cair |
|---|---|---|---|---|
| 01 | a palavra-chave não desliga a caixinha | as regras | regras (pura) | os dois da palavra-chave, na caixinha e no cartão |
| 02 | a lista estranha libera | as regras | regras (pura) | os dois da lista estranha |
| 03 | o publicado libera | as regras | regras (pura) | o dos posts que travam |
| 04 | a validade não se confere (o relógio no zero) | as regras | regras (pura) | o das frases de Publicações |
| 05 | a cópia sobe cada slide logo que ele baixa, antes de baixar todos | a cópia | cópia (pura) | o da origem que não baixa |
| 06 | o JPEG que o PDF não leva passa sem conferência | a cópia | cópia (pura) | o do JPEG |
| 07 | o teto não se confere | a cópia | cópia (pura) | os dois do teto (o 731) |
| 08 | o JPEG e o teto conferidos também no post de um slide | a cópia | cópia (pura) | o do post de um slide |
| 09 | o teto nomeia o maior slide de todos, a arte inclusive | a cópia | cópia (pura) | os dois do teto (o 731) |
| 10 | a subida que falha não apaga as outras | a cópia | cópia (pura) | o da subida que falha |
| 11 | a caixinha desligada conta como marcada | o cartão | cartão (tela) | os três da caixinha desligada |
| 12 | o texto longo não trava o botão | o cartão | cartão (tela) | o do texto acima do limite |
| 13 | o pedido leva o LinkedIn sem a caixinha marcada | o cartão | cartão (tela) | o do pedido sem marcar e o do desmarcar |
| 14 | a caixinha fica marcada depois do "ok" (o 736) | o cartão | cartão (tela) | o do campo vazio |
| 15 | a palavra-chave não se confere no servidor | o processo | integração | o da palavra-chave no servidor |
| 16 | a trava de dentro da reserva, desligada | o repositório | integração | o da trava conferida dentro da reserva |
| 17 | a linha do LinkedIn com os arquivos do Instagram, sem cópias próprias | o processo | integração | o do agendado |
| 18 | a linha do LinkedIn posta depois da do Instagram | o processo | integração | o da cópia que falha e o da linha que não entra |
| 19 | o guardar do id sem o `where` da reserva desta tentativa | o repositório | integração | o do id que não se guarda |
| 20 | o Instagram que não entra não desfaz o LinkedIn | o processo | integração | o do Instagram que não entra com o LinkedIn pendente |
| 21 | o clique drena o LinkedIn, no lugar de armar o tique | o processo | integração | o do agora |
| 22 | o campo só com espaços não cai na legenda | o processo | integração | o do texto próprio |
| 23 | o estado lê a fila por outro tipo, e ignora a linha do LinkedIn | o repositório | integração | o da página e o da trava |

Os arquivos: as regras são `lib/bonus/publicar-linkedin.ts`; a cópia, `lib/bonus/publicar-bucket.ts`; o cartão,
`app/bonus/[id]/carrossel/[cid]/card-publicar.tsx`; o processo, `lib/bonus/publicar-processo.ts`; o repositório,
`lib/bonus/publicar-repositorio.ts`. Os testes, com o número de casos de cada um: as regras em
`tests/bonus-publicar-linkedin.test.ts` (31, o `ensaio-f2-vermelho.log`), a cópia em
`tests/bonus-publicar-bucket-linkedin.test.ts` (9, o mesmo registro), o cartão em
`testes-dom/bonus-card-publicar-linkedin.dom.tsx` (17, o `ensaio-f4-verde.log`) e a integração em
`testes-integracao/bonus-publicar-linkedin.integracao.ts` (21, o `ensaio-f3-verde-integracao.log`). Os títulos exatos
dos casos estão no roteiro (`alvos`).

**A 11 depende do jsdom,** e é a que tem mais risco de não morder. A caixinha desligada não se marca num navegador, e
a linha 83 do cartão a segura para o caso da página que recarrega com ela desligada depois de marcada. O teste dela
clica na caixinha desligada pelo `fireEvent.click`, que despacha o evento sem passar pelo `click()` do elemento
(`@testing-library/dom` 10.4.2, `dist/events.js:19`). No jsdom 30.1.0 do lock, o `click()` para no desligado
(`HTMLElement-impl.js:70`), mas o despacho não confere o desligado (`EventTarget-impl.js`, nenhuma ocorrência):
a caixa troca de estado antes dos ouvintes (`EventTarget-impl.js:239`, `HTMLInputElement-impl.js:173`), e o `change`
sai também desligada (`HTMLInputElement-impl.js:204`). O React (19.2.4) lê o clique como mudança
(`react-dom-client.development.js:3584`), e o `setNoLinkedin(true)` acontece. Hoje o caso passa porque a linha 83
exige a caixinha ligada; sem essa exigência, o campo aparece e o caso cai. No ensaio, ela mordeu: 3 dos 17 casos
caíram (o Passo M.2).

### O roteiro

<!-- bloco: mutar-linkedin.mjs -->
```js
// As mutações do LinkedIn no carrossel do gerador (14/12), no molde do mutar-prospeccao.mjs (8/12). Para UMA mutação:
//   1. confere que a cópia está limpa e na HEAD dada;
//   2. roda o arquivo de teste dela ANTES, com o relatório JSON do vitest, e para se algum caso não passar;
//   3. guarda os bytes do arquivo que ela estraga e o sha256 deles;
//   4. aplica as trocas dela (os blocos mut-NN-hoje-K e mut-NN-estragado-K do plano), pelo aplicar-trecho.mjs, e
//      mostra o diff;
//   5. roda o arquivo de teste de novo, com outro relatório JSON, e lê o relatório: para se nenhum caso do arquivo
//      passou (aí o arquivo nem rodou, e uma queda não prova nada), e diz se cada caso que tinha de cair caiu;
//   6. devolve os bytes guardados, também quando algo falha, e confere o sha256 deles;
//   7. prova a volta: a guarda do diff (o guarda-linkedin.mjs, ao lado deste roteiro) na fase f5 tem de sair com 0, e
//      o git status tem de sair vazio, com a HEAD dada.
// A integração recebe a DATABASE_URL_TESTES do ambiente, e só se ela apontar para o container (127.0.0.1:5434); os
// testes puros e os de tela rodam sem ela. A DATABASE_URL nunca chega ao vitest, e o roteiro não lê o .env.local.
// Os relatórios não são sobrescritos.
// Uso: node mutar-linkedin.mjs <plano.md> <raiz-da-copia> <pasta-do-relatorio> <HEAD> <01 a 23>
import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const AQUI = dirname(fileURLToPath(import.meta.url));
const REGRAS = "lib/bonus/publicar-linkedin.ts";
const COPIA = "lib/bonus/publicar-bucket.ts";
const CARTAO = "app/bonus/[id]/carrossel/[cid]/card-publicar.tsx";
const PROCESSO = "lib/bonus/publicar-processo.ts";
const REPOSITORIO = "lib/bonus/publicar-repositorio.ts";
const REGRAS_T = { arquivo: "tests/bonus-publicar-linkedin.test.ts", suite: "puro" };
const COPIA_T = { arquivo: "tests/bonus-publicar-bucket-linkedin.test.ts", suite: "puro" };
const CARTAO_T = { arquivo: "testes-dom/bonus-card-publicar-linkedin.dom.tsx", suite: "tela" };
const INTEGRACAO_T = { arquivo: "testes-integracao/bonus-publicar-linkedin.integracao.ts", suite: "integracao" };
const CONFIG = {
  puro: [],
  tela: ["--config", "vitest.dom.config.ts"],
  integracao: ["--config", "vitest.integracao.config.ts"],
};
const TETO_731 = [
  "no carrossel, os slides acima de 15 MB juntos são recusados pelo maior slide pronto, e não pela arte do Chat (achado 731)",
  "sem slide pronto, a recusa do teto não nomeia slide: a arte do Chat não se sobe de novo (achado 731)",
];
// O it.each do cartão: o vitest põe o primeiro valor de cada linha no lugar do %s do título.
const DESLIGADA = ["com palavra-chave", "sem LinkedIn conectado", "com a conexão vencida"].map(
  (motivo) => `${motivo}: travada, com a frase, e o clique não manda o LinkedIn`
);

const MUTACOES = {
  "01": {
    o: "a palavra-chave não desliga a caixinha",
    arquivo: REGRAS,
    trocas: 1,
    teste: REGRAS_T,
    alvos: [
      "a palavra-chave desliga primeiro, com a frase da spec, mesmo travada e sem conexão",
      "com palavra-chave, a caixinha desliga pela palavra, mesmo sem post e sem conexão",
    ],
  },
  "02": {
    o: "a lista estranha libera",
    arquivo: REGRAS,
    trocas: 1,
    teste: REGRAS_T,
    alvos: ["a lista estranha trava", "a lista estranha trava e mostra o estado desconhecido, sem link"],
  },
  "03": {
    o: "o publicado libera",
    arquivo: REGRAS,
    trocas: 1,
    teste: REGRAS_T,
    alvos: ["um post agendado, publicando, publicado, sumido ou desconhecido trava, mesmo depois de um falhado"],
  },
  "04": {
    o: "a validade não se confere",
    arquivo: REGRAS,
    trocas: 1,
    teste: REGRAS_T,
    alvos: ["sem conexão, ou com ela vencida, as frases de Publicações"],
  },
  "05": {
    o: "a cópia sobe antes de baixar todos",
    arquivo: COPIA,
    trocas: 1,
    teste: COPIA_T,
    alvos: ["a origem que não baixa, a vazia e a acima de 8 MB são recusa da cópia, com o slide, e nada sobe"],
  },
  "06": {
    o: "o JPEG que o PDF não leva passa",
    arquivo: COPIA,
    trocas: 1,
    teste: COPIA_T,
    alvos: ["no carrossel, o JPEG que o PDF não leva como está é recusado com o slide, e nada sobe"],
  },
  "07": {
    o: "o teto não se confere",
    arquivo: COPIA,
    trocas: 1,
    teste: COPIA_T,
    alvos: TETO_731,
  },
  "08": {
    o: "o JPEG e o teto conferidos também no post de um slide",
    arquivo: COPIA,
    trocas: 1,
    teste: COPIA_T,
    alvos: ["o post de um slide vai como imagem, sem o PDF: as conferências do documento não valem para ele"],
  },
  "09": {
    o: "o teto pelo maior slide de todos, a arte inclusive",
    arquivo: COPIA,
    trocas: 1,
    teste: COPIA_T,
    alvos: TETO_731,
  },
  "10": {
    o: "a subida que falha não apaga as outras",
    arquivo: COPIA,
    trocas: 1,
    teste: COPIA_T,
    alvos: ["se uma subida falha, as que já subiram saem do bucket, e a recusa diz o slide"],
  },
  "11": {
    o: "a caixinha desligada conta como marcada",
    arquivo: CARTAO,
    trocas: 1,
    teste: CARTAO_T,
    alvos: DESLIGADA,
  },
  "12": {
    o: "o texto longo não trava o botão",
    arquivo: CARTAO,
    trocas: 1,
    teste: CARTAO_T,
    alvos: ["o texto acima do limite fica vermelho e trava o botão; encurtado, destrava"],
  },
  "13": {
    o: "o pedido leva o LinkedIn sem a caixinha marcada",
    arquivo: CARTAO,
    trocas: 1,
    teste: CARTAO_T,
    alvos: [
      "sem marcar, o pedido é o de antes, sem o campo do LinkedIn",
      "desmarcar tira a nota e o campo, e o pedido volta a ser o de antes",
    ],
  },
  "14": {
    o: "a caixinha fica marcada depois do ok",
    arquivo: CARTAO,
    trocas: 1,
    teste: CARTAO_T,
    alvos: ["o campo vazio manda o texto vazio, e o servidor leva a legenda"],
  },
  "15": {
    o: "a palavra-chave não se confere no servidor",
    arquivo: PROCESSO,
    trocas: 1,
    teste: INTEGRACAO_T,
    alvos: ["com palavra-chave, o LinkedIn é recusado no servidor e nada é gravado; sem ele, o Instagram publica"],
  },
  "16": {
    o: "a trava de dentro da reserva, desligada",
    arquivo: REPOSITORIO,
    trocas: 1,
    teste: INTEGRACAO_T,
    alvos: [
      "a trava conferida de novo dentro da reserva: o post do LinkedIn que entra entre a conferência e a reserva recusa, e nada desta tentativa fica",
    ],
  },
  "17": {
    o: "a linha do LinkedIn com os arquivos do Instagram",
    arquivo: PROCESSO,
    trocas: 1,
    teste: INTEGRACAO_T,
    alvos: [
      "agendado: as duas linhas; a do LinkedIn com cópias próprias na ordem dos slides, a legenda, a chave pelos caminhos do Instagram e o id no carrossel",
    ],
  },
  "18": {
    o: "a linha do LinkedIn posta depois da do Instagram",
    arquivo: PROCESSO,
    trocas: 2,
    teste: INTEGRACAO_T,
    alvos: [
      "a cópia do LinkedIn que falha: a recusa diz o slide, a reserva é desfeita, e nada fica",
      "a linha do LinkedIn que não entra: a recusa é a da fila, e nada fica",
    ],
  },
  "19": {
    o: "o guardar do id sem o where da reserva desta tentativa",
    arquivo: REPOSITORIO,
    trocas: 1,
    teste: INTEGRACAO_T,
    alvos: [
      "o id que não se guarda no carrossel: a linha do LinkedIn, ainda pendente, é desfeita, e as cópias e as artes saem",
    ],
  },
  "20": {
    o: "o Instagram que não entra não desfaz o LinkedIn",
    arquivo: PROCESSO,
    trocas: 1,
    teste: INTEGRACAO_T,
    alvos: [
      "o Instagram que não entra com o LinkedIn pendente: a linha do LinkedIn é desfeita, as cópias dela saem, o id sai da lista, e a reserva é desfeita",
    ],
  },
  "21": {
    o: "o clique drena o LinkedIn",
    arquivo: PROCESSO,
    trocas: 1,
    teste: INTEGRACAO_T,
    alvos: [
      "agora: as duas linhas valendo; o clique arma o tique da linha do LinkedIn e depois drena uma vez, a do clique, que não a pega",
    ],
  },
  "22": {
    o: "o campo só com espaços não cai na legenda",
    arquivo: PROCESSO,
    trocas: 1,
    teste: INTEGRACAO_T,
    alvos: [
      "o texto próprio vai ao LinkedIn, aparado, e o Instagram segue com a legenda; o campo só com espaços leva a legenda",
    ],
  },
  "23": {
    o: "o estado ignora a linha do LinkedIn",
    arquivo: REPOSITORIO,
    trocas: 1,
    teste: INTEGRACAO_T,
    alvos: [
      "a caixinha ligada com o perfil, a forma, a legenda e nenhum estado; depois do publicar, travada, com o estado do post",
      "a trava: o post do LinkedIn agendado ou publicado recusa a caixinha; com todos falhados ou cancelados, ela liga de novo",
    ],
  },
};

const [plano, raiz, pasta, head, nn] = process.argv.slice(2);
const m = Object.hasOwn(MUTACOES, nn ?? "") ? MUTACOES[nn] : null;
if (!plano || !raiz || !pasta || !/^[0-9a-f]{40}$/.test(head ?? "") || !m) {
  console.error("uso: node mutar-linkedin.mjs <plano.md> <raiz-da-copia> <pasta-do-relatorio> <HEAD> <01 a 23>");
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

// A VOLTA, PROVADA: a guarda do diff na fase f5, com 0, e o git status vazio, na HEAD dada.
const guarda = spawnSync(process.execPath, [join(AQUI, "guarda-linkedin.mjs"), raiz, "f5"], { encoding: "utf8" });
// O veredito sai só do stdout (o achado 737): os bytes devolvidos têm um mtime novo, e o git diff da guarda escreve no
// stderr o aviso "LF will be replaced by CRLF" do core.autocrlf do sistema. O stderr só aparece na falha.
const daGuarda = guarda.stdout.trim();
if (guarda.status !== 0) console.log(`${daGuarda}\n${guarda.stderr.trim()}`);
console.log(`volta, pela guarda: ${daGuarda.split("\n").pop()} (saída ${guarda.status})`);
if (guarda.status !== 0) mordeu = false;
const status = git("status", "--porcelain", "-uall").trim();
if (status !== "") console.log(status);
console.log(`volta, pelo git status: ${status === "" ? "vazio" : "NÃO VAZIO"}`);
if (!noLugar()) {
  console.log(`PARADO: a cópia não ficou limpa na ${head} depois de desfazer a troca`);
  mordeu = false;
}
console.log(`MUTAÇÃO ${nn} (${m.o}): ${mordeu ? "mordeu" : "FALHOU"}`);
process.exit(mordeu ? 0 : 1);
```

### As trocas das mutações

Cada bloco `-hoje` sai da `3c39658` por roteiro (as linhas abaixo, medidas com `grep -n` na cópia). O
`aplicar-trecho.mjs` troca linhas inteiras; um bloco `-estragado` vazio tira as linhas. A 10 leva a linha de antes
junto porque a `await apagarSemDerrubar(feitas);` aparece duas vezes no arquivo (a outra, a :62, é a da cópia do
gerador); a 19, porque a linha do `where` aparece também na marca de enfileirada (a :219).

| NN | Arquivo | As linhas de hoje, na `3c39658` | O `TROCADO` |
|---|---|---|---|
| 01 | `lib/bonus/publicar-linkedin.ts` | :115 | 173 -> 172 |
| 02 | `lib/bonus/publicar-linkedin.ts` | :95 | 173 -> 173 |
| 03 | `lib/bonus/publicar-linkedin.ts` | :96 | 173 -> 173 |
| 04 | `lib/bonus/publicar-linkedin.ts` | :117 | 173 -> 173 |
| 05 | `lib/bonus/publicar-bucket.ts` | :102 | 174 -> 180 |
| 06 | `lib/bonus/publicar-bucket.ts` | :108-109 | 174 -> 172 |
| 07 | `lib/bonus/publicar-bucket.ts` | :110-112 | 174 -> 171 |
| 08 | `lib/bonus/publicar-bucket.ts` | :107 | 174 -> 174 |
| 09 | `lib/bonus/publicar-bucket.ts` | :154 | 174 -> 174 |
| 10 | `lib/bonus/publicar-bucket.ts` | :118-119 | 174 -> 173 |
| 11 | `app/bonus/[id]/carrossel/[cid]/card-publicar.tsx` | :83 | 236 -> 236 |
| 12 | `app/bonus/[id]/carrossel/[cid]/card-publicar.tsx` | :87 | 236 -> 236 |
| 13 | `app/bonus/[id]/carrossel/[cid]/card-publicar.tsx` | :100 | 236 -> 236 |
| 14 | `app/bonus/[id]/carrossel/[cid]/card-publicar.tsx` | :106 | 236 -> 235 |
| 15 | `lib/bonus/publicar-processo.ts` | :334 | 557 -> 557 |
| 16 | `lib/bonus/publicar-repositorio.ts` | :189 | 255 -> 254 |
| 17 | `lib/bonus/publicar-processo.ts` | :420 | 557 -> 557 |
| 18 | `lib/bonus/publicar-processo.ts` | :463-470; :404 | 557 -> 558 |
| 19 | `lib/bonus/publicar-repositorio.ts` | :241-242 | 255 -> 255 |
| 20 | `lib/bonus/publicar-processo.ts` | :479 | 557 -> 557 |
| 21 | `lib/bonus/publicar-processo.ts` | :515 | 557 -> 557 |
| 22 | `lib/bonus/publicar-processo.ts` | :343 | 557 -> 557 |
| 23 | `lib/bonus/publicar-repositorio.ts` | :68 | 255 -> 255 |

<!-- bloco: mut-01-hoje-1 -->
```ts
  if (p.palavra !== null) return { ligada: false, por: "palavra", motivo: FRASE_DO_LINKEDIN_COM_PALAVRA };
```

<!-- bloco: mut-01-estragado-1 -->
```ts
```

<!-- bloco: mut-02-hoje-1 -->
```ts
  if (estados === "estranha") return true;
```

<!-- bloco: mut-02-estragado-1 -->
```ts
  if (estados === "estranha") return false;
```

<!-- bloco: mut-03-hoje-1 -->
```ts
  return !estados.every((e) => e.tipo === "falhou" || e.tipo === "cancelado");
```

<!-- bloco: mut-03-estragado-1 -->
```ts
  return !estados.every((e) => e.tipo === "falhou" || e.tipo === "cancelado" || e.tipo === "publicado");
```

<!-- bloco: mut-04-hoje-1 -->
```ts
  const d = disponibilidadeDoLinkedin(p.conexao, p.agoraMs);
```

<!-- bloco: mut-04-estragado-1 -->
```ts
  const d = disponibilidadeDoLinkedin(p.conexao, 0);
```

<!-- bloco: mut-05-hoje-1 -->
```ts
  const baixadas = await Promise.allSettled(origens.map((o) => baixarParaOLinkedin(o.caminho)));
```

<!-- bloco: mut-05-estragado-1 -->
```ts
  const baixadas = await Promise.allSettled(
    origens.map(async (o) => {
      const b = await baixarParaOLinkedin(o.caminho);
      await subirParaOLinkedin(b, conta);
      return b;
    })
  );
```

<!-- bloco: mut-06-hoje-1 -->
```ts
    const torto = bytes.findIndex((b) => !vaiCruParaOLinkedin(cabecalhoDoJpeg(b)));
    if (torto >= 0) return { ok: false, motivo: "jpeg", numero: origens[torto].numero };
```

<!-- bloco: mut-06-estragado-1 -->
```ts
```

<!-- bloco: mut-07-hoje-1 -->
```ts
    if (bytes.reduce((soma, b) => soma + b.length, 0) > TETO_DO_CARROSSEL_NO_LINKEDIN_BYTES) {
      return { ok: false, motivo: "grande", maior: maiorSlidePronto(origens, bytes) };
    }
```

<!-- bloco: mut-07-estragado-1 -->
```ts
```

<!-- bloco: mut-08-hoje-1 -->
```ts
  if (forma === "carrossel") {
```

<!-- bloco: mut-08-estragado-1 -->
```ts
  if (forma === "carrossel" || forma === "imagem") {
```

<!-- bloco: mut-09-hoje-1 -->
```ts
    if (origens[i].pronto && (maior === null || bytes[i].length > maior.bytes)) {
```

<!-- bloco: mut-09-estragado-1 -->
```ts
    if (maior === null || bytes[i].length > maior.bytes) {
```

<!-- bloco: mut-10-hoje-1 -->
```ts
  if (naoSubiu >= 0) {
    await apagarSemDerrubar(feitas);
```

<!-- bloco: mut-10-estragado-1 -->
```ts
  if (naoSubiu >= 0) {
```

<!-- bloco: mut-11-hoje-1 -->
```tsx
  const linkedinMarcado = linkedin && linkedin.caixinha.ligada && noLinkedin ? linkedin : null;
```

<!-- bloco: mut-11-estragado-1 -->
```tsx
  const linkedinMarcado = linkedin && noLinkedin ? linkedin : null;
```

<!-- bloco: mut-12-hoje-1 -->
```tsx
  const travado = pendente || faltas.length > 0 || (quando === "depois" && !dataHora) || textoLongoNoLinkedin;
```

<!-- bloco: mut-12-estragado-1 -->
```tsx
  const travado = pendente || faltas.length > 0 || (quando === "depois" && !dataHora);
```

<!-- bloco: mut-13-hoje-1 -->
```tsx
        linkedin: linkedinMarcado ? { texto: textoProprio } : null,
```

<!-- bloco: mut-13-estragado-1 -->
```tsx
        linkedin: linkedin ? { texto: textoProprio } : null,
```

<!-- bloco: mut-14-hoje-1 -->
```tsx
        setNoLinkedin(false);
```

<!-- bloco: mut-14-estragado-1 -->
```tsx
```

<!-- bloco: mut-15-hoje-1 -->
```ts
      palavra: c.linha.palavra,
```

<!-- bloco: mut-15-estragado-1 -->
```ts
      palavra: null,
```

<!-- bloco: mut-16-hoje-1 -->
```ts
    if (opcoes.linkedin && linkedinTravado(await estadosDoLinkedinNa(tx, linha.arte))) return recusa({ motivo: "linkedin_travado" });
```

<!-- bloco: mut-16-estragado-1 -->
```ts
```

<!-- bloco: mut-17-hoje-1 -->
```ts
    const copias = c.slides.map((s) => copiasDoLinkedin.copias[s.numero]);
```

<!-- bloco: mut-17-estragado-1 -->
```ts
    const copias = caminhos;
```

<!-- bloco: mut-18-hoje-1 -->
```ts
  let r: ResultadoDaPublicacao = { entrou: false };
  try {
    r = await enfileirar(c.conta, { forma, caminhos, legenda: reserva.legenda }, p.quando);
  } catch {
    // SÓ O ERRO DE ANTES DO INSERT CHEGA AQUI: o do tique fica dentro de `enqueuePublicacao`
    // (achado 101), e desfazer a reserva com o post na fila apagaria a mídia dele.
    r = { entrou: false };
  }
```

<!-- bloco: mut-18-estragado-1 -->
```ts
```

<!-- bloco: mut-18-hoje-2 -->
```ts
  let linkedin: { id: string; jaVale: boolean; copias: string[] } | null = null;
```

<!-- bloco: mut-18-estragado-2 -->
```ts
  let r: ResultadoDaPublicacao = { entrou: false };
  try {
    r = await enfileirar(c.conta, { forma, caminhos, legenda: reserva.legenda }, p.quando);
  } catch {
    // SÓ O ERRO DE ANTES DO INSERT CHEGA AQUI: o do tique fica dentro de `enqueuePublicacao`
    // (achado 101), e desfazer a reserva com o post na fila apagaria a mídia dele.
    r = { entrou: false };
  }

  let linkedin: { id: string; jaVale: boolean; copias: string[] } | null = null;
```

<!-- bloco: mut-19-hoje-1 -->
```ts
              coalesce(arte->'linkedin'->'linhas', '[]'::jsonb) || to_jsonb($3::text)))
      where id = $1 and arte->'publicacao'->>'chave' = $2 returning id`,
```

<!-- bloco: mut-19-estragado-1 -->
```ts
              coalesce(arte->'linkedin'->'linhas', '[]'::jsonb) || to_jsonb($3::text)))
      where id = $1 and $2::text is not null returning id`,
```

<!-- bloco: mut-20-hoje-1 -->
```ts
        desfez = await desfazerLinhaDoLinkedin(linkedin.id);
```

<!-- bloco: mut-20-estragado-1 -->
```ts
        desfez = false;
```

<!-- bloco: mut-21-hoje-1 -->
```ts
  if (linkedin?.jaVale) await armarOTique(linkedin.id);
```

<!-- bloco: mut-21-estragado-1 -->
```ts
  if (linkedin?.jaVale) await drenar({ inicioDaFuncaoMs, doClique: false });
```

<!-- bloco: mut-22-hoje-1 -->
```ts
    const texto = textoQueVaiAoLinkedin({ legenda, textoProprio: p.linkedin.texto });
```

<!-- bloco: mut-22-estragado-1 -->
```ts
    const texto = p.linkedin.texto.trim();
```

<!-- bloco: mut-23-hoje-1 -->
```ts
       left join queue q on q.id = l.id and q.kind = 'publicacao_linkedin'
```

<!-- bloco: mut-23-estragado-1 -->
```ts
       left join queue q on q.id = l.id and q.kind = 'publicacao'
```

---

## O que o ensaio mediu

Na cópia `lg`, no ramo `ensaio-linkedin-no-gerador`, em 14/12 e 15/12/2026, cada bloco com o "pode" da auditoria, que
conferiu a saída. As horas são as do `date -u` de cada bloco. Os registros estão em `carrossel-linkedin/`, com o
prefixo `ensaio-`, e os relatórios das mutações com o prefixo `ensaio-mut-`. Os blocos que rodaram estão nas versões
do plano em `antes/` (a v1 até a F1, a v2 na F2, a v3 na F3, a v5 na F4 e na F5, a v7 nas mutações e a v8 no estado
final).

| Passo | Hora (UTC) | O que saiu |
|---|---|---|
| 0.1 | 14:15:31Z | os quatro sha256 conferidos; a guarda v1, com 83 linhas |
| 1.1 | 14:16:01Z a 14:17:14Z | a cópia em `$S/lg`, no ramo `ensaio-linkedin-no-gerador`; 473 pacotes; next 16.4.6 e vitest 4.1.12; a guarda na cópia limpa com o 1 esperado |
| 1.2 | 14:19:35Z | a base: os puros com 172 arquivos e 4018 casos; a tela com 38 arquivos e 370 casos |
| F0 | 14:21:49Z a 14:22:10Z | `8948518`, patch-id `a4038adb0ef2db18a7bd53434d72f6c696ee05c4`, "1 file changed, 171 insertions(+)" |
| F1 | 14:22:36Z a 14:29:23Z | o vermelho com "Tests 1 failed \| 55 passed (56)" e o arquivo novo "(0 test)"; o verde com "Tests 86 passed (86)"; `4be876e`, patch-id `b042c9b148ec9da59f8a9b8e19cca5f0c5e71dde`, "4 files changed, 596 insertions(+), 1 deletion(-)"; os puros com 173 arquivos e 4048 casos; a tela igual à base |
| F2 | 14:49:45Z a 14:57:06Z | a guarda v2, com 118 linhas (`3a9b1ed1…`); `309fc6a`, patch-id `a8b4059f4227f755128130c5a0a6c2202b1dd522`, "4 files changed, 310 insertions(+), 3 deletions(-)"; os puros com 174 arquivos e 4058 casos; a tela igual à base |
| F3 | 15:33:24Z a 17:12:59Z | a guarda v3, com 127 linhas (`1bbfaf91…`); o banco de teste de pé pela pasta da cópia (`projeto=lg`) e parado por ela; `2dda416`, patch-id `c25ae0595d85df7a308c1cf3793a57dfd27e6b6c`, "5 files changed, 935 insertions(+), 15 deletions(-)"; os puros com 174 arquivos e 4058 casos; a tela igual à base; a integração com 85 arquivos e "Tests 1071 passed \| 8 skipped (1079)", em 356,04 s |
| F4 | 17:40:51Z a 17:49:24Z | a guarda v5, com 139 linhas (`19a7b5ad…`); `547bdd4`, patch-id `f52ab389df8f00c2db9eeaf48dfdc2de2b11a49f`, "5 files changed, 401 insertions(+), 7 deletions(-)"; os puros com 174 arquivos e 4058 casos; a tela com 39 arquivos e 387 casos |
| F5 | 17:52:10Z a 17:54:51Z | `3c39658`, patch-id `ab4cf16329eff51d6a0dfe3557d48733ddb3927d`, "1 file changed, 2 insertions(+), 3 deletions(-)"; os puros e a tela iguais aos da F4 |
| M.1 | 18:21:21Z | o `mutar-linkedin.mjs`, com 364 linhas (`a3da372d…`); "sintaxe do roteiro: ok"; nenhum relatório de mutação antes |
| M.2 | até 18:23:13Z | as 14 dos testes puros e de tela morderam; passaram/caíram: 01 29/2, 02 29/2, 03 30/1, 04 30/1, 05 1/8, 06 8/1, 07 7/2, 08 8/1, 09 7/2, 10 8/1, 11 14/3, 12 16/1, 13 12/5 e 14 16/1 |
| M.3 | 18:27:14Z | o banco de teste de pé pela pasta da cópia, "healthy", no `127.0.0.1:5434->5432/tcp`, com `projeto=lg` |
| M.4 | até 18:31:25Z | as 9 da integração morderam; passaram/caíram: 15 20/1, 16 20/1, 17 14/7, 18 15/6, 19 20/1, 20 20/1, 21 20/1, 22 5/16 e 23 19/2 |
| M.5 | 18:33:56Z | o banco parado pela mesma pasta: o container e a rede `lg_default` removidos; nenhum volume, porque o compose guarda o dado em `tmpfs` |
| I.1 a I.3 | até 18:52:06Z | o banco de pé pela pasta da cópia; a integração inteira com 85 arquivos, "Tests 1071 passed \| 8 skipped (1079)" e "Duration 361.25s" (18:51:32Z), com o ALVO de TESTE e nenhum schema `teste_tmp_*` antes nem depois; o banco parado às 18:52:06Z |
| I.4 | 12:58:38Z de 15/12 | "verify: 0"; os puros 174/4058 e a tela 39/387; as quatro "VAZAMENTOS:" com 0; "MIGRAÇÃO PULADA" e "VERCEL_ENV: ausente"; "▲ Next.js 16.4.6 (Turbopack)" e "✓ Compiled successfully in 12.7s"; o `AGENTS.md`, o `tsconfig.json` e o `next-env.d.ts` intocados; "18 files changed, 2412 insertions(+), 26 deletions(-)" contra a `c8b9a6c`; a guarda f5 com os dezoito "dentro" e 0; o status vazio |

As 23 mutações deram 46 relatórios (`ensaio-mut-NN-antes.json` e `ensaio-mut-NN.json`), que a auditoria leu. Em todas,
o arquivo de teste estava verde antes, cada caso da tabela caiu, o arquivo voltou com o sha256 de antes, a guarda f5
deu 0 e o `git status` ficou vazio, na `3c39658`.

**As contas do fim.** Os puros, "Test Files 174 passed (174)" e "Tests 4058 passed (4058)": os 4018 da base, mais os 30
da F1, os 9 do arquivo novo da F2 e o 1 novo do teto. A tela, "Test Files 39 passed (39)" e "Tests 387 passed (387)":
os 370 da base mais os 17 do cartão. A integração, 85 arquivos e "1071 passed | 8 skipped (1079)": a última rodada
inteira antes desta entrega (a da prospecção) deu 84 arquivos e "1050 passed | 8 skipped (1058)", e a F3 acrescenta um
arquivo, com 21 casos.

---

## Antes da execução: a caixa do Victor

Primeiro, **a auditoria aplica esta v9 do zero**, na pasta dela, numa cópia limpa saída da `c8b9a6c`, e compara os
patch-ids e os bytes das seis fases com os da tabela do começo, e a árvore da F0. Ela mede o sha256 desta v9 e o
patch-id do commit do plano, que a execução tem de repetir. Só então vai ao Victor a caixa do "Li, pode executar". O
texto dela vai antes à auditoria, com o essencial dentro:
- o que a entrega faz, em poucas linhas: a caixinha "LinkedIn" no cartão Publicar do carrossel do gerador; marcada, o
  mesmo clique põe na fila o post do Instagram e o do LinkedIn, com os mesmos slides (um documento PDF no carrossel, uma
  imagem no post de um slide); ela só liga no carrossel sem palavra-chave, sem post do LinkedIn dele na fila ou
  publicado, e com a conexão do LinkedIn na validade;
- o desvio 1 numa linha: a cópia dos slides para o LinkedIn confere antes o JPEG que o PDF não aceita e o limite de 15
  MB do LinkedIn, e recusa com uma frase que diz o que fazer;
- que esta caixa é a aprovação que vale: uma mensagem em outra conversa não conta;
- o que vem depois: o push, com a caixa dele; a prova na prévia, com a caixa "Prova" antes (o login na prévia grava
  na produção, o 644), em que ele clica e que publica de verdade nas duas redes; o PR; e o merge, feito por ele, com a
  caixa do merge antes do link, em que ele confirma o e-mail privado do GitHub (COMECE-AQUI.md:162);
- a primeira hora no ar (o 361): se o merge for perto do fim do dia, ele fica para o dia seguinte.

Depois da caixa, a hora mandada à auditoria e o "pode" dela para o Passo 0.2 (na pasta do DEV) e o Passo 1.

---

## O envio: o push, a prévia, a prova, o PR e o merge

O envio segue o da prospecção (`docs/plans/2026-12-08-prospeccao-por-ramo.md`, "O envio"), com as mesmas lições: a
leitura da produção pela Vercel e, desde 11/12, pelo papel `auditoria_leitura` (COMECE-AQUI.md:132); a mensagem do
merge igual ao título do PR (o 305); o e-mail do merge (o 318, o 333 e o 718); as duas leituras da primeira hora com
hora certa (o 306 e o 361); e a caixa do merge antes de o Victor receber o link do PR (o 480). A auditoria só usa
ferramentas de leitura. Os blocos do envio levam o sha do commit da F5 da execução, que só existe depois dela: cada um
vai à auditoria na hora, com o sha dentro, e o "pode" vale para ele. Todo texto ao Victor vai antes à auditoria, e
toda caixa que autoriza gravar ou apagar fora da cópia abre na aba de quem roda (o 721).

**Envio 1: a conferência antes do push.** Ela se repete, igual, antes do PR e antes da caixa do merge. Na cópia `lx`:
- a `origin/main` ainda na `c8b9a6c`;
- o ramo `linkedin-no-gerador`, com 7 commits sobre a base: a spec, o plano e as cinco fases;
- só o autor da máquina, e só e-mail `users.noreply.github.com`;
- zero `Co-Authored-By` nas mensagens;
- o status limpo;
- nenhuma URL de banco nem host do Supabase no diff do ramo, fora o plano (a mesma busca da prospecção).

**Envio 2: o push do ramo,** com a caixa do Victor. O ramo é novo: o bloco confere antes que ele não existe no GitHub
(`git ls-remote origin refs/heads/linkedin-no-gerador` vazio). O push é `git push origin
refs/heads/linkedin-no-gerador:refs/heads/linkedin-no-gerador`, sem `-u` (nada de `git config` na worktree).

**Envio 3: a prévia.** A auditoria lê o build da prévia: o commit da F5, "Detected Next.js version: 16.4.6",
"MIGRAÇÃO PULADA" e nenhuma linha de nível error.

**Envio 4: a prova na prévia** (a spec, "Como vamos provar", :161-167). A prévia grava no banco de produção e publica
de verdade (COMECE-AQUI.md:160), e o login nela já grava (o 644). Por isso, antes dela, a caixa "Prova" ao Victor, com
o texto lido antes pela auditoria, decide se ela roda, em qual LinkedIn e em qual Instagram os posts saem, e que eles
são apagados à mão logo depois. Quem clica é o Victor, com os passos de tela lidos pela auditoria antes, e a auditoria
lê o banco antes e depois de cada clique, só lendo:
1. um carrossel com palavra-chave, só para ver a caixinha "LinkedIn" desligada, com a frase, sem publicar;
2. um carrossel sem palavra-chave, publicado nas duas redes: a caixinha marcada, o botão "Publicar no Instagram e no
   LinkedIn", e o LinkedIn movido pelo "Remarcar" de Publicações (na prévia não há tique, COMECE-AQUI.md:160);
3. o estado das duas redes no cartão depois do clique, e a caixinha desligada pela trava enquanto o post do LinkedIn
   estiver na fila ou publicado;
4. os dois posts apagados à mão, nas duas redes, com os passos.
O que a prévia não alcança é o tique do QStash, que drena a linha do LinkedIn pelo mesmo código de Publicações, que
esta entrega não muda: na produção, nenhum teste próprio (a spec, :168-171).

**Envio 5: o PR,** com a caixa do Victor. O título é a mensagem do merge (o 305). O corpo vai à auditoria com o sha256,
sem arroba solta, sem e-mail, sem conta, sem nome de pessoa, sem rodapé de IA e sem `Co-Authored-By`. Ele diz o que a
entrega faz e por quê, os desvios da spec, o 729 (a cópia sem teto de tempo), e os números do ensaio e da execução. A
conferência do Envio 1 roda de novo. Depois, o `gh pr create --base main --head linkedin-no-gerador`, com o título e o
`--body-file` do corpo, e o sha do corpo conferido na mesma linha. Ao Victor vai só "o PR #N está aberto", sem o link
(o 480).

**Envio 6: antes do merge.** O merge publica na produção. Vale a ordem:
1. a conferência do Envio 1, de novo;
2. o commit provado é o que vai ao merge: o `git rev-parse HEAD` da cópia, o `git ls-remote` do ramo e o
   `gh pr view linkedin-no-gerador --json headRefOid --jq .headRefOid` dão o mesmo commit;
3. **a caixa do merge**, com o essencial dentro: a mensagem do merge é o título do PR; o "Keep my email addresses
   private" do GitHub tem de estar ligado na conta de quem mescla, e de preferência o "Block command line pushes that
   expose my email" (COMECE-AQUI.md:162, o 333 e o 718); a primeira hora (o 361);
4. a hora mandada à auditoria;
5. a linha de base, pela Vercel e pelo papel `auditoria_leitura`: o último deploy de produção READY (na `c8b9a6c`),
   nenhum build em andamento, o log do build dele, os erros de execução desde 30 min antes, e a fila;
6. o "pode" da auditoria. **Só então** o link do PR vai ao Victor, junto com os passos do merge (o 480). O merge é do
   Victor, no GitHub. A caixa seguinte é de resultado, depois de ele dizer que terminou, e tem "Não fiz / não lembro".

**Envio 7: o deploy do merge,** lido pela auditoria: o deploy novo de produção READY, no sha do merge; no log do
build, o commit do merge, "Detected Next.js version: 16.4.6" e nenhuma linha de nível error. O DEV confere, só
lendo, no domínio de produção e sem cookie (o 357), que o `/entrar` dá 200. O merge não tem e-mail pessoal (`git log
-1 --format='%ae %ce' <sha do merge> | sed 's/[^ ]*@/@/g'` mostra só domínios do GitHub). Se o build cair, a produção
fica no deploy anterior, e o caso vai à caixa, com o log.

**Envio 8: a primeira hora (o 306 e o 361).** O DEV anota as duas horas, contadas do READY: +15 min e +50 min. Em
cada uma, a auditoria lê os erros de execução (nível error/fatal) e a fila, e o DEV cobra a leitura. As duas horas vão
ao relatório. Passa com zero, ou só com o que já estava na linha de base. Se divergir, pare e avise. O primeiro
carrossel real com o LinkedIn marcado é acompanhado pela auditoria, só lendo (a spec, :170-171).

---

## A limpeza

Depois da primeira hora fechada, com a caixa do Victor na aba de quem roda (o 721) e o "pode" da auditoria para cada
item:
- as cópias `lg` (o ensaio) e `lx` (a execução), pelo `git worktree remove`, com o nome curto (COMECE-AQUI.md:165), e
  os ramos `ensaio-linkedin-no-gerador` (só depois da execução, pelo 742) e `linkedin-no-gerador` desta máquina;
- as prévias da Vercel do ramo, pelo `vercel remove <endereço>` (a memória "Apagar um deployment de prévia");
- em `carrossel-linkedin/`: os registros `ensaio-*` e `exec-*`, os 46 relatórios das mutações, o
  `conferir-envio-m4.mjs` (o 741) e as cópias de `antes/`.
