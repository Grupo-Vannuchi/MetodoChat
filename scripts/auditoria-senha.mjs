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
