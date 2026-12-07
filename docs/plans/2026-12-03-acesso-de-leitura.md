# O acesso só de leitura da auditoria ao banco de produção (o 276): o plano

> **Para quem executa:** o plano anda fase por fase, com o vermelho antes do verde, e cada bloco de comandos só roda
> com o "pode" da auditoria. Os passos usam caixas (`- [ ]`) para o acompanhamento.

**Objetivo:** a auditoria lê a produção por um papel do banco que enxerga três views da fila e dos eventos, não grava
nada nos dados do painel e entra com uma senha que ninguém lê.

**Arquitetura:** a migração 026 cria o papel `auditoria_leitura` (sem login), as três views e as permissões, e fecha
as funções futuras. O `scripts/migrar.mjs` confere o papel em todo deploy. Dois roteiros locais completam a entrega:
o da senha, que grava a URL fora do repositório e imprime só o verificador SCRAM, e o de leitura, que só lê as views.

**Pilha:** Postgres 17 (o Supabase e o container `postgres:17.6-alpine`), Node 24 com o `node:crypto`, o driver
`postgres` 3.4.9, Vitest (puros e integração).

**Nascido em:** 3/12/2026, sobre a `main` em `d13ba10c42f3f4bfe2cafff4a28497581cf9483b`. A spec é a
`2026-12-03-acesso-de-leitura.md` do scratchpad (`leitura/`), no sha256
`26bebfebea47d0344b0575dae04066a350202aa08d337be46b53989f47187939` (416 linhas), aprovada pela auditoria em 3/12.

**O que o Victor decidiu pela caixa, em 3/12:**
- às 12:12:57, "Banco e LinkedIn": o acesso de leitura vem antes do TikTok e do YouTube;
- às 12:21:37, "O andamento": o que a auditoria lê;
- às 13:26:53 (o carimbo da resposta), na caixa "Funções" (o 502): "Sim, fechar (Recomendado)". A 026 leva o
  `alter default privileges` das funções, e o caso 10 e a mutação 9 ficam.

**A ordem deste plano.** Pelo guia (COMECE-AQUI.md:150-156), o ensaio vem antes do plano. Este documento nasceu como o
plano ESCRITO ANTES do ensaio, com o "pode" da auditoria de 3/12 ("PODE escrever o plano, só escrever, no scratchpad"),
e passou pelas v1.1 a v1.5 durante o ensaio de 7/12. ESTA É A v2, escrita depois do ensaio: ela traz a seção "O que o
ensaio mediu", a guarda v2 com os tamanhos medidos e a execução escrita por inteiro, na cópia `x` e no ramo
`acesso-leitura`. A auditoria a aplica do zero e compara os patch-ids; só então a caixa do "Li, pode executar" vai ao
Victor.

**O ensaio (7/12):** feito na cópia `e`, no ramo `ensaio-leitura`, saído da `d13ba10`, com o `npm ci` e o `.env.local`
vazio, bloco a bloco, com o "pode" da auditoria (a metodochat-b4) em cada um. Os sete commits do ensaio, e o patch-id
de cada um, que a execução tem de repetir, conferido na mesma linha do commit:

| Commit do ensaio | O que é | patch-id |
|---|---|---|
| `5abaf07` | E0: a spec, com a decisão do 502 | `a4d65116541d66d16a31db984440397719c25f09` |
| `60dd798` | F1: o verificador SCRAM | `7cd6450bc03b78294bb77c0377769b4843de81e3` |
| `ab49931` | F2: a 026, a integração dela, o `lib/esquema.ts` e o digital | `3050183d01496f665aa97ba38352898db23b637c` |
| `3a705ed` | F3: a conferência do papel no `scripts/migrar.mjs` | `24ebfdc2daed79aecb2e3fd2bd75614b7d2d3a93` |
| `e677940` | F4: o roteiro da senha | `6e25db09885513f0c510d2800d4e3b5232f3e339` |
| `502c9ef` | F5: a trava e o roteiro de leitura | `3e4888ebbd0948cd250844c741bf96efe8ca777b` |
| `9eb34bf` | F6: o guia | `47fb1972bae6312293c03d82179ff0262bd57fbe` |

O plano entra num commit próprio, logo depois da spec, e não tem par no ensaio: o sha256 desta v2 é conferido no `cp`
dele, e o patch-id dele é medido na aplicação do zero pela auditoria.

---

## As lacunas da spec, preenchidas aqui (vão à auditoria)

1. **Três arquivos de integração, e não um.** A spec fala de um (`auditoria-leitura.integracao.ts`, os casos 1 a 16).
   O plano os divide:
   - `auditoria-leitura.integracao.ts`: os casos 1 a 10, 12, 13, 14 e 17, que leem o banco pelo papel;
   - `conferencia-da-auditoria.integracao.ts`: os casos 15 (de 15a a 15e) e 16 (16a e 16b), que rodam o `scripts/migrar.mjs` de verdade contra
     um schema próprio, no molde do `conferencia-do-kind.integracao.ts:66-69`. Esse molde aplica a pasta pelo próprio
     script, e o registro (`schema_migrations`) passa a ter a 026. O harness não grava o registro, e a conferência só
     lê o papel depois de a 026 constar nele (a lacuna 5);
   - `auditoria-ler.integracao.ts`: o caso 11 e o caminho feliz do roteiro de leitura, rodado como processo.
2. **O CREATE no schema entra no item 2 do CONFERIDO.** A spec diz que o papel "não consegue criar tabela no schema
   do app (provado no teste e no CONFERIDO)", mas a lista do CONFERIDO não traz a pergunta. O plano a põe:
   `has_schema_privilege('auditoria_leitura', current_schema(), 'CREATE')` tem de dar falso. Não dá para medir daqui
   se o `PUBLIC` tem CREATE no `public` da produção; se tiver, o build da 026 cai, e a produção fica na anterior.
3. **O COST da função espiã do caso 13 é positivo.** A spec diz `COST 0`. A doc do CREATE FUNCTION pede um número
   positivo, e o caso usa o `0.0000000000000000000001` do exemplo da doc das views (rules-privileges). O ensaio mede
   se o `COST 0` é recusado.
4. **O caso zera o papel antes de rodar a 026.** O papel e o privilégio padrão das funções são do servidor inteiro, e
   a 026 já rodou no container pelo harness de cada arquivo. Sem zerar, uma linha tirada da 026 (as mutações 7, 8 e
   9) não faria caso nenhum cair. O `beforeAll` do `auditoria-leitura.integracao.ts` faz `alter role … reset all`,
   `connection limit -1` e devolve o EXECUTE padrão ao `PUBLIC`, e só então roda a 026.
5. **A conferência só lê o papel depois de a 026 constar no registro.** O papel é do servidor inteiro: num banco de
   teste em que outro arquivo já rodou a 026, um ensaio a seco num schema vazio acharia o papel sem as views e cairia.
   Por isso, sem a 026 no registro, a conferência diz só isso (e, com `--aplicar`, cai). É o mesmo critério do
   `ESPERADAS_DADOS` (o `noRegistro`, scripts/migrar.mjs:572).
6. **O guia muda em quatro linhas** (a F6): o número de migrações (COMECE-AQUI.md:71 e :73) e o acesso de leitura
   (:132 e :216).
7. **A spec entra no repositório com a decisão do 502:** a linha 13 e o título da seção do 502 (a linha 174) passam a
   dizer o que o Victor decidiu. É a única troca, no E0.
8. **O `tests/auditoria-senha.test.ts` é o primeiro arquivo de `tests/` que roda um processo e grava arquivo.** Ele
   grava só numa pasta temporária (`mkdtemp`), que apaga no fim, e não usa banco nem rede. O caso 5 dele aponta a
   pasta de usuário para dentro do repositório, e o roteiro recusa antes de criar qualquer coisa.
9. **O risco do primeiro deploy com a 026.** A 026 é aplicada e registrada numa transação, e o CONFERIDO roda depois.
   Se o CONFERIDO cair na produção, a 026 fica aplicada, o deploy fica vermelho e a produção continua no deploy
   anterior. Todo deploy seguinte cai no mesmo ponto, até uma entrega nova corrigir. Dois motivos poderiam fazer isso,
   e daqui não dá para medir nenhum (esta máquina não lê o banco de produção):
   - o `PUBLIC` ter CREATE no `public`;
   - um objeto do `public`, de extensão ou não, ser legível pelo `PUBLIC`.
   A spec ("Se algo der errado") fala do CONFERIDO que cai, mas não diz que a 026 fica. O Passo 0.2 mede os dois
   motivos na produção, pelo Victor, antes do ensaio (o 515).
10. **Os casos que a spec não tem,** pedidos pela auditoria na leitura do plano v1:
    - o caso 17 (o 514): uma senha errada é recusada com o 28P01. Sem ele, uma linha `trust` do pg_hba do container
      deixaria qualquer senha entrar, e a prova do verificador seria vazia;
    - o 15d e o 15e (o 518): o connection limit 3 e o SELECT do `anon` numa view derrubam o script. Eles dão caso às
      mutações 20 e 21, nos itens 1 e 3 do CONFERIDO. A mutação 19, no CREATE do item 2, usa o 15c, que já existia.

---

## Mapa dos arquivos

| Arquivo | Fase | O que é | Tamanho medido (postas tiradas) |
|---|---|---|---|
| `docs/specs/2026-12-03-acesso-de-leitura.md` | E0 | a spec aprovada, com a decisão do 502 (novo) | `417 0` |
| `docs/plans/2026-12-03-acesso-de-leitura.md` | Passo 3 | este plano, num commit próprio (no ensaio ele não existe) | conferido pelo sha256 no `cp` |
| `scripts/auditoria-scram.mjs` | F1 | o verificador SCRAM-SHA-256 e a senha nova (novo) | `38 0` |
| `tests/auditoria-scram.test.ts` | F1 | a forma, o sal e a recusa do verificador (novo) | `42 0` |
| `migrations/026-auditoria-leitura.sql` | F2 | o papel, as três views, as permissões e as funções futuras (novo) | `94 0` |
| `testes-integracao/auditoria-leitura.integracao.ts` | F2 | os casos 1 a 10, 12, 13, 14 e 17, com o papel entrando de verdade (novo) | `352 0` |
| `lib/esquema.ts` | F2 | a 026 na `MARCA_DAGUA`, em `naoObservaveis`, com o motivo das tabelas de FEATURE (o 548 e o 549) | `12 0` |
| `testes-integracao/digital.integracao.ts` | F2 | o "TABELA QUE SUMIU" derruba a `events` com `cascade`, porque a view da 026 lê dela (o 548) | `4 1` |
| `scripts/migrar.mjs` | F3 | a sexta conferência, a do papel da auditoria | `150 0` |
| `testes-integracao/conferencia-da-auditoria.integracao.ts` | F3 | os casos 15a a 15e, 16a e 16b, pelo migrar de verdade (novo) | `160 0` |
| `scripts/auditoria-senha.mjs` | F4 | o roteiro da senha (novo) | `57 0` |
| `tests/auditoria-senha.test.ts` | F4 | o roteiro da senha rodado com uma pasta de usuário de mentira (novo) | `125 0` |
| `scripts/auditoria-trava.mjs` | F5 | a trava da saída: a URL, a senha, o host e o ref (novo) | `22 0` |
| `scripts/auditoria-ler.mjs` | F5 | o roteiro de leitura da auditoria (novo) | `100 0` |
| `tests/auditoria-trava.test.ts` | F5 | a trava (novo) | `40 0` |
| `testes-integracao/auditoria-ler.integracao.ts` | F5 | o caso 11 e o caminho feliz do roteiro de leitura (novo) | `94 0` |
| `COMECE-AQUI.md` | F6 | as quatro linhas da lacuna 6 | `4 4` |

E mais nenhum: a guarda do diff confere isso a cada fase. Os tamanhos saíram do `git diff --numstat d13ba10 HEAD` da
cópia `e`, limpa, no `9eb34bf` (às 12:41:27 de 7/12), e são os mesmos que a guarda mede com o
`git diff --no-renames --numstat d13ba10` (a auditoria mediu os dois iguais às 12:41:10). A guarda v2 exige cada um.

---

## Restrições globais

- **Os caminhos.** Todo bloco começa definindo:
  - `S`, o scratchpad da sessão a91e5538:
    `C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/a91e5538-a59e-4262-9a16-a6cba9692578/scratchpad`;
  - `L`, a pasta da entrega: `$S/leitura`;
  - `P`, este plano: `$L/plano.md`;
  - `E`, a cópia: a da execução é a `$S/x`, e a do ensaio foi a `$S/e` (nomes curtos, pelo limite de 260 caracteres do
    Windows, COMECE-AQUI.md:165). Os blocos desta v2 usam a `x`; os das mutações e das voltas do 548, que só rodaram no
    ensaio, ficam com a `e`, como história.
  - A auditoria, ao aplicar o plano do zero, troca `E` e `L` pelos caminhos dela.
- **O ramo da execução:** `acesso-leitura`, saído da `d13ba10` (o do ensaio foi o `ensaio-leitura`). Nunca commitar nem
  empurrar na `main`. Todo commit vem depois de `test "$(git branch --show-current)" = acesso-leitura &&`, e o
  patch-id do commit é conferido na mesma linha, contra o do ensaio (a tabela do começo).
- **O autor** é o do git da máquina (Victor Souza, com o e-mail noreply do GitHub). Sem `--author`, sem rodapé de IA
  (COMECE-AQUI.md, seção 6), e nunca `git config` numa worktree.
- **`git add` com o caminho de cada arquivo.** Nunca `-A` nem `.`.
- **Antes de cada commit,** o `varrer-texto.mjs` nos arquivos da fase, todos "limpo". O commit é um comando à parte,
  rodado depois de ler a saída dos testes.
- **A guarda do diff** (`guarda-leitura.mjs`, contra a `d13ba10`) roda no fim de cada fase e sai com 0.
- **A regra de divergência:** se um sha, a guarda, a varredura, um vermelho ou uma contagem não baterem com o plano,
  pare. Não ajuste nada: mande a saída inteira à auditoria e espere.
- **Nenhum bloco roda sem o "pode" da auditoria**, nem para testar. Um bloco que a ferramenta levar para segundo plano
  não roda de novo: espere o aviso de término e mande a saída inteira (o 362). A saída vai inteira (o 455), e toda hora
  sai de um `date` (o 456).
- **A trava do banco** (os achados 351 e 371): antes de cada suíte, do build e da integração, a linha que procura uma
  variável com URL de banco pelo VALOR:
  `node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1`.
  A integração recebe a `DATABASE_URL_TESTES` só na linha do comando, depois da trava.
- **A integração** roda só contra o container (`127.0.0.1:5434`), com a saída mostrando
  `[rede-global] ALVO: banco de TESTE` (COMECE-AQUI.md:116). O Docker Desktop é aberto pelo Victor.
- **`npx --no-install`** sempre (o 372). O `npm` só roda como está escrito aqui.
- **Os registros com cor:** as contagens se leem sem os códigos ANSI (`sed 's/\x1b\[[0-9;]*m//g'`).
- **O DEV não usa credencial nem o banco de produção.** Esta máquina não tem `.env.local` (a memória do 385). As
  cópias do ensaio e da execução têm um `.env.local` VAZIO, para nada falar com a produção. O roteiro da senha e o de
  leitura NÃO rodam contra a produção no ensaio nem na execução: só nos testes, com uma pasta de usuário de mentira e o
  container. O uso de verdade deles vem depois do merge e da primeira hora, no passo do Victor.
- **No repositório,** nenhum host, ref, senha, URL de banco, nome de cliente nem conta: ele é público. Os testes usam
  um ref de mentira (`abcdefghij0123456789`) e um host com a forma do pooler.
- **O fim de linha.** A cópia da execução nasce em LF (`git -c core.autocrlf=false -c core.eol=lf worktree add`,
  COMECE-AQUI.md:122), e nenhum passo da execução a reescreve pelo git. Os roteiros mantêm o fim de linha que cada
  arquivo tem, e o `git hash-object` normaliza: o blob sai igual ao do ensaio. Na cópia do ensaio, o `git checkout` do
  mutar deixou cinco arquivos em CRLF (o 554), sem efeito no resultado; a execução não roda as mutações.

---

## Passo 0: os roteiros

Os roteiros vêm dos blocos do apêndice A. O `extrair-bloco.mjs` e o `varrer-texto.mjs` são os de 1/12, sem mudança.
O primeiro é criado por qualquer meio e conferido pelo sha256:
- na pasta do DEV, ele é copiado da pasta `menu/` da sessão 34acda5a;
- a auditoria, ao aplicar do zero, o cria a partir do bloco dele.
Os outros saem do plano por ele. O `varrer-texto.mjs` extraído tem de dar o sha256 de 1/12. Os sha256 dos três
roteiros novos entram nesta tabela depois de extraídos, e vão à auditoria antes do primeiro uso. O `prova-leitura.mjs`
é da auditoria, e só é extraído no V.4.

| Roteiro | sha256 |
|---|---|
| `extrair-bloco.mjs` | `8585d040e92f75b0c9f05fa2491cd9a34c7066bac48c4389f6466a6ce307f52a` |
| `varrer-texto.mjs` | `2e5f91e9083f4873102269ec596fe2c62f97cc47d00a310f29898f08173c9a85` |
| `aplicar-trecho.mjs` | `2d2757bdc9a3f12102eba991c9a8514caf73339c2bcfd7f09f49e207f9086b6e` |
| `guarda-leitura.mjs` (a v2, com a f2 do 548 e a TAMANHOS) | `043262954dc48ce54cbe41b7e001e03459bf923a32ff116ade97918f34ce5539` |
| `mutar.mjs` (a v2, com as 19 a 21) | `77c0c3008762b7d245e2596563c596f4abeb716b318d74ae6c398350a1f18a2e` |

Os três primeiros sha256 novos foram medidos no Passo 0.1 do DEV, às 14:32:33 de 3/12, e a auditoria os conferiu com
uma extração própria. O mutar extraído naquela hora era a v1 (`411bdfd4…`), e o Passo 0.3 o troca pela v2. Quem
aplica o plano do zero extrai a v2 direto no Passo 0.1 e pula o 0.3.
Na v1.5 (o 548), a guarda ganhou os dois arquivos da F2: a v1 (`138797ed…`) ficou em `antes/`, e a troca foi a Volta
A (a v1.1, `983e9b5a…`). Na v2, a guarda ganhou a tabela TAMANHOS, com os 16 tamanhos do mapa, e passou a exigir cada
um: um arquivo previsto fora da tabela, fora o plano, é desvio. Na pasta do DEV, a v2 da guarda entra pelo Passo 0.4;
quem aplica do zero a extrai direto no Passo 0.1.

- [ ] **Passo 0.1: extrair os roteiros novos e conferir os cinco**

```bash
S="C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/a91e5538-a59e-4262-9a16-a6cba9692578/scratchpad"
L="$S/leitura"; P="$L/plano.md"
MENU="C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/34acda5a-edea-4edc-a008-86f151875788/scratchpad/menu"
cd "$L" || exit 1
for r in extrair-bloco varrer-texto aplicar-trecho guarda-leitura mutar; do test ! -e "$r.mjs" || { echo "o $r.mjs já existe em leitura/: pare"; exit 1; }; done
cp "$MENU/extrair-bloco.mjs" extrair-bloco.mjs || exit 1
test "$(sha256sum extrair-bloco.mjs | cut -c1-64)" = 8585d040e92f75b0c9f05fa2491cd9a34c7066bac48c4389f6466a6ce307f52a || { echo "o extrair-bloco.mjs não confere: pare"; exit 1; }
for r in varrer-texto aplicar-trecho guarda-leitura mutar; do node extrair-bloco.mjs "$P" "$r.mjs" "$L/$r.mjs" || exit 1; done
test "$(sha256sum varrer-texto.mjs | cut -c1-64)" = 2e5f91e9083f4873102269ec596fe2c62f97cc47d00a310f29898f08173c9a85 || { echo "o varrer-texto.mjs extraído não é o de 1/12: pare"; exit 1; }
sha256sum extrair-bloco.mjs varrer-texto.mjs aplicar-trecho.mjs guarda-leitura.mjs mutar.mjs
for r in extrair-bloco varrer-texto aplicar-trecho guarda-leitura mutar; do node --check "$r.mjs" || { echo "a sintaxe de $r.mjs falhou: pare"; exit 1; }; done
echo "sintaxe dos cinco roteiros: ok"
```

Esperado: nenhuma linha "pare"; quatro "GRAVADO"; os dois sha256 de 1/12 conferidos; os três sha256 novos; e
"sintaxe dos cinco roteiros: ok". Os três sha256 novos vão à auditoria antes do Passo 1.

- [ ] **Passo 0.2: a medida da lacuna 9 na produção, pelo Victor (o 515)**

Antes do ensaio, porque a resposta pode mudar a 026. É uma leitura na produção, e segue o rito: a caixa do Victor, a
hora mandada à auditoria e o "pode" dela. O texto da caixa e os passos de tela vão à auditoria antes. O Victor cola a
consulta abaixo no SQL Editor do painel do Supabase, roda e conta o que apareceu. A consulta devolve só nomes de
objetos, e nenhum dado do painel.

<!-- bloco: consulta-lacuna-9 -->
```sql
select 'o PUBLIC cria no public' as achado, 'public' as objeto
 where has_schema_privilege('public', 'public', 'CREATE')
union all
select 'o PUBLIC lê ou grava', c.relname::text
  from pg_class c
 where c.relnamespace = 'public'::regnamespace
   and c.relkind in ('r', 'p', 'v', 'm', 'f')
   and (has_any_column_privilege('public', c.oid, 'SELECT, INSERT, UPDATE, REFERENCES')
        or has_table_privilege('public', c.oid, 'DELETE, TRUNCATE, TRIGGER, MAINTAIN'))
union all
select 'o PUBLIC usa a sequência', c.relname::text
  from pg_class c
 where c.relnamespace = 'public'::regnamespace
   and c.relkind = 'S'
   and case when c.relkind = 'S'
            then has_sequence_privilege('public', c.oid, 'USAGE, SELECT, UPDATE')
            else false end
union all
select 'o PUBLIC executa security definer', p.oid::regprocedure::text
  from pg_proc p
 where p.pronamespace = 'public'::regnamespace
   and p.prosecdef
   and has_function_privilege('public', p.oid, 'EXECUTE')
union all
select 'aviso do 499: o PUBLIC usa o schema net', 'net'
 where coalesce(has_schema_privilege('public', to_regnamespace('net'), 'USAGE'), false)
order by 1, 2;
```

Esperado: nenhuma linha ("Success. No rows returned"): o caminho do CONFERIDO está livre. Cada linha que sair
derrubaria o CONFERIDO no primeiro deploy, menos a do `net`, que no CONFERIDO é só aviso. Se sair qualquer linha, o
ensaio NÃO começa: a lista vai à auditoria, e a 026 ou a spec mudam antes da F2. A resposta do Victor e a hora entram
no plano, na seção "O que o ensaio mediu".

**Feito em 7/12, antes do ensaio:** a v1 desta consulta deu o 42809 na produção, e a v2 (o CASE no ramo 3, o 540) deu
"Success. No rows returned" (veja "O que o ensaio mediu"). A execução não repete este passo; antes da caixa do merge, o
Victor roda a v2 de novo (o 541, em "O envio").

- [ ] **Passo 0.3: o mutar v2, só na pasta do DEV (o 518)**

O Passo 0.1 do DEV extraiu a v1 do `mutar.mjs` (`411bdfd4…`), sem as mutações 19 a 21. Este passo guarda a v1 ao lado
e extrai a v2 do plano.

```bash
S="C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/a91e5538-a59e-4262-9a16-a6cba9692578/scratchpad"
L="$S/leitura"; P="$L/plano.md"
cd "$L" || exit 1
test "$(sha256sum mutar.mjs | cut -c1-64)" = 411bdfd46cff96829012417a4b2b8abcc0b7440f39adde0f9ea3b51fe90aecf3 || { echo "o mutar.mjs não é a v1: pare"; exit 1; }
test ! -e mutar-v1.mjs || { echo "o mutar-v1.mjs já existe: pare"; exit 1; }
mv mutar.mjs mutar-v1.mjs || exit 1
node extrair-bloco.mjs "$P" mutar.mjs "$L/mutar.mjs" || exit 1
test "$(sha256sum mutar.mjs | cut -c1-64)" = 77c0c3008762b7d245e2596563c596f4abeb716b318d74ae6c398350a1f18a2e || { echo "o mutar.mjs extraído não é a v2: pare"; exit 1; }
node --check mutar.mjs && echo "sintaxe do mutar v2: ok"
sha256sum mutar-v1.mjs mutar.mjs
```

Esperado: "GRAVADO … (221 linhas, do bloco "mutar.mjs")"; nenhuma linha "pare"; "sintaxe do mutar v2: ok"; e os dois
sha256, o `411bdfd4…` da v1 e o `77c0c300…` da v2.

- [ ] **Passo 0.4: a guarda v2, só na pasta do DEV**

A pasta do DEV tem a guarda v1.1 (`983e9b5a…`, da Volta A). Este passo a guarda em `antes/`, extrai a v2 e a roda,
só lendo, na cópia do ensaio, que tem de dar os 16 tamanhos da tabela. Quem aplica do zero pula este passo.

```bash
S="C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/a91e5538-a59e-4262-9a16-a6cba9692578/scratchpad"
L="$S/leitura"; P="$L/plano.md"
cd "$L" || exit 1
test "$(sha256sum guarda-leitura.mjs | cut -c1-64)" = 983e9b5a179f5da9cff131259fc33e5d3843c6765356faae5bf083571f9387b2 || { echo "a guarda não é a v1.1: pare"; exit 1; }
test ! -e antes/guarda-leitura-v1.1-983e9b5a.mjs || { echo "a guarda v1.1 já está em antes/: pare"; exit 1; }
mv guarda-leitura.mjs antes/guarda-leitura-v1.1-983e9b5a.mjs || exit 1
node extrair-bloco.mjs "$P" guarda-leitura.mjs "$L/guarda-leitura.mjs" || exit 1
test "$(sha256sum guarda-leitura.mjs | cut -c1-64)" = 043262954dc48ce54cbe41b7e001e03459bf923a32ff116ade97918f34ce5539 || { echo "a guarda extraída não é a v2: pare"; exit 1; }
node --check guarda-leitura.mjs && echo "sintaxe da guarda v2: ok"
sha256sum antes/guarda-leitura-v1.1-983e9b5a.mjs guarda-leitura.mjs
node guarda-leitura.mjs "$S/e" f6; echo "guarda na cópia do ensaio: $?"
```

Esperado: nenhuma linha "pare"; "GRAVADO" (a guarda); "sintaxe da guarda v2: ok"; os dois sha256; e, na cópia do
ensaio, os 16 "dentro", cada um com ", como no ensaio", "guarda (f6): só o previsto" e 0.

## Passo 1: a cópia da execução

- [ ] **Passo 1.1: criar a cópia, no ramo `acesso-leitura`, com o `.env.local` vazio e o `npm ci`**

