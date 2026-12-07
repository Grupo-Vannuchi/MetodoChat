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
