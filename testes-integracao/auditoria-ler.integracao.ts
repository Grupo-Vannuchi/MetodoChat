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
