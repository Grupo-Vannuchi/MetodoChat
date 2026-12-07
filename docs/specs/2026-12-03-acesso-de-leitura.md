# O acesso só de leitura ao banco de produção, para a auditoria (o 276)

**Nascido em:** 3/12/2026, sobre a `main` em `d13ba10`, como o item "Banco e LinkedIn" da caixa de 3/12.
**Desenho:** o "caminho A", escolhido pelo Victor em 19/11, pela caixa ("Sim, o 276 agora" e "A: migração com teste").
O texto inteiro daquela conversa não está no repositório, e por isso esta spec repete o que importa dele.
**Decisões de 3/12, pelas caixas:**
- às 12:12:57, "Banco e LinkedIn": o acesso de leitura vem antes do TikTok e do YouTube, porque as provas de postagem
  gravam na produção e a auditoria precisa ler o banco antes e depois de cada clique;
- às 12:21:37, "O andamento": a auditoria lê se cada envio saiu, quando, as tentativas e o erro; nos posts, também o
  conteúdo e em que parte o vídeo está. Nunca os tokens, as senhas nem os dados de quem segue as contas.

**Achados da auditoria aplicados aqui:** o 496 e os do 499 ao 512.
**Decidido pelo Victor em 3/12, às 13:26:53, pela caixa "Funções":** "Sim, fechar (Recomendado)". A 026 fecha as
funções futuras (o 502, a seção própria, abaixo).

---

## O que a entrega faz

Hoje a auditoria lê a produção só pela Vercel (COMECE-AQUI.md:132). Ela não vê a fila, e é por isso que o teste do
vídeo de 30 s no LinkedIn está parado (COMECE-AQUI.md:216).

Esta entrega cria um usuário do banco, o `auditoria_leitura`, que:
- só enxerga três views (abaixo), e nenhuma tabela;
- não consegue mudar nada nos dados do painel;
- entra pelo pooler do Supabase com uma senha que ninguém lê: nem o Victor, nem o DEV, nem a auditoria.

A senha mora num arquivo desta máquina, fora do repositório e fora do OneDrive. O roteiro de leitura da auditoria lê
esse arquivo, e nunca imprime a senha nem a URL.

**Fica de fora:**
- o teste dos 30 s do LinkedIn: ele é a próxima entrega, e depende desta;
- o conector Supabase do claude.ai (o 497): o token dele vale para a organização inteira do Victor, e o papel do modo
  read-only não tem nome na documentação. Ele não é usado nem autorizado aqui;
- qualquer mudança no app: nenhuma tela, rota ou tique muda;
- o TikTok e o YouTube.

## O que foi medido

No repositório (`d13ba10`, só lendo):
- o app entra no banco como `postgres`, dono de todas as tabelas, com `bypassrls`. O RLS está ligado em toda tabela,
  SEM nenhuma policy, de propósito (019:10-14; `create policy` em migrations/ dá 0). Essa invariante não muda;
- a próxima migração é a 026: há 26 arquivos, de 000 a 025. O log do build de produção de 2/12 diz "Nada a aplicar:
  as 26 migrações já constam no registro" (lido pela auditoria);
- o `build` é `node scripts/migrar.mjs --aplicar && next build` (package.json:10). Uma conferência que falha faz o
  migrar sair 1, o build cai e a produção continua na versão anterior;
- a fila (`queue`) tem, além do estado, colunas com dado de seguidor: `contact_ig_id`, `comment_id`, `dedupe_key`,
  `message_id` e o `payload` das DMs. O `events.payload` também tem: o texto e o autor de um comentário, e o corpo de
  um webhook;
- o 496: enquanto um vídeo sobe ao LinkedIn, o payload da fila guarda o `upload_token` e as `partes[].url` de envio
  (lib/linkedin-fila.ts:375 e :378);
- o 504: o dreno grava chaves livres no payload (lib/queue-drain.ts:292, `payload || $2::jsonb`). As chaves de hoje:
  - Instagram (lib/publicacao.ts:737-759): `forma`, `caminhos`, `legenda`, `compartilhar_no_feed`, `nome_do_audio`,
    `container_id`, `filhos`, `consultas` e `media_id`;
  - LinkedIn (lib/linkedin-publicacao.ts:310-330): `forma`, `caminhos`, `texto`, `imagem_urn`, `documento_urn`,
    `consultas_da_midia`, `adiamentos`, `post_tentado_em`, `post_urn`, `video_urn`, `upload_token`, `partes`, `etags`,
    `fim_tentado_em`, `video_finalizado`, `passadas_do_video` e `primeira_passada_em`;