```bash
R="C:/Users/Usuario/varandas/MetodoChat"
S="C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/a91e5538-a59e-4262-9a16-a6cba9692578/scratchpad"
E="$S/x"; BASE=d13ba10c42f3f4bfe2cafff4a28497581cf9483b
date '+%d/%m/%Y %H:%M:%S'
cd "$R" || exit 1
git fetch origin || { echo "o fetch falhou: pare"; exit 1; }
test "$(git rev-parse origin/main)" = "$BASE" || { echo "a main mudou: pare"; exit 1; }
test "$(git config user.email | sed 's/.*@//')" = users.noreply.github.com || { echo "o e-mail do git não é o noreply: pare"; exit 1; }
test ! -e "$E" || { echo "a pasta da cópia já existe: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
test -z "$(git branch --list acesso-leitura)" || { echo "o ramo acesso-leitura já existe nesta máquina: pare"; exit 1; }
git ls-remote --exit-code origin refs/heads/acesso-leitura > /dev/null; test $? -eq 2 || { echo "o ramo acesso-leitura já existe no GitHub, ou o ls-remote falhou: pare"; exit 1; }
git -c core.autocrlf=false -c core.eol=lf worktree add -b acesso-leitura "$E" "$BASE" || exit 1
cd "$E" || exit 1
: > .env.local
test -e .env.local && test ! -s .env.local || { echo "o .env.local não está vazio: pare"; exit 1; }
npm ci --no-audit --no-fund 2>&1 | tail -3
node -p "'instalado: next ' + require('./node_modules/next/package.json').version + ' | postgres ' + require('./node_modules/postgres/package.json').version + ' | vitest ' + require('./node_modules/vitest/package.json').version"
printf 'CR no migrar.mjs da cópia: '; tr -cd '\r' < scripts/migrar.mjs | wc -c
git status --porcelain -uall
date '+%d/%m/%Y %H:%M:%S'
```

Esperado: "nenhuma variável com URL de banco"; nenhuma linha "pare"; "instalado: next 16.4.6 | postgres 3.4.9 | vitest
4.1.12" (as do lock, que o ensaio mediu); 0 CR no `migrar.mjs`; e o `git status` vazio (o `.env.local` está no
`.gitignore`).

---

## E0: a spec, num commit próprio

A spec aprovada (`26bebfeb…`) entra em `docs/specs/2026-12-03-acesso-de-leitura.md` com UMA troca, a decisão do 502,
em dois lugares. Os trechos ficam nos blocos abaixo.

<!-- bloco: spec-13-hoje -->
```
**Para o Victor decidir, antes do plano:** o 502, as funções futuras (a seção própria, abaixo).
```

<!-- bloco: spec-13-novo -->
```
**Decidido pelo Victor em 3/12, às 13:26:53, pela caixa "Funções":** "Sim, fechar (Recomendado)". A 026 fecha as
funções futuras (o 502, a seção própria, abaixo).
```

<!-- bloco: spec-174-hoje -->
```
### As funções futuras (o 502): para o Victor decidir
```

<!-- bloco: spec-174-novo -->
```
### As funções futuras (o 502): decidido pelo Victor, "Sim, fechar"
```

- [ ] **Passo E0.1: copiar a spec, aplicar a decisão, varrer, guardar e commitar**

```bash
S="C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/a91e5538-a59e-4262-9a16-a6cba9692578/scratchpad"
L="$S/leitura"; P="$L/plano.md"; E="$S/x"; RAMO=acesso-leitura
SPEC=docs/specs/2026-12-03-acesso-de-leitura.md
cd "$E" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
test -z "$(git status --porcelain -uall)" || { echo "a árvore não está limpa: pare"; exit 1; }
test "$(sha256sum "$L/2026-12-03-acesso-de-leitura.md" | cut -c1-64)" = 26bebfebea47d0344b0575dae04066a350202aa08d337be46b53989f47187939 || { echo "a spec do scratchpad não é a aprovada: pare"; exit 1; }
cp "$L/2026-12-03-acesso-de-leitura.md" "$SPEC"
node "$L/aplicar-trecho.mjs" "$P" "$SPEC" spec-13-hoje spec-13-novo || exit 1
node "$L/aplicar-trecho.mjs" "$P" "$SPEC" spec-174-hoje spec-174-novo || exit 1
git diff --no-index --stat "$L/2026-12-03-acesso-de-leitura.md" "$SPEC"
node "$L/varrer-texto.mjs" "$SPEC" || exit 1
node "$L/guarda-leitura.mjs" "$E" spec || exit 1
```

Esperado: dois "TROCADO"; o `diff --stat` com 1 arquivo, 3 linhas postas e 2 tiradas; "limpo"; e a guarda "só o
previsto".

- [ ] **Passo E0.2: o commit (um comando à parte)**

```bash
S="C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/a91e5538-a59e-4262-9a16-a6cba9692578/scratchpad"
E="$S/x"; RAMO=acesso-leitura; cd "$E" || exit 1
test "$(git branch --show-current)" = "$RAMO" && git add docs/specs/2026-12-03-acesso-de-leitura.md && git commit -q -m "A spec do acesso só de leitura da auditoria ao banco de produção, com a decisão de fechar as funções futuras" && git log -1 --format='%h %s' && test "$(git show HEAD | git patch-id --stable | cut -c1-40)" = a4d65116541d66d16a31db984440397719c25f09 && echo "patch-id igual ao do ensaio (E0, a4d65116…)" && git show --stat --format= HEAD | tail -1 && git hash-object docs/specs/2026-12-03-acesso-de-leitura.md && date '+%d/%m/%Y %H:%M:%S' || { echo "o commit ou o patch-id do E0 não bateu: pare"; exit 1; }
```

Esperado: o commit; "patch-id igual ao do ensaio (E0, a4d65116…)"; "1 file changed, 417 insertions(+)"; o blob da spec,
`eb7de9d4293b58891e85c0f077ad9fa624719d32` (o do ensaio); e o date.

---

## Passo 3: este plano, num commit próprio

Só na execução: no ensaio, o plano não entra na cópia. O plano que vai ao repositório é esta v2, o arquivo que a
auditoria leu e aplicou do zero, conferido pelo sha256 que ela mediu.

- [ ] **Passo 3.1: o plano em `docs/plans/`, a varredura e a guarda**

```bash
S="C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/a91e5538-a59e-4262-9a16-a6cba9692578/scratchpad"
L="$S/leitura"; P="$L/plano.md"; E="$S/x"; RAMO=acesso-leitura
PL=docs/plans/2026-12-03-acesso-de-leitura.md
cd "$E" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
test -z "$(git status --porcelain -uall)" || { echo "a árvore não está limpa: pare"; exit 1; }
test ! -e "$PL" || { echo "o plano já existe na cópia: pare"; exit 1; }
cp "$P" "$PL" && cmp "$P" "$PL" && sha256sum "$PL"
node "$L/varrer-texto.mjs" "$PL" || exit 1
node "$L/guarda-leitura.mjs" "$E" plano; echo "guarda: $?"
```

Esperado: o sha256 da v2, o mesmo da trava do "pode" deste bloco (o plano não pode trazer o próprio sha256; o cmp prova
que a cópia é igual ao `$P` travado); "limpo … (LF)"; a guarda com o "dentro" da spec (`417 0`, como no ensaio)
e o do plano (conferido pelo sha256 no cp), "guarda (plano): só o previsto" e 0.

- [ ] **Passo 3.2: o commit do plano (um comando à parte)**

```bash
cd "C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/a91e5538-a59e-4262-9a16-a6cba9692578/scratchpad/x" || exit 1
test "$(git branch --show-current)" = acesso-leitura && git add docs/plans/2026-12-03-acesso-de-leitura.md && git commit -q -m "O plano do acesso só de leitura da auditoria: o ensaio de 7/12, as fases e o envio" && git log -1 --format='%h %s' && git show HEAD | git patch-id --stable && date '+%d/%m/%Y %H:%M:%S'
```

Esperado: o commit e um patch-id, comparado com o que a auditoria mediu ao aplicar o plano do zero.

---

## F1: o verificador SCRAM

**Arquivos:** `tests/auditoria-scram.test.ts` (novo, primeiro) e `scripts/auditoria-scram.mjs` (novo).
**O que ela entrega às outras fases:** `verificadorScram(senha, sal?)`, que devolve o texto
`SCRAM-SHA-256$4096:<sal>$<StoredKey>:<ServerKey>` e recusa uma senha fora do base64url; `senhaNova()`, com 43
caracteres do base64url; e `ITERACOES` (4096).

O teste vem primeiro. Ele cai porque o módulo não existe.

<!-- bloco: tests/auditoria-scram.test.ts -->
```ts
// O VERIFICADOR SCRAM DA SENHA DA AUDITORIA (scripts/auditoria-scram.mjs; docs/specs/2026-12-03-acesso-de-leitura.md,
// "A unidade"). A prova de que o Postgres aceita o verificador é a integração, com o papel entrando de verdade
// (testes-integracao/auditoria-leitura.integracao.ts); aqui ficam a forma, o sal e as recusas.
import { describe, expect, it } from "vitest";
import { ITERACOES, senhaNova, verificadorScram } from "@/scripts/auditoria-scram.mjs";

const FORMA = /^SCRAM-SHA-256\$4096:[A-Za-z0-9+/]{22}==\$[A-Za-z0-9+/]{43}=:[A-Za-z0-9+/]{43}=$/;
const SAL = Buffer.alloc(16, 7);

describe("o verificador SCRAM da auditoria", () => {
  it("scram 1: tem a forma do Postgres, com 4096 iterações e o sal de 16 bytes", () => {
    expect(ITERACOES).toBe(4096);
    expect(verificadorScram(senhaNova())).toMatch(FORMA);
  });

  it("scram 2: a mesma senha com o mesmo sal dá o mesmo verificador, e outro sal dá outro", () => {
    const senha = senhaNova();
    expect(verificadorScram(senha, SAL)).toBe(verificadorScram(senha, SAL));
    expect(verificadorScram(senha, Buffer.alloc(16, 8))).not.toBe(verificadorScram(senha, SAL));
  });

  it("scram 3: sem o sal dado, o sal é sorteado a cada vez", () => {
    const senha = senhaNova();
    expect(verificadorScram(senha)).not.toBe(verificadorScram(senha));
  });

  it("scram 4: a senha não aparece no verificador", () => {
    const senha = senhaNova();
    expect(verificadorScram(senha)).not.toContain(senha);
  });

  it("scram 5: recusa uma senha fora do base64url, e a vazia", () => {
    expect(() => verificadorScram("senha com espaço")).toThrow(/base64url/);
    expect(() => verificadorScram("")).toThrow(/base64url/);
  });

  it("scram 6: a senha nova tem 43 caracteres do base64url, e muda a cada vez", () => {
    const senha = senhaNova();
    expect(senha).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(senhaNova()).not.toBe(senha);
  });
});
```

<!-- bloco: scripts/auditoria-scram.mjs -->
```js
// O VERIFICADOR SCRAM-SHA-256 DE UMA SENHA, no formato que o Postgres guarda (docs/specs/2026-12-03-acesso-de-leitura.md,
// "O roteiro da senha"). É ele, e não a senha, que vai ao `alter role ... password '...'`: pela doc do CREATE ROLE do
// PostgreSQL 17, uma senha dada já no formato SCRAM "is stored as-is". Assim a senha não passa pelo banco, pelo
// histórico do SQL do painel nem pelo chat.
//
// A CONTA É A DO SCRAM-SHA-256 (RFC 7677), a mesma do Postgres:
//   SaltedPassword = PBKDF2-HMAC-SHA-256(senha, sal, iterações)
//   ClientKey      = HMAC(SaltedPassword, "Client Key")
//   StoredKey      = SHA-256(ClientKey)
//   ServerKey      = HMAC(SaltedPassword, "Server Key")
// e o texto é `SCRAM-SHA-256$<iterações>:<sal>$<StoredKey>:<ServerKey>`, tudo em base64, com o sal de 16 bytes e as
// 4096 iterações que o Postgres usa por padrão.
//
// A SENHA É SÓ ASCII, DE PROPÓSITO: o Postgres passa a senha pelo SASLprep antes do PBKDF2, e numa senha só com letras,
// números, "-" e "_" o SASLprep não muda nada. Por isso a função recusa qualquer outra senha, em vez de imitar o
// SASLprep.
//
// MÓDULO PURO: sem banco, sem rede e sem arquivo. Quem grava a URL é o scripts/auditoria-senha.mjs.
import { createHash, createHmac, pbkdf2Sync, randomBytes } from "node:crypto";

export const ITERACOES = 4096;

/** O verificador SCRAM-SHA-256 da senha, com um sal sorteado (ou o dado, nos testes). */
export function verificadorScram(senha, sal = randomBytes(16)) {
  if (typeof senha !== "string" || !/^[A-Za-z0-9_-]+$/.test(senha)) {
    throw new Error("a senha tem de ser base64url (A-Z, a-z, 0-9, - e _)");
  }
  const salgada = pbkdf2Sync(senha, sal, ITERACOES, 32, "sha256");
  const doCliente = createHmac("sha256", salgada).update("Client Key").digest();
  const guardada = createHash("sha256").update(doCliente).digest();
  const doServidor = createHmac("sha256", salgada).update("Server Key").digest();
  return `SCRAM-SHA-256$${ITERACOES}:${sal.toString("base64")}$${guardada.toString("base64")}:${doServidor.toString("base64")}`;
}

/** Uma senha nova: 32 bytes sorteados, em base64url (43 caracteres, nenhum que precise de escape numa URL). */
export function senhaNova() {
  return randomBytes(32).toString("base64url");
}
```

- [ ] **Passo F1.1: o teste, e o vermelho medido com o módulo ausente**

```bash
S="C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/a91e5538-a59e-4262-9a16-a6cba9692578/scratchpad"
L="$S/leitura"; P="$L/plano.md"; E="$S/x"; RAMO=acesso-leitura
cd "$E" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
test -z "$(git status --porcelain -uall)" || { echo "a árvore não está limpa: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
node "$L/extrair-bloco.mjs" "$P" tests/auditoria-scram.test.ts tests/auditoria-scram.test.ts || exit 1
npx --no-install vitest run tests/auditoria-scram.test.ts > "$L/exec-f1-vermelho.log" 2>&1; echo "vitest: $?"
sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f1-vermelho.log" | grep -n -E "auditoria-scram|Error|^\s*(Test Files|Tests)\s" | head -12
```

Esperado: "GRAVADO"; "vitest: 1"; o arquivo cai ao carregar o `@/scripts/auditoria-scram.mjs`, que ainda não existe
(a frase exata do vitest fica no log e vai à auditoria); "Test Files 1 failed (1)"; nenhum caso roda. Um vermelho por
outro motivo faz parar.

- [ ] **Passo F1.2: o módulo, o verde, as suítes, a varredura e a guarda**

```bash
S="C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/a91e5538-a59e-4262-9a16-a6cba9692578/scratchpad"
L="$S/leitura"; P="$L/plano.md"; E="$S/x"; RAMO=acesso-leitura
cd "$E" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
node "$L/extrair-bloco.mjs" "$P" scripts/auditoria-scram.mjs scripts/auditoria-scram.mjs || exit 1
npx --no-install vitest run tests/auditoria-scram.test.ts > "$L/exec-f1-verde.log" 2>&1; echo "vitest: $?"
sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f1-verde.log" | grep -n -E "^\s*(Test Files|Tests)\s"
npm run typecheck > "$L/exec-f1-tsc.log" 2>&1; echo "typecheck: $?"
npm run lint > "$L/exec-f1-lint.log" 2>&1; echo "lint: $?"
npm test > "$L/exec-f1-puros.log" 2>&1; echo "puros: $?"; sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f1-puros.log" | grep -n -E "^\s*(Test Files|Tests)\s"
node "$L/varrer-texto.mjs" tests/auditoria-scram.test.ts scripts/auditoria-scram.mjs || exit 1
node "$L/guarda-leitura.mjs" "$E" f1; echo "guarda: $?"
```

Esperado: "GRAVADO"; "vitest: 0" e "Tests 6 passed (6)"; o typecheck e o lint com 0; os puros com 0, 170 arquivos e
3 987 casos (os 169 e 3 981 da `d13ba10`, mais este arquivo e os seus 6); "limpo" nos dois (LF); a guarda com os três
"dentro" (a spec e os dois da fase), os tamanhos impressos e "guarda (f1): só o previsto".

- [ ] **Passo F1.3: o commit (um comando à parte)**

```bash
cd "C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/a91e5538-a59e-4262-9a16-a6cba9692578/scratchpad/x" || exit 1
test "$(git branch --show-current)" = acesso-leitura && git add tests/auditoria-scram.test.ts scripts/auditoria-scram.mjs && git commit -q -m "O verificador SCRAM-SHA-256 de uma senha, no formato que o Postgres guarda, para o login da auditoria" -m "É ele, e não a senha, que vai ao alter role do painel do Supabase: o Postgres guarda um verificador SCRAM como veio, e a senha não passa pelo banco, pelo histórico do SQL nem pelo chat." && git log -1 --format='%h %s' && test "$(git show HEAD | git patch-id --stable | cut -c1-40)" = 7cd6450bc03b78294bb77c0377769b4843de81e3 && echo "patch-id igual ao do ensaio (F1, 7cd6450b…)" && date '+%d/%m/%Y %H:%M:%S' || { echo "o commit ou o patch-id da F1 não bateu: pare"; exit 1; }
```

Esperado: o commit, "patch-id igual ao do ensaio (F1, 7cd6450b…)" e o date. Os blobs saem iguais aos do ensaio (os do
"O que o ensaio mediu").

---

## F2: a migração 026 e a integração dela

**Arquivos:** `testes-integracao/auditoria-leitura.integracao.ts` (novo, primeiro), `migrations/026-auditoria-leitura.sql`
(nova), e as duas mudanças que a 026 exige fora dela (o 548): `lib/esquema.ts` e `testes-integracao/digital.integracao.ts`.
**Usa:** `verificadorScram` e `senhaNova` da F1.
**O que ela entrega às outras fases:** o papel `auditoria_leitura` e as views `auditoria_fila`,
`auditoria_publicacoes` e `auditoria_atividade`, no `current_schema()`.

A 026 segue o molde da 020: o schema é o `current_schema()` e o criador é o `current_user`, num bloco `do`. O
`alter default privileges` das funções vai SEM o `in schema` (a KB do Supabase do 502). A 026 é idempotente, e o
caso 12 prova isso.

O arquivo de integração tem os casos 1 a 10, 12, 13, 14 e 17 (o 17 é novo, do 514: a senha errada recusada). O
vermelho dele é UM só: o `beforeAll` cai com "a 026-auditoria-leitura.sql não está na pasta migrations/", antes de
qualquer caso. Que cada caso cai pelo motivo dele quem prova são as mutações (1 a 9, 13 e 14). O caso 17 não tem
mutação: o que ele prova é do container (o pg_hba), e não do código.

<!-- bloco: testes-integracao/auditoria-leitura.integracao.ts -->
```ts
// O ACESSO SÓ DE LEITURA DA AUDITORIA (a 026; docs/specs/2026-12-03-acesso-de-leitura.md, "Os testes"), conferido no
// container com o papel ENTRANDO de verdade: o arquivo dá ao `auditoria_leitura` um login com um verificador da mesma
// função do roteiro da senha (scripts/auditoria-scram.mjs), conecta com a senha pelo TCP e, no fim, volta o papel a
// `nologin` e sem senha. Assim as configurações de login valem, e o verificador fica provado contra o Postgres. O
// caso 17 entra com OUTRA senha e espera a recusa (28P01): sem ele, uma linha `trust` do pg_hba do container deixaria
// qualquer senha entrar, e a prova do verificador seria vazia (o 514).
//
// O PAPEL E O PRIVILÉGIO PADRÃO DAS FUNÇÕES SÃO DO SERVIDOR INTEIRO, e a 026 já rodou no container pelo harness de
// cada arquivo. Por isso o `beforeAll` ZERA o papel (as configurações e o limite de conexões), devolve o EXECUTE padrão
// das funções ao `PUBLIC`, e só então roda a 026: sem isso, uma linha tirada da 026 não faria caso nenhum cair.
//
// AS TENTATIVAS DE GRAVAR DE VERDADE (o caso 7) FICAM AQUI, no container, e nunca na produção (o 505).
//
// O `anon` e o `authenticated` só existem no Supabase. O caso 9 os cria quando eles não existem, como o teste da 020
// (testes-integracao/sem-permissao-publica.integracao.ts), e só os apaga quem os criou.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import postgres from "postgres";
import { bancoDescartavel } from "./harness";
import { migracoesEmOrdem } from "./migracoes";
import { urlComSchema, urlDoBanco } from "./banco-descartavel";
import { sslDaUrl } from "@/lib/conexao";
import { senhaNova, verificadorScram } from "@/scripts/auditoria-scram.mjs";

const banco = bancoDescartavel();
const sql = () => banco.db().sql();
const PAPEL = "auditoria_leitura";
const VIEWS = ["auditoria_atividade", "auditoria_fila", "auditoria_publicacoes"];
const SENHA = senhaNova();
const MARCA = `marca_${process.pid}_${Date.now()}`;
const avisos: string[] = [];
const ids = { dm: "", instagram: "", linkedin: "", evento: "" };
const papeisCriados: string[] = [];
let logou = false;
let papel: postgres.Sql | null = null;

const m026 = () => {
  const m = migracoesEmOrdem().find((x) => x.nome === "026-auditoria-leitura.sql");
  if (!m) throw new Error("a 026-auditoria-leitura.sql não está na pasta migrations/");
  return m;
};

/** A URL do schema descartável, com o papel e a senha no lugar do dono. */
function urlDoPapel(): string {
  const u = new URL(urlComSchema(urlDoBanco(), banco.nome()));
  u.username = PAPEL;
  u.password = SENHA;
  return u.toString();
}

/** O código do erro de um comando do papel numa transação `read write`, em que o `read_only` padrão não vale. */
async function erroAoGravar(texto: string): Promise<string> {
  try {
    await papel!.begin("read write", (tx) => tx.unsafe(texto));
    return "nenhum erro";
  } catch (e) {
    return (e as { code?: string }).code ?? String(e);
  }
}

/** O código do erro de uma leitura do papel. */
async function erroAoLer(texto: string): Promise<string> {
  try {
    await papel!.unsafe(texto);
    return "nenhum erro";
  } catch (e) {
    return (e as { code?: string }).code ?? String(e);
  }
}

async function gravar(texto: string, params: unknown[]): Promise<string> {
  const [linha] = (await sql().query(texto, params)) as { id: string }[];
  return linha.id;
}

beforeAll(async () => {
  const migracao = m026();
  await sql().query(`alter role ${PAPEL} reset all`);
  await sql().query(`alter role ${PAPEL} connection limit -1`);
  await sql().query(`alter default privileges for role current_user grant execute on functions to public`);
  await sql().query(migracao.comandos);
  await sql().query(`alter role ${PAPEL} with login password '${verificadorScram(SENHA)}'`);
  logou = true;

  ids.dm = await gravar(
    `insert into queue (kind, contact_ig_id, dedupe_key, payload) values ('dm_link', $1, $2, $3::jsonb) returning id`,
    [MARCA, `${MARCA}_dm`, { texto: MARCA }]
  );
  ids.instagram = await gravar(
    `insert into queue (kind, dedupe_key, payload) values ('publicacao', $1, $2::jsonb) returning id`,
    [
      `${MARCA}_instagram`,
      {
        forma: "imagem",
        caminhos: ["x/foto.jpg"],
        legenda: "a legenda",
        media_id: "1",
        chave_que_ninguem_mediu: MARCA,
      },
    ]
  );
  ids.linkedin = await gravar(
    `insert into queue (kind, dedupe_key, payload, error) values ('publicacao_linkedin', $1, $2::jsonb, $3) returning id`,
    [
      `${MARCA}_linkedin`,
      {
        forma: "video",
        caminhos: ["x/video.mp4"],
        texto: "o texto do post",
        video_urn: "urn:li:video:1",
        upload_token: `token_${MARCA}`,
        partes: [1, 2, 3].map((n) => ({ url: `https://api.exemplo.invalid/upload/${MARCA}/${n}`, primeiro: n, ultimo: n })),
        etags: ["etag-1"],
      },
      `o LinkedIn recusou https://api.exemplo.invalid/rest/videos?action=finalizeUpload&chave=${MARCA} (400)`,
    ]
  );
  ids.evento = await gravar(`insert into events (type, payload) values ('teste_auditoria', $1::jsonb) returning id`, [
    { segredo: MARCA },
  ]);

  const url = urlDoPapel();
  papel = postgres(url, {
    max: 1,
    prepare: false,
    ssl: sslDaUrl(url),
    onnotice: (n) => {
      avisos.push(String(n.message));
    },
  });
});

afterAll(async () => {
  await papel?.end();
  // O papel e os papéis da API são do servidor inteiro: este arquivo só desfaz o que fez.
  if (logou) await sql().query(`alter role ${PAPEL} with nologin password null`);
  for (const nome of papeisCriados) {
    await sql().query(`drop owned by ${nome}`);
    await sql().query(`drop role if exists ${nome}`);
  }
});

