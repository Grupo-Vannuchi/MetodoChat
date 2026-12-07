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
