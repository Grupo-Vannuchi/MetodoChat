import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getSelectedAccount } from "@/lib/account";
import { SESSION_COOKIE } from "@/lib/auth";
import { sessaoDoCookie } from "@/lib/sessao";
import { diaDaChave } from "@/lib/dedupe";
import {
  recorteDaUrl,
  peneirar,
  csvDaProspeccao,
  nomeDoArquivo,
  contatoExportavelDaLinha,
} from "@/lib/exportacao-de-contatos";

// "EXPORTAR PARA PROSPECÇÃO" — o terceiro botão (docs/specs/2026-12-08-prospeccao-por-ramo.md, parte 2).
//
// ELE LEVA SÓ O QUE A PESSOA ESCREVEU NA DM: o nome informado, o e-mail, o telefone e o ramo. O @ e o nome do perfil
// ficam de fora, pela regra "Data:" da Meta (Developer Policy, seção 5): o que vem do Instagram sobre a pessoa só
// serve às mensagens.
//
// É A MESMA CASCA DA ROTA DO ARQUIVO COMPLETO (`../csv-completo`), e pelo mesmo motivo: o handler começa em
// `sessaoDoCookie`, e tudo o que decide o arquivo (a peneira, as colunas, cada célula) mora em
// `lib/exportacao-de-contatos.ts`, que é puro e tem caso. Aqui só fica o que precisa de servidor: autenticar, achar a
// conta, consultar e devolver.
//
// A CONSULTA É A MESMA DE LÁ: o `username` e o `name` vêm porque a busca procura neles, e a `categoria` porque o
// recorte peneira por ela. Eles não chegam ao arquivo: `csvDaProspeccao` monta cada linha só com o registro. A
// leitura passa por `contatoExportavelDaLinha`, que para se uma coluna do `select` faltar.
export async function GET(req: NextRequest) {
  if (!(await sessaoDoCookie(req.cookies.get(SESSION_COOKIE)?.value))) {
    return new NextResponse("unauthorized", { status: 401 });
  }
  const account = await getSelectedAccount();
  if (!account) {
    return NextResponse.json({ error: "Conecte o Instagram primeiro" }, { status: 400 });
  }

  const recorte = recorteDaUrl(req.nextUrl.searchParams);
  const linhas = (await sql().query(
    `select c.username, c.name, c.categoria, c.campos
     from contacts c
     where c.account_id = $1
     order by c.first_contact_at desc`,
    [account.ig_user_id]
  )) as Record<string, unknown>[];
  const csv = csvDaProspeccao(peneirar(linhas.map(contatoExportavelDaLinha), recorte));

  // O PREFIXO `prospeccao-` separa este arquivo do `contatos-` e do `emails-` na pasta de downloads.
  // Brasília, não UTC: exportar às 22h nomeava o arquivo com a data de amanhã.
  const nome = nomeDoArquivo(
    "prospeccao",
    account.username ?? account.ig_user_id,
    recorte.filtro,
    diaDaChave(new Date())
  );

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${nome}"`,
    },
  });
}