describe("o acesso só de leitura da auditoria", () => {
  it("caso 1: o papel tem os atributos do CONFERIDO, o connection limit 2 e as três configurações", async () => {
    const [r] = (await sql().query(
      `select r.rolsuper, r.rolbypassrls, r.rolcreaterole, r.rolcreatedb, r.rolreplication, r.rolconnlimit,
              coalesce((select array_agg(x order by x)
                          from pg_db_role_setting s, unnest(s.setconfig) as x
                         where s.setrole = r.oid and s.setdatabase = 0), '{}') as configuracoes,
              (select count(*)::int from pg_auth_members m where m.member = r.oid) as membro_de
         from pg_roles r
        where r.rolname = $1`,
      [PAPEL]
    )) as Record<string, unknown>[];
    expect({ ...r }).toEqual({
      rolsuper: false,
      rolbypassrls: false,
      rolcreaterole: false,
      rolcreatedb: false,
      rolreplication: false,
      rolconnlimit: 2,
      configuracoes: [
        "default_transaction_read_only=on",
        "idle_in_transaction_session_timeout=60s",
        "statement_timeout=15s",
      ],
      membro_de: 0,
    });
  });

  it("caso 2: no login, o papel é ele mesmo, e as três configurações valem", async () => {
    const [r] = await papel!`
      select current_user as usuario,
             current_setting('default_transaction_read_only') as somente_leitura,
             current_setting('statement_timeout') as tempo,
             current_setting('idle_in_transaction_session_timeout') as ocioso`;
    expect({ ...r }).toEqual({ usuario: PAPEL, somente_leitura: "on", tempo: "15s", ocioso: "1min" });
  });

  it("caso 3: as três views devolvem as linhas que o dono gravou", async () => {
    const fila = (await papel!.unsafe(`select id::text as id from auditoria_fila`)).map((l) => l.id);
    expect(fila).toEqual(expect.arrayContaining([ids.dm, ids.instagram, ids.linkedin]));
    const publicacoes = (await papel!.unsafe(`select id::text as id from auditoria_publicacoes`)).map((l) => l.id);
    expect(publicacoes).toEqual(expect.arrayContaining([ids.instagram, ids.linkedin]));
    const atividade = (await papel!.unsafe(`select id::text as id from auditoria_atividade`)).map((l) => l.id);
    expect(atividade).toContain(ids.evento);
  });

  it("caso 4: as publicações não trazem as DMs, o upload_token nem as partes, e as contagens batem", async () => {
    const linhas = await papel!.unsafe(
      `select id::text as id, kind, payload, partes_total, partes_enviadas from auditoria_publicacoes`
    );
    expect(linhas.map((l) => l.id)).not.toContain(ids.dm);
    expect(linhas.every((l) => l.kind === "publicacao" || l.kind === "publicacao_linkedin")).toBe(true);
    const linkedin = linhas.find((l) => l.id === ids.linkedin)!;
    expect(Object.keys(linkedin.payload).sort()).toEqual(["caminhos", "etags", "forma", "texto", "video_urn"]);
    expect(JSON.stringify(linkedin.payload)).not.toContain(MARCA);
    expect(linkedin.partes_total).toBe(3);
    expect(linkedin.partes_enviadas).toBe(1);
  });

  it("caso 5: o error sai com as URLs trocadas por [endereço], nas duas views", async () => {
    const esperado = "o LinkedIn recusou [endereço] (400)";
    const [fila] = await papel!.unsafe(`select error from auditoria_fila where id = $1`, [ids.linkedin]);
    const [publicacao] = await papel!.unsafe(`select error from auditoria_publicacoes where id = $1`, [ids.linkedin]);
    expect(fila.error).toBe(esperado);
    expect(publicacao.error).toBe(esperado);
  });

  it("caso 6: SELECT nas tabelas é negado", async () => {
    for (const tabela of ["queue", "events", "accounts", "config"]) {
      expect(await erroAoLer(`select 1 from ${tabela} limit 1`), tabela).toBe("42501");
    }
  });

  it("caso 7: gravar nas tabelas e nas views é negado, também com o read_only desligado e a transação read write", async () => {
    await papel!.unsafe(`set default_transaction_read_only = off`);
    const tentativas = [
      `insert into queue (kind, dedupe_key) values ('dm_link', '${MARCA}_gravar')`,
      `update queue set status = 'sent'`,
      `delete from queue`,
      `insert into events (type) values ('teste_auditoria')`,
      `update events set type = 'outro'`,
      `delete from events`,
      `insert into auditoria_fila (kind) values ('dm_link')`,
      `update auditoria_fila set status = 'sent'`,
      `delete from auditoria_fila`,
      `insert into auditoria_publicacoes (kind) values ('publicacao')`,
      `update auditoria_publicacoes set status = 'sent'`,
      `delete from auditoria_publicacoes`,
    ];
    for (const t of tentativas) expect(await erroAoGravar(t), t).toBe("42501");
    await papel!.unsafe(`reset default_transaction_read_only`);
    const [{ v }] = await papel!`select current_setting('default_transaction_read_only') as v`;
    expect(v).toBe("on");
  });

  it("caso 8: criar tabela no schema é negado", async () => {
    expect(await erroAoGravar(`create table tabela_da_auditoria (id int)`)).toBe("42501");
    expect(await erroAoGravar(`create table "${banco.nome()}".tabela_da_auditoria (id int)`)).toBe("42501");
  });

  it("caso 9: o PUBLIC não tem nada nas views, e o anon e o authenticated perdem o SELECT quando a 026 roda", async () => {
    const [{ n }] = (await sql().query(
      `select count(*)::int as n
         from pg_class c, lateral aclexplode(c.relacl) a
        where c.relnamespace = current_schema()::regnamespace and c.relname = any($1) and a.grantee = 0`,
      [VIEWS]
    )) as { n: number }[];
    expect(n).toBe(0);
    for (const nome of ["anon", "authenticated"]) {
      const [{ existe }] = (await sql().query(`select exists (select 1 from pg_roles where rolname = $1) as existe`, [
        nome,
      ])) as { existe: boolean }[];
      if (!existe) {
        await sql().query(`create role ${nome} nologin`);
        papeisCriados.push(nome);
      }
    }
    await sql().query(`grant select on ${VIEWS.join(", ")} to anon, authenticated`);
    await sql().query(m026().comandos);
    const [{ leem }] = (await sql().query(
      `select count(*)::int as leem
         from pg_roles r, unnest($1::text[]) as v(nome)
        where r.rolname in ('anon', 'authenticated') and has_table_privilege(r.rolname, to_regclass(v.nome), 'SELECT')`,
      [VIEWS]
    )) as { leem: number }[];
    expect(leem).toBe(0);
  });

  it("caso 10: uma função criada pelo dono depois da 026 não é executável pelo papel (o 502)", async () => {
    await sql().query(`create function funcao_futura() returns int language sql as 'select 1'`);
    try {
      expect(await erroAoLer(`select funcao_futura()`)).toBe("42501");
    } finally {
      await sql().query(`drop function funcao_futura()`);
    }
  });

  it("caso 12: a 026 roda duas vezes seguidas sem erro e sem mudar nada", async () => {
    const retrato = async () => ({
      views: (
        await sql().query(
          `select c.relname, pg_get_viewdef(c.oid) as definicao, c.reloptions, c.relacl::text as acl
             from pg_class c
            where c.relnamespace = current_schema()::regnamespace and c.relname = any($1)
            order by 1`,
          [VIEWS]
        )
      ).map((l) => ({ ...(l as object) })),
      papel: (
        await sql().query(
          `select r.rolconnlimit, r.rolcanlogin, s.setconfig
             from pg_roles r
             left join pg_db_role_setting s on s.setrole = r.oid and s.setdatabase = 0
            where r.rolname = $1`,
          [PAPEL]
        )
      ).map((l) => ({ ...(l as object) })),
      funcoes: (
        await sql().query(
          `select d.defaclacl::text as acl
             from pg_default_acl d
            where d.defaclrole = current_user::regrole and d.defaclnamespace = 0 and d.defaclobjtype = 'f'`
        )
      ).map((l) => ({ ...(l as object) })),
    });
    const antes = await retrato();
    await sql().query(m026().comandos);
    await sql().query(m026().comandos);
    expect(await retrato()).toEqual(antes);
  });

  it("caso 13: uma função temporária barata no WHERE não vê as linhas que a view esconde (o 503)", async () => {
    avisos.length = 0;
    await papel!.begin("read write", async (tx) => {
      await tx.unsafe(
        `create function pg_temp.espia(k text, i uuid) returns boolean language plpgsql
           cost 0.0000000000000000000001
           as $$ begin raise notice 'espia % %', k, i; return true; end $$`
      );
      await tx.unsafe(`select id from auditoria_publicacoes where pg_temp.espia(kind, id)`);
      await tx.unsafe(`drop function pg_temp.espia(text, uuid)`);
    });
    expect(avisos.length).toBeGreaterThanOrEqual(2);
    for (const aviso of avisos) {
      expect(aviso).toMatch(/^espia publicacao(_linkedin)? /);
      expect(aviso).not.toContain(ids.dm);
    }
  });

  it("caso 14: uma chave que ninguém mediu, gravada no payload de uma publicação, não aparece (o 504)", async () => {
    const [instagram] = await papel!.unsafe(`select payload from auditoria_publicacoes where id = $1`, [ids.instagram]);
    expect(Object.keys(instagram.payload).sort()).toEqual(["caminhos", "forma", "legenda", "media_id"]);
    expect(JSON.stringify(instagram.payload)).not.toContain(MARCA);
  });

  it("caso 17: uma senha errada é recusada (28P01), e a prova do verificador não passa por uma linha trust (o 514)", async () => {
    const u = new URL(urlDoPapel());
    u.password = senhaNova();
    const outra = u.toString();
    const errado = postgres(outra, { max: 1, prepare: false, ssl: sslDaUrl(outra), onnotice: () => {}, connect_timeout: 10 });
    let codigo = "nenhum erro: a senha errada entrou";
    try {
      await errado`select 1`;
    } catch (e) {
      codigo = (e as { code?: string }).code ?? String(e);
    } finally {
      await errado.end({ timeout: 1 }).catch(() => {});
    }
    expect(codigo).toBe("28P01");
  });
});
```

<!-- bloco: migrations/026-auditoria-leitura.sql -->
```sql
-- O ACESSO SÓ DE LEITURA DA AUDITORIA AO BANCO (o 276; docs/specs/2026-12-03-acesso-de-leitura.md).
--
-- O QUE ELA CRIA:
--   - o papel `auditoria_leitura`, SEM login e SEM senha. O login vem depois, à mão, pelo SQL do painel do Supabase,
--     com o verificador SCRAM que o scripts/auditoria-senha.mjs imprime: a senha nunca passa por aqui;
--   - três views no schema do app, as únicas coisas que o papel lê:
--       auditoria_fila         a fila inteira, sem as colunas dos seguidores, com as URLs do `error` mascaradas;
--       auditoria_publicacoes  só as publicações, com o payload pela lista de chaves permitidas de cada kind;
--       auditoria_atividade    os eventos, só o id, o type e a hora.
--
-- AS VIEWS SÃO DO DONO DAS TABELAS, E SEM `security_invoker`, de propósito: elas leem a fila com as permissões do dono,
-- que passa pelo RLS sem policy da 019. Com o `security_invoker`, o papel leria zero linhas. Por isso elas não podem
-- ficar ao alcance da API pública: o `PUBLIC`, o `anon` e o `authenticated` perdem tudo nelas (a condição do aviso
-- 0010 do Security Advisor do Supabase, o 501).
--
-- A `auditoria_publicacoes` É A ÚNICA QUE FILTRA LINHAS, e por isso leva o `security_barrier` (o 503): sem ele, uma
-- função temporária barata posta no WHERE rodaria antes do filtro da view, e as linhas das DMs sairiam nos avisos.
--
-- O PAYLOAD É POR LISTA DE CHAVES PERMITIDAS, e não por subtração (o 504): a view monta um objeto só com as chaves
-- medidas do kind da linha. O `upload_token` e as `partes` do vídeo do LinkedIn (o 496) ficam de fora, e uma chave
-- que o código gravar no futuro também, até uma migração a pôr na lista. Das partes sai só a contagem.
--
-- O QUE O PAPEL NÃO CONSEGUE: ler as tabelas, gravar, criar no schema e abrir mais de 2 conexões. As três
-- configurações do papel são proteção a mais, e não a garantia, porque a sessão pode mudá-las. A garantia são os
-- GRANTs, e o CONFERIDO do scripts/migrar.mjs prova cada um em todo deploy.
--
-- AS FUNÇÕES FUTURAS (o 502), decidido pelo Victor em 3/12/2026, pela caixa "Funções" ("Sim, fechar"): toda função
-- que o criador das migrações criar daqui em diante, em qualquer schema, nasce sem o EXECUTE do `PUBLIC`. O comando
-- vai SEM o `in schema`, porque um privilégio padrão com `in schema` não tira o padrão do `PUBLIC` nas funções. O app
-- entra como o dono e não sente nada.
--
-- O SCHEMA É O `current_schema()` E O CRIADOR É O `current_user`, como na 020: o `public` e o `postgres` na produção,
-- o schema descartável e o dono dele nos testes.
--
-- IDEMPOTENTE: o papel só nasce se não existir (papel é do servidor inteiro), as views são `create or replace`, e
-- GRANT, REVOKE e ALTER repetidos não mudam nada.
do $$
begin
  if not exists (select 1 from pg_roles where rolname = 'auditoria_leitura') then
    create role auditoria_leitura nologin;
  end if;
end $$;
alter role auditoria_leitura connection limit 2;
alter role auditoria_leitura set default_transaction_read_only = on;
alter role auditoria_leitura set statement_timeout = '15s';
alter role auditoria_leitura set idle_in_transaction_session_timeout = '60s';

create or replace view auditoria_fila as
  select q.id, q.kind, q.status, q.attempts, q.not_before, q.claimed_at, q.sent_at, q.created_at, q.account_id,
         q.automation_id, regexp_replace(q.error, 'https?://[^[:space:]]+', '[endereço]', 'g') as error
    from queue q;

create or replace view auditoria_publicacoes with (security_barrier) as
  select q.id, q.kind, q.status, q.attempts, q.not_before, q.claimed_at, q.sent_at, q.created_at, q.account_id,
         q.automation_id, regexp_replace(q.error, 'https?://[^[:space:]]+', '[endereço]', 'g') as error,
         case when jsonb_typeof(q.payload) = 'object' then (
           select coalesce(jsonb_object_agg(e.chave, e.valor), '{}'::jsonb)
             from jsonb_each(q.payload) as e(chave, valor)
            where e.chave = any (case q.kind
              when 'publicacao' then array[
                'forma', 'caminhos', 'legenda', 'compartilhar_no_feed', 'nome_do_audio', 'container_id', 'filhos',
                'consultas', 'media_id']
              when 'publicacao_linkedin' then array[
                'forma', 'caminhos', 'texto', 'imagem_urn', 'documento_urn', 'consultas_da_midia', 'adiamentos',
                'post_tentado_em', 'post_urn', 'video_urn', 'etags', 'fim_tentado_em', 'video_finalizado',
                'passadas_do_video', 'primeira_passada_em']
            end)
         ) end as payload,
         case when jsonb_typeof(q.payload -> 'partes') = 'array' then jsonb_array_length(q.payload -> 'partes') end
           as partes_total,
         case when jsonb_typeof(q.payload -> 'etags') = 'array' then jsonb_array_length(q.payload -> 'etags') end
           as partes_enviadas
    from queue q
   where q.kind in ('publicacao', 'publicacao_linkedin');

create or replace view auditoria_atividade as
  select e.id, e.type, e.created_at
    from events e;

revoke all on auditoria_fila, auditoria_publicacoes, auditoria_atividade from public;
grant select on auditoria_fila, auditoria_publicacoes, auditoria_atividade to auditoria_leitura;

do $$
declare
  papel text;
begin
  execute format('grant usage on schema %I to auditoria_leitura', current_schema());
  for papel in
    select rolname from pg_roles where rolname in ('anon', 'authenticated') order by rolname
  loop
    execute format('revoke all on auditoria_fila, auditoria_publicacoes, auditoria_atividade from %I', papel);
  end loop;
  execute format('alter default privileges for role %I revoke execute on functions from public', current_user);
end $$;
```

As duas mudanças que a 026 exige fora dela (o 548), trocadas pelo `aplicar-trecho.mjs` na F2.2. A `MARCA_DAGUA` do
`lib/esquema.ts` tem de conhecer toda migração da pasta (o testes-integracao/esquema-de-partida.integracao.ts confere),
e a 026 entra em `naoObservaveis`, depois da 025. A view `auditoria_atividade` lê a `events`, e o "TABELA QUE SUMIU" do
testes-integracao/digital.integracao.ts passa a derrubá-la com o `cascade`.

<!-- bloco: esquema-antes -->
```
      porque: "reescreve a definição de um `check` que já existe (11 tipos -> 12)",
    },
  ],
```

<!-- bloco: esquema-depois -->
```
      porque: "reescreve a definição de um `check` que já existe (11 tipos -> 12)",
    },
    {
      de: "026-auditoria-leitura.sql",
      // O PAPEL E AS TRÊS VIEWS DA AUDITORIA (docs/specs/2026-12-03-acesso-de-leitura.md), de FEATURE como a 021 e a
      // 024: só a auditoria os lê, e a partida do painel não depende deles, de propósito. O papel, presença de coluna
      // não vê; as colunas das views ela vê, mas a partida não as exige. Quem confere o papel e as views em todo deploy
      // é o scripts/migrar.mjs (testes-integracao/conferencia-da-auditoria.integracao.ts), e o que as views mostram, o
      // testes-integracao/auditoria-leitura.integracao.ts. AS VIEWS PRENDEM AS COLUNAS QUE LEEM, da queue e da events:
      // uma migração que apagar uma delas, ou mudar o tipo dela, é recusada pelo banco (a integração cai ao aplicar a
      // pasta, e o build de produção também): ela tem de recriar a view junto. O 548, o 549 e o 550, do ensaio de 7/12.
      porque:
        "papel e três views de FEATURE (só a auditoria os lê): a partida do painel não depende deles, de propósito",
    },
  ],
```

<!-- bloco: digital-antes -->
```
    await sql().query(`drop table events`);
```

<!-- bloco: digital-depois -->
```
    // A view auditoria_atividade da 026 lê a events, e o drop sem cascade é recusado (o 548).
    // O cascade leva a view junto, e o inventário só conta BASE TABLE (banco-descartavel.ts:465):
    // a perda das tabelas continua sendo só a events.
    await sql().query(`drop table events cascade`);
