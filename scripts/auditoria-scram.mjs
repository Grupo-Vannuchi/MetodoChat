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
