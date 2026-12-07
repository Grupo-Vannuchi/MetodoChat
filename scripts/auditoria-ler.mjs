// O ROTEIRO DE LEITURA DA AUDITORIA (docs/specs/2026-12-03-acesso-de-leitura.md, "O roteiro de leitura"). Quem roda é
// a auditoria. Ele lê a URL do arquivo que o scripts/auditoria-senha.mjs gravou na pasta do usuário, entra como o
// `auditoria_leitura` e lê só as três views, por consultas com nome, e nunca por SQL livre:
//
//   node scripts/auditoria-ler.mjs estado                       a contagem da fila, por kind e status
//   node scripts/auditoria-ler.mjs publicacao <id>              uma linha de auditoria_publicacoes
//   node scripts/auditoria-ler.mjs publicacoes --desde <hora>   as publicações criadas desde a hora
//   node scripts/auditoria-ler.mjs atividade --desde <hora>     a contagem dos eventos, por type, desde a hora
//
// A `<hora>` é um texto que o Postgres lê como timestamptz, por exemplo 2026-12-04T10:00:00-03:00.
//
// ANTES DE QUALQUER LEITURA, A PARADA DO `net` (o 499): se o papel alcançar o schema `net` do pg_net, que guarda os
// cabeçalhos das chamadas na fila (com chaves de API) e que não se revoga, o roteiro para sem ler nada. Ele confere a
// cada vez, porque a extensão pode ser ligada pelo painel entre dois deploys, e o CONFERIDO não veria.
//
// TODA A SAÍDA DO BANCO, inclusive a de erro, passa pela trava (scripts/auditoria-trava.mjs): a URL, a senha, o host e
// o ref saem como "[oculto]" (o 508). As recusas antes da conexão são frases fixas.
//
// SÓ LÊ: cada consulta roda num `begin read only`, e o papel não tem permissão de gravar em nada (a 026 e o CONFERIDO
// do scripts/migrar.mjs).
import postgres from "postgres";
import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { sslDaUrl } from "../lib/conexao.ts";
import { ocultar, segredosDaUrl } from "./auditoria-trava.mjs";

function desde(args) {
  const i = args.indexOf("--desde");
  return i >= 0 && args[i + 1] ? [args[i + 1]] : null;
}

const CONSULTAS = {
  estado: {
    uso: "estado",
    texto: "select kind, status, count(*)::int as linhas from auditoria_fila group by kind, status order by kind, status",
    parametros: () => [],
  },
  publicacao: {
    uso: "publicacao <id>",
    texto: "select * from auditoria_publicacoes where id = $1::uuid",
    parametros: (args) => (args[0] ? [args[0]] : null),
  },
  publicacoes: {
    uso: "publicacoes --desde <hora>",
    texto: "select * from auditoria_publicacoes where created_at >= $1::timestamptz order by created_at",
    parametros: desde,
  },
  atividade: {
    uso: "atividade --desde <hora>",
    texto:
      "select type, count(*)::int as linhas from auditoria_atividade where created_at >= $1::timestamptz " +
      "group by type order by type",
    parametros: desde,
  },
};

const [nome, ...args] = process.argv.slice(2);
const consulta = Object.hasOwn(CONSULTAS, nome ?? "") ? CONSULTAS[nome] : null;
const parametros = consulta ? consulta.parametros(args) : null;
if (!consulta || !parametros) {
  console.error(`uso: node scripts/auditoria-ler.mjs <${Object.values(CONSULTAS).map((c) => c.uso).join(" | ")}>`);
  process.exit(1);
}

let url;
let segredos;
try {
  url = readFileSync(join(homedir(), ".metodochat", "auditoria-leitura.url"), "utf8").trim();
  segredos = segredosDaUrl(url);
} catch {
  console.error(
    "PAROU: o arquivo auditoria-leitura.url, na pasta .metodochat do usuário, falta ou não tem uma URL. Nada foi lido."
  );
  process.exit(1);
}

let sql = null;
try {
  sql = postgres(url, { max: 1, prepare: false, ssl: sslDaUrl(url), onnotice: () => {}, connect_timeout: 15 });
  const [{ usa_net }] = await sql`
    select coalesce(has_schema_privilege(current_user, to_regnamespace('net'), 'USAGE'), false) as usa_net`;
  if (usa_net) {
    console.log("PAROU: o papel alcança o schema net do pg_net (o 499). Nada foi lido. Isto vai ao Victor.");
    process.exitCode = 1;
  } else {
    const linhas = await sql.begin("read only", (tx) => tx.unsafe(consulta.texto, parametros));
    for (const linha of linhas) console.log(ocultar(JSON.stringify(linha), segredos));
    console.log(`(${linhas.length} linha${linhas.length === 1 ? "" : "s"}, da consulta ${nome})`);
  }
} catch (erro) {
  console.error(ocultar(`ERRO: ${erro?.message ?? erro}`, segredos));
  process.exitCode = 1;
} finally {
  try {
    await sql?.end();
  } catch {
    // A conexão já caiu, e o erro dela já saiu acima, pela trava.
  }
}