```

- [ ] **Passo F2.0: o banco de teste, de pé até o fim da integração inteira**

Com o Docker Desktop aberto (ele não abre sozinho nesta máquina: se não estiver, o Victor o abre pelo menu Iniciar).
O banco sobe pela pasta da cópia, então o projeto do compose é o `x` (no ensaio foi o `e`; COMECE-AQUI.md:120). Ele
fica de pé de F2 até o fim da integração inteira, e sai no bloco "Parar o banco de teste da execução" (no ensaio, ele
ficou até o fim das mutações). Nunca rode a integração sem a `DATABASE_URL_TESTES`: sem
ela, a suíte cai na `DATABASE_URL`, que é a produção. A dica "Rode sem DATABASE_URL_TESTES antes do merge", que a
suíte imprime, NÃO vale aqui (COMECE-AQUI.md:117).

```bash
S="C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/a91e5538-a59e-4262-9a16-a6cba9692578/scratchpad"
E="$S/x"; RAMO=acesso-leitura
cd "$E" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
docker info --format '{{.ServerVersion}}' >/dev/null 2>&1 || { echo "o Docker não responde: pare"; exit 1; }
docker ps -a --filter name=^metodochat-banco-de-teste$ --format '{{.Names}} | {{.Status}} | projeto={{.Label "com.docker.compose.project"}}'; echo "(acima: o que já existe com o nome; vazio = nada)"
test -z "$(docker ps -a --filter name=^metodochat-banco-de-teste$ --format '{{.Names}}')" || { echo "já existe um container com o nome: pare"; exit 1; }
docker ps --format '{{.Names}} | {{.Ports}}' | grep -E ':5434->' && { echo "a porta 5434 já está em uso: pare"; exit 1; }
npm run banco:teste || { echo "o banco:teste falhou: pare"; exit 1; }
docker ps --filter name=^metodochat-banco-de-teste$ --format '{{.Names}} | {{.Status}} | {{.Ports}} | projeto={{.Label "com.docker.compose.project"}}'
date '+%d/%m/%Y %H:%M:%S'
```

Esperado: nada com o nome antes, a porta 5434 livre, e o container "healthy", na `127.0.0.1:5434`, com `projeto=x`.

- [ ] **Passo F2.1: o teste de integração, e o vermelho medido com a 026 ausente**

```bash
S="C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/a91e5538-a59e-4262-9a16-a6cba9692578/scratchpad"
L="$S/leitura"; P="$L/plano.md"; E="$S/x"; RAMO=acesso-leitura
cd "$E" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
test -z "$(git status --porcelain -uall)" || { echo "a árvore não está limpa: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
node "$L/extrair-bloco.mjs" "$P" testes-integracao/auditoria-leitura.integracao.ts testes-integracao/auditoria-leitura.integracao.ts || exit 1
DATABASE_URL_TESTES=postgresql://postgres:postgres@127.0.0.1:5434/metodochat_testes npx --no-install vitest run --config vitest.integracao.config.ts testes-integracao/auditoria-leitura.integracao.ts > "$L/exec-f2-vermelho.log" 2>&1; echo "integração: $?"
sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f2-vermelho.log" | grep -n -E "rede-global|026-auditoria-leitura|beforeAll|^\s*(Test Files|Tests)\s" | head -12
```

Esperado: "GRAVADO"; "integração: 1"; "[rede-global] ALVO: banco de TESTE"; o `beforeAll` cai com "a
026-auditoria-leitura.sql não está na pasta migrations/"; os 14 casos não rodam (o vitest os conta como pulados ou
caídos, e a contagem exata fica no log).

- [ ] **Passo F2.2: a migração, o verde, as suítes, a varredura e a guarda**

```bash
S="C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/a91e5538-a59e-4262-9a16-a6cba9692578/scratchpad"
L="$S/leitura"; P="$L/plano.md"; E="$S/x"; RAMO=acesso-leitura
cd "$E" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
node "$L/extrair-bloco.mjs" "$P" migrations/026-auditoria-leitura.sql migrations/026-auditoria-leitura.sql || exit 1
node "$L/aplicar-trecho.mjs" "$P" lib/esquema.ts esquema-antes esquema-depois || exit 1
node "$L/aplicar-trecho.mjs" "$P" testes-integracao/digital.integracao.ts digital-antes digital-depois || exit 1
DATABASE_URL_TESTES=postgresql://postgres:postgres@127.0.0.1:5434/metodochat_testes npx --no-install vitest run --config vitest.integracao.config.ts testes-integracao/auditoria-leitura.integracao.ts testes-integracao/esquema-de-partida.integracao.ts testes-integracao/digital.integracao.ts testes-integracao/rls-nas-tabelas.integracao.ts testes-integracao/sem-permissao-publica.integracao.ts > "$L/exec-f2-verde.log" 2>&1; echo "integração: $?"
sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f2-verde.log" | grep -n -E "rede-global|^\s*(Test Files|Tests)\s|FAIL|×" | head -20
npm run typecheck > "$L/exec-f2-tsc.log" 2>&1; echo "typecheck: $?"
npm run lint > "$L/exec-f2-lint.log" 2>&1; echo "lint: $?"
npm test > "$L/exec-f2-puros.log" 2>&1; echo "puros: $?"; sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f2-puros.log" | grep -n -E "^\s*(Test Files|Tests)\s"
node "$L/varrer-texto.mjs" testes-integracao/auditoria-leitura.integracao.ts migrations/026-auditoria-leitura.sql lib/esquema.ts testes-integracao/digital.integracao.ts || exit 1
node "$L/guarda-leitura.mjs" "$E" f2; echo "guarda: $?"
```

Esperado: "GRAVADO"; dois "TROCADO", em LF (o lib/esquema.ts com 12 linhas a mais e o digital com 3 a mais);
"integração: 0", "[rede-global] ALVO: banco de TESTE", "Test Files 5 passed (5)" e "Tests 38 passed (38)" (os 14
deste, os 7 do esquema-de-partida, os 7 do digital e os 5 de cada uma das duas guardas); o typecheck e o lint com 0; os
puros com 0, 170 arquivos e 3 987 casos (o `tests/fila-tipos.test.ts` continua achando a 025 como a última que escreve
o `queue_kind_check`, porque a 026 não escreve); "limpo" nos quatro (LF); a guarda com "guarda (f2): só o previsto".

Se o caso 2 cair só pela forma do `idle_in_transaction_session_timeout` (o esperado é "1min", a forma que o Postgres
mostra para 60s) ou o caso 13 só pelo `COST` (a lacuna 3), pare e mande a saída: a troca no plano vai à auditoria.

- [ ] **Passo F2.3: o commit (um comando à parte)**

```bash
cd "C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/a91e5538-a59e-4262-9a16-a6cba9692578/scratchpad/x" || exit 1
test "$(git branch --show-current)" = acesso-leitura && git add testes-integracao/auditoria-leitura.integracao.ts migrations/026-auditoria-leitura.sql lib/esquema.ts testes-integracao/digital.integracao.ts && git commit -q -m "A auditoria ganha um papel só de leitura no banco, que enxerga três views da fila e dos eventos e nenhuma tabela" -m "As views mostram o estado de cada envio e o andamento das publicações, sem as colunas dos seguidores, sem o token e as partes do vídeo do LinkedIn, e com as URLs do erro mascaradas. O papel nasce sem login; o login vem depois, pelo painel do Supabase. Toda função criada daqui em diante nasce sem o EXECUTE público, como o Victor decidiu em 3/12. A marca d'água do esquema passa a conhecer a 026, e o teste da tabela que sumiu derruba a events com o cascade, porque a view lê dela." && git log -1 --format='%h %s' && test "$(git show HEAD | git patch-id --stable | cut -c1-40)" = 3050183d01496f665aa97ba38352898db23b637c && echo "patch-id igual ao do ensaio (F2, 3050183d…)" && date '+%d/%m/%Y %H:%M:%S' || { echo "o commit ou o patch-id da F2 não bateu: pare"; exit 1; }
```

Esperado: o commit, "patch-id igual ao do ensaio (F2, 3050183d…)" e o date.

---

## F3: a conferência do papel no `scripts/migrar.mjs`

**Arquivos:** `testes-integracao/conferencia-da-auditoria.integracao.ts` (novo, primeiro) e `scripts/migrar.mjs`.
**Usa:** a 026 da F2.

O bloco novo entra depois do laço do `ESPERADAS_DADOS` (que termina em scripts/migrar.mjs:1320) e antes da linha
`if (!aplicar) console.log("\nNada foi gravado. Rode com --aplicar para valer.");` (scripts/migrar.mjs:1322). Ele lê o
`noRegistro` (scripts/migrar.mjs:572) e soma em `falhas` (scripts/migrar.mjs:866), como as conferências de cima:
- sem a 026 no registro, ele diz isso; com `--aplicar`, soma uma falha, e no ensaio a seco, não;
- com a 026 no registro, um DIVERGE soma uma falha nos dois modos, como o "MAS DIVERGE" das listas de cima;
- o `net` e as funções `security invoker` saem só como aviso.

O teste roda o script de verdade, como o build roda, no molde de testes-integracao/conferencia-do-kind.integracao.ts:
o `beforeAll` aplica a pasta inteira pelo próprio script, e a 026 entra no registro. Os casos 15 e 16 ficam
divididos em portas (15a, 15b, 15c, 16a e 16b), para cada mutação apontar a dela.

<!-- bloco: testes-integracao/conferencia-da-auditoria.integracao.ts -->
```ts
// A SEXTA CONFERÊNCIA DO `scripts/migrar.mjs`, A DO PAPEL DA AUDITORIA (a 026; docs/specs/2026-12-03-acesso-de-leitura.md,
// os casos 15 e 16, mais o 15d e o 15e do 518), provada rodando o script de verdade, como o build roda, contra um schema descartável. É o molde
// de testes-integracao/conferencia-do-kind.integracao.ts: o `beforeAll` aplica a pasta inteira pelo próprio script, e
// o registro passa a ter a 026, que é o que faz a conferência ler o papel.
//
// O PAPEL É DO SERVIDOR INTEIRO: cada caso dá a ele uma permissão a mais no schema descartável, roda o script e tira
// a permissão de volta, também quando o caso falha.
import { afterAll, beforeAll, expect, it } from "vitest";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";
import postgres from "postgres";
import {
  conferirCaminho,
  criarSchema,
  destruirSchema,
  novoNomeDeSchema,
  urlComSchema,
  urlDoBanco,
} from "./banco-descartavel";
import { sslDaUrl } from "@/lib/conexao";

const rodar = promisify(execFile);
const RAIZ = fileURLToPath(new URL("..", import.meta.url));
const CONFERE = "CONFERIDO no banco: o papel auditoria_leitura confere";
const DIVERGE = "CONFERIDO no banco: o papel auditoria_leitura DIVERGE";

let schema: string | null = null;
let urlDoTeste = "";
let leitor: postgres.Sql | null = null;

beforeAll(async () => {
  schema = novoNomeDeSchema();
  await criarSchema(schema);
  urlDoTeste = urlComSchema(urlDoBanco(), schema);
  leitor = postgres(urlDoTeste, { prepare: false, ssl: sslDaUrl(urlDoTeste), max: 1, onnotice: () => {} });
  // A trava de `banco-descartavel`: confere NO BANCO que o caminho é o schema temporário sozinho.
  await conferirCaminho((texto) => leitor!.unsafe(texto), schema);
  // A pasta inteira, pelo próprio script: a 026 roda e entra no registro.
  const r = await migrar("--aplicar", "--a-mao");
  if (r.codigo !== 0) throw new Error(`a pasta não aplicou no schema descartável:\n${r.saida}`);
}, 240_000);

afterAll(async () => {
  await leitor?.end();
  if (schema) await destruirSchema(schema);
});

/** Roda `scripts/migrar.mjs` como o build roda, contra o schema descartável deste arquivo. */
async function migrar(...bandeiras: string[]) {
  try {
    const { stdout } = await rodar("node", ["scripts/migrar.mjs", ...bandeiras], {
      cwd: RAIZ,
      env: { ...process.env, DATABASE_URL: urlDoTeste, VERCEL_ENV: "" },
      maxBuffer: 20e6,
    });
    return { saida: stdout, codigo: 0 };
  } catch (erro) {
    const e = erro as { stdout?: string; stderr?: string; code?: number };
    return { saida: `${e.stdout ?? ""}${e.stderr ?? ""}`, codigo: e.code ?? 1 };
  }
}

/** Roda o ensaio a seco com os comandos de `dar` aplicados, e roda os de `tirar` depois, também quando algo falha. */
async function com(dar: string[], tirar: string[]) {
  try {
    for (const t of dar) await leitor!.unsafe(t);
    return await migrar("--a-mao");
  } finally {
    for (const t of tirar) await leitor!.unsafe(t);
  }
}

it("base: sem nada a mais, o papel confere, e o schema net não existe", async () => {
  const r = await migrar("--a-mao");
  expect(r.codigo, r.saida).toBe(0);
  expect(r.saida).toContain(`${CONFERE} (026-auditoria-leitura.sql)`);
  expect(r.saida).toContain("o schema net não existe");
  expect(r.saida).not.toContain(DIVERGE);
}, 120_000);

it("caso 15a: um SELECT numa coluna da queue derruba o script (o 506)", async () => {
  const r = await com(
    [`grant select (status) on queue to auditoria_leitura`],
    [`revoke select (status) on queue from auditoria_leitura`]
  );
  expect(r.codigo, r.saida).toBe(1);
  expect(r.saida).toContain(DIVERGE);
  expect(r.saida).toContain("lê auditoria_atividade, auditoria_fila, auditoria_publicacoes, queue");
}, 120_000);

it("caso 15b: o USAGE numa sequência do schema derruba o script (o 512)", async () => {
  const r = await com(
    [`create sequence sequencia_da_auditoria`, `grant usage on sequence sequencia_da_auditoria to auditoria_leitura`],
    [`drop sequence if exists sequencia_da_auditoria`]
  );
  expect(r.codigo, r.saida).toBe(1);
  expect(r.saida).toContain(DIVERGE);
  expect(r.saida).toContain("usa as sequências sequencia_da_auditoria");
}, 120_000);

it("caso 15c: o CREATE no schema derruba o script", async () => {
  const r = await com(
    [`grant create on schema ${schema} to auditoria_leitura`],
    [`revoke create on schema ${schema} from auditoria_leitura`]
  );
  expect(r.codigo, r.saida).toBe(1);
  expect(r.saida).toContain(DIVERGE);
  expect(r.saida).toContain("pode criar objetos no schema");
}, 120_000);

it("caso 15d: um connection limit diferente de 2 derruba o script (o item 1)", async () => {
  // O finally do `com` volta o limite a 2, que o caso 1 da auditoria-leitura confere.
  const r = await com(
    [`alter role auditoria_leitura connection limit 3`],
    [`alter role auditoria_leitura connection limit 2`]
  );
  expect(r.codigo, r.saida).toBe(1);
  expect(r.saida).toContain(DIVERGE);
  expect(r.saida).toContain("tem o connection limit 3, e não 2");
}, 120_000);

it("caso 15e: o SELECT do anon numa view derruba o script (o 501)", async () => {
  // O `anon` só existe no Supabase. O caso o cria só se ele não existir, e só apaga o que criou. O REVOKE vem antes do
  // DROP ROLE, que recusa um papel com privilégio concedido; e, se o anon já existia, sai só o grant.
  const [{ existia }] = await leitor!`select exists (select 1 from pg_roles where rolname = 'anon') as existia`;
  const r = await com(
    [...(existia ? [] : [`create role anon nologin`]), `grant select on auditoria_fila to anon`],
    [`revoke select on auditoria_fila from anon`, ...(existia ? [] : [`drop role anon`])]
  );
  expect(r.codigo, r.saida).toBe(1);
  expect(r.saida).toContain(DIVERGE);
  expect(r.saida).toContain("a API pública alcança as views: anon lê auditoria_fila");
}, 120_000);

it("caso 16a: uma função security definer executável pelo papel derruba o script (o 507)", async () => {
  const r = await com(
    [
      `create function funcao_definer() returns int language sql security definer as 'select 1'`,
      `grant execute on function funcao_definer() to auditoria_leitura`,
    ],
    [`drop function if exists funcao_definer()`]
  );
  expect(r.codigo, r.saida).toBe(1);
  expect(r.saida).toContain(DIVERGE);
  expect(r.saida).toContain("executa funções security definer: funcao_definer()");
}, 120_000);

it("caso 16b: uma função security invoker executável pelo papel só dá aviso", async () => {
  const r = await com(
    [
      `create function funcao_invoker() returns int language sql as 'select 1'`,
      `grant execute on function funcao_invoker() to auditoria_leitura`,
    ],
    [`drop function if exists funcao_invoker()`]
  );
  expect(r.codigo, r.saida).toBe(0);
  expect(r.saida).toContain("executa funções security invoker do schema (não abrem nada): funcao_invoker()");
  expect(r.saida).toContain(`${CONFERE} (026-auditoria-leitura.sql)`);
}, 120_000);
```

A troca no `scripts/migrar.mjs` é de linhas inteiras, pelo `aplicar-trecho.mjs`: o trecho de antes é a linha do
"Nada foi gravado"; o de depois é o bloco novo, uma linha em branco e a mesma linha.

<!-- bloco: migrar-antes -->
```js
if (!aplicar) console.log("\nNada foi gravado. Rode com --aplicar para valer.");
```

<!-- bloco: migrar-depois -->
```js
// A SEXTA CONFERÊNCIA: O PAPEL DA AUDITORIA, e ela nasce da `026` (docs/specs/2026-12-03-acesso-de-leitura.md, "A
// conferência no `scripts/migrar.mjs`").
//
// O `auditoria_leitura` é o papel com que a auditoria lê a produção. Esta conferência prova, em todo deploy, que ele
// continua lendo só as três views da 026. Um item que falha derruba o build NOS DOIS MODOS, como o "MAS DIVERGE" das
// listas de cima: um papel com mais do que devia é um vazamento que já está aberto, e não um estado que a migração
// ainda vá consertar.
//
// SÓ DEPOIS DE A 026 CONSTAR NO REGISTRO, pelo mesmo motivo do `ESPERADAS_DADOS`: o papel é do servidor inteiro, e
// num banco em que a 026 ainda não rodou (ou num schema de teste em que outro arquivo a rodou), o papel e as views não
// estão no estado que esta conferência cobra.
//
// O QUE ELA COBRA, item por item da spec:
//   1. o papel existe, sem superusuário, `bypassrls`, `createrole`, `createdb` e replicação, com o
//      `connection limit 2` e as três configurações, e não é membro de nenhum papel;
//   2. no schema, ele lê só as três views, pelo `has_any_column_privilege`, que vê também o GRANT de coluna (o 506);
//      não pode gravar em nada; não usa nenhuma sequência, porque o `nextval` grava e não volta com o rollback (o
//      512); e não pode criar objetos no schema;
//   3. o `anon` e o `authenticated`, onde existirem, não leem as views: é a condição do aviso 0010 do Security
//      Advisor do Supabase (o 501);
//   4. o schema `net` do pg_net, SÓ COMO AVISO (o 499): quem para antes de ler é o roteiro de leitura, a cada vez;
//   5. as funções do schema que o papel executa: uma `security definer` roda como o dono e derruba o build (o 507);
//      uma `security invoker` roda com as permissões do próprio papel, não abre nada e sai só como aviso, para uma
//      extensão posta no schema por engano não travar todo deploy.
// As funções `has_*_privilege` contam também o que vem do `PUBLIC`.
{
  const DE = "026-auditoria-leitura.sql";
  const VIEWS = ["auditoria_atividade", "auditoria_fila", "auditoria_publicacoes"];
  const CONFIGURACOES = [
    "default_transaction_read_only=on",
    "idle_in_transaction_session_timeout=60s",
    "statement_timeout=15s",
  ];

  if (!noRegistro.has(DE)) {
    console.log(
      `CONFERIDO no banco: o papel auditoria_leitura não foi conferido — ${DE} ainda não consta no registro` +
        (aplicar ? " — A MIGRAÇÃO NÃO FEZ EFEITO, pare e investigue." : " (esperado no ensaio a seco)")
    );
    if (aplicar) falhas++;
  } else {
    const erros = [];
    const [papel] = await sql`
      select r.rolsuper, r.rolbypassrls, r.rolcreaterole, r.rolcreatedb, r.rolreplication, r.rolconnlimit,
             coalesce((select array_agg(x order by x)
                         from pg_db_role_setting s, unnest(s.setconfig) as x
                        where s.setrole = r.oid and s.setdatabase = 0), '{}') as configuracoes,
             (select count(*)::int from pg_auth_members m where m.member = r.oid) as membro_de
        from pg_roles r
       where r.rolname = 'auditoria_leitura'`;

    if (!papel) {
      erros.push("o papel não existe");
    } else {
      // 1. Os atributos, o limite de conexões, as configurações e os papéis de que ele é membro.
      for (const atributo of ["rolsuper", "rolbypassrls", "rolcreaterole", "rolcreatedb", "rolreplication"]) {
        if (papel[atributo]) erros.push(`tem o atributo ${atributo}`);
      }
      if (papel.rolconnlimit !== 2) erros.push(`tem o connection limit ${papel.rolconnlimit}, e não 2`);
      const faltam = CONFIGURACOES.filter((c) => !papel.configuracoes.includes(c));
      if (faltam.length) erros.push(`não tem as configurações ${faltam.join(", ")}`);
      if (papel.membro_de) erros.push(`é membro de ${papel.membro_de} papel(is)`);

      // 2. O que ele lê e grava no schema, as sequências e o CREATE.
      const objetos = await sql`
        select c.relname as nome,
               has_any_column_privilege('auditoria_leitura', c.oid, 'SELECT') as le,
               has_any_column_privilege('auditoria_leitura', c.oid, 'INSERT, UPDATE, REFERENCES')
                 or has_table_privilege('auditoria_leitura', c.oid,
                      'INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN') as grava
          from pg_class c
         where c.relnamespace = current_schema()::regnamespace
           and c.relkind in ('r', 'p', 'v', 'm', 'f')
         order by c.relname`;
      const le = objetos.filter((o) => o.le).map((o) => o.nome);
      if (le.join() !== VIEWS.join()) erros.push(`lê ${le.join(", ") || "nada"}, e devia ler só ${VIEWS.join(", ")}`);
      const grava = objetos.filter((o) => o.grava).map((o) => o.nome);
      if (grava.length) erros.push(`pode gravar em ${grava.join(", ")}`);
      const sequencias = (
        await sql`
          select c.relname as nome
            from pg_class c
           where c.relnamespace = current_schema()::regnamespace
             and c.relkind = 'S'
             -- o CASE fica: o has_sequence_privilege dá erro fora de sequência, e o AND não tem ordem (o 540)
             and case when c.relkind = 'S'
                      then has_sequence_privilege('auditoria_leitura', c.oid, 'USAGE, SELECT, UPDATE')
                      else false end
           order by c.relname`
      ).map((s) => s.nome);
      if (sequencias.length) erros.push(`usa as sequências ${sequencias.join(", ")}`);
      const [{ cria }] = await sql`
        select has_schema_privilege('auditoria_leitura', current_schema(), 'CREATE') as cria`;
      if (cria) erros.push("pode criar objetos no schema");

      // 3. A API pública (o 501).
      const publicos = (
        await sql`
          select r.rolname || ' lê ' || v.nome as p
            from pg_roles r
            cross join unnest(array['auditoria_atividade', 'auditoria_fila', 'auditoria_publicacoes']) as v(nome)
           where r.rolname in ('anon', 'authenticated')
             and to_regclass(v.nome) is not null
             and has_table_privilege(r.rolname, to_regclass(v.nome), 'SELECT')
           order by 1`
      ).map((l) => l.p);
      if (publicos.length) erros.push(`a API pública alcança as views: ${publicos.join(", ")}`);

      // 4. O schema `net` (o 499), só como aviso.
      const [net] = await sql`
        select to_regnamespace('net') is not null as existe,
               coalesce(has_schema_privilege('auditoria_leitura', to_regnamespace('net'), 'USAGE'), false) as usa`;
      if (!net.existe) {
        console.log("CONFERIDO no banco: o schema net não existe, e o papel auditoria_leitura não o alcança (o 499)");
      } else if (net.usa) {
        console.log(
          "AVISO: o papel auditoria_leitura usa o schema net do pg_net (o 499). O roteiro de leitura para antes de " +
            "ler, e isto vai ao Victor."
        );
      } else {
        console.log("CONFERIDO no banco: o schema net existe, e o papel auditoria_leitura não o usa (o 499)");
      }

      // 5. As funções do schema que ele executa (o 507).
      const funcoes = await sql`
        select p.oid::regprocedure::text as nome, p.prosecdef as definer
          from pg_proc p
         where p.pronamespace = current_schema()::regnamespace
           and has_function_privilege('auditoria_leitura', p.oid, 'EXECUTE')
         order by 1`;
      const definer = funcoes.filter((f) => f.definer).map((f) => f.nome);
      const invoker = funcoes.filter((f) => !f.definer).map((f) => f.nome);
      if (definer.length) erros.push(`executa funções security definer: ${definer.join(", ")}`);
      if (invoker.length) {
        console.log(
          "AVISO: o papel auditoria_leitura executa funções security invoker do schema (não abrem nada): " +
            invoker.join(", ")
        );
      }
    }

    if (erros.length) {
      console.log(`CONFERIDO no banco: o papel auditoria_leitura DIVERGE de ${DE} — ${erros.join("; ")}`);
      falhas++;
    } else {
      console.log(`CONFERIDO no banco: o papel auditoria_leitura confere (${DE}) — lê só ${VIEWS.join(", ")}`);
    }
  }
}

if (!aplicar) console.log("\nNada foi gravado. Rode com --aplicar para valer.");
```

- [ ] **Passo F3.1: o teste, e o vermelho medido com a conferência ausente**

```bash
S="C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/a91e5538-a59e-4262-9a16-a6cba9692578/scratchpad"
L="$S/leitura"; P="$L/plano.md"; E="$S/x"; RAMO=acesso-leitura
cd "$E" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
test -z "$(git status --porcelain -uall)" || { echo "a árvore não está limpa: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
node "$L/extrair-bloco.mjs" "$P" testes-integracao/conferencia-da-auditoria.integracao.ts testes-integracao/conferencia-da-auditoria.integracao.ts || exit 1
DATABASE_URL_TESTES=postgresql://postgres:postgres@127.0.0.1:5434/metodochat_testes npx --no-install vitest run --config vitest.integracao.config.ts testes-integracao/conferencia-da-auditoria.integracao.ts > "$L/exec-f3-vermelho.log" 2>&1; echo "integração: $?"
sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f3-vermelho.log" | grep -n -E "rede-global|✓|×|AssertionError|expected|^\s*(Test Files|Tests)\s" | head -30
```

Esperado: "GRAVADO"; "integração: 1"; "[rede-global] ALVO: banco de TESTE"; os 8 casos caídos, cada um pelo seu motivo:
- a base, porque a saída não tem a linha "CONFERIDO no banco: o papel auditoria_leitura confere" (o código é 0, como
  ela espera);
- o 16b, porque a saída não tem a linha do aviso da função security invoker (o código também é 0, como ele espera);
- o 15a, o 15b, o 15c, o 15d, o 15e e o 16a, porque o script sai com 0, e não 1.
"Tests 8 failed (8)".

- [ ] **Passo F3.2: a conferência, o verde, as suítes, a varredura e a guarda**

O `conferencia-do-kind` e o `registro-de-migracoes` rodam o script também, e continuam verdes: neles a 026 entra no
registro pelo próprio script, e o papel confere.

```bash
S="C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/a91e5538-a59e-4262-9a16-a6cba9692578/scratchpad"
L="$S/leitura"; P="$L/plano.md"; E="$S/x"; RAMO=acesso-leitura
cd "$E" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
node "$L/aplicar-trecho.mjs" "$P" scripts/migrar.mjs migrar-antes migrar-depois || exit 1
DATABASE_URL_TESTES=postgresql://postgres:postgres@127.0.0.1:5434/metodochat_testes npx --no-install vitest run --config vitest.integracao.config.ts testes-integracao/conferencia-da-auditoria.integracao.ts testes-integracao/conferencia-do-kind.integracao.ts testes-integracao/registro-de-migracoes.integracao.ts > "$L/exec-f3-verde.log" 2>&1; echo "integração: $?"
sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f3-verde.log" | grep -n -E "rede-global|^\s*(Test Files|Tests)\s|FAIL|×" | head -20
npm run typecheck > "$L/exec-f3-tsc.log" 2>&1; echo "typecheck: $?"
npm run lint > "$L/exec-f3-lint.log" 2>&1; echo "lint: $?"
npm test > "$L/exec-f3-puros.log" 2>&1; echo "puros: $?"; sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f3-puros.log" | grep -n -E "^\s*(Test Files|Tests)\s"
node "$L/varrer-texto.mjs" testes-integracao/conferencia-da-auditoria.integracao.ts scripts/migrar.mjs || exit 1
node "$L/guarda-leitura.mjs" "$E" f3; echo "guarda: $?"
```

Esperado: "TROCADO: scripts/migrar.mjs (migrar-antes -> migrar-depois; 1336 -> 1486 linhas, fim de linha LF)" (a
linha do `migrar-antes` sai, e as 151 do `migrar-depois` entram); "integração: 0", "[rede-global] ALVO: banco de TESTE"
e os 3 arquivos verdes (os 8 casos deste, mais os dos outros dois, como já eram); o typecheck e o lint com 0; os
puros como na F2; "limpo" nos dois (LF); "guarda (f3): só o previsto".

- [ ] **Passo F3.3: o commit (um comando à parte)**

```bash
cd "C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/a91e5538-a59e-4262-9a16-a6cba9692578/scratchpad/x" || exit 1
test "$(git branch --show-current)" = acesso-leitura && git add testes-integracao/conferencia-da-auditoria.integracao.ts scripts/migrar.mjs && git commit -q -m "O deploy confere o papel da auditoria e cai se ele puder gravar, ler uma tabela ou executar uma função security definer" -m "A conferência roda em todo deploy de produção, depois das migrações, e só quando a 026 já consta no registro. Ela também acusa um GRANT de coluna, uma sequência ao alcance do papel e o CREATE no schema. O pg_net e as funções security invoker saem só como aviso." && git log -1 --format='%h %s' && test "$(git show HEAD | git patch-id --stable | cut -c1-40)" = 24ebfdc2daed79aecb2e3fd2bd75614b7d2d3a93 && echo "patch-id igual ao do ensaio (F3, 24ebfdc2…)" && date '+%d/%m/%Y %H:%M:%S' || { echo "o commit ou o patch-id da F3 não bateu: pare"; exit 1; }
```

Esperado: o commit, "patch-id igual ao do ensaio (F3, 24ebfdc2…)" e o date.

---

## F4: o roteiro da senha

**Arquivos:** `tests/auditoria-senha.test.ts` (novo, primeiro) e `scripts/auditoria-senha.mjs` (novo).
**Usa:** `verificadorScram` e `senhaNova` da F1.

O teste roda o roteiro como processo, com uma pasta de usuário de mentira (a `USERPROFILE` e a `HOME` apontam para
uma pasta temporária). É o primeiro arquivo de `tests/` que roda um processo e grava arquivo (a lacuna 8). Ele não usa
banco nem rede, e tudo o que grava fica na pasta temporária, que ele apaga no fim. O host e o ref são de mentira.

<!-- bloco: tests/auditoria-senha.test.ts -->
```ts
// O ROTEIRO DA SENHA DA AUDITORIA (scripts/auditoria-senha.mjs; docs/specs/2026-12-03-acesso-de-leitura.md,
// "A unidade"), rodado como processo, com uma pasta de usuário de mentira: a USERPROFILE e a HOME apontam para uma
// pasta temporária, que o arquivo apaga no fim. É o primeiro arquivo de tests/ que roda um processo e grava arquivo,
// e ele não usa banco nem rede. O host e o ref são de mentira, e a senha é sorteada pelo próprio roteiro.
import { afterAll, describe, expect, it } from "vitest";
import { execFile } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { verificadorScram } from "@/scripts/auditoria-scram.mjs";

const rodar = promisify(execFile);
const RAIZ = fileURLToPath(new URL("..", import.meta.url));
const HOST = "aws-0-exemplo-1.pooler.supabase.com";
const REF = "abcdefghij0123456789";
const CERTO = ["--host", HOST, "--ref", REF];
const FRASE = "A URL ficou no arquivo auditoria-leitura.url, na pasta .metodochat do seu usuário. Ela não aparece aqui.";
const TEMPORARIA = mkdtempSync(join(tmpdir(), "auditoria-senha-"));
let usuarios = 0;

afterAll(() => rmSync(TEMPORARIA, { recursive: true, force: true }));

/** Uma pasta de usuário nova e vazia, dentro da temporária (e dentro das subpastas dadas). */
function usuarioNovo(...subpastas: string[]): string {
  const pasta = join(TEMPORARIA, ...subpastas, `usuario-${++usuarios}`);
  mkdirSync(pasta, { recursive: true });
  return pasta;
}

/** Roda o roteiro com a pasta de usuário dada, e devolve o código, a saída e a saída de erro. */
async function senhaPara(usuario: string, args: string[], extra: Record<string, string> = {}) {
  try {
    const { stdout, stderr } = await rodar("node", ["scripts/auditoria-senha.mjs", ...args], {
      cwd: RAIZ,
      env: { ...process.env, USERPROFILE: usuario, HOME: usuario, ...extra },
    });
    return { codigo: 0, stdout, stderr };
  } catch (erro) {
    const e = erro as { stdout?: string; stderr?: string; code?: number };
    return { codigo: e.code ?? 1, stdout: e.stdout ?? "", stderr: e.stderr ?? "" };
  }
}

describe("o roteiro da senha da auditoria", () => {
  it("senha 1: grava a URL no arquivo e imprime só o alter role e a frase fixa", async () => {
    const usuario = usuarioNovo();
    const r = await senhaPara(usuario, CERTO);
    expect(r.codigo, r.stderr).toBe(0);
    const url = readFileSync(join(usuario, ".metodochat", "auditoria-leitura.url"), "utf8").trim();
    const partes =
      /^postgresql:\/\/auditoria_leitura\.([a-z0-9]{20}):([A-Za-z0-9_-]{43})@([a-z0-9.-]+):5432\/postgres\?sslmode=require$/.exec(
        url
      );
    expect(partes, "a URL do arquivo não tem a forma esperada").not.toBeNull();
    const [, ref, senha, host] = partes!;
    expect([ref, host]).toEqual([REF, HOST]);
    const linhas = r.stdout.trim().split(/\r?\n/);
    expect(linhas).toHaveLength(2);
    const sal = /^alter role auditoria_leitura with login password 'SCRAM-SHA-256\$4096:([^$]+)\$[^']+';$/.exec(
      linhas[0]
    )?.[1];
    expect(sal, "a primeira linha não é o alter role com o verificador").toBeDefined();
    // O verificador impresso é o da senha do arquivo: refeito aqui com o sal da própria linha.
    expect(linhas[0]).toBe(
      `alter role auditoria_leitura with login password '${verificadorScram(senha, Buffer.from(sal!, "base64"))}';`
    );
    expect(linhas[1]).toBe(FRASE);
    for (const segredo of [url, senha, HOST, REF]) expect(`${r.stdout}${r.stderr}`).not.toContain(segredo);
  });

  it("senha 2: recusa quando o arquivo da URL já existe, e não o muda", async () => {
    const usuario = usuarioNovo();
    const arquivo = join(usuario, ".metodochat", "auditoria-leitura.url");
    mkdirSync(join(usuario, ".metodochat"));
    writeFileSync(arquivo, "o que já estava\n");
    const r = await senhaPara(usuario, CERTO);
    expect(r.codigo).toBe(1);
    expect(r.stderr).toContain("RECUSADO: o arquivo da URL já existe; trocar a senha é apagá-lo antes, com caixa.");
    expect(r.stdout).toBe("");
    expect(readFileSync(arquivo, "utf8")).toBe("o que já estava\n");
  });

  it("senha 3: recusa o ref e o host fora da forma, sem repetir nenhum valor e sem criar a pasta", async () => {
    const DO_REF = "o --ref tem de ter 20 letras minúsculas ou números";
    const DO_HOST = "o --host tem de ser um endereço do supabase.com";
    const casos = [
      { args: ["--host", HOST, "--ref", "REF-fora-da-forma"], valor: "REF-fora-da-forma", motivo: DO_REF },
      { args: ["--host", HOST], valor: "", motivo: DO_REF },
      { args: ["--host", "banco.exemplo.invalid", "--ref", REF], valor: "banco.exemplo.invalid", motivo: DO_HOST },
      { args: ["--host", "supabase.com.exemplo.invalid", "--ref", REF], valor: "supabase.com.exemplo.invalid", motivo: DO_HOST },
    ];
    for (const c of casos) {
      const usuario = usuarioNovo();
      const r = await senhaPara(usuario, c.args);
      expect(r.codigo, c.args.join(" ")).toBe(1);
      expect(r.stderr).toContain(`RECUSADO: ${c.motivo}. Nada foi gravado.`);
      for (const valor of [c.valor, HOST, REF].filter(Boolean)) expect(`${r.stdout}${r.stderr}`).not.toContain(valor);
      expect(existsSync(join(usuario, ".metodochat"))).toBe(false);
    }
  });

  it("senha 4: recusa a pasta de usuário sob o OneDrive, pelo nome e pela variável, sem criar nada", async () => {
    const peloNome = usuarioNovo("OneDrive - Teste");
    const r1 = await senhaPara(peloNome, CERTO);
    expect(r1.codigo).toBe(1);
    expect(r1.stderr).toContain("RECUSADO: o destino cai sob o OneDrive. Nada foi gravado.");
    expect(existsSync(join(peloNome, ".metodochat"))).toBe(false);

    const pelaVariavel = usuarioNovo("nuvem");
    const r2 = await senhaPara(pelaVariavel, CERTO, { ONEDRIVE: join(TEMPORARIA, "nuvem") }); // em maiúsculas: a que vale (o 544)
    expect(r2.codigo).toBe(1);
    expect(r2.stderr).toContain("RECUSADO: o destino cai sob o OneDrive. Nada foi gravado.");
    expect(existsSync(join(pelaVariavel, ".metodochat"))).toBe(false);
  });

  it("senha 5: recusa o destino dentro do repositório, sem criar nada", async () => {
    const usuario = join(RAIZ, `.auditoria-senha-teste-${process.pid}`);
    const r = await senhaPara(usuario, CERTO);
    expect(r.codigo).toBe(1);
    expect(r.stderr).toContain("RECUSADO: o destino cai dentro do repositório. Nada foi gravado.");
    expect(existsSync(usuario)).toBe(false);
  });
});
```

<!-- bloco: scripts/auditoria-senha.mjs -->
```js
// O ROTEIRO DA SENHA DA AUDITORIA (docs/specs/2026-12-03-acesso-de-leitura.md, "O roteiro da senha"). Rodado UMA vez,
// nesta máquina, pelo DEV, com a caixa do Victor e o "pode" da auditoria:
//
//   node scripts/auditoria-senha.mjs --host <host do pooler> --ref <ref do projeto>
//
// Ele sorteia a senha, grava a URL inteira num arquivo da pasta do usuário, fora do repositório e fora do OneDrive, e
// imprime SÓ duas linhas: a do `alter role` com o verificador SCRAM, que o Victor cola no SQL do painel do Supabase, e
// uma frase fixa. A senha, a URL, o host e o ref nunca saem na tela, nem numa recusa: a recusa diz o motivo e não
// repete o valor.
//
// O ARQUIVO NÃO É SOBRESCRITO: trocar a senha é apagá-lo antes, com caixa. O `wx` da gravação garante isso também se
// o arquivo nascer entre a conferência e a gravação.
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { isAbsolute, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { senhaNova, verificadorScram } from "./auditoria-scram.mjs";

const RAIZ = resolve(fileURLToPath(new URL("..", import.meta.url)));

function recusar(motivo) {
  console.error(`RECUSADO: ${motivo}. Nada foi gravado.`);
  process.exit(1);
}

function argumento(nome) {
  const i = process.argv.indexOf(nome);
  return i >= 0 ? process.argv[i + 1] : undefined;
}

/** Se o caminho cai dentro da pasta, ou é ela. */
function dentro(pasta, caminho) {
  const r = relative(pasta, caminho);
  return r === "" || (!r.startsWith("..") && !isAbsolute(r));
}

const ref = argumento("--ref");
const host = argumento("--host");
if (!ref || !/^[a-z0-9]{20}$/.test(ref)) recusar("o --ref tem de ter 20 letras minúsculas ou números");
if (!host || !/^[a-z0-9.-]+\.supabase\.com$/.test(host)) recusar("o --host tem de ser um endereço do supabase.com");

const pasta = resolve(homedir(), ".metodochat");
const destino = join(pasta, "auditoria-leitura.url");
if (dentro(RAIZ, destino)) recusar("o destino cai dentro do repositório");
const nuvens = Object.entries(process.env)
  .filter(([nome, valor]) => /^onedrive/i.test(nome) && valor)
  .map(([, valor]) => resolve(valor));
if (/onedrive/i.test(destino) || nuvens.some((n) => dentro(n, destino))) recusar("o destino cai sob o OneDrive");
if (existsSync(destino)) recusar("o arquivo da URL já existe; trocar a senha é apagá-lo antes, com caixa");

const senha = senhaNova();
const url = `postgresql://auditoria_leitura.${ref}:${senha}@${host}:5432/postgres?sslmode=require`;
mkdirSync(pasta, { recursive: true, mode: 0o700 });
writeFileSync(destino, `${url}\n`, { flag: "wx", mode: 0o600 });

console.log(`alter role auditoria_leitura with login password '${verificadorScram(senha)}';`);
console.log("A URL ficou no arquivo auditoria-leitura.url, na pasta .metodochat do seu usuário. Ela não aparece aqui.");
```

- [ ] **Passo F4.1: o teste, e o vermelho medido com o roteiro ausente**

```bash
S="C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/a91e5538-a59e-4262-9a16-a6cba9692578/scratchpad"
L="$S/leitura"; P="$L/plano.md"; E="$S/x"; RAMO=acesso-leitura
cd "$E" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
test -z "$(git status --porcelain -uall)" || { echo "a árvore não está limpa: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
node "$L/extrair-bloco.mjs" "$P" tests/auditoria-senha.test.ts tests/auditoria-senha.test.ts || exit 1
npx --no-install vitest run tests/auditoria-senha.test.ts > "$L/exec-f4-vermelho.log" 2>&1; echo "vitest: $?"
sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f4-vermelho.log" | grep -n -E "✓|×|AssertionError|expected|^\s*(Test Files|Tests)\s" | head -20
git status --porcelain -uall; echo "(status acima: só o teste novo)"
```

Esperado: "GRAVADO"; "vitest: 1"; os 5 casos caídos: o senha 1 porque o roteiro sai com 1 (o módulo não existe), e os
outros quatro porque a saída de erro não traz o "RECUSADO" deles. "Tests 5 failed (5)". O status com só o
`tests/auditoria-senha.test.ts`: nada foi criado no repositório.

- [ ] **Passo F4.2: o roteiro, o verde, as suítes, a varredura e a guarda**

```bash
S="C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/a91e5538-a59e-4262-9a16-a6cba9692578/scratchpad"
L="$S/leitura"; P="$L/plano.md"; E="$S/x"; RAMO=acesso-leitura
cd "$E" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
node "$L/extrair-bloco.mjs" "$P" scripts/auditoria-senha.mjs scripts/auditoria-senha.mjs || exit 1
npx --no-install vitest run tests/auditoria-senha.test.ts > "$L/exec-f4-verde.log" 2>&1; echo "vitest: $?"
sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f4-verde.log" | grep -n -E "^\s*(Test Files|Tests)\s"
npm run typecheck > "$L/exec-f4-tsc.log" 2>&1; echo "typecheck: $?"
npm run lint > "$L/exec-f4-lint.log" 2>&1; echo "lint: $?"
npm test > "$L/exec-f4-puros.log" 2>&1; echo "puros: $?"; sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f4-puros.log" | grep -n -E "^\s*(Test Files|Tests)\s"
node "$L/varrer-texto.mjs" tests/auditoria-senha.test.ts scripts/auditoria-senha.mjs || exit 1
node "$L/guarda-leitura.mjs" "$E" f4; echo "guarda: $?"
test ! -e "$HOME/.metodochat/auditoria-leitura.url" && echo "o arquivo da URL da pasta de usuário de verdade não existe (como devia)"
```

Esperado: "GRAVADO"; "vitest: 0" e "Tests 5 passed (5)"; o typecheck e o lint com 0; os puros com 0, 171 arquivos e
3 992 casos; "limpo" nos dois (LF); "guarda (f4): só o previsto"; e a última linha: o teste não tocou a pasta de
usuário de verdade.

- [ ] **Passo F4.3: o commit (um comando à parte)**

```bash
cd "C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/a91e5538-a59e-4262-9a16-a6cba9692578/scratchpad/x" || exit 1
test "$(git branch --show-current)" = acesso-leitura && git add tests/auditoria-senha.test.ts scripts/auditoria-senha.mjs && git commit -q -m "O roteiro da senha da auditoria grava a URL fora do repositório e imprime só o verificador" -m "A senha é sorteada e vai só para um arquivo na pasta do usuário, fora do repositório e fora do OneDrive, que o roteiro não sobrescreve. A tela mostra a linha do alter role que o Victor cola no painel do Supabase e uma frase fixa, nunca a senha, a URL, o host ou o ref." && git log -1 --format='%h %s' && test "$(git show HEAD | git patch-id --stable | cut -c1-40)" = 6e25db09885513f0c510d2800d4e3b5232f3e339 && echo "patch-id igual ao do ensaio (F4, 6e25db09…)" && date '+%d/%m/%Y %H:%M:%S' || { echo "o commit ou o patch-id da F4 não bateu: pare"; exit 1; }
```

Esperado: o commit, "patch-id igual ao do ensaio (F4, 6e25db09…)" e o date.

---

## F5: a trava e o roteiro de leitura

**Arquivos:** `tests/auditoria-trava.test.ts` (novo, primeiro), `scripts/auditoria-trava.mjs` (novo),
`testes-integracao/auditoria-ler.integracao.ts` (novo, primeiro) e `scripts/auditoria-ler.mjs` (novo).
**Usa:** a 026 (F2) e `verificadorScram` e `senhaNova` (F1).
**O que ela entrega:** `segredosDaUrl(url)`, o conjunto dos textos que não podem sair (a URL, a senha, o host e o
ref), `ocultar(texto, segredos)`, e o roteiro de leitura.

Duas voltas de vermelho e verde, num commit só: primeiro a trava, depois o roteiro, que a usa.

<!-- bloco: tests/auditoria-trava.test.ts -->
```ts
// A TRAVA DA SAÍDA DO ROTEIRO DE LEITURA DA AUDITORIA (scripts/auditoria-trava.mjs; docs/specs/2026-12-03-acesso-de-
// leitura.md, o 508). O host e o ref são de mentira, e a senha é sorteada na hora: nenhum segredo mora neste arquivo.
import { describe, expect, it } from "vitest";
import { ocultar, segredosDaUrl } from "@/scripts/auditoria-trava.mjs";
import { senhaNova } from "@/scripts/auditoria-scram.mjs";

const HOST = "aws-0-exemplo-1.pooler.supabase.com";
const REF = "abcdefghij0123456789";
const SENHA = senhaNova();
const URL_DO_POOLER = `postgresql://auditoria_leitura.${REF}:${SENHA}@${HOST}:5432/postgres?sslmode=require`;

describe("a trava da saída do roteiro de leitura", () => {
  it("trava 1: os segredos da URL do pooler são a URL, a senha, o host e o ref", () => {
    expect([...segredosDaUrl(URL_DO_POOLER)].sort()).toEqual([URL_DO_POOLER, SENHA, HOST, REF].sort());
  });

  it("trava 2: numa URL local, sem o ref no usuário, são a URL, a senha e o host", () => {
    const local = `postgresql://auditoria_leitura:${SENHA}@127.0.0.1:5434/metodochat_testes`;
    expect([...segredosDaUrl(local)].sort()).toEqual([local, SENHA, "127.0.0.1"].sort());
  });

  it("trava 3: a senha some da saída, dentro da URL ou sozinha", () => {
    const segredos = segredosDaUrl(URL_DO_POOLER);
    expect(ocultar(`conectando em ${URL_DO_POOLER}`, segredos)).toBe("conectando em [oculto]");
    expect(ocultar(`a senha ${SENHA} não pode sair`, segredos)).toBe("a senha [oculto] não pode sair");
  });

  it("trava 4: o host e o ref somem das frases de erro do pooler e do DNS", () => {
    const segredos = segredosDaUrl(URL_DO_POOLER);
    expect(ocultar(`FATAL: (ENOTFOUND) tenant/user auditoria_leitura.${REF} not found`, segredos)).toBe(
      "FATAL: (ENOTFOUND) tenant/user auditoria_leitura.[oculto] not found"
    );
    expect(ocultar(`getaddrinfo ENOTFOUND ${HOST}`, segredos)).toBe("getaddrinfo ENOTFOUND [oculto]");
  });

  it("trava 5: um texto sem segredo sai igual", () => {
    const linha = '{"kind":"publicacao","status":"sent","linhas":1}';
    expect(ocultar(linha, segredosDaUrl(URL_DO_POOLER))).toBe(linha);
  });
});
```

<!-- bloco: scripts/auditoria-trava.mjs -->
```js
// A TRAVA DA SAÍDA DO ROTEIRO DE LEITURA DA AUDITORIA (docs/specs/2026-12-03-acesso-de-leitura.md, o 508): troca a
// URL, a senha, o host e o ref por "[oculto]" em todo texto que o roteiro imprime, inclusive nas frases de erro. O
// erro do pooler do Supabase traz o usuário com o ref ("tenant/user <papel>.<ref> not found"), e um erro de DNS traz
// o host.
//
// MÓDULO PURO: sem banco, sem rede e sem arquivo.

/** Os textos que nunca podem sair na tela, tirados da URL de conexão. */
export function segredosDaUrl(url) {
  const u = new URL(url);
  const usuario = decodeURIComponent(u.username);
  const ponto = usuario.indexOf(".");
  const ref = ponto >= 0 ? usuario.slice(ponto + 1) : "";
  return new Set([url, u.password, decodeURIComponent(u.password), u.hostname, ref].filter((s) => s.length > 0));
}

/** O texto com cada segredo trocado por "[oculto]", o mais longo primeiro (a URL contém a senha, o host e o ref). */
export function ocultar(texto, segredos) {
  let saida = String(texto);
  for (const segredo of [...segredos].sort((a, b) => b.length - a.length)) saida = saida.split(segredo).join("[oculto]");
  return saida;
}
```

<!-- bloco: testes-integracao/auditoria-ler.integracao.ts -->
```ts
// O ROTEIRO DE LEITURA DA AUDITORIA (scripts/auditoria-ler.mjs; docs/specs/2026-12-03-acesso-de-leitura.md, o caso 11
// e o caminho feliz), rodado como processo, como a auditoria o roda, contra o container. O papel `auditoria_leitura`
// ganha um login com um verificador da mesma função do roteiro da senha; a URL vai para um arquivo numa pasta de
// usuário de mentira (a USERPROFILE e a HOME), e o processo roda sem nenhuma variável com URL de banco, para provar
// que ele lê só o arquivo. No fim, o papel volta a `nologin` e sem senha.
//
// O CASO 11 CRIA UM SCHEMA `net` NO BANCO DE TESTE, e só se ele não existir antes: se existir, o caso falha com uma
// frase clara e não apaga nada. Ele o apaga num `finally`, também quando falha (o 509).
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { execFile } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { bancoDescartavel } from "./harness";
import { urlComSchema, urlDoBanco } from "./banco-descartavel";
import { senhaNova, verificadorScram } from "@/scripts/auditoria-scram.mjs";

const banco = bancoDescartavel();
const sql = () => banco.db().sql();
const rodar = promisify(execFile);
const RAIZ = fileURLToPath(new URL("..", import.meta.url));
const PAPEL = "auditoria_leitura";
const SENHA = senhaNova();
const USUARIO = mkdtempSync(join(tmpdir(), "auditoria-ler-"));
let url = "";
let logou = false;

beforeAll(async () => {
  await sql().query(`alter role ${PAPEL} with login password '${verificadorScram(SENHA)}'`);
  logou = true;
  const u = new URL(urlComSchema(urlDoBanco(), banco.nome()));
  u.username = PAPEL;
  u.password = SENHA;
  url = u.toString();
  mkdirSync(join(USUARIO, ".metodochat"));
  writeFileSync(join(USUARIO, ".metodochat", "auditoria-leitura.url"), `${url}\n`);
  await sql().query(
    `insert into queue (kind, status, dedupe_key) values ('publicacao', 'sent', $1), ('dm_link', 'pending', $2)`,
    [`ler_${banco.nome()}_1`, `ler_${banco.nome()}_2`]
  );
});

afterAll(async () => {
  if (logou) await sql().query(`alter role ${PAPEL} with nologin password null`);
  rmSync(USUARIO, { recursive: true, force: true });
});

/** O ambiente do processo: a pasta de usuário de mentira, e nenhuma variável com URL de banco. */
function ambiente(): NodeJS.ProcessEnv {
  const env: NodeJS.ProcessEnv = { ...process.env, USERPROFILE: USUARIO, HOME: USUARIO };
  for (const [nome, valor] of Object.entries(env)) if (/^postgres(ql)?:\/\//i.test(valor ?? "")) delete env[nome];
  return env;
}

async function ler(...args: string[]) {
  try {
    const { stdout, stderr } = await rodar("node", ["scripts/auditoria-ler.mjs", ...args], { cwd: RAIZ, env: ambiente() });
    return { codigo: 0, saida: `${stdout}${stderr}` };
  } catch (erro) {
    const e = erro as { stdout?: string; stderr?: string; code?: number };
    return { codigo: e.code ?? 1, saida: `${e.stdout ?? ""}${e.stderr ?? ""}` };
  }
}

describe("o roteiro de leitura da auditoria", () => {
  it("ler 1: o estado da fila sai do banco, sem a senha, a URL e o host", async () => {
    const r = await ler("estado");
    expect(r.codigo, r.saida).toBe(0);
    expect(r.saida).toContain('{"kind":"dm_link","status":"pending","linhas":1}');
    expect(r.saida).toContain('{"kind":"publicacao","status":"sent","linhas":1}');
    for (const segredo of [SENHA, url, new URL(url).hostname]) expect(r.saida).not.toContain(segredo);
  });

  it("caso 11: com um schema net ao alcance do papel, o roteiro para sem ler nada (o 499)", async () => {
    const [{ existe }] = (await sql().query(`select to_regnamespace('net') is not null as existe`)) as {
      existe: boolean;
    }[];
    if (existe) {
      throw new Error("o schema net já existe no banco de teste: o caso 11 não o cria nem o apaga. Confira o container.");
    }
    try {
      await sql().query(`create schema net`);
      await sql().query(`grant usage on schema net to ${PAPEL}`);
      const r = await ler("estado");
      expect(r.codigo, r.saida).toBe(1);
      expect(r.saida).toContain("PAROU: o papel alcança o schema net do pg_net (o 499). Nada foi lido.");
      expect(r.saida).not.toContain("publicacao");
    } finally {
      await sql().query(`drop schema if exists net cascade`);
    }
  });
});
```

<!-- bloco: scripts/auditoria-ler.mjs -->
```js
// O ROTEIRO DE LEITURA DA AUDITORIA (docs/specs/2026-12-03-acesso-de-leitura.md, "O roteiro de leitura"). Quem roda é
// a auditoria. Ele lê a URL do arquivo que o scripts/auditoria-senha.mjs gravou na pasta do usuário, entra como o
// `auditoria_leitura` e lê só as três views, por consultas com nome, e nunca por SQL livre:
//
//   node scripts/auditoria-ler.mjs estado                       a contagem da fila, por kind e status
//   node scripts/auditoria-ler.mjs publicacao <id>              uma linha de auditoria_publicacoes
//   node scripts/auditoria-ler.mjs publicacoes --desde <hora>   as publicações criadas desde a hora
//   node scripts/auditoria-ler.mjs atividade --desde <hora>     a contagem dos eventos, por type, desde a hora
//
// A `<hora>` é um texto que o Postgres lê como timestamptz, por exemplo 2026-12-04T10:00:00-03:00.
//
// ANTES DE QUALQUER LEITURA, A PARADA DO `net` (o 499): se o papel alcançar o schema `net` do pg_net, que guarda os
// cabeçalhos das chamadas na fila (com chaves de API) e que não se revoga, o roteiro para sem ler nada. Ele confere a
// cada vez, porque a extensão pode ser ligada pelo painel entre dois deploys, e o CONFERIDO não veria.
//
// TODA A SAÍDA DO BANCO, inclusive a de erro, passa pela trava (scripts/auditoria-trava.mjs): a URL, a senha, o host e
// o ref saem como "[oculto]" (o 508). As recusas antes da conexão são frases fixas.
//
// SÓ LÊ: cada consulta roda num `begin read only`, e o papel não tem permissão de gravar em nada (a 026 e o CONFERIDO
// do scripts/migrar.mjs).
import postgres from "postgres";
import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { sslDaUrl } from "../lib/conexao.ts";
import { ocultar, segredosDaUrl } from "./auditoria-trava.mjs";

function desde(args) {
  const i = args.indexOf("--desde");
  return i >= 0 && args[i + 1] ? [args[i + 1]] : null;
}

const CONSULTAS = {
  estado: {
    uso: "estado",
    texto: "select kind, status, count(*)::int as linhas from auditoria_fila group by kind, status order by kind, status",
    parametros: () => [],
  },
  publicacao: {
    uso: "publicacao <id>",
    texto: "select * from auditoria_publicacoes where id = $1::uuid",
    parametros: (args) => (args[0] ? [args[0]] : null),
  },
  publicacoes: {
    uso: "publicacoes --desde <hora>",
    texto: "select * from auditoria_publicacoes where created_at >= $1::timestamptz order by created_at",
    parametros: desde,
  },
  atividade: {
    uso: "atividade --desde <hora>",
    texto:
      "select type, count(*)::int as linhas from auditoria_atividade where created_at >= $1::timestamptz " +
      "group by type order by type",
    parametros: desde,
  },
};

const [nome, ...args] = process.argv.slice(2);
const consulta = Object.hasOwn(CONSULTAS, nome ?? "") ? CONSULTAS[nome] : null;
const parametros = consulta ? consulta.parametros(args) : null;
if (!consulta || !parametros) {
  console.error(`uso: node scripts/auditoria-ler.mjs <${Object.values(CONSULTAS).map((c) => c.uso).join(" | ")}>`);
  process.exit(1);
}

let url;
let segredos;
try {
  url = readFileSync(join(homedir(), ".metodochat", "auditoria-leitura.url"), "utf8").trim();
  segredos = segredosDaUrl(url);
} catch {
  console.error(
    "PAROU: o arquivo auditoria-leitura.url, na pasta .metodochat do usuário, falta ou não tem uma URL. Nada foi lido."
  );
  process.exit(1);
}

let sql = null;
try {
  sql = postgres(url, { max: 1, prepare: false, ssl: sslDaUrl(url), onnotice: () => {}, connect_timeout: 15 });
  const [{ usa_net }] = await sql`
    select coalesce(has_schema_privilege(current_user, to_regnamespace('net'), 'USAGE'), false) as usa_net`;
  if (usa_net) {
    console.log("PAROU: o papel alcança o schema net do pg_net (o 499). Nada foi lido. Isto vai ao Victor.");
    process.exitCode = 1;
  } else {
    const linhas = await sql.begin("read only", (tx) => tx.unsafe(consulta.texto, parametros));
    for (const linha of linhas) console.log(ocultar(JSON.stringify(linha), segredos));
    console.log(`(${linhas.length} linha${linhas.length === 1 ? "" : "s"}, da consulta ${nome})`);
  }
} catch (erro) {
  console.error(ocultar(`ERRO: ${erro?.message ?? erro}`, segredos));
  process.exitCode = 1;
} finally {
  try {
    await sql?.end();
  } catch {
    // A conexão já caiu, e o erro dela já saiu acima, pela trava.
  }
}
```

- [ ] **Passo F5.1: o teste da trava, e o vermelho medido com a trava ausente**

```bash
S="C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/a91e5538-a59e-4262-9a16-a6cba9692578/scratchpad"
L="$S/leitura"; P="$L/plano.md"; E="$S/x"; RAMO=acesso-leitura
cd "$E" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
test -z "$(git status --porcelain -uall)" || { echo "a árvore não está limpa: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
node "$L/extrair-bloco.mjs" "$P" tests/auditoria-trava.test.ts tests/auditoria-trava.test.ts || exit 1
npx --no-install vitest run tests/auditoria-trava.test.ts > "$L/exec-f5-trava-vermelho.log" 2>&1; echo "vitest: $?"
sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f5-trava-vermelho.log" | grep -n -E "auditoria-trava|Error|^\s*(Test Files|Tests)\s" | head -12
```

Esperado: "GRAVADO"; "vitest: 1"; o arquivo cai ao carregar o `@/scripts/auditoria-trava.mjs`, que ainda não existe;
"Test Files 1 failed (1)"; nenhum caso roda.

- [ ] **Passo F5.2: a trava, e o verde**

```bash
S="C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/a91e5538-a59e-4262-9a16-a6cba9692578/scratchpad"
L="$S/leitura"; P="$L/plano.md"; E="$S/x"; RAMO=acesso-leitura
cd "$E" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
node "$L/extrair-bloco.mjs" "$P" scripts/auditoria-trava.mjs scripts/auditoria-trava.mjs || exit 1
npx --no-install vitest run tests/auditoria-trava.test.ts > "$L/exec-f5-trava-verde.log" 2>&1; echo "vitest: $?"
sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f5-trava-verde.log" | grep -n -E "^\s*(Test Files|Tests)\s"
```

Esperado: "GRAVADO"; "vitest: 0" e "Tests 5 passed (5)".

- [ ] **Passo F5.3: o teste do roteiro de leitura, e o vermelho medido com o roteiro ausente**

```bash
S="C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/a91e5538-a59e-4262-9a16-a6cba9692578/scratchpad"
L="$S/leitura"; P="$L/plano.md"; E="$S/x"; RAMO=acesso-leitura
cd "$E" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
node "$L/extrair-bloco.mjs" "$P" testes-integracao/auditoria-ler.integracao.ts testes-integracao/auditoria-ler.integracao.ts || exit 1
DATABASE_URL_TESTES=postgresql://postgres:postgres@127.0.0.1:5434/metodochat_testes npx --no-install vitest run --config vitest.integracao.config.ts testes-integracao/auditoria-ler.integracao.ts > "$L/exec-f5-ler-vermelho.log" 2>&1; echo "integração: $?"
sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f5-ler-vermelho.log" | grep -n -E "rede-global|✓|×|AssertionError|expected|^\s*(Test Files|Tests)\s" | head -20
```

Esperado: "GRAVADO"; "integração: 1"; "[rede-global] ALVO: banco de TESTE"; os 2 casos caídos: o ler 1 porque o
roteiro sai com 1 (ele não existe), e o caso 11 porque a saída não traz o "PAROU". "Tests 2 failed (2)".

- [ ] **Passo F5.4: o roteiro, o verde, as suítes, a varredura e a guarda**

```bash
S="C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/a91e5538-a59e-4262-9a16-a6cba9692578/scratchpad"
L="$S/leitura"; P="$L/plano.md"; E="$S/x"; RAMO=acesso-leitura
cd "$E" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
node "$L/extrair-bloco.mjs" "$P" scripts/auditoria-ler.mjs scripts/auditoria-ler.mjs || exit 1
DATABASE_URL_TESTES=postgresql://postgres:postgres@127.0.0.1:5434/metodochat_testes npx --no-install vitest run --config vitest.integracao.config.ts testes-integracao/auditoria-ler.integracao.ts > "$L/exec-f5-ler-verde.log" 2>&1; echo "integração: $?"
sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f5-ler-verde.log" | grep -n -E "rede-global|^\s*(Test Files|Tests)\s|FAIL|×" | head -12
npm run typecheck > "$L/exec-f5-tsc.log" 2>&1; echo "typecheck: $?"
npm run lint > "$L/exec-f5-lint.log" 2>&1; echo "lint: $?"
npm test > "$L/exec-f5-puros.log" 2>&1; echo "puros: $?"; sed 's/\x1b\[[0-9;]*m//g' "$L/exec-f5-puros.log" | grep -n -E "^\s*(Test Files|Tests)\s"
node "$L/varrer-texto.mjs" tests/auditoria-trava.test.ts scripts/auditoria-trava.mjs testes-integracao/auditoria-ler.integracao.ts scripts/auditoria-ler.mjs || exit 1
node "$L/guarda-leitura.mjs" "$E" f5; echo "guarda: $?"
```

Esperado: "GRAVADO"; "integração: 0", "[rede-global] ALVO: banco de TESTE" e "Tests 2 passed (2)"; o typecheck e o
lint com 0; os puros com 0, 172 arquivos e 3 997 casos; "limpo" nos quatro (LF); "guarda (f5): só o previsto".

- [ ] **Passo F5.5: o commit (um comando à parte)**

```bash
cd "C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/a91e5538-a59e-4262-9a16-a6cba9692578/scratchpad/x" || exit 1
test "$(git branch --show-current)" = acesso-leitura && git add tests/auditoria-trava.test.ts scripts/auditoria-trava.mjs testes-integracao/auditoria-ler.integracao.ts scripts/auditoria-ler.mjs && git commit -q -m "O roteiro de leitura da auditoria lê só as views, para se o pg_net estiver ao alcance e esconde a senha, a URL, o host e o ref" -m "Ele tem consultas com nome, e não SQL livre, e cada uma roda numa transação só de leitura. Antes de ler, ele confere a cada vez se o papel alcança o schema do pg_net, que guarda chaves de API e não se revoga. Toda a saída, inclusive a de erro, passa pela trava." && git log -1 --format='%h %s' && test "$(git show HEAD | git patch-id --stable | cut -c1-40)" = 3e4888ebbd0948cd250844c741bf96efe8ca777b && echo "patch-id igual ao do ensaio (F5, 3e4888eb…)" && date '+%d/%m/%Y %H:%M:%S' || { echo "o commit ou o patch-id da F5 não bateu: pare"; exit 1; }
```

Esperado: o commit, "patch-id igual ao do ensaio (F5, 3e4888eb…)" e o date.

---

## F6: o guia

**Arquivo:** `COMECE-AQUI.md`, em quatro linhas: o número de migrações (:71 e :73) e o acesso de leitura (:132 e
:216). As trocas são de linhas inteiras, pelo `aplicar-trecho.mjs`.

<!-- bloco: guia-71-antes -->
```
- O esquema vive em `migrations/` (hoje são 26, de `000` a `025`). O `npm run build` aplica as migrações novas com `scripts/migrar.mjs`, **só no deploy de produção**. No preview, o log diz "MIGRAÇÃO PULADA".
```

<!-- bloco: guia-71-depois -->
```
- O esquema vive em `migrations/` (hoje são 27, de `000` a `026`). O `npm run build` aplica as migrações novas com `scripts/migrar.mjs`, **só no deploy de produção**. No preview, o log diz "MIGRAÇÃO PULADA".
```

<!-- bloco: guia-73-antes -->
```
- O deploy confere o esquema e escreve "Nada a aplicar: as 26 migrações já constam no registro." quando não há migração nova. Essa frase é conferida depois de todo merge.
```

<!-- bloco: guia-73-depois -->
```
- O deploy confere o esquema e escreve "Nada a aplicar: as 27 migrações já constam no registro." quando não há migração nova. Essa frase é conferida depois de todo merge.
```

<!-- bloco: guia-132-antes -->
```
  - **Como o auditor lê a produção, hoje:** pela Vercel, pelo conector, só com as ferramentas de leitura (os deploys, os registros de build e de execução, e os erros), e nunca promovendo, voltando ou mexendo em variável. O banco de produção, ele só lê quando houver um acesso de leitura, que ainda não existe. Até lá, numa entrega que não muda o app, a leitura da Vercel substitui a da base: ela não vê a fila, mas uma entrega assim não mexe nela (decisão do Victor em 19/11/2026). O plano Hobby guarda os registros de execução por uma hora só.
```

<!-- bloco: guia-132-depois -->
```
  - **Como o auditor lê a produção, hoje:** pela Vercel, pelo conector, só com as ferramentas de leitura (os deploys, os registros de build e de execução, e os erros), e nunca promovendo, voltando ou mexendo em variável. O banco de produção, ele lê pelo papel `auditoria_leitura` (a migração 026), que só enxerga três views da fila e dos eventos, com o roteiro `scripts/auditoria-ler.mjs` e a URL guardada fora do repositório (docs/specs/2026-12-03-acesso-de-leitura.md). O papel só entra depois do passo do Victor no painel do Supabase. Até lá, numa entrega que não muda o app, a leitura da Vercel substitui a da base: ela não vê a fila, mas uma entrega assim não mexe nela (decisão do Victor em 19/11/2026). O plano Hobby guarda os registros de execução por uma hora só.
```

<!-- bloco: guia-216-antes -->
```
1. **O teste final do vídeo no LinkedIn, na produção.** O vídeo foi para a produção em 17/11 (PR #38), e a primeira hora passou limpa. Falta publicar um vídeo de 30 s nas duas redes pela produção, que deve sair sozinho pelos tiques, em 5 partes. É o único caminho que o preview não alcança. O Victor clica, e o auditor acompanha. O teste espera um acesso de leitura da produção para o auditor, que ainda não existe.
```

<!-- bloco: guia-216-depois -->
```
1. **O teste final do vídeo no LinkedIn, na produção.** O vídeo foi para a produção em 17/11 (PR #38), e a primeira hora passou limpa. Falta publicar um vídeo de 30 s nas duas redes pela produção, que deve sair sozinho pelos tiques, em 5 partes. É o único caminho que o preview não alcança. O Victor clica, e o auditor acompanha a fila pelo acesso de leitura da produção (docs/specs/2026-12-03-acesso-de-leitura.md), depois do passo do Victor no painel do Supabase.
```

- [ ] **Passo F6.1: as quatro trocas, a varredura e a guarda**

```bash
S="C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/a91e5538-a59e-4262-9a16-a6cba9692578/scratchpad"
L="$S/leitura"; P="$L/plano.md"; E="$S/x"; RAMO=acesso-leitura
cd "$E" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
test -z "$(git status --porcelain -uall)" || { echo "a árvore não está limpa: pare"; exit 1; }
node "$L/aplicar-trecho.mjs" "$P" COMECE-AQUI.md guia-71-antes guia-71-depois guia-73-antes guia-73-depois guia-132-antes guia-132-depois guia-216-antes guia-216-depois || exit 1
git diff --stat -- COMECE-AQUI.md
node "$L/varrer-texto.mjs" COMECE-AQUI.md || exit 1
node "$L/guarda-leitura.mjs" "$E" f6; echo "guarda: $?"
```

Esperado: "TROCADO", com o mesmo número de linhas antes e depois, em LF; o `diff --stat` com 4 linhas postas e 4
tiradas; "limpo"; "guarda (f6): só o previsto".

- [ ] **Passo F6.2: o commit (um comando à parte)**

```bash
cd "C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/a91e5538-a59e-4262-9a16-a6cba9692578/scratchpad/x" || exit 1
test "$(git branch --show-current)" = acesso-leitura && git add COMECE-AQUI.md && git commit -q -m "O guia diz como a auditoria lê o banco de produção e conta 27 migrações" && git log -1 --format='%h %s' && test "$(git show HEAD | git patch-id --stable | cut -c1-40)" = 47fb1972bae6312293c03d82179ff0262bd57fbe && echo "patch-id igual ao do ensaio (F6, 47fb1972…)" && date '+%d/%m/%Y %H:%M:%S' || { echo "o commit ou o patch-id da F6 não bateu: pare"; exit 1; }
```

Esperado: o commit, "patch-id igual ao do ensaio (F6, 47fb1972…)" e o date. Com ele, o ramo tem os 8 commits: a spec, o
plano e as seis fases.

---

## O verify inteiro

O build roda o `scripts/migrar.mjs --aplicar`. Na cópia, com o `.env.local` vazio e sem `VERCEL_ENV`, ele escreve
"MIGRAÇÃO PULADA" e sai sem abrir conexão com o banco. O `next build` roda sem as variáveis de agente, porque o Next
pode reescrever o bloco do `AGENTS.md`.

```bash
S="C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/a91e5538-a59e-4262-9a16-a6cba9692578/scratchpad"
L="$S/leitura"; E="$S/x"; RAMO=acesso-leitura
BASE=d13ba10c42f3f4bfe2cafff4a28497581cf9483b
cd "$E" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
test -z "$(git status --porcelain -uall)" || { echo "a árvore não está limpa: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
env -u CLAUDECODE -u AI_AGENT npm run verify > "$L/exec-verify.log" 2>&1; echo "verify: $?"
sed 's/\x1b\[[0-9;]*m//g' "$L/exec-verify.log" | grep -n -E "Next\.js 16\.4\.[0-9]+|MIGRAÇÃO PULADA|VERCEL_ENV: ausente|^\s*(Test Files|Tests)\s|VAZAMENTOS|Compiled successfully"
git diff --stat -- AGENTS.md tsconfig.json next-env.d.ts; echo "(diff acima; vazio = intocados)"
git diff --stat "$BASE..HEAD"
git status --porcelain -uall; echo "(status acima; vazio = limpo)"
node "$L/guarda-leitura.mjs" "$E" f6; echo "guarda: $?"
```

Esperado: "verify: 0"; os puros com 172 arquivos e 3 997 casos; os de tela com 38 e 366, como antes; os "VAZAMENTOS:
0"; "MIGRAÇÃO PULADA"; "VERCEL_ENV: ausente"; "Next.js 16.4.6"; "Compiled successfully"; o `AGENTS.md`, o
`tsconfig.json` e o `next-env.d.ts` intocados; o diff do ramo com 17 arquivos (os 16 do mapa e o plano); o status
vazio; a guarda com os 16 tamanhos "como no ensaio", o plano "conferido pelo sha256 no cp" e 0.

## A integração inteira

Uma rodada só, sobre o estado final, com o banco de teste de pé desde a F2. Ela confirma que nenhum arquivo de antes
sente a 026: o privilégio padrão das funções vale para o container inteiro, e os 2 gatilhos de
testes-integracao/linkedin-duas-redes.integracao.ts (:319 e :815) continuam disparando. Se o caso da 012 cair pelo
segundo (o 377), a repetição do arquivo e da suíte vai num bloco próprio, com o "pode".

```bash
S="C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/a91e5538-a59e-4262-9a16-a6cba9692578/scratchpad"
L="$S/leitura"; E="$S/x"; RAMO=acesso-leitura
cd "$E" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
test -z "$(git status --porcelain -uall)" || { echo "a árvore não está limpa: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
docker ps --filter name=^metodochat-banco-de-teste$ --format '{{.Names}} | {{.Status}} | projeto={{.Label "com.docker.compose.project"}}'
DATABASE_URL_TESTES=postgresql://postgres:postgres@127.0.0.1:5434/metodochat_testes npm run test:integracao > "$L/exec-integracao.log" 2>&1; echo "integração: $?"
sed 's/\x1b\[[0-9;]*m//g' "$L/exec-integracao.log" | grep -n -E "rede-global|^\s*(Test Files|Tests)\s"
sed 's/\x1b\[[0-9;]*m//g' "$L/exec-integracao.log" | grep -n -E "FAIL|✗|×" | head -20; echo "(falhas acima; vazio = nenhuma)"
git status --porcelain -uall; echo "(status acima; vazio = limpo)"
date '+%d/%m/%Y %H:%M:%S'
```

Esperado: o container "healthy", com `projeto=x`; "integração: 0"; "[rede-global] ALVO: banco de TESTE"; 83 arquivos
(os 80 de 2/12 e os 3 novos) e "1046 passed | 8 skipped (1054)" (os 1022 de 2/12 e os 24 casos novos: 14, 8 e 2);
nenhuma falha; o status vazio. É o que o ensaio mediu (`ensaio-integracao.log`, às 12:25:06).

- [ ] **Parar o banco de teste da execução**

```bash
cd "C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/a91e5538-a59e-4262-9a16-a6cba9692578/scratchpad/x" || exit 1
npm run banco:teste:parar; echo "banco:teste:parar: $?"
docker ps -a --filter name=^metodochat-banco-de-teste$ --format '{{.Names}}'; echo "(vazio = removido)"
git status --porcelain -uall; echo "(status acima; vazio = limpo)"
```

Esperado: "banco:teste:parar: 0", o container e a rede `x_default` removidos, a linha do `ps -a` vazia e o status
vazio. Os containers dos outros projetos não são tocados.

## As mutações

**Só no ensaio.** As 21 rodaram na cópia `e`, em 7/12, das 12:28:04 às 12:29:24, e as 21 morderam (veja "O que o
ensaio mediu"). A execução NÃO as roda: o patch-id igual em cada commit prova que o código é o mesmo que mordeu. Os
blocos M.1 a M.3 ficam aqui como história, com a cópia `e` e o ramo `ensaio-leitura`.

Cada mutação estraga UMA proteção, roda o arquivo de teste dela e desfaz a troca. O `mutar.mjs` (apêndice A) faz
isso com os blocos `mut-NN-antes-K` e `mut-NN-depois-K` abaixo, lê o relatório JSON do vitest e diz se os casos que
tinham de cair caíram. Ele para se nenhum caso do arquivo passou: aí o arquivo nem rodou, e um caso caído assim não
prova nada. A cópia tem de estar limpa antes e depois de cada uma.

| # | O que estraga | Arquivo | Roda | Tem de cair |
|---|---|---|---|---|
| 1 | tira a máscara do `error`, nas duas views | a 026 | auditoria-leitura | caso 5 |
| 2 | deixa o `upload_token` no payload da view | a 026 | auditoria-leitura | caso 4 |
| 3 | põe o `security_invoker` na `auditoria_fila` | a 026 | auditoria-leitura | caso 3 |
| 4 | dá SELECT em `queue` ao papel | a 026 | auditoria-leitura | caso 6 |
| 5 | dá SELECT numa view ao `PUBLIC` | a 026 | auditoria-leitura | caso 9 |
| 6 | tira do laço o revoke do `anon` e do `authenticated` | a 026 | auditoria-leitura | caso 9 |
| 7 | tira o `default_transaction_read_only` do papel | a 026 | auditoria-leitura | casos 1 e 2 |
| 8 | tira o `connection limit` | a 026 | auditoria-leitura | caso 1 |
| 9 | tira o `alter default privileges` das funções (o 502) | a 026 | auditoria-leitura | caso 10 |
| 10 | tira a parada do `net` do roteiro de leitura | `scripts/auditoria-ler.mjs` | auditoria-ler | caso 11 |
| 11 | o roteiro da senha imprime a URL | `scripts/auditoria-senha.mjs` | auditoria-senha | senha 1 |
| 12 | a trava deixa passar a senha | `scripts/auditoria-trava.mjs` | auditoria-trava | trava 3 |
| 13 | tira o `security_barrier` | a 026 | auditoria-leitura | caso 13 |
| 14 | volta o payload à subtração | a 026 | auditoria-leitura | caso 14 |
| 15 | volta o item 2 do CONFERIDO ao `has_table_privilege` | `scripts/migrar.mjs` | conferencia-da-auditoria | caso 15a |
| 16 | o item 5 do CONFERIDO trata uma `security definer` como aviso | `scripts/migrar.mjs` | conferencia-da-auditoria | caso 16a |
| 17 | a trava deixa passar o host e o ref | `scripts/auditoria-trava.mjs` | auditoria-trava | trava 4 |
| 18 | tira as sequências do item 2 do CONFERIDO | `scripts/migrar.mjs` | conferencia-da-auditoria | caso 15b |
| 19 | tira o CREATE do item 2 do CONFERIDO (o 518) | `scripts/migrar.mjs` | conferencia-da-auditoria | caso 15c |
| 20 | tira o connection limit do item 1 do CONFERIDO (o 518) | `scripts/migrar.mjs` | conferencia-da-auditoria | caso 15d |
| 21 | tira o item 3 do CONFERIDO, o da API pública (o 518) | `scripts/migrar.mjs` | conferencia-da-auditoria | caso 15e |

A mutação 6 tira só o `execute` de dentro do laço (fica um `null;`): é o "tirar da 026 o laço do `anon` e do
`authenticated`" da spec, sem mexer na sintaxe do bloco `do`.

<!-- bloco: mut-01-antes-1 -->
```sql
         q.automation_id, regexp_replace(q.error, 'https?://[^[:space:]]+', '[endereço]', 'g') as error
```

<!-- bloco: mut-01-depois-1 -->
```sql
         q.automation_id, q.error
```

<!-- bloco: mut-01-antes-2 -->
```sql
         q.automation_id, regexp_replace(q.error, 'https?://[^[:space:]]+', '[endereço]', 'g') as error,
```

<!-- bloco: mut-01-depois-2 -->
```sql
         q.automation_id, q.error,
```

<!-- bloco: mut-02-antes-1 -->
```sql
                'post_tentado_em', 'post_urn', 'video_urn', 'etags', 'fim_tentado_em', 'video_finalizado',
```

<!-- bloco: mut-02-depois-1 -->
```sql
                'post_tentado_em', 'post_urn', 'video_urn', 'upload_token', 'etags', 'fim_tentado_em', 'video_finalizado',
```

<!-- bloco: mut-03-antes-1 -->
```sql
create or replace view auditoria_fila as
```

<!-- bloco: mut-03-depois-1 -->
```sql
create or replace view auditoria_fila with (security_invoker) as
```

<!-- bloco: mut-04-antes-1 -->
```sql
grant select on auditoria_fila, auditoria_publicacoes, auditoria_atividade to auditoria_leitura;
```

<!-- bloco: mut-04-depois-1 -->
```sql
grant select on auditoria_fila, auditoria_publicacoes, auditoria_atividade to auditoria_leitura;
grant select on queue to auditoria_leitura;
```

<!-- bloco: mut-05-antes-1 -->
```sql
grant select on auditoria_fila, auditoria_publicacoes, auditoria_atividade to auditoria_leitura;
```

<!-- bloco: mut-05-depois-1 -->
```sql
grant select on auditoria_fila, auditoria_publicacoes, auditoria_atividade to auditoria_leitura;
grant select on auditoria_fila to public;
```

<!-- bloco: mut-06-antes-1 -->
```sql
    execute format('revoke all on auditoria_fila, auditoria_publicacoes, auditoria_atividade from %I', papel);
```

<!-- bloco: mut-06-depois-1 -->
```sql
    null;
```

<!-- bloco: mut-07-antes-1 -->
```sql
alter role auditoria_leitura set default_transaction_read_only = on;
```

<!-- bloco: mut-07-depois-1 -->
```sql
```

<!-- bloco: mut-08-antes-1 -->
```sql
alter role auditoria_leitura connection limit 2;
```

<!-- bloco: mut-08-depois-1 -->
```sql
```

<!-- bloco: mut-09-antes-1 -->
```sql
  execute format('alter default privileges for role %I revoke execute on functions from public', current_user);
```

<!-- bloco: mut-09-depois-1 -->
```sql
  null;
```

<!-- bloco: mut-10-antes-1 -->
```js
  if (usa_net) {
```

<!-- bloco: mut-10-depois-1 -->
```js
  if (usa_net && false) {
```

<!-- bloco: mut-11-antes-1 -->
```js
console.log("A URL ficou no arquivo auditoria-leitura.url, na pasta .metodochat do seu usuário. Ela não aparece aqui.");
```

<!-- bloco: mut-11-depois-1 -->
```js
console.log(url);
```

<!-- bloco: mut-12-antes-1 -->
```js
  return new Set([url, u.password, decodeURIComponent(u.password), u.hostname, ref].filter((s) => s.length > 0));
```

<!-- bloco: mut-12-depois-1 -->
```js
  return new Set([url, u.hostname, ref].filter((s) => s.length > 0));
```

<!-- bloco: mut-13-antes-1 -->
```sql
create or replace view auditoria_publicacoes with (security_barrier) as
```

<!-- bloco: mut-13-depois-1 -->
```sql
create or replace view auditoria_publicacoes as
```

<!-- bloco: mut-14-antes-1 -->
```sql
         ) end as payload,
```

<!-- bloco: mut-14-depois-1 -->
```sql
         ) end as payload_da_lista,
         q.payload - 'upload_token' - 'partes' as payload,
```

<!-- bloco: mut-15-antes-1 -->
```js
               has_any_column_privilege('auditoria_leitura', c.oid, 'SELECT') as le,
```

<!-- bloco: mut-15-depois-1 -->
```js
               has_table_privilege('auditoria_leitura', c.oid, 'SELECT') as le,
```

<!-- bloco: mut-16-antes-1 -->
```js
      if (definer.length) erros.push(`executa funções security definer: ${definer.join(", ")}`);
```

<!-- bloco: mut-16-depois-1 -->
```js
      if (definer.length) console.log(`executa funções security definer: ${definer.join(", ")}`);
```

<!-- bloco: mut-17-antes-1 -->
```js
  return new Set([url, u.password, decodeURIComponent(u.password), u.hostname, ref].filter((s) => s.length > 0));
```

<!-- bloco: mut-17-depois-1 -->
```js
  return new Set([url, u.password, decodeURIComponent(u.password)].filter((s) => s.length > 0));
```

<!-- bloco: mut-18-antes-1 -->
```js
      if (sequencias.length) erros.push(`usa as sequências ${sequencias.join(", ")}`);
```

<!-- bloco: mut-18-depois-1 -->
```js
      if (sequencias.length && false) erros.push(`usa as sequências ${sequencias.join(", ")}`);
```

<!-- bloco: mut-19-antes-1 -->
```js
      if (cria) erros.push("pode criar objetos no schema");
```

<!-- bloco: mut-19-depois-1 -->
```js
      if (cria && false) erros.push("pode criar objetos no schema");
```

<!-- bloco: mut-20-antes-1 -->
```js
      if (papel.rolconnlimit !== 2) erros.push(`tem o connection limit ${papel.rolconnlimit}, e não 2`);
```

<!-- bloco: mut-20-depois-1 -->
```js
      if (papel.rolconnlimit !== 2 && false) erros.push(`tem o connection limit ${papel.rolconnlimit}, e não 2`);
```

<!-- bloco: mut-21-antes-1 -->
```js
      if (publicos.length) erros.push(`a API pública alcança as views: ${publicos.join(", ")}`);
```

<!-- bloco: mut-21-depois-1 -->
```js
      if (publicos.length && false) erros.push(`a API pública alcança as views: ${publicos.join(", ")}`);
```

- [ ] **Passo M.1: as 21 mutações, em ordem, parando na primeira que não morder**

```bash
S="C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/a91e5538-a59e-4262-9a16-a6cba9692578/scratchpad"
L="$S/leitura"; P="$L/plano.md"; E="$S/e"; RAMO=ensaio-leitura
cd "$E" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
test -z "$(git status --porcelain -uall)" || { echo "a árvore não está limpa: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
docker ps --filter name=^metodochat-banco-de-teste$ --format '{{.Status}}' | grep -q healthy || { echo "o banco de teste não está de pé: pare"; exit 1; }
date '+%d/%m/%Y %H:%M:%S'
for nn in 01 02 03 04 05 06 07 08 09 10 11 12 13 14 15 16 17 18 19 20 21; do
  DATABASE_URL_TESTES=postgresql://postgres:postgres@127.0.0.1:5434/metodochat_testes node "$L/mutar.mjs" "$P" "$E" "$L" "$nn" > "$L/ensaio-mut-$nn.log" 2>&1; c=$?
  sed 's/\x1b\[[0-9;]*m//g' "$L/ensaio-mut-$nn.log" | grep -E "^(TROCADO|desfeita|caiu, como previsto|NÃO CAIU|NÃO ACHEI|PARADO|MUTAÇÃO|ERRO)|^    "
  test "$c" = 0 || { echo "a mutação $nn não mordeu (saída $c): pare"; break; }
done
git status --porcelain -uall; echo "(status acima; vazio = limpo)"
date '+%d/%m/%Y %H:%M:%S'
```

Esperado: para cada uma das 21, o "TROCADO", o "desfeita", o "caiu, como previsto" de cada caso da tabela (com a
primeira linha da falha) e "MUTAÇÃO NN (…): mordeu"; nenhuma "pare"; e o status vazio no fim. Os logs e os relatórios
JSON ficam em `$L` (`ensaio-mut-NN.log` e `ensaio-mut-NN.json`) e vão inteiros à auditoria.

- [ ] **Passo M.2: a contraprova, com tudo desfeito**

```bash
S="C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/a91e5538-a59e-4262-9a16-a6cba9692578/scratchpad"
L="$S/leitura"; E="$S/e"; RAMO=ensaio-leitura
cd "$E" || exit 1
test "$(git branch --show-current)" = "$RAMO" || { echo "a cópia não está no ramo $RAMO: pare"; exit 1; }
test -z "$(git status --porcelain -uall)" || { echo "a árvore não está limpa: pare"; exit 1; }
node -e 'const a=Object.entries(process.env).filter(([k,v])=>/^postgres(ql)?:\/\//i.test(v||"")).map(([k])=>k); if(a.length){console.log("variável com URL de banco:",a.join(", "),": pare");process.exit(1)} console.log("nenhuma variável com URL de banco")' || exit 1
npx --no-install vitest run tests/auditoria-scram.test.ts tests/auditoria-senha.test.ts tests/auditoria-trava.test.ts > "$L/ensaio-contraprova-puros.log" 2>&1; echo "puros: $?"
sed 's/\x1b\[[0-9;]*m//g' "$L/ensaio-contraprova-puros.log" | grep -n -E "^\s*(Test Files|Tests)\s"
DATABASE_URL_TESTES=postgresql://postgres:postgres@127.0.0.1:5434/metodochat_testes npx --no-install vitest run --config vitest.integracao.config.ts testes-integracao/auditoria-leitura.integracao.ts testes-integracao/conferencia-da-auditoria.integracao.ts testes-integracao/auditoria-ler.integracao.ts > "$L/ensaio-contraprova-integracao.log" 2>&1; echo "integração: $?"
sed 's/\x1b\[[0-9;]*m//g' "$L/ensaio-contraprova-integracao.log" | grep -n -E "rede-global|^\s*(Test Files|Tests)\s"
git status --porcelain -uall; echo "(status acima; vazio = limpo)"
```

Esperado: "puros: 0" com "Tests 16 passed (16)"; "integração: 0", "[rede-global] ALVO: banco de TESTE" e "Tests 24
passed (24)"; o status vazio. A contraprova roda depois das mutações da 026, que mexem no papel do servidor
inteiro: ela prova que a 026 de verdade devolve o papel ao estado certo.

- [ ] **Passo M.3: parar o banco de teste**

```bash
cd "C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/a91e5538-a59e-4262-9a16-a6cba9692578/scratchpad/e" || exit 1
npm run banco:teste:parar; echo "banco:teste:parar: $?"
docker ps -a --filter name=^metodochat-banco-de-teste$ --format '{{.Names}}'; echo "(vazio = removido)"
git status --porcelain -uall; echo "(status acima; vazio = limpo)"
```

Esperado: "banco:teste:parar: 0", o container removido e o status vazio. Os containers dos outros projetos não são
tocados.

---

## O que o ensaio mediu

As horas vêm dos `date` dos blocos e dos commits da cópia `e`. Cada número diz de qual registro saiu. Os registros estão
em `leitura/` e, fora do Temp, na guarda `C:/Users/Usuario/sondas-metodochat/2026-12-03-leitura/` (`ensaio-logs/`, com
os 52 registros e os 21 JSON das mutações, e `antes/`, com os que provam os achados).

**O Passo 0.2 (a lacuna 9), rodado pelo Victor no SQL Editor do projeto MetodoChat (main, PRODUCTION), em 7/12:**
- a v1 da consulta (`4930e3b7…`, com a quebra de linha do fim): a resposta do Victor chegou às 09:58:37 (12:58:37Z, a
  linha 216 do .jsonl da 2466e6d5), com o erro colado: `ERROR: 42809: "saml_providers_pkey" is not a sequence`. O
  `has_sequence_privilege` dá erro em quem não é sequência, e o AND não garante a ordem dos filtros (o 540). Que o
  `saml_providers_pkey` é um índice do schema `auth` do Supabase é dedução pelo nome, e não medida. A consulta parou
  antes de devolver qualquer linha, e nada mudou no banco;
- a v2 (`1faa93d1…`, com o `case when c.relkind = 'S'` no ramo 3, como está no Passo 0.2 desde a v1.2): a resposta do
  Victor chegou às 10:05:42 (13:05:42Z, a linha 357), um print do SQL Editor com "Success. No rows returned";
- o 541 (ANOTAR): o print mostra só as linhas 1 a 13, iguais na v1 e na v2. O resultado foi aceito como da v2 por
  dedução, e não por leitura: o 42809 da v1 se repete em toda rodada no mesmo banco. A prova direta fica para antes
  do merge (veja "O envio");
- o mesmo defeito estava na conferência do item 2 do CONFERIDO, no `migrar-depois` (o 540). Ela ganhou o mesmo CASE,
  com um comentário que diz por que ele fica. O caso 15b passa a medir a correção;
- com isso, o caminho do CONFERIDO está livre, e o Passo 1.1 só depende do "pode" do bloco.

**O ensaio, fase por fase (7/12, na cópia `e`, no ramo `ensaio-leitura`):**
- **O Passo 1.1 (de 10:14:43 a 10:16:49, os `date` do bloco):** 778 arquivos na cópia, 473 pacotes no `npm ci`, "next
  16.4.6 | postgres 3.4.9 | vitest 4.1.12", 0 CR no `migrar.mjs` e o status vazio.
- **O E0 (o commit `5abaf07`, às 10:21:14):** dois "TROCADO" (416 -> 417 linhas), "limpo" e a guarda "só o previsto".
  O blob da spec, `eb7de9d4…`, é o da spec aprovada (`26bebfeb…`, 416 linhas) com as duas trocas do 502, nas linhas 13
  e 174: por isso ele tem 417 linhas, e não é o blob do arquivo aprovado.
- **A F1 (o commit `60dd798`, às 10:29:43):** o vermelho do módulo ausente ("Cannot find package
  '@/scripts/auditoria-scram.mjs'", `ensaio-f1-vermelho.log`); o verde com "Tests 6 passed (6)" (`ensaio-f1-verde.log`);
  o typecheck e o lint com 0; os puros com 170 arquivos e 3 987 casos (`ensaio-f1-puros.log`).
- **A F2 (o banco de teste de pé às 10:31:34; a F2 da v1.5, com o commit `ab49931`, às 12:11:33):** o vermelho pela 026
  ausente, com "Tests 14 skipped (14)" (`ensaio-f2-vermelho.log`); o verde com "Test Files 5 passed (5)" e "Tests 38
  passed (38)" (`ensaio-f2-verde.log`); o typecheck e o lint com 0; os puros com 170 e 3 987 (`ensaio-f2-puros.log`).
  A F2 da v1.2 deu 2 casos vermelhos, o 4 e o 14 (`antes/ensaio-f2-verde-v1.2.log`, o 543).
- **A F3 (o commit da v1.4, às 10:57:31, que voltou como `3a705ed` às 12:12:12):** o vermelho com "Tests 8 failed (8)",
  cada um pelo seu motivo (`ensaio-f3-vermelho.log`); o verde com "Test Files 3 passed (3)" e "Tests 19 passed (19)"
  (`ensaio-f3-verde.log`); o typecheck e o lint com 0; os puros com 170 e 3 987 (`ensaio-f3-puros.log`). O TROCADO deu
  1336 -> 1486 linhas.
- **A F4 (o commit da v1.4, às 11:16:58, que voltou como `e677940` às 12:12:12):** o vermelho com "Tests 5 failed (5)"
  (`ensaio-f4-vermelho.log`); o verde com "Tests 5 passed (5)" (`ensaio-f4-verde.log`); o typecheck e o lint com 0; os
  puros com 171 e 3 992 (`ensaio-f4-puros.log`); a pasta real `C:/Users/Usuario/.metodochat` sem existir. A F4 da v1.3
  deu o senha 4 vermelho (`antes/ensaio-f4-verde-v1.3.log` e `antes/ensaio-f4-puros-v1.3.log`, o 544).
- **A F5 (o commit da v1.4, às 11:25:21, que voltou como `502c9ef` às 12:12:12):** a trava, com o vermelho do módulo
  ausente (`ensaio-f5-trava-vermelho.log`) e "Tests 5 passed (5)" (`ensaio-f5-trava-verde.log`); o roteiro de leitura,
  com "Tests 2 failed (2)" sem nenhum pulado (`ensaio-f5-ler-vermelho.log`) e "Tests 2 passed (2)"
  (`ensaio-f5-ler-verde.log`); o typecheck e o lint com 0; os puros com 172 e 3 997 (`ensaio-f5-puros.log`).
- **A F6 (o commit da v1.4, às 11:27:15, que voltou como `9eb34bf` às 12:12:13):** o TROCADO com 292 -> 292 linhas, o
  diff com 4 linhas postas e 4 tiradas, "limpo" e a guarda "só o previsto".
- **O verify inteiro (depois da volta do 548):** "verify: 0"; os puros com 172 e 3 997; a tela com 38 e 366; os quatro
  "VAZAMENTOS: 0"; "MIGRAÇÃO PULADA", "VERCEL_ENV: ausente", "Next.js 16.4.6" e "Compiled successfully"; o `AGENTS.md`,
  o `tsconfig.json` e o `next-env.d.ts` intocados; 16 arquivos, 1711 linhas postas e 5 tiradas (`ensaio-verify.log`).
- **A integração inteira (às 12:25:06):** 83 arquivos e "1046 passed | 8 skipped (1054)", nenhuma falha
  (`ensaio-integracao.log`). Antes da volta do 548, ela deu 2 falhas, no esquema-de-partida e no digital
  (`antes/ensaio-integracao-vermelha-v1.4.log`).
- **As mutações (de 12:28:04 a 12:29:24):** as 21 morderam, cada uma com os casos da tabela (`ensaio-mut-01.log` a
  `ensaio-mut-21.log`, e os JSON de mesmo nome). A 03 derrubou também o caso 5, a 07 o caso 7, e a 12 e a 17 a trava 1
  e a trava 2: todos fazem sentido, e a auditoria os leu.
- **A contraprova:** "Tests 16 passed (16)" nos puros (`ensaio-contraprova-puros.log`) e "Tests 24 passed (24)" na
  integração (`ensaio-contraprova-integracao.log`). Antes dela, depois das mutações, a auditoria mediu o papel sem
  login, sem senha, com o connection limit 2 e as três configurações.
- **O banco de teste** saiu às 12:32 (o M.3), com a rede `e_default`.

**Os commits do ensaio, os tamanhos e os blobs** (o bloco das medidas, às 12:41:27, só lendo; a auditoria o repetiu às
12:42:20, igual):

| Arquivo | Commit | postas tiradas | blob |
|---|---|---|---|
| `docs/specs/2026-12-03-acesso-de-leitura.md` | E0 `5abaf07` | `417 0` | `eb7de9d4293b58891e85c0f077ad9fa624719d32` |
| `scripts/auditoria-scram.mjs` | F1 `60dd798` | `38 0` | `42b893b648fc00da6c25fc4a901c16615c3b2969` |
| `tests/auditoria-scram.test.ts` | F1 `60dd798` | `42 0` | `04f8e8970e7de7dda0b09a426385825324b8a030` |
| `migrations/026-auditoria-leitura.sql` | F2 `ab49931` | `94 0` | `0879d99c562f8ab2b66fe725eaa8cb343921fb46` |
| `testes-integracao/auditoria-leitura.integracao.ts` | F2 `ab49931` | `352 0` | `ae724bd903b08c26c1f69218cc28f245680144d0` |
| `lib/esquema.ts` | F2 `ab49931` | `12 0` | `208100e8e7bf776d0200ab60a40241f1b3b94777` |
| `testes-integracao/digital.integracao.ts` | F2 `ab49931` | `4 1` | `9c827ba86876f8c696ded3d5c1b4f2da1ab52227` |
| `scripts/migrar.mjs` | F3 `3a705ed` | `150 0` | `9c75a5e454f6f24e74cfc0fe0893c86acfad0c43` |
| `testes-integracao/conferencia-da-auditoria.integracao.ts` | F3 `3a705ed` | `160 0` | `fb73e103845d83161ce08d445d4ff0cb61378a37` |
| `scripts/auditoria-senha.mjs` | F4 `e677940` | `57 0` | `53c24e0224b133028fc726b5567b3bc35f36ffd6` |
| `tests/auditoria-senha.test.ts` | F4 `e677940` | `125 0` | `aeb2cdce492da3e62ac0b1b534c21552e41b901e` |
| `scripts/auditoria-trava.mjs` | F5 `502c9ef` | `22 0` | `033adf678536c7a7ddeb6c0d3fdbddab825892eb` |
| `scripts/auditoria-ler.mjs` | F5 `502c9ef` | `100 0` | `48ce02cf21091261dd33410f04d3326efac4d386` |
| `tests/auditoria-trava.test.ts` | F5 `502c9ef` | `40 0` | `8dba6e2d576a0d3d2960955977866b3766cb5805` |
| `testes-integracao/auditoria-ler.integracao.ts` | F5 `502c9ef` | `94 0` | `7b58306b0dbd57945f08f21a37ae1f1dd015d683` |
| `COMECE-AQUI.md` | F6 `9eb34bf` | `4 4` | `4d8633a079174187b642197ba289c5edea7f29ba` |

Os sete patch-ids estão na tabela do começo do plano. Os commits da F2 à F6 da v1.4 (`a8bebac` a `e8c5cb4`) saíram do
ramo na volta do 548; os sha e os patch-ids deles estão em `antes/ensaio-v1.4-commits.txt` (`c26fef6e…`).

**O ensaio de 7/12, até a integração inteira (os achados que mudaram o plano):**
- o 543 (CORRIGIR, no teste): o `beforeAll` do auditoria-leitura gravava o payload com `JSON.stringify`, e o driver o
  serializava de novo (o aviso do lib/queue-drain.ts:276-284); o payload virava um jsonb de texto, e a view o devolvia
  NULL nos casos 4 e 14. A v1.3 manda o objeto cru;
- o 544 (CORRIGIR, no teste): no worker do vitest, a chave do OneDrive chega como `ONEDRIVE`, e o spawn do Windows
  fica com uma só, a real; o senha 4 trocava a `OneDrive`, e o roteiro não recusava. A v1.4 põe a chave falsa em
  maiúsculas;
- o 548 (CORRIGIR, no plano): a 026 exige dois arquivos que o plano não previa. O lib/esquema.ts, porque a MARCA_DAGUA
  tem de conhecer toda migração da pasta (caiu o esquema-de-partida), e o testes-integracao/digital.integracao.ts,
  porque a view `auditoria_atividade` lê a `events`, e o "drop table events" do "TABELA QUE SUMIU" foi recusado. A
  integração inteira de 11:42:26 mediu os dois (antes/ensaio-integracao-vermelha-v1.4.log, `a0e911a1…`). A v1.5 põe
  os dois na F2;
- o 549 (CORRIGIR): o `information_schema.columns` vê as colunas das views, e só o papel é invisível à presença. A
  entrada da 026 na MARCA_DAGUA leva o motivo das tabelas de FEATURE;
- o 550 (ANOTAR): as views prendem as colunas que leem, da `queue` e da `events`. Uma migração que apagar uma delas, ou
  mudar o tipo dela, é recusada pelo banco: a integração cai ao aplicar a pasta, e o build de produção também. O
  comentário da entrada da 026 no lib/esquema.ts diz isso;
- o 551 (CORRIGIR): o Esperado da F2.2 da v1.5 vinha sem os números; a auditoria os mediu (5 arquivos e 38 casos), e
  o ensaio os confirmou (`ensaio-f2-verde.log`);
- o 552 (CORRIGIR): o comentário da entrada da 026 no lib/esquema.ts dizia que o build para; quem cai primeiro é a
  integração, que aplica a pasta inteira, e o comentário diz isso;
- o 554 (ANOTAR): o `git checkout` do mutar, sem o `-c` do LF, deixou em CRLF cinco arquivos da cópia `e` (a 026, o
  auditoria-ler, o auditoria-senha, o auditoria-trava e o migrar.mjs, com um CR por linha, medido às 12:29:30), com o
  status vazio. Não fez mal: o `comandosDoArquivo` normaliza o `\r\n` antes de tudo (scripts/migracoes.mjs:66), o node
  lê os `.mjs` em CRLF igual, e a contraprova passou com eles assim (16 e 24). A execução não roda as mutações; se um
  dia elas rodarem de novo, o mutar ganha o `-c` no checkout;
- os achados de forma do dia, sem efeito no código: o 542 e o 547 (horas escritas sem medir, ou copiadas erradas, pela
  auditoria); o 545 e o 546 (análises rodadas sem o "pode": daqui em diante, o DEV manda só o diff, e a montagem fica
  com a auditoria); o 553 (uma saída resumida: a saída vai como sai); e o 555 (o número de linhas de um bloco errado
  três vezes, pego antes de rodar: ele sai de um `printf … | wc -l`);
- A LIÇÃO: uma fase que cria migração roda também as guardas da pasta (o esquema-de-partida, o digital, o
  rls-nas-tabelas e o sem-permissao-publica), e não só o arquivo dela.

**A volta do 548, só no ensaio.** O ramo tinha os 7 commits da v1.4 (antes/ensaio-v1.4-commits.txt, `c26fef6e…`). A
guarda ganha os dois arquivos da F2 (a Volta A), a cópia volta à F1 (a Volta B), e a F2 roda de novo pela v1.5: a
F2.1, a F2.2 e a F2.3, sem a F2.0, porque o banco de teste já está de pé. Os 4 commits da F3 à F6 voltam por
cherry-pick, cada um com o patch-id da v1.4 conferido na mesma linha (a Volta C). Depois, o verify inteiro e a
integração inteira rodam de novo. O reset e o cherry-pick levam o `-c core.autocrlf=false -c core.eol=lf`
(COMECE-AQUI.md:122), para a cópia continuar em LF. Quem aplica este plano do zero não faz a volta: a F2 da v1.5 já
traz os dois arquivos. Os três blocos abaixo ficam como história: com a guarda v2 no apêndice, a Volta A não roda de
novo (a trava dela pede a v1).

- [ ] **Volta A: a guarda v1.1**

```bash
S="C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/a91e5538-a59e-4262-9a16-a6cba9692578/scratchpad"
L="$S/leitura"; P="$L/plano.md"
cd "$L" || exit 1
test "$(sha256sum guarda-leitura.mjs | cut -c1-64)" = 138797edb4c90c9015b4c1092c2835a044ebd603a4345367b1ae0717c04c80de || { echo "a guarda não é a v1: pare"; exit 1; }
test ! -e antes/guarda-leitura-v1-138797ed.mjs || { echo "a guarda v1 já está em antes/: pare"; exit 1; }
mv guarda-leitura.mjs antes/guarda-leitura-v1-138797ed.mjs || exit 1
node extrair-bloco.mjs "$P" guarda-leitura.mjs "$L/guarda-leitura.mjs" || exit 1
test "$(sha256sum guarda-leitura.mjs | cut -c1-64)" = 983e9b5a179f5da9cff131259fc33e5d3843c6765356faae5bf083571f9387b2 || { echo "a guarda extraída não é a v1.1: pare"; exit 1; }
node --check guarda-leitura.mjs && echo "sintaxe da guarda v1.1: ok"
sha256sum antes/guarda-leitura-v1-138797ed.mjs guarda-leitura.mjs
```

Esperado: nenhuma linha "pare"; "GRAVADO" (a guarda); "sintaxe da guarda v1.1: ok"; e os dois sha256, o `138797ed…` da
v1 e o da v1.1.

- [ ] **Volta B: a cópia de volta à F1**

```bash
E="C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/a91e5538-a59e-4262-9a16-a6cba9692578/scratchpad/e"
cd "$E" || exit 1
test "$(git branch --show-current)" = ensaio-leitura || { echo "a cópia não está no ramo ensaio-leitura: pare"; exit 1; }
test "$(git rev-parse HEAD)" = e8c5cb4740c70afec41f098856eb7e25c2116be8 && test -z "$(git status --porcelain -uall)" || { echo "a cópia não está no e8c5cb4, limpa: pare"; exit 1; }
git -c core.autocrlf=false -c core.eol=lf reset -q --hard 60dd798f78bb1d9ecec85a4a8ebd50f0793c960c || exit 1
test "$(git rev-parse HEAD)" = 60dd798f78bb1d9ecec85a4a8ebd50f0793c960c && test -z "$(git status --porcelain -uall)" && echo "a cópia está na F1 (60dd798), limpa" || { echo "o reset não deixou a cópia como devia: pare"; exit 1; }
for f in scripts/migrar.mjs COMECE-AQUI.md; do printf '%s: CR %s\n' "$f" "$(tr -cd '\r' < "$f" | wc -c)"; done
date '+%d/%m/%Y %H:%M:%S'
```

Esperado: "a cópia está na F1 (60dd798), limpa"; 0 CR nos dois arquivos que o reset reescreve; e o date.

- [ ] **Volta C: a F3 à F6 por cherry-pick, depois da F2.3 da v1.5**

```bash
E="C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/a91e5538-a59e-4262-9a16-a6cba9692578/scratchpad/e"
cd "$E" || exit 1
test "$(git branch --show-current)" = ensaio-leitura || { echo "a cópia não está no ramo ensaio-leitura: pare"; exit 1; }
test -z "$(git status --porcelain -uall)" || { echo "a árvore não está limpa: pare"; exit 1; }
test "$(git rev-parse HEAD~1)" = 60dd798f78bb1d9ecec85a4a8ebd50f0793c960c || { echo "o pai do HEAD não é a F1: pare"; exit 1; }
git -c core.autocrlf=false -c core.eol=lf cherry-pick 3ef78de2074b54767a74da18819415fe92f7e4ae > /dev/null && test "$(git show HEAD | git patch-id --stable | cut -c1-40)" = 24ebfdc2daed79aecb2e3fd2bd75614b7d2d3a93 || { echo "a F3 não voltou igual: pare"; exit 1; }
git -c core.autocrlf=false -c core.eol=lf cherry-pick 773b4655b1916663522005ce949624dcf1ca91db > /dev/null && test "$(git show HEAD | git patch-id --stable | cut -c1-40)" = 6e25db09885513f0c510d2800d4e3b5232f3e339 || { echo "a F4 não voltou igual: pare"; exit 1; }
git -c core.autocrlf=false -c core.eol=lf cherry-pick 6ba2715a96843f8ea8272afca66f5953e4f455d7 > /dev/null && test "$(git show HEAD | git patch-id --stable | cut -c1-40)" = 3e4888ebbd0948cd250844c741bf96efe8ca777b || { echo "a F5 não voltou igual: pare"; exit 1; }
git -c core.autocrlf=false -c core.eol=lf cherry-pick e8c5cb4740c70afec41f098856eb7e25c2116be8 > /dev/null && test "$(git show HEAD | git patch-id --stable | cut -c1-40)" = 47fb1972bae6312293c03d82179ff0262bd57fbe || { echo "a F6 não voltou igual: pare"; exit 1; }
test "$(git log --format='%ae%n%ce' -5 | sed 's/.*@//' | sort -u)" = users.noreply.github.com || { echo "um commit saiu sem o noreply: pare"; exit 1; }
git log --format='%h %s' -6
git status --porcelain -uall; echo "(status acima; vazio = limpo)"
for f in scripts/migrar.mjs COMECE-AQUI.md; do printf '%s: CR %s\n' "$f" "$(tr -cd '\r' < "$f" | wc -c)"; done
date '+%d/%m/%Y %H:%M:%S'
```

Esperado: nenhuma linha "pare"; as 6 linhas do log (a F1, a F2 nova e as 4 de volta); o status vazio; 0 CR nos dois; e o
date.

---

## Antes da execução: a caixa do Victor

O que esta v2 trouxe, em relação ao plano escrito antes do ensaio:
1. **"O que o ensaio mediu"** (acima), no molde de docs/plans/2026-12-02-menu-barra-e-baixar.md;
2. **a guarda v2,** com a tabela `TAMANHOS` dos 16 tamanhos medidos (o apêndice A e o Passo 0.4);
3. **a execução escrita por inteiro:** a cópia `x`, no ramo `acesso-leitura`; o plano num commit próprio, logo depois
   da spec, conferido pelo sha256 no `cp` (o Passo 3); o patch-id do ensaio conferido na mesma linha de cada commit; e
   as mutações, que não rodam de novo, porque o patch-id igual prova que o código é o mesmo que mordeu;
4. **a prova v2 (o 516),** extraída só na V.4 (o apêndice A).

Se algo da execução divergir do plano, ela para ali: a saída vai inteira à auditoria, e a correção entra no plano antes
de seguir. Nada se ajusta à mão na cópia.

Primeiro, **a auditoria aplica esta v2 do zero**, na pasta dela, e compara os patch-ids. Só então vai ao Victor a caixa
do "Li, pode executar". O texto dela vai antes à auditoria, com o essencial dentro:
- o que a entrega faz: um papel do banco só de leitura para a auditoria, que enxerga três views da fila e dos eventos e
  não consegue mudar nada nos dados do painel;
- o que mudou desde a spec: as lacunas 1 a 10 deste plano e o que o ensaio corrigiu (o 540, o 543, o 544 e o 548), uma
  linha cada;
- o risco do primeiro deploy (a lacuna 9), com a consulta de 7/12, que deu "Success. No rows returned", e a rodada de
  novo antes do merge (o 541);
- o passo dele depois do merge e da primeira hora: copiar o host e o ref do painel e colar uma linha no SQL do painel;
- o lembrete do e-mail privado (o 333) e a primeira hora (o 361).

Depois da caixa, a hora mandada à auditoria e o "pode" dela para o Passo 0.1 (ou o 0.4, na pasta do DEV) e o Passo 1.

---

## O envio: o push, a prévia, o PR e o merge

O envio segue o de 2/12 (docs/plans/2026-12-02-menu-barra-e-baixar.md, "O envio"), com as mesmas lições:
- a leitura da produção pela Vercel (o 308);
- a mensagem do merge igual ao título do PR (o 305);
- o e-mail do merge (o 318 e o 333);
- as duas leituras da primeira hora, com hora certa, combinadas antes (o 306 e o 361);
- a lição nova de 2/12 (o 480): **a caixa do merge vem antes de o Victor receber o link do PR.** Até o "pode" da
  auditoria para o merge, a mensagem ao Victor diz só "o PR #N está aberto", sem o link.
- a lição nova de 7/12 (o 541): **antes da caixa do merge, o Victor roda de novo a consulta da lacuna 9 (a v2,
  `1faa93d1…`) no SQL Editor do projeto do Método Chat, e manda um print com as linhas 14 a 16 (o `case when`) e o
  Results à vista.** "Success. No rows returned" segue. Qualquer linha ou erro para o envio, e a saída vai à
  auditoria. Sem esse print, não há merge.

A auditoria só usa ferramentas de leitura: nunca promover, voltar, mexer em variável ou gravar qualquer coisa. Os
blocos do envio levam o sha do commit da F6 da execução, que só existe depois dela: por isso cada um vai à auditoria na
hora, com o sha dentro, e o "pode" vale para ele.

**Envio 1: a conferência antes do push.** Ela se repete, igual, antes do PR e antes da caixa do merge. Na cópia `x`:
- a `origin/main` ainda na `d13ba10`;
- o ramo `acesso-leitura`, com 8 commits sobre a base: a spec, o plano e as seis fases;
- só o autor da máquina, e só e-mail `users.noreply.github.com`;
- zero `Co-Authored-By` nas mensagens;
- o status limpo;
- **a busca de segredo no diff,** fora o próprio plano:

```bash
git diff d13ba10c42f3f4bfe2cafff4a28497581cf9483b..HEAD -- . ':!docs/plans/2026-12-03-acesso-de-leitura.md' | grep '^+' | grep -o -E "postgres(ql)?://[^ \"'\`]*@[^ \"'\`/]*|[a-z0-9.-]*pooler\.supabase\.com" | sort -u
```

  O esperado: só as formas com variável (`@${host}`, `@${HOST}`), as do container (`@127.0.0.1`) e o host de mentira
  `aws-0-exemplo-1.pooler.supabase.com`. A lista vai inteira à auditoria.

**Envio 2: o push do ramo,** com a caixa do Victor. O ramo é novo: o bloco confere antes que ele não existe no GitHub
(`git ls-remote origin refs/heads/acesso-leitura` vazio). O push é `git push origin
refs/heads/acesso-leitura:refs/heads/acesso-leitura`, sem `-u` (nada de `git config` na worktree).

**Envio 3: a prévia.** A auditoria lê o build da prévia:
- o commit da F6;
- "Detected Next.js version: 16.4.6";
- "MIGRAÇÃO PULADA" (a prévia não aplica a 026);
- nenhuma linha de nível error.
A entrega muda um só arquivo do app, o `lib/esquema.ts`, e só na lista `naoObservaveis` da `MARCA_DAGUA`, que a
partida do painel não exige (o 548 e o 549): o painel sobe igual. A auditoria lê na prévia, só lendo, o `/entrar`
(200) e os erros de execução; não há prova no navegador.

**Envio 4: o PR,** com a caixa do Victor. O título é a mensagem do merge (o 305). O corpo vai à auditoria com o
sha256, sem arroba solta, sem e-mail, sem conta, sem nome de pessoa, sem rodapé de IA e sem `Co-Authored-By`. Ele diz:
- o que a entrega faz;
- os números do ensaio e da execução;
- o que o painel do Supabase **não** deve mostrar depois do deploy (o 501): no Security Advisor, um ERROR com o nome
  de uma das três views. O aviso aparece com dois nomes, e o texto leva os dois (o 517): o título "Security Definer
  View" e o resumo "View bypasses row-level security". Se ele aparecer, a revogação falhou: o Victor para e chama a
  gente. O texto ao Victor sobre isso também leva os dois nomes;
- o passo do Victor, depois da primeira hora.

A conferência do Envio 1 roda de novo. Depois, o `gh pr create --base main --head acesso-leitura`, com o título e o
`--body-file` do corpo, e o sha do corpo conferido na mesma linha. **Ao Victor vai só "o PR #N está aberto", sem o
link** (o 480).

**Envio 5: antes do merge.** O merge publica na produção e aplica a 026 no banco de produção. Vale a ordem:
1. A conferência do Envio 1, de novo.
2. O commit provado é o que vai ao merge: o `git rev-parse HEAD` da cópia, o `git ls-remote` do ramo e o
   `gh pr view acesso-leitura --json headRefOid --jq .headRefOid` dão o mesmo commit. Se não derem, pare.
3. **A caixa do merge**, com o essencial dentro:
   - a mensagem do merge é o título do PR;
   - o "Keep my email addresses private" do GitHub tem de continuar ligado (o 333);
   - **a primeira hora** (o 361): quem fica com a sessão aberta até a leitura de +50 minutos. Se o merge for perto do
     fim do dia, ele fica para o dia seguinte;
   - o risco do primeiro deploy (a lacuna 9), em uma linha.
4. A hora mandada à auditoria.
5. **A linha de base, pela Vercel** (o 308):
   - o último deploy de produção READY (na `d13ba10`) e nenhum build em andamento;
   - o log do build desse deploy;
   - os erros de execução desde 30 min antes. O `IgTimeoutError` do cache do Instagram (o 410 e o 437) conta como
     base, se for do mesmo tipo e da mesma origem.
6. O "pode" da auditoria. **Só então** o link do PR vai ao Victor, junto com os passos do merge (o 480). O merge é do
   Victor, no GitHub. A caixa seguinte é de resultado, depois de ele dizer que terminou, sem "(Recomendado)" e com
   "Não fiz / não lembro".

**Envio 6: o deploy do merge,** lido pela auditoria:
- o deploy novo de produção READY, no sha do merge;
- no log do build:
  - o commit do merge;
  - "Detected Next.js version: 16.4.6";
  - a linha da 026 aplicada, `✓    026-auditoria-leitura.sql — aplicada e registrada` (a frase de
    scripts/migrar.mjs:601);
  - a linha do `net`: "CONFERIDO no banco: o schema net não existe, e o papel auditoria_leitura não o alcança (o 499)"
    ou "CONFERIDO no banco: o schema net existe, e o papel auditoria_leitura não o usa (o 499)";
  - "CONFERIDO no banco: o papel auditoria_leitura confere (026-auditoria-leitura.sql) — lê só auditoria_atividade,
    auditoria_fila, auditoria_publicacoes";
  - nenhuma linha de nível error;
- o DEV confere, só lendo, no domínio de produção e sem cookie (o 357): o `/entrar` dá 200, e o cron sem senha
  (`/api/cron/daily`) dá 401;
- o merge não tem e-mail pessoal: `git log -1 --format='%ae %ce' <sha do merge> | sed 's/[^ ]*@/@/g'` mostra só
  domínios do GitHub;
- **se o build cair:**
  - a produção fica no deploy anterior, e o caso vai à caixa, com o log;
  - se cair na 026, nada fica pela metade: ela roda numa transação;
  - se cair no CONFERIDO, a 026 já está aplicada e registrada (a lacuna 9). A saída diz qual item divergiu, e a
    correção é uma entrega nova, com a caixa.

**Envio 7: a primeira hora (o 306 e o 361).**
- O DEV anota as duas horas, contadas do READY: +15 min e +50 min. Em cada uma, a auditoria lê os erros de execução
  (nível error/fatal), e o DEV cobra a leitura. As duas horas vão ao relatório.
- Passa com zero, ou só com o que já estava na linha de base. Se divergir, pare e avise.
- A 026 não muda o app, e a leitura da Vercel basta (a spec, "A entrega, passo a passo", item 3).

---

## O passo do Victor e a prova (depois da primeira hora fechada)

O papel só entra depois deste passo: até ele, o `auditoria_leitura` é `nologin` e não tem senha. Vale a ordem de
sempre: a caixa do Victor, a hora mandada à auditoria e o "pode" dela. O texto de cada mensagem ao Victor vai antes à
auditoria.

**V.1: o host e o ref.** O Victor copia os dois do "Connect" do painel do Supabase (o "Session pooler") e manda no
chat. Eles vão só para o arquivo da URL. Nunca vão ao repositório, à spec, ao PR, a um registro do scratchpad, à
memória ou ao relatório.

A forma da linha do pooler é a da doc do Supabase:
`postgresql://postgres.<ref>:[YOUR-PASSWORD]@<host>:5432/postgres`.
- o ref são as 20 letras e números entre `postgres.` e `:`;
- o host é o que vem entre `@` e `:5432`.
Os passos de tela vão à auditoria antes, em português simples e numerados. Eles dizem ao Victor que a linha mostra
`[YOUR-PASSWORD]` no lugar da senha: **se aparecer uma senha de verdade, ele não manda nada e avisa.**

**V.2: o roteiro da senha,** rodado pelo DEV na cópia `x`, no commit do merge do ramo. O bloco aprovado pela
auditoria (com o sha) começa DEPOIS da primeira linha, a das duas variáveis, que é a única que o DEV escreve com o que o
Victor mandou:

```bash
HOST_DO_POOLER='<host>'; REF_DO_PROJETO='<ref>'
S="C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/a91e5538-a59e-4262-9a16-a6cba9692578/scratchpad"
X="$S/x"
cd "$X" || exit 1
test "$(git branch --show-current)" = acesso-leitura || { echo "a cópia não está no ramo acesso-leitura: pare"; exit 1; }
test -z "$(git status --porcelain -uall)" || { echo "a árvore não está limpa: pare"; exit 1; }
git fetch origin && git merge-base --is-ancestor HEAD origin/main || { echo "o ramo da cópia não está na main: pare"; exit 1; }
node -e 'const p=require("path").join(require("os").homedir(),".metodochat","auditoria-leitura.url"); if(require("fs").existsSync(p)){console.log("o arquivo da URL já existe: pare");process.exit(1)} console.log("o arquivo da URL ainda não existe (como devia)")' || exit 1
node scripts/auditoria-senha.mjs --host "$HOST_DO_POOLER" --ref "$REF_DO_PROJETO"; echo "senha: $?"
date '+%d/%m/%Y %H:%M:%S'
```

Esperado: "o arquivo da URL ainda não existe (como devia)"; as duas linhas do roteiro (a do `alter role … 'SCRAM-SHA-256$4096:…';` e a frase fixa); "senha: 0". Se sair um "RECUSADO", nada foi gravado, e a saída vai à auditoria.

**V.3: a linha no SQL do painel.** A linha do `alter role` vai ao Victor no chat. O verificador não é a senha (a spec,
"O roteiro da senha"). Com ela vão os passos de tela, que vão antes à auditoria:
1. abrir o "SQL Editor" do projeto;
2. abrir uma consulta nova;
3. colar a linha;
4. clicar em "Run";
5. dizer "terminei".
A caixa seguinte é de resultado, depois do "terminei".

**V.4: a prova, rodada pela auditoria** logo depois, contra a produção, só lendo. A auditoria extrai o
`prova-leitura.mjs` do apêndice A, confere o sha256 e roda, nesta ordem:

```bash
X="C:/Users/Usuario/AppData/Local/Temp/claude/f952b1cc50e93ccc/a91e5538-a59e-4262-9a16-a6cba9692578/scratchpad/x"
node "<pasta da auditoria>/prova-leitura.mjs" "$X"; echo "prova: $?"
( cd "$X" && node scripts/auditoria-ler.mjs estado; echo "ler: $?" )
```

Esperado:
- primeiro, a parada do `net`, que tem de vir como "OK: o papel não alcança o schema net (o 499)". Se vier "PAROU",
  nada mais é lido, e o caso vai ao Victor;
- o papel `auditoria_leitura`, o schema `public`, o `default_transaction_read_only = on`, o `statement_timeout = 15s`,
  o `idle_in_transaction_session_timeout = 1min` e o `connection limit = 2`;
- as três views respondem, cada uma com a contagem de linhas;
- o SELECT em `queue` negado (42501);
- pela consulta, sem tentar gravar (o 505), as perguntas do item 2 do CONFERIDO: "lê auditoria_atividade,
  auditoria_fila, auditoria_publicacoes" (só as três views); nenhuma permissão de INSERT, UPDATE, DELETE, TRUNCATE,
  REFERENCES, TRIGGER nem MAINTAIN nas tabelas e views do `public`; nenhuma sequência ao alcance; e nenhum CREATE no
  `public`;
- a pergunta do item 5: nenhuma função security definer do `public` executável pelo papel;
- "PROVA: passou" e "prova: 0";
- o `estado` da fila, por kind e status, e "ler: 0".
Nenhuma linha traz a senha, a URL, o host ou o ref: a saída passa pela trava. Se a trava trocar algo por "[oculto]",
a linha vai à auditoria do mesmo jeito.

**Se a prova falhar, ou a credencial vazar:** o Victor roda `alter role auditoria_leitura nologin;` no SQL do painel
(a spec, "Se algo der errado"). É uma linha, e ninguém mais entra. O arquivo da URL é apagado com caixa.

Depois da prova, a credencial vale para o teste dos 30 s do LinkedIn, que é a próxima entrega.

---

## A limpeza

Ela é feita com a caixa do Victor, depois da primeira hora fechada e da prova, num bloco só. O bloco para no primeiro
desvio, não usa `--force` e põe o sha inteiro em cada trava (o 334). Ele vai à auditoria, com o sha256, antes da
caixa.
- **As duas worktrees,** a do ensaio (`$S/e`) e a da execução (`$S/x`), as duas com `node_modules` e `.next`. Antes de
  cada `git worktree remove`, o bloco mede o maior caminho. Acima de 259 caracteres, ele move a pasta para um caminho
  mais curto (o 307).
- **Os ramos locais:** o `ensaio-leitura`, com `-D`, depois de conferir o sha; e o `acesso-leitura`, com `-d`, porque
  está inteiro na `main`.
- **O ramo `acesso-leitura` no remoto,** depois de conferir o sha dele.
- **A `main` local,** avançada só por ff até o merge.
- **O deployment de prévia do ramo,** pelo
  `VERCEL_TELEMETRY_DISABLED=1 vercel remove <endereço do deployment> --scope moraesvannuchi-debugs-projects --yes`.
  Antes, uma trava no `vercel inspect <endereço>`: o id `dpl_…`, o "target preview" e nenhuma menção a production.
  NUNCA pelo nome do projeto (a memória do "apagar um deployment de prévia"). Depois, a auditoria confere que o id dá
  404 e que a produção continua READY.

O que fica:
- os registros `leitura/ensaio-*.log`, `leitura/ensaio-mut-*.json` e `leitura/exec-*.log`, como a evidência, e a guarda
  fora do Temp (`C:/Users/Usuario/sondas-metodochat/2026-12-03-leitura/`), com o plano, a `antes/` e os registros do
  ensaio;
- **o arquivo da URL** (`%USERPROFILE%\.metodochat\auditoria-leitura.url`), que é a credencial (a spec, "A limpeza").
O banco de teste do ensaio saiu no M.3, e o da execução sai no "Parar o banco de teste da execução".

A limpeza da sonda 2 (o app "Sonda MC" e a pasta `outras/`) é outra, e continua anotada para depois.

---

## Apêndice A: os roteiros

Cada roteiro é extraído do seu bloco pelo `extrair-bloco.mjs` (o Passo 0.1). Os dois primeiros são os de 1/12,
sem mudança, e o bloco deles reproduz o arquivo byte a byte (o sha256 da tabela do Passo 0).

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

### `aplicar-trecho.mjs` (novo)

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

### `guarda-leitura.mjs` (novo; a v2, com os tamanhos medidos no ensaio de 7/12 e a f2 com os dois arquivos do 548)

<!-- bloco: guarda-leitura.mjs -->
```js
// A guarda do diff do acesso de leitura (3/12; a v2, de 7/12). Só lê. Confere, na cópia dada, o que mudou contra a
// base (a d13ba10): nenhum arquivo fora do plano até a fase dada, e todo arquivo previsto até ela mudado. No ramo da
// execução (acesso-leitura), o plano conta também, desde a fase "plano" (o Passo 3). Os tamanhos (as linhas postas e
// tiradas, do git diff --numstat, e as linhas de um arquivo novo ainda fora do índice) saem na tela, e a v2 exige os
// que o ensaio mediu, na tabela TAMANHOS: um arquivo previsto que não esteja nela é desvio, fora o plano, que é
// conferido pelo sha256 no cp.
// Uso: node guarda-leitura.mjs <raiz-da-copia> <fase>    (a fase: spec, plano, f1, f2, f3, f4, f5 ou f6)
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const BASE = "d13ba10c42f3f4bfe2cafff4a28497581cf9483b";
const PLANO = "docs/plans/2026-12-03-acesso-de-leitura.md";
const ORDEM = ["spec", "plano", "f1", "f2", "f3", "f4", "f5", "f6"];
const DA_FASE = {
  spec: ["docs/specs/2026-12-03-acesso-de-leitura.md"],
  plano: [],
  f1: ["scripts/auditoria-scram.mjs", "tests/auditoria-scram.test.ts"],
  f2: [
    "migrations/026-auditoria-leitura.sql",
    "testes-integracao/auditoria-leitura.integracao.ts",
    "lib/esquema.ts",
    "testes-integracao/digital.integracao.ts",
  ],
  f3: ["scripts/migrar.mjs", "testes-integracao/conferencia-da-auditoria.integracao.ts"],
  f4: ["scripts/auditoria-senha.mjs", "tests/auditoria-senha.test.ts"],
  f5: [
    "scripts/auditoria-trava.mjs",
    "scripts/auditoria-ler.mjs",
    "tests/auditoria-trava.test.ts",
    "testes-integracao/auditoria-ler.integracao.ts",
  ],
  f6: ["COMECE-AQUI.md"],
};
// Os tamanhos que o ensaio mediu ("postas tiradas"), do git diff --numstat d13ba10 HEAD da cópia e, limpa, no 9eb34bf,
// às 12:41:27 de 7/12. A v2 exige cada um.
const TAMANHOS = {
  "COMECE-AQUI.md": "4 4",
  "docs/specs/2026-12-03-acesso-de-leitura.md": "417 0",
  "lib/esquema.ts": "12 0",
  "migrations/026-auditoria-leitura.sql": "94 0",
  "scripts/auditoria-ler.mjs": "100 0",
  "scripts/auditoria-scram.mjs": "38 0",
  "scripts/auditoria-senha.mjs": "57 0",
  "scripts/auditoria-trava.mjs": "22 0",
  "scripts/migrar.mjs": "150 0",
  "testes-integracao/auditoria-leitura.integracao.ts": "352 0",
  "testes-integracao/auditoria-ler.integracao.ts": "94 0",
  "testes-integracao/conferencia-da-auditoria.integracao.ts": "160 0",
  "testes-integracao/digital.integracao.ts": "4 1",
  "tests/auditoria-scram.test.ts": "42 0",
  "tests/auditoria-senha.test.ts": "125 0",
  "tests/auditoria-trava.test.ts": "40 0",
};

const [copia, fase] = process.argv.slice(2);
if (!copia || !ORDEM.includes(fase)) {
  console.error(`uso: node guarda-leitura.mjs <raiz-da-copia> <${ORDEM.join(" | ")}>`);
  process.exit(1);
}
const git = (...args) => execFileSync("git", ["-C", copia, ...args], { encoding: "utf8" });

const ramo = git("branch", "--show-current").trim();
const execucao = ramo === "acesso-leitura";
if (!execucao && ramo !== "ensaio-leitura") {
  console.log(`guarda (${fase}): FORA, a cópia está no ramo "${ramo}", e não no ensaio-leitura nem no acesso-leitura`);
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
    continue;
  }
  if (caminho === PLANO) {
    console.log(`  dentro: ${caminho} (${tamanho}; conferido pelo sha256 no cp)`);
    continue;
  }
  const medido = TAMANHOS[caminho];
  if (!medido) {
    console.log(`SEM TAMANHO MEDIDO: ${caminho} (${tamanho}; a TAMANHOS não o tem)`);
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

### `mutar.mjs` (novo; a v2, com as mutações 19 a 21 do 518)

<!-- bloco: mutar.mjs -->
```js
// As mutações do acesso de leitura (3/12; a v2 ganhou as 19 a 21, do 518). Para UMA mutação:
//   1. confere que a cópia está limpa;
//   2. aplica as trocas dela (os blocos mut-NN-antes-K e mut-NN-depois-K do plano), pelo aplicar-trecho.mjs, e
//      mostra o diff;
//   3. roda o arquivo de teste dela, com o relatório JSON do vitest;
//   4. desfaz a troca (git checkout do arquivo), também quando algo falha, e confere que a cópia voltou a ficar limpa;
//   5. lê o relatório: para se nenhum caso do arquivo passou (aí o arquivo nem rodou, e uma queda não prova nada), e
//      diz se cada caso que tinha de cair caiu.
// A integração recebe a DATABASE_URL_TESTES do ambiente, e só se ela apontar para o container (127.0.0.1:5434); os
// testes puros rodam sem ela. O relatório não é sobrescrito.
// Uso: node mutar.mjs <plano.md> <raiz-da-copia> <pasta-do-relatorio> <NN>
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const AQUI = dirname(fileURLToPath(import.meta.url));
const M026 = "migrations/026-auditoria-leitura.sql";
const MIGRAR = "scripts/migrar.mjs";
const LEITURA = { arquivo: "testes-integracao/auditoria-leitura.integracao.ts", integracao: true };
const CONFERENCIA = { arquivo: "testes-integracao/conferencia-da-auditoria.integracao.ts", integracao: true };
const LER = { arquivo: "testes-integracao/auditoria-ler.integracao.ts", integracao: true };
const SENHA = { arquivo: "tests/auditoria-senha.test.ts", integracao: false };
const TRAVA = { arquivo: "tests/auditoria-trava.test.ts", integracao: false };

const MUTACOES = {
  "01": { o: "tira a máscara do error, nas duas views", arquivo: M026, trocas: 2, teste: LEITURA, alvos: ["caso 5"] },
  "02": { o: "deixa o upload_token no payload da view", arquivo: M026, trocas: 1, teste: LEITURA, alvos: ["caso 4"] },
  "03": { o: "põe o security_invoker na auditoria_fila", arquivo: M026, trocas: 1, teste: LEITURA, alvos: ["caso 3"] },
  "04": { o: "dá SELECT em queue ao papel", arquivo: M026, trocas: 1, teste: LEITURA, alvos: ["caso 6"] },
  "05": { o: "dá SELECT numa view ao PUBLIC", arquivo: M026, trocas: 1, teste: LEITURA, alvos: ["caso 9"] },
  "06": {
    o: "tira do laço o revoke do anon e do authenticated",
    arquivo: M026,
    trocas: 1,
    teste: LEITURA,
    alvos: ["caso 9"],
  },
  "07": {
    o: "tira o default_transaction_read_only do papel",
    arquivo: M026,
    trocas: 1,
    teste: LEITURA,
    alvos: ["caso 1", "caso 2"],
  },
  "08": { o: "tira o connection limit", arquivo: M026, trocas: 1, teste: LEITURA, alvos: ["caso 1"] },
  "09": {
    o: "tira o alter default privileges das funções (o 502)",
    arquivo: M026,
    trocas: 1,
    teste: LEITURA,
    alvos: ["caso 10"],
  },
  "10": {
    o: "tira a parada do net do roteiro de leitura",
    arquivo: "scripts/auditoria-ler.mjs",
    trocas: 1,
    teste: LER,
    alvos: ["caso 11"],
  },
  "11": {
    o: "o roteiro da senha imprime a URL",
    arquivo: "scripts/auditoria-senha.mjs",
    trocas: 1,
    teste: SENHA,
    alvos: ["senha 1"],
  },
  "12": {
    o: "a trava deixa passar a senha",
    arquivo: "scripts/auditoria-trava.mjs",
    trocas: 1,
    teste: TRAVA,
    alvos: ["trava 3"],
  },
  "13": { o: "tira o security_barrier", arquivo: M026, trocas: 1, teste: LEITURA, alvos: ["caso 13"] },
  "14": { o: "volta o payload à subtração", arquivo: M026, trocas: 1, teste: LEITURA, alvos: ["caso 14"] },
  "15": {
    o: "volta o item 2 do CONFERIDO ao has_table_privilege",
    arquivo: MIGRAR,
    trocas: 1,
    teste: CONFERENCIA,
    alvos: ["caso 15a"],
  },
  "16": {
    o: "o item 5 do CONFERIDO trata uma security definer como aviso",
    arquivo: MIGRAR,
    trocas: 1,
    teste: CONFERENCIA,
    alvos: ["caso 16a"],
  },
  "17": {
    o: "a trava deixa passar o host e o ref",
    arquivo: "scripts/auditoria-trava.mjs",
    trocas: 1,
    teste: TRAVA,
    alvos: ["trava 4"],
  },
  "18": {
    o: "tira as sequências do item 2 do CONFERIDO",
    arquivo: MIGRAR,
    trocas: 1,
    teste: CONFERENCIA,
    alvos: ["caso 15b"],
  },
  // As três do 518: os itens do CONFERIDO que não tinham mutação.
  "19": {
    o: "tira o CREATE do item 2 do CONFERIDO",
    arquivo: MIGRAR,
    trocas: 1,
    teste: CONFERENCIA,
    alvos: ["caso 15c"],
  },
  "20": {
    o: "tira o connection limit do item 1 do CONFERIDO",
    arquivo: MIGRAR,
    trocas: 1,
    teste: CONFERENCIA,
    alvos: ["caso 15d"],
  },
  "21": {
    o: "tira o item 3 do CONFERIDO, o da API pública (o 501)",
    arquivo: MIGRAR,
    trocas: 1,
    teste: CONFERENCIA,
    alvos: ["caso 15e"],
  },
};

const [plano, raiz, pasta, nn] = process.argv.slice(2);
const m = Object.hasOwn(MUTACOES, nn ?? "") ? MUTACOES[nn] : null;
if (!plano || !raiz || !pasta || !m) {
  console.error("uso: node mutar.mjs <plano.md> <raiz-da-copia> <pasta-do-relatorio> <01 a 21>");
  process.exit(1);
}
const relatorio = join(pasta, `ensaio-mut-${nn}.json`);
const git = (...args) => execFileSync("git", ["-C", raiz, ...args], { encoding: "utf8" });
const limpa = () => git("status", "--porcelain", "-uall").trim() === "";
if (existsSync(relatorio)) {
  console.log(`PARADO: o relatório ${relatorio} já existe`);
  process.exit(1);
}
if (!limpa()) {
  console.log("PARADO: a cópia não está limpa antes da mutação");
  process.exit(1);
}

function mutar() {
  const pares = [];
  for (let k = 1; k <= m.trocas; k++) pares.push(`mut-${nn}-antes-${k}`, `mut-${nn}-depois-${k}`);
  const troca = spawnSync(process.execPath, [join(AQUI, "aplicar-trecho.mjs"), plano, m.arquivo, ...pares], {
    cwd: raiz,
    encoding: "utf8",
  });
  process.stdout.write(`${troca.stdout}${troca.stderr}`);
  if (troca.status !== 0) throw new Error("a troca não foi aplicada");
  process.stdout.write(git("diff", "--", m.arquivo));

  const env = { ...process.env };
  if (m.teste.integracao) {
    if (!/^postgres(ql)?:\/\/[^@/]*@127\.0\.0\.1:5434\//.test(env.DATABASE_URL_TESTES ?? "")) {
      throw new Error("a DATABASE_URL_TESTES não aponta para o container (127.0.0.1:5434)");
    }
  } else {
    delete env.DATABASE_URL_TESTES;
  }
  const args = [
    join(raiz, "node_modules", "vitest", "vitest.mjs"),
    "run",
    ...(m.teste.integracao ? ["--config", "vitest.integracao.config.ts"] : []),
    m.teste.arquivo,
    "--reporter=json",
    `--outputFile=${relatorio}`,
  ];
  const r = spawnSync(process.execPath, args, { cwd: raiz, env, encoding: "utf8", maxBuffer: 256 * 1024 * 1024 });
  for (const linha of `${r.stdout}${r.stderr}`.split("\n")) {
    if (/rede-global/.test(linha)) console.log(linha.replace(/\x1b\[[0-9;]*m/g, ""));
  }
  console.log(`vitest: ${r.status}`);
  if (!existsSync(relatorio)) throw new Error("o vitest não escreveu o relatório");

  const casos = JSON.parse(readFileSync(relatorio, "utf8")).testResults.flatMap((t) => t.assertionResults);
  const passaram = casos.filter((c) => c.status === "passed").length;
  const cairam = casos.filter((c) => c.status === "failed").length;
  console.log(`casos: ${casos.length}; passaram ${passaram}; caíram ${cairam}`);
  if (passaram === 0) {
    console.log("PARADO: nenhum caso do arquivo passou. O arquivo nem rodou, e uma queda não prova nada");
    return false;
  }
  let mordeu = true;
  for (const alvo of m.alvos) {
    const caso = casos.find((c) => c.title.startsWith(`${alvo}:`));
    if (!caso) {
      console.log(`NÃO ACHEI o ${alvo} no relatório`);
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
  git("checkout", "--", m.arquivo);
  console.log(`desfeita: ${m.arquivo}`);
}
if (!limpa()) {
  console.log("PARADO: a cópia não ficou limpa depois de desfazer a troca");
  mordeu = false;
}
console.log(`MUTAÇÃO ${nn} (${m.o}): ${mordeu ? "mordeu" : "FALHOU"}`);
process.exit(mordeu ? 0 : 1);
```

### `prova-leitura.mjs` (novo; a v2 do 516; rodado pela auditoria no V.4)

<!-- bloco: prova-leitura.mjs -->
```js
// A prova do acesso de leitura na produção (3/12; a v2, do 516, em 7/12), rodada pela auditoria logo depois do passo
// do Victor. SÓ LÊ: ela não tenta gravar nada (o 505), porque as views são auto-atualizáveis, e um INSERT nelas iria
// para a fila. Ela lê a URL do arquivo que o roteiro da senha gravou, entra como o papel e confere, nesta ordem:
//   1. a parada do `net` (o 499): se o papel alcançar o schema, ela PARA sem ler mais nada;
//   2. quem entrou, o schema (o `public`, fixo: um search_path sem schema que exista não a deixa passar vazia), o
//      default_transaction_read_only, o statement_timeout, o idle_in_transaction_session_timeout e o connection limit;
//   3. as três views respondem (só a contagem de linhas de cada uma);
//   4. um SELECT em `queue` é negado (42501);
//   5. pela consulta, sem tentar, as perguntas do item 2 do CONFERIDO: o papel lê só as três views; nenhuma permissão
//      de INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER nem MAINTAIN nas tabelas e views do `public`; nenhuma
//      sequência ao alcance (o 512, com o CASE do 540); e nenhum CREATE no `public`;
//   6. a pergunta do item 5: nenhuma função security definer do `public` executável pelo papel (o 507).
// Ela usa o driver, a trava e a regra do TLS da cópia dada, no commit do merge. Toda a saída, inclusive a de erro,
// passa pela trava (scripts/auditoria-trava.mjs).
// Uso: node prova-leitura.mjs <raiz-da-copia>
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { homedir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const [raiz] = process.argv.slice(2);
if (!raiz) {
  console.error("uso: node prova-leitura.mjs <raiz-da-copia>");
  process.exit(1);
}
const doRepositorio = createRequire(join(raiz, "package.json"));
const postgres = (await import(pathToFileURL(doRepositorio.resolve("postgres")).href)).default;
const { ocultar, segredosDaUrl } = await import(pathToFileURL(join(raiz, "scripts", "auditoria-trava.mjs")).href);
const { sslDaUrl } = await import(pathToFileURL(join(raiz, "lib", "conexao.ts")).href);

const VIEWS = ["auditoria_atividade", "auditoria_fila", "auditoria_publicacoes"];
let segredos = new Set();
let falhas = 0;
const dizer = (texto) => console.log(ocultar(texto, segredos));
function conferir(certo, texto) {
  dizer(`${certo ? "OK" : "FALHOU"}: ${texto}`);
  if (!certo) falhas++;
}

let sql = null;
try {
  const url = readFileSync(join(homedir(), ".metodochat", "auditoria-leitura.url"), "utf8").trim();
  segredos = segredosDaUrl(url);
  sql = postgres(url, { max: 1, prepare: false, ssl: sslDaUrl(url), onnotice: () => {}, connect_timeout: 15 });

  const [{ usa_net }] = await sql`
    select coalesce(has_schema_privilege(current_user, to_regnamespace('net'), 'USAGE'), false) as usa_net`;
  if (usa_net) {
    dizer("PAROU: o papel alcança o schema net do pg_net (o 499). Nada mais foi lido. Isto vai ao Victor.");
    falhas++;
  } else {
    dizer("OK: o papel não alcança o schema net (o 499)");

    const [eu] = await sql`
      select current_user as papel,
             current_schema() as schema,
             current_setting('default_transaction_read_only') as leitura,
             current_setting('statement_timeout') as tempo,
             current_setting('idle_in_transaction_session_timeout') as parado,
             (select rolconnlimit from pg_roles where rolname = current_user) as limite`;
    conferir(eu.papel === "auditoria_leitura", `entrou como ${eu.papel}`);
    conferir(eu.schema === "public", `o schema é o ${eu.schema}`);
    conferir(eu.leitura === "on", `default_transaction_read_only = ${eu.leitura}`);
    conferir(eu.tempo === "15s", `statement_timeout = ${eu.tempo}`);
    conferir(eu.parado === "1min", `idle_in_transaction_session_timeout = ${eu.parado}`);
    conferir(eu.limite === 2, `connection limit = ${eu.limite}`);

    for (const view of VIEWS) {
      const [{ linhas }] = await sql.begin("read only", (tx) => tx.unsafe(`select count(*)::int as linhas from ${view}`));
      conferir(true, `${view} responde (${linhas} linhas)`);
    }

    let codigo = "nenhum: o SELECT passou";
    try {
      await sql.begin("read only", (tx) => tx.unsafe("select 1 from queue limit 1"));
    } catch (erro) {
      codigo = erro?.code ?? "sem código";
    }
    conferir(codigo === "42501", `o SELECT em queue foi negado (${codigo})`);

    const objetos = await sql`
      select c.relname as nome,
             has_any_column_privilege(current_user, c.oid, 'SELECT') as le,
             has_any_column_privilege(current_user, c.oid, 'INSERT, UPDATE, REFERENCES')
               or has_table_privilege(current_user, c.oid,
                    'INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN') as grava
        from pg_class c
       where c.relnamespace = 'public'::regnamespace
         and c.relkind in ('r', 'p', 'v', 'm', 'f')
       order by c.relname`;
    const le = objetos.filter((o) => o.le).map((o) => o.nome);
    conferir(le.join() === VIEWS.join(), `lê ${le.join(", ") || "nada"}, e devia ler só ${VIEWS.join(", ")}`);
    const grava = objetos.filter((o) => o.grava).map((o) => o.nome);
    conferir(
      grava.length === 0,
      grava.length ? `pode gravar em ${grava.join(", ")}` : "não pode gravar em nenhuma tabela nem view do public"
    );

    // O CASE fica: o has_sequence_privilege dá erro fora de sequência, e o AND não tem ordem (o 540).
    const sequencias = await sql`
      select c.relname as nome
        from pg_class c
       where c.relnamespace = 'public'::regnamespace
         and c.relkind = 'S'
         and case when c.relkind = 'S'
                  then has_sequence_privilege(current_user, c.oid, 'USAGE, SELECT, UPDATE')
                  else false end
       order by c.relname`;
    conferir(
      sequencias.length === 0,
      sequencias.length ? `usa as sequências ${sequencias.map((s) => s.nome).join(", ")}` : "não usa nenhuma sequência"
    );

    const [{ cria }] = await sql`select has_schema_privilege(current_user, 'public', 'CREATE') as cria`;
    conferir(!cria, cria ? "pode criar objetos no public" : "não pode criar objetos no public");

    const definer = await sql`
      select p.oid::regprocedure::text as nome
        from pg_proc p
       where p.pronamespace = 'public'::regnamespace
         and p.prosecdef
         and has_function_privilege(current_user, p.oid, 'EXECUTE')
       order by 1`;
    conferir(
      definer.length === 0,
      definer.length
        ? `executa funções security definer: ${definer.map((f) => f.nome).join(", ")}`
        : "não executa nenhuma função security definer do public"
    );
  }
} catch (erro) {
  dizer(`ERRO: ${erro?.message ?? erro}`);
  falhas++;
} finally {
  try {
    await sql?.end();
  } catch {
    // A conexão já caiu, e o erro dela já saiu acima, pela trava.
  }
}
dizer(falhas ? `PROVA: FALHOU (${falhas})` : "PROVA: passou");
process.exitCode = falhas ? 1 : 0;
```
