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
