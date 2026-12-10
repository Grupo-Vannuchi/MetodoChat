import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getSelectedAccount } from "@/lib/account";
import { SESSION_COOKIE } from "@/lib/auth";
import { sessaoDoCookie } from "@/lib/sessao";
import { diaDaChave } from "@/lib/dedupe";
import {
  recorteDaUrl,
  peneirar,
  csvCompletoDeContatos,
  nomeDoArquivo,
  contatoExportavelDaLinha,
} from "@/lib/exportacao-de-contatos";

// "EXPORTAR TODOS OS DADOS" — o segundo botão, e o que ele leva.
//
// SÃO BOTÕES SEPARADOS, por decisão do dono: "Exportar CSV" (a rota vizinha,
// `../csv`) continua sendo A LISTA DE E-MAIL, com duas colunas e só quem tem
// e-mail, e "Exportar para prospecção" (`../csv-prospeccao`, desde 8/12/2026)
// leva só o que a pessoa escreveu. Este leva TODO contato do recorte, tenha
// e-mail ou não, com a categoria, as colunas do catálogo (lib/campos.ts) e os
// campos livres que o próprio marketing nomeou; desde 8/12/2026, sem o @ e o
// nome do perfil (a regra "Data:" da Meta,
// docs/specs/2026-12-08-prospeccao-por-ramo.md).
//
// O QUE OS TRÊS COMPARTILHAM, ALÉM DAS PENEIRAS, é a neutralização de fórmula
// de planilha: ela mora dentro da `cell` do módulo, então nenhum dos três
// arquivos pode ganhar ou perder a proteção sozinho. As colunas deste aqui são
// as mais expostas — a resposta do campo livre é texto que o lead digitou numa
// DM, e o arquivo é aberto com dois cliques na máquina do marketing.
//
// ESTA ROTA É CASCA FINA, E ISSO É A DECISÃO ESTRUTURAL DA TAREFA. O handler
// começa em `sessaoDoCookie`, e sessão não se forja: nada que more aqui dentro
// pode ter teste de integração. Então aqui só ficam as quatro coisas que
// PRECISAM de servidor — autenticar, achar a conta, consultar, devolver — e
// tudo o que DECIDE o arquivo (as peneiras, as colunas, a ordem, cada célula)
// mora em `lib/exportacao-de-contatos.ts`, que é puro e tem caso. Numa base em
// que plantio já derrubou mais de dez guardas órfãs nesta funcionalidade, o que
// nasce aqui dentro nasce sem rede nenhuma.

export async function GET(req: NextRequest) {
  if (!(await sessaoDoCookie(req.cookies.get(SESSION_COOKIE)?.value))) {
    return new NextResponse("unauthorized", { status: 401 });
  }
  const account = await getSelectedAccount();
  if (!account) {
    return NextResponse.json({ error: "Conecte o Instagram primeiro" }, { status: 400 });
  }

  // O MESMO RECORTE DO OUTRO BOTÃO, lido pela MESMA função — e o botão da tela
  // o escreve por `urlDaExportacao`, que é a outra ponta dela. É o que impede
  // este botão de nascer repetindo o defeito de 11/09/2026 (o link levava a
  // categoria e esquecia a busca, e a frase da tela discordava do arquivo).
  const recorte = recorteDaUrl(req.nextUrl.searchParams);

  // SEM `where c.email is not null`, e é isso que distingue este arquivo do
  // outro: quem interagiu e nunca deu e-mail pode ter dado telefone, cidade ou
  // qualquer campo que a automação tenha perguntado.
  //
  // `username` e `name` vêm separados porque `casaComBusca` procura pelos
  // MESMOS campos que a tabela da tela procura — o e-mail e o ramo são
  // RESOLVIDOS de `campos` por `peneirar`, não selecionados; `categoria`
  // porque é por ela que `contatosDoFiltro` peneira; `campos` é o `jsonb` cru,
  // lido por `lerCampos` dentro do módulo. `account_id` fecha a consulta na
  // conta selecionada, como toda consulta desta base.
  //
  // `c.email` SAIU DAQUI NO PASSO 2a DA PARTE 2. A coluna antiga era a segunda
  // fonte do e-mail enquanto a queda de `lib/variables.ts` existia; ela não é
  // mais escrita nem lida, e o `drop column` é o Passo 2b, à mão.
  //
  // A ORDEM É A DA TELA (`first_contact_at desc`), a mesma das duas tabelas e a
  // mesma do outro botão: a planilha sai na ordem em que o dono acabou de ver
  // as pessoas.
  //
  // A LEITURA PASSA POR `contatoExportavelDaLinha`, E NÃO POR UM `as`. Aqui
  // havia `as ContatoExportavel[]` sobre o `unknown[]` do driver, e a revisão de
  // 23/09/2026 mediu o que essa asserção escondia: tirar `c.campos` desta lista
  // não acusava em `tsc`, e a planilha saía com todas as colunas de campo livre
  // sumidas e três das quatro do catálogo em branco, calada. A lista de colunas
  // de um `select` é justamente a parte que as pessoas editam. Agora a coluna
  // que não vier faz a exportação PARAR, dizendo qual é; o porquê de o desfecho
  // ser ruidoso está escrito na função (lib/exportacao-de-contatos.ts), que é
  // pura e tem caso.
  const linhas = (await sql().query(
    `select c.username, c.name, c.categoria, c.campos
     from contacts c
     where c.account_id = $1
     order by c.first_contact_at desc`,
    [account.ig_user_id]
  )) as Record<string, unknown>[];
  const todos = linhas.map(contatoExportavelDaLinha);

  // AS DUAS PENEIRAS, NA MESMA ORDEM DA TELA E COM AS MESMAS FUNÇÕES —
  // `contatosDoFiltro` e `casaComBusca`, por dentro de `peneirar`. Nunca um
  // `where`/`ilike` equivalente em SQL: duas regras iguais escritas em lugares
  // diferentes são duas regras para manter iguais.
  const csv = csvCompletoDeContatos(peneirar(todos, recorte));

  // O PREFIXO `contatos-` separa este arquivo do `emails-` e, desde 8/12/2026,
  // do `prospeccao-` na pasta de downloads — os três botões exportam recortes
  // diferentes da mesma tela, e arquivos de nome idêntico não teriam como ser
  // distinguidos sem abrir.
  // Brasília, não UTC: exportar às 22h nomeava o arquivo com a data de amanhã.
  const nome = nomeDoArquivo(
    "contatos",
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
