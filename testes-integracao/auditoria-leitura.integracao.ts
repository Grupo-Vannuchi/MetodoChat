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
