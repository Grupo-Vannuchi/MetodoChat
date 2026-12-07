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
