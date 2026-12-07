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