- o `error` da fila: a URL de uma parte do vídeo não chega a ele (lib/linkedin.ts:398-412, o 243). O que chega sem
  controle do código é o corpo de um erro do LinkedIn (`r.texto.slice(0, 300)`), que a tela de Publicações já mostra;
- `create function` e `create or replace function`: 0 em migrations/, lib/, scripts/ e app/. A 020:24-25 registra 0
  funções no `public`, medidas quando ela foi escrita. Nos testes há 2, as funções de gatilho de
  testes-integracao/linkedin-duas-redes.integracao.ts:318 e :814;
- `pg_net` e `net.http`: 0 em migrations/, lib/, scripts/ e app/. LISTEN, NOTIFY e `pg_notify`: 0 no app (medido pela
  auditoria);
- o teste da 020 cria o `anon` e o `authenticated` no container quando eles não existem
  (testes-integracao/sem-permissao-publica.integracao.ts:29-39);
- o teste do kind roda o `scripts/migrar.mjs` como o build roda, contra o schema descartável
  (testes-integracao/conferencia-do-kind.integracao.ts:66-69). É por ele que os casos do CONFERIDO passam;
- o app conecta com `sslmode=require` (lib/conexao.ts:31). Quem deixa de conferir o certificado do servidor é o driver,
  o postgres 3.4.9, que com o require põe `rejectUnauthorized = false` (node_modules/postgres/src/connection.js:283-284);
- a integração roda um arquivo de cada vez (vitest.integracao.config.ts:39), cada um no seu schema `teste_tmp_…`;
- o container de teste é o `postgres:17.6-alpine` (docker-compose.yml:27), a mesma versão maior da produção.

Na documentação, conferida pela auditoria palavra por palavra (as páginas estão em "As fontes", no fim):
- PostgreSQL 17: uma senha dada já no formato SCRAM "is stored as-is"; uma view, sem `security_invoker`, lê as tabelas
  com as permissões do DONO; uma tabela com RLS e sem policy não mostra nenhuma linha a quem não é dono;
  "Role-specific variable settings take effect only at login";
- PostgreSQL 17 (o 503): uma view que filtra linhas não as esconde, "they cannot be used to reliably conceal the data in
  unseen rows unless the security_barrier flag has been set". O ataque da própria doc é uma função com `RAISE NOTICE` e
  `COST` baixo, posta no WHERE, que o planejador avalia ANTES do filtro da view;
- PostgreSQL 17 (o ADMIN): "Since a CREATEROLE user is always implicitly granted ADMIN OPTION on created roles"
  (createrole_self_grant); e os papéis com CREATEROLE mudam os atributos "only for non-superuser and non-replication
  roles for which they have been granted ADMIN OPTION" (ALTER ROLE);
- Supabase: pelo pooler, o usuário de um papel próprio é `[ROLE].[PROJECT-REF]`; a porta 5432 é o modo de sessão; uma
  data `VALID UNTIL` vencida dá o erro EAUTHQUERY, porque o pooler não completa o SCRAM;
- Supabase (o 508): o erro do pooler traz o ref, "FATAL: (ENOTFOUND) tenant/user postgres.<project-ref> not found";
- Supabase (o 499): todo papel novo herda do `PUBLIC` o acesso ao schema `public`, aos catálogos e, se a extensão
  `pg_net` estiver ligada, ao schema `net`, onde ficam os cabeçalhos das chamadas na fila, "including API keys". "It
  can also queue HTTP requests of its own." Na linha do `net`, "Can you revoke it: No"; e a KB do pg_net: "Supabase
  doesn't support changing the grants or policies on these tables";
- Supabase (o 500): "Any role can use disk space by creating temporary tables and large objects. You can't remove this
  without affecting Supabase services, so limit who can connect and set a connection limit on each role." E o
  `default_transaction_read_only` "don't restrict a role", porque a sessão o muda. Quem restringe é o GRANT;
- Supabase (o 506): as consultas da mesma KB "don't check column-level grants";
- Supabase (o 501): o aviso "0010_security_definer_view" do Security Advisor só acusa uma view que o `anon` ou o
  `authenticated` conseguem ler, num schema exposto pela API, sem `security_invoker` (o código do lint, no ramo main do
  repositório público `supabase/splinter`, lido pela auditoria). O painel pode rodar outra versão dele. A documentação
  lida não fala de e-mail sobre o aviso;
- Supabase (o 502): o remédio para as funções novas é `alter default privileges for role postgres revoke execute on
  functions from public;`, SEM o `in schema` ("A default privilege set with `in schema` can't remove the PUBLIC default
  for functions").

## O desenho

### A migração `026-auditoria-leitura.sql`

**O papel.** Criado só se não existir (papel é do servidor inteiro, e a integração roda as migrações muitas vezes no
mesmo container):

```sql
do $$ begin
  if not exists (select 1 from pg_roles where rolname = 'auditoria_leitura') then
    create role auditoria_leitura nologin;
  end if;
end $$;
alter role auditoria_leitura connection limit 2;
alter role auditoria_leitura set default_transaction_read_only = on;
alter role auditoria_leitura set statement_timeout = '15s';
alter role auditoria_leitura set idle_in_transaction_session_timeout = '60s';
```

Ele nasce SEM login e SEM senha. Sem superusuário, sem `bypassrls`, sem `createrole`, sem `createdb`, sem ser membro de
nenhum papel e sem ser dono de nada: são os padrões do `create role`, e o CONFERIDO (abaixo) prova cada um na produção.
- O `connection limit 2` é o remédio que a KB do Supabase dá para o 500, e o próprio papel não consegue mudá-lo.
- As três configurações são uma proteção a mais, e não a garantia: a sessão pode mudá-las. Elas só protegem a produção
  de uma consulta pesada por engano. A garantia são os GRANTs.
- A doc do PostgreSQL 17 DIZ que quem cria um papel com CREATEROLE fica com ADMIN OPTION sobre ele, e que o ADMIN é
  o que deixa mudar os atributos (as duas frases em "O que foi medido"). Assim o `postgres`, que cria o papel pela
  026, pode dar o login a ele, mesmo sem ser superusuário. É isso que deixa o Victor dar o login pelo SQL do painel,
  que roda como o `postgres`. A prova confirma.

**As três views**, no `current_schema()`, como as tabelas (o `public` na produção e o schema descartável nos testes).
Elas são do `postgres`, o dono das tabelas, e por isso leem as linhas apesar do RLS. É de propósito, e é por isso que
elas NÃO levam `security_invoker`: com ele, o `auditoria_leitura` cairia no RLS sem policy e leria zero linhas.

| view | de onde | colunas |
|---|---|---|
| `auditoria_fila` | `queue`, todas as linhas | `id`, `kind`, `status`, `attempts`, `not_before`, `claimed_at`, `sent_at`, `created_at`, `account_id`, `automation_id`, `error` (com a máscara) |
| `auditoria_publicacoes`, `with (security_barrier)` | `queue`, só `kind in ('publicacao', 'publicacao_linkedin')` | as mesmas, mais o `payload` só com as chaves permitidas, `partes_total` e `partes_enviadas` |
| `auditoria_atividade` | `events` | `id`, `type`, `created_at` |

- O `security_barrier` (o 503): a `auditoria_publicacoes` é a única que filtra LINHAS. Sem ele, o papel desliga o
  `read_only`, cria uma função temporária com `RAISE NOTICE` e `COST 0`, e a põe no WHERE. O planejador a roda antes
  do filtro da view, e o payload das DMs sai nos avisos. Com ele, o filtro da view roda primeiro. As outras duas não
  filtram linhas, e as colunas que elas escondem não saem por esse caminho;
- o `payload` por lista de chaves permitidas, e não por subtração (o 504): a view monta um objeto só com as chaves
  medidas do kind da linha (as listas de "O que foi medido"), sem o `upload_token` e as `partes`. Por exemplo, um
  `jsonb_object_agg` sobre o `jsonb_each(payload)`, filtrado pela lista do kind, só quando o payload é um objeto. Uma
  chave que o código gravar no futuro não aparece até uma migração a pôr na lista;
- A máscara do `error`: `regexp_replace(error, 'https?://[^[:space:]]+', '[endereço]', 'g')`, em todos os kinds. Uma
  URL nunca sai inteira, nem a de um corpo de erro do LinkedIn. Um token dentro de um corpo de erro não tem formato
  que se mascare com segurança, e fica ANOTADO: ele já aparece na tela de Publicações para a equipe;
- `partes_total` e `partes_enviadas`: o `jsonb_array_length` de `payload->'partes'` e de `payload->'etags'`, só quando
  cada um é um array (senão, `null`). É o "em que parte o vídeo está", sem as URLs;
- as chaves permitidas são conteúdo do próprio cliente (a forma, os caminhos no bucket, a legenda ou o texto) e os ids
  e as contagens que o dreno grava, sem segredo;
- um kind de publicação novo (o TikTok, um dia) não aparece em `auditoria_publicacoes` até uma migração o pôr na lista.
  É de propósito, e é a mesma regra das chaves: o payload de um kind novo é medido antes de ser aberto.

**As permissões:**
- `grant usage on schema <current_schema()> to auditoria_leitura`;
- `grant select on auditoria_fila, auditoria_publicacoes, auditoria_atividade to auditoria_leitura`, e nada mais;
- `revoke all` nas três views do `PUBLIC` e, com o laço da 020 (020:37-49), do `anon` e do `authenticated` onde eles
  existirem. As views no `public` não podem ficar visíveis pela API REST do Supabase.

A 026 roda inteira dentro do `sql.begin` do migrar (scripts/migrar.mjs:587): se uma parte falha, nada fica. Ela é
idempotente:
`create or replace view`, o `if not exists` do papel, e GRANT, REVOKE e ALTER repetidos não mudam nada.

**O painel do Supabase (o 501).** Com o `anon` e o `authenticated` sem SELECT, as views NÃO acendem o aviso
"0010_security_definer_view". Se o Security Advisor mostrar um ERROR "View bypasses row-level security" com o nome de
uma delas, a revogação falhou: o Victor para e chama a gente. Quem prova não é o painel, que pode rodar outra versão do
lint: é o nosso teste e o CONFERIDO, que medem a mesma condição.

### As funções futuras (o 502): decidido pelo Victor, "Sim, fechar"

O padrão do Postgres dá EXECUTE ao `PUBLIC` em toda função nova, e o `auditoria_leitura` é do `PUBLIC` (020:22-26, o
130). Hoje o app não tem nenhuma função, e nada vaza. Amanhã, uma função criada por uma migração seria executável pelo
papel, sem GRANT nenhum. Se ela for `security definer` do `postgres`, que tem `bypassrls`, o papel gravaria por ela
como o `postgres`.

A proposta: a 026 faz uma vez, com o `current_user`, como a 020:43, para valer também no container,

```sql
execute format('alter default privileges for role %I revoke execute on functions from public', current_user);
```

sem o `in schema`, como pede a KB. O efeito, além do papel:
- toda função que o `postgres` criar daqui em diante, em qualquer schema do banco, nasce sem o EXECUTE do `PUBLIC`.
  Quem precisar dela precisa de um GRANT. O app entra como o `postgres`, o dono, e não sente nada. O `service_role`
  mantém os padrões dele;
- isso fecha o 130 para o futuro: a migração que criar uma função não depende mais de lembrar do `revoke`;
- DEDUÇÃO: uma função de gatilho não passa pela checagem de EXECUTE quando dispara, então os 2 gatilhos dos testes não
  sentem a mudança. A rodada da integração confirma.

Se o Victor disser não: a 026 vai sem esse comando, e o caso 10 da integração sai. O item 5 do CONFERIDO FICA (o 507):
com o "não", é ele que segura a regra da 020:25-26, a de que a migração que criar uma função a fecha junto.

### A conferência no `scripts/migrar.mjs`

Um bloco novo, no molde dos outros CONFERIDOS, que roda em todo deploy de produção depois das migrações. No ensaio a
seco (sem `--aplicar`) ele só diz o que viu. Com `--aplicar`, cada item que falha soma em `falhas` e derruba o build:
1. o `auditoria_leitura` existe, sem `rolsuper`, `rolbypassrls`, `rolcreaterole`, `rolcreatedb` e `rolreplication`,
   com `rolconnlimit = 2`, com as três configurações em `pg_db_role_setting`, e não é membro de nenhum papel
   (`pg_auth_members.member`);
2. em cada tabela e view do schema, o papel só tem SELECT nas três views (o 506):
   - `has_any_column_privilege('auditoria_leitura', …, 'SELECT')` dá verdadeiro só nelas. Essa função vê também um
     GRANT de coluna, que o `has_table_privilege` não vê;
   - `has_any_column_privilege(…, 'INSERT, UPDATE, REFERENCES')` e
     `has_table_privilege(…, 'INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN')` dão falso em tudo (o
     MAINTAIN é do PostgreSQL 17);
   - em toda sequência do schema, `has_sequence_privilege(…, 'USAGE, SELECT, UPDATE')` dá falso: o `nextval` grava,
     e não volta com o rollback (o 512);
   - essas funções contam também o que vem do `PUBLIC`;
3. o `anon` e o `authenticated`, onde existirem, sem SELECT nas três views: a mesma condição do lint 0010 (o 501);
4. o 499, só como aviso, e sem derrubar o build: se o schema `net` existir, ele diz se o `auditoria_leitura` tem `usage`
   nele. Quem segura esse caso é o roteiro de leitura, que confere a cada vez (abaixo);
5. as funções do schema que o papel pode executar (`has_function_privilege` sobre o `pg_proc` do schema), o 507:
   - se uma delas for `security definer` (o `prosecdef`), que roda como o dono, o build cai e a saída diz o nome dela;
   - as outras, `security invoker`, rodam com as permissões do próprio papel e não abrem nada: saem como aviso, com o
     nome. Assim uma extensão posta no `public` por engano não trava todo deploy;
   - o item fica mesmo se o Victor disser não ao 502.

### O roteiro da senha: `scripts/auditoria-senha.mjs`

Rodado UMA vez nesta máquina, pelo DEV, com a caixa do Victor e o "pode" da auditoria:

```
node scripts/auditoria-senha.mjs --host <host do pooler> --ref <ref do projeto>
```

O host e o ref o Victor copia do "Connect" do painel do Supabase e manda no chat. Eles vão só para o arquivo da URL:
nunca para o repositório, a spec, o PR ou a saída do roteiro. O roteiro:
1. recusa um `--ref` fora de `^[a-z0-9]{20}$` e um `--host` que não termine em `.supabase.com`;
2. recusa se o arquivo de destino já existir (trocar a senha é apagar o arquivo antes, com caixa), se a pasta do
   usuário estiver sob o OneDrive, ou se o destino cair dentro do repositório;
3. sorteia a senha: 32 bytes do `crypto.randomBytes`, em base64url (sem caractere que precise de escape na URL);
4. calcula o verificador SCRAM-SHA-256 do jeito do Postgres: sal de 16 bytes, 4096 iterações e
   `SCRAM-SHA-256$4096:<sal>$<StoredKey>:<ServerKey>`, com o `node:crypto` (pbkdf2, hmac e sha256);
5. grava `postgresql://auditoria_leitura.<ref>:<senha>@<host>:5432/postgres?sslmode=require` em
   `%USERPROFILE%\.metodochat\auditoria-leitura.url`;
6. imprime SÓ a linha que o Victor cola no SQL do painel:
   `alter role auditoria_leitura with login password 'SCRAM-SHA-256$4096:…';`, e uma frase fixa dizendo onde a URL
   ficou.

O verificador não é a senha. DEDUÇÃO, pelo desenho do SCRAM: com ele, ninguém entra como o papel sem também ver uma
troca de login. A troca vai cifrada, mas o `sslmode=require` não confere o certificado do servidor, como no app
(lib/conexao.ts:31). O risco é baixo: ele pede o verificador E alguém no meio do caminho. E a senha tem 256 bits
sorteados, então o verificador não serve para adivinhá-la. Por isso a linha pode passar pelo chat e pelo histórico do
SQL do painel. A linha não leva `VALID UNTIL`.

### O roteiro de leitura da auditoria: `scripts/auditoria-ler.mjs`

Quem roda é a auditoria, e não o DEV. Ele:
- lê a URL do arquivo e conecta com `max: 1`, pela porta 5432 (o modo de sessão);
- logo depois de conectar, antes de qualquer leitura, confere o 499:
  `select coalesce(has_schema_privilege(current_user, to_regnamespace('net'), 'usage'), false)`. Se der `true`, ele
  PARA sem ler nada e diz por quê. Sem o schema, o `to_regnamespace` dá `null` e o resultado é `false`. Assim uma
  extensão ligada pelo painel entre dois deploys, que o CONFERIDO não vê, também é pega;
- abre só transações `begin read only` e só faz SELECT nas três views;
- tem consultas com nome, e não SQL livre: `estado` (a contagem por kind e status), `publicacao <id>` (uma linha de
  `auditoria_publicacoes`), `publicacoes --desde <hora>` e `atividade --desde <hora>` (a contagem por type);
- passa toda a saída, inclusive a de erro, por uma trava que troca a senha, a URL, o host e o ref por "[oculto]", antes
  de imprimir (o 508). O erro do pooler traz o ref (a frase da KB está em "O que foi medido").

Uma prova escrita para uma entrega (como a do vídeo de 30 s) pode importar a conexão dele, com a mesma parada do `net`,
e continua só lendo as views.

## O que o papel não consegue, e o que ele ainda consegue

Não consegue (provado no teste e no CONFERIDO):
- ler qualquer tabela, inclusive `accounts`, `config`, `linkedin_conexoes`, `logins`, `sessoes` e `queue`;
- gravar, mudar ou apagar qualquer linha do app, nem pelas views, nem depois de desligar o `default_transaction_read_only`;
- criar tabela no schema do app;
- com o 502, executar uma função que o app criar no futuro;
- abrir mais de 2 conexões.

Ainda consegue, pelo que todo papel herda do `PUBLIC` no Supabase (o 500): criar tabelas e funções temporárias, que
somem com a sessão, e large objects, que ocupam disco. Isso não se tira sem afetar os serviços do Supabase, e a
própria KB manda limitar quem conecta e pôr um limite de conexões no papel: é o `connection limit 2`, e só o roteiro
da auditoria conecta. O roteiro não cria nada disso. As funções temporárias são também o caminho do 503, e o
`security_barrier` o fecha. Consegue ainda mandar um NOTIFY, que não chega a ninguém: o app não escuta. Por isso a
frase ao Victor é "não consegue mudar nada nos dados do painel".

E o `net` (o 499): se a extensão `pg_net` estiver ligada no projeto, o papel leria os cabeçalhos das chamadas na fila
dela, com chaves de API, e faria o servidor do banco mandar pedidos para fora. Esse acesso não se revoga. O app não
usa o `pg_net`. A prova mede isso antes de qualquer outra leitura, e o roteiro de leitura de novo a cada vez. Se ela
estiver ligada, a credencial não é usada, e os dois caminhos vão ao Victor pela caixa: desligar o `pg_net`, se nada o
usa, ou não ligar o login.

## Os testes

**A integração** (`testes-integracao/auditoria-leitura.integracao.ts`, no container), com o papel ENTRANDO de verdade:
o caso dá ao `auditoria_leitura` um login com um verificador gerado pela mesma função do roteiro da senha, conecta com
a senha pelo TCP, e no fim volta o papel a `nologin` e sem senha. Assim as configurações de login valem, e a função do
verificador fica provada contra o Postgres de verdade. Os casos:
1. o papel tem os atributos do CONFERIDO, com o `connection limit` e as três configurações;
2. no login, o `current_user` é `auditoria_leitura`, e o `default_transaction_read_only`, o `statement_timeout` e o
   `idle_in_transaction_session_timeout` valem o que a 026 pôs;
3. as três views devolvem as linhas que o dono gravou;
4. as DMs não aparecem em `auditoria_publicacoes`; o `upload_token` e as `partes` não aparecem no payload; o
   `partes_total` e o `partes_enviadas` batem;
5. um `error` com uma URL sai com "[endereço]";
6. SELECT em `queue`, `events`, `accounts` e `config`: permissão negada;
7. INSERT, UPDATE e DELETE nas views e nas tabelas: negados, também depois de `set default_transaction_read_only = off`
   e de `set transaction read write`. As tentativas de gravar de verdade ficam aqui, no container, e nunca na
   produção (o 505);
8. `create table` no schema: negado;
9. nenhum GRANT ao `PUBLIC` nas views; com o `anon` e o `authenticated` criados como no teste da 020, o caso dá a eles
   SELECT nas views, roda a 026 de novo, e os dois ficam sem SELECT (a condição do lint 0010);
10. o 502: uma função criada pelo dono depois da 026 não é executável pelo papel;
11. a parada do `net`: sem o schema, o roteiro de leitura segue; com um schema `net` e `usage` dado ao papel, ele para
    sem ler nada. Se o `net` já existir antes do caso, o caso falha com uma frase clara e não apaga nada; se não
    existir, o caso o apaga num `finally`, também quando falha (o 509);
12. a 026 roda duas vezes seguidas sem erro e sem mudar nada;
13. o 503: o papel desliga o `read_only`, cria em `pg_temp` uma função com `RAISE NOTICE` e `COST 0` que recebe o
    `kind` e o `id` da linha, e consulta a `auditoria_publicacoes` com ela no WHERE. O caso confere que nenhum aviso
    traz um kind fora de `('publicacao', 'publicacao_linkedin')` nem o id da DM gravada pelo caso. A marca vem do
    `kind` e do `id`, e não do payload: com a lista de chaves do 504, o payload de uma DM já sairia vazio, e o caso
    não pegaria a falta do `security_barrier` (o 511);
14. o 504: uma chave desconhecida gravada no payload de uma publicação não aparece na view;
15. o 506: com SELECT numa coluna da `queue` dado ao papel, o item 2 do CONFERIDO pega; com USAGE numa sequência do
    schema, também (o 512). O caso roda o migrar como o teste do kind faz;
16. o 507: uma função `security definer` do schema, executável pelo papel, derruba o item 5; uma `security invoker`
    só dá aviso.

**A unidade** (`tests/`):
- o verificador tem o formato do Postgres e muda com o sal;
- o roteiro da senha, rodado com uma pasta de usuário falsa: a saída não contém a senha nem a URL; o arquivo tem a URL;
  ele recusa o arquivo existente, o ref e o host fora do formato, e a pasta sob o OneDrive;
- a trava do roteiro de leitura troca a senha, a URL, o host e o ref por "[oculto]", inclusive numa frase de erro do
  pooler com o `<papel>.<ref>`.

**As mutações** (cada uma tem de derrubar pelo menos um caso):
1. tirar a máscara do `error`;
2. deixar o `upload_token` no payload da view;
3. pôr o `security_invoker` numa view;
4. dar SELECT em `queue` ao papel;
5. dar SELECT numa view ao `PUBLIC`;
6. tirar da 026 o laço do `anon` e do `authenticated`;
7. tirar o `default_transaction_read_only` do papel;
8. tirar o `connection limit`;
9. tirar o `alter default privileges` das funções (o 502);
10. tirar a parada do `net` do roteiro de leitura;
11. o roteiro da senha imprimir a URL;
12. a trava do roteiro de leitura deixar passar a senha;
13. tirar o `security_barrier` (o caso 13 cai);
14. voltar o payload à subtração (o caso 14 cai);
15. voltar o item 2 do CONFERIDO ao `has_table_privilege` (o caso 15 cai);
16. o item 5 tratar uma `security definer` como aviso (o caso 16 cai);
17. a trava deixar passar o host ou o ref (a unidade cai);
18. tirar as sequências do item 2 do CONFERIDO (o caso 15 cai).

## A entrega, passo a passo

1. A caixa do Victor sobre o 502, com o texto aprovado pela auditoria, antes do plano.
2. O ensaio, o plano, a execução, o PR e o merge, no ciclo de sempre. O PR diz ao Victor o que o painel do Supabase
   NÃO deve mostrar (o 501) e o que fazer se mostrar.
3. O deploy de produção aplica a 026. O log do build tem de trazer o CONFERIDO limpo. A primeira hora segue o
   COMECE-AQUI: a 026 não muda o app, e a leitura da Vercel basta.
4. O passo do Victor, com a caixa, a hora e o "pode" da auditoria:
   - ele manda no chat o host e o ref, copiados do "Connect" do painel;
   - o DEV roda o roteiro da senha, e a linha do `alter role` aparece no chat;
   - o Victor cola essa linha no SQL do painel do Supabase e roda.
5. A prova, rodada pela auditoria logo depois, pelo roteiro de leitura e por uma consulta própria da prova:
   - a parada do `net` vem primeiro: se o papel tiver `usage` nele, a prova PARA e vai ao Victor;
   - o `current_user`, o `default_transaction_read_only` e o `connection limit`;
   - as três views respondem;
   - um SELECT em `queue`: negado;
   - as permissões de gravar, pela consulta e SEM tentar gravar (o 505): `has_any_column_privilege` e
     `has_table_privilege` de INSERT, UPDATE e DELETE dão falso nas views e nas tabelas. A prova não liga o
     `read write`: a view é auto-atualizável, e um INSERT nela iria para a `queue`. As tentativas de verdade são o caso
     7, no container.
6. Só depois disso a credencial vale para o teste dos 30 s do LinkedIn, que é a próxima entrega.

## Se algo der errado

- A 026 falha no build: o deploy fica vermelho e a produção continua na anterior. Nada fica pela metade, porque a 026
  roda numa transação.
- O CONFERIDO falha no build: a mesma coisa, e a saída diz qual item.
- O painel mostra o ERROR do lint 0010 com o nome de uma das views: a revogação falhou. O Victor para e chama a gente.
- A prova falha, ou a credencial vaza: o Victor roda `alter role auditoria_leitura nologin;` no SQL do painel. Uma
  linha, e ninguém mais entra. O arquivo da URL é apagado com caixa.
- Para desfazer tudo, uma migração nova derruba as três views e o papel. Ela não é escrita agora.

## A limpeza

A de sempre (as cópias, os ramos e o scratchpad), depois da primeira hora. O arquivo da URL FICA: ele é a credencial.
A limpeza da sonda 2 (o app "Sonda MC" e a pasta `outras/`) é outra, e continua anotada para depois.

## Fora desta entrega, na fila

- o teste do vídeo de 30 s no LinkedIn, logo depois desta;
- o TikTok e o YouTube;
- desfazer a 026, se um dia o acesso não for mais preciso.

## As fontes

Páginas públicas, sem dado nosso:
- Supabase, a KB do papel próprio (o 499, o 500 e o 506):
  https://supabase.com/kb/troubleshooting/custom-role-inherits-privileges-that-were-not-explicitly-granted-ddaa1c
- Supabase, a KB do "tenant or user not found" (o usuário do pooler e o 508):
  https://supabase.com/kb/troubleshooting/tenant-or-user-not-found
- Supabase, a KB do EAUTHQUERY (o SCRAM e o `VALID UNTIL`):
  https://supabase.com/kb/troubleshooting/supavisor-connection-error-fatal-eauthquery-unsupported-or-invalid-secret-format-d23dd4
- Supabase, o FAQ do Supavisor: https://supabase.com/kb/troubleshooting/supavisor-faq-YyP5tI
- Supabase, a conexão pelo pooler: https://supabase.com/docs/guides/database/connecting-to-postgres
- Supabase, o Security Advisor (o 501): https://supabase.com/docs/guides/database/database-advisors
- Supabase, a KB dos cabeçalhos do pg_net (o 499):
  https://supabase.com/kb/troubleshooting/database-roles-can-read-request-headers-queued-by-pg_net
- O código do lint 0010 (o 501): https://github.com/supabase/splinter/blob/main/lints/0010_security_definer_view.sql
- PostgreSQL 17, as views e o `security_barrier` (o 503): https://www.postgresql.org/docs/17/rules-privileges.html
- PostgreSQL 17, o CREATE VIEW: https://www.postgresql.org/docs/17/sql-createview.html
- PostgreSQL 17, o CREATE ROLE ("stored as-is"): https://www.postgresql.org/docs/17/sql-createrole.html
- PostgreSQL 17, o ALTER ROLE (o ADMIN e as configurações no login): https://www.postgresql.org/docs/17/sql-alterrole.html
- PostgreSQL 17, o `createrole_self_grant` e os tempos da sessão: https://www.postgresql.org/docs/17/runtime-config-client.html
- PostgreSQL 17, o RLS sem policy: https://www.postgresql.org/docs/17/ddl-rowsecurity.html
