import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getSelectedAccount } from "@/lib/account";
import { SESSION_COOKIE } from "@/lib/auth";
import { sessaoDoCookie } from "@/lib/sessao";
import { diaDaChave } from "@/lib/dedupe";
import {
  recorteDaUrl,
  recortarTela,
  linhaDaListaDeEmail,
  listaDeEmailDaTela,
  csvDaListaDeEmail,
  nomeDoArquivo,
} from "@/lib/exportacao-de-contatos";

// A LISTA DE E-MAIL — e a MONTAGEM deste arquivo não muda, por decisão do dono.
//
// O que ele monta continua sendo a forma de sempre: duas colunas
// (Nome, E-mail), só quem tem e-mail, separador ";" e BOM de UTF-8. Desde
// 8/12/2026, o Nome é o que a pessoa informou na DM, e não mais o nome do perfil
// do Instagram (docs/specs/2026-12-08-prospeccao-por-ramo.md, a caixa "Botões":
// a regra "Data:" da Meta). O que
// mudou foi ONDE isso é decidido: a montagem, o escape, o nome do arquivo e as
// duas peneiras saíram daqui para `lib/exportacao-de-contatos.ts`, que é puro e
// tem caso — inclusive um que compara os BYTES deste arquivo.
//
// AS DUAS EXCEÇÕES À PROMESSA DE BYTE, e as duas são do dono. A primeira é a
// neutralização de fórmula de planilha (`neutralizarFormula`, no módulo): o
// nome vem de DM do Instagram, e um nome que começa com `=` é executado pelo
// Excel ao abrir o arquivo na máquina do marketing. A restrição do dono era
// sobre CONTEÚDO — quais contatos, quais colunas —, e ela cede aqui; os três
// arquivos neutralizam pela MESMA `cell`, porque tratar o mesmo dado de dois
// jeitos era o defeito maior. Só muda a linha cujo nome começa com `=`, `+`,
// `-`, `@`, TAB ou CR. A segunda, desde 8/12/2026, é o próprio Nome, contada no
// começo deste comentário: os bytes do Nome mudam em toda linha, e a montagem
// não.
//
// A MUDANÇA É JUSTAMENTE O QUE PRENDE A PROMESSA. Este handler começa em
// `sessaoDoCookie`, e sessão não se forja: teste de integração nenhum alcança o
// que vem depois. Enquanto o conteúdo do arquivo era montado aqui dentro,
// "não muda nem um byte" era uma frase sem ninguém conferindo — e é por haver
// quem confira que a exceção de segurança acima pôde ser feita de propósito, e
// medida, em vez de acontecer calada. Os outros dois botões ("Exportar todos os
// dados", app/api/contatos/csv-completo/route.ts, e, desde 8/12/2026, "Exportar
// para prospecção", app/api/contatos/csv-prospeccao/route.ts) reusam a mesma
// `cell` em vez de copiá-la.
//
// -----------------------------------------------------------------------------
// A PARTE 2 MUDOU DE ONDE O E-MAIL SAI, E NÃO O QUE O ARQUIVO É.
//
// Duas colunas, os mesmos cabeçalhos, o mesmo separador, o mesmo BOM, a mesma
// ordem (`first_contact_at desc`) e as mesmas duas peneiras. `csvDaListaDeEmail`
// não mudou uma linha, e o caso que compara os BYTES dela continua exatamente
// como estava. O que mudou é que "o e-mail desta pessoa" deixou de ser a coluna
// `contacts.email` e passou a ser a pergunta de `emailDoContato` — o PASSO 1 fez
// a pergunta passar por ali (registro, e na falta dele a coluna) e o PASSO 2a
// tirou a segunda metade: hoje a resposta sai só de `contacts.campos`. É a MESMA
// pergunta que a tela, a ficha da conversa e a DM enviada fazem.
//
// ONDE O CONTEÚDO PODE MUDAR, DITO SEM ENFEITE, porque "deveria dar igual" é o
// tipo de suposição que esta base pune. Quando isto foi escrito, coluna e
// registro estavam em sincronia (a `012` copiou o que havia; `gravarCampo`
// escrevia nos dois), então para todo contato com e-mail de verdade o arquivo
// saía idêntico. O PASSO 2a tirou a coluna do caminho — ela não é mais escrita
// nem lida —, e o arquivo passou a sair SÓ do registro; a medição do dono em
// 25/09/2026 (9 contatos com e-mail, 9 com registro, 0 divergentes) é o que diz
// que ninguém sai da lista por causa disso. As linhas que mudaram no Passo 1
// foram as que a coluna aceitava e ninguém chamaria de e-mail:
//
//   coluna `''` ou só de espaço  →  SAI do arquivo. Antes entrava, com a célula
//                                   de e-mail em branco, numa lista que existe
//                                   para ser importada numa ferramenta de
//                                   e-mail. A tela já as contava como ZERO.
//   coluna com espaço nas pontas →  sai APARADA, porque a regra apara.
//
// Nos dois casos o arquivo deixa de discordar do resto do produto, e a régua não
// foi inventada agora: é a mesma da migração `012` (`btrim(email) <> ''`).

export async function GET(req: NextRequest) {
  if (!(await sessaoDoCookie(req.cookies.get(SESSION_COOKIE)?.value))) {
    return new NextResponse("unauthorized", { status: 401 });
  }
  const account = await getSelectedAccount();
  if (!account) {
    return NextResponse.json({ error: "Conecte o Instagram primeiro" }, { status: 400 });
  }

  // O ARQUIVO SEGUE O FILTRO DA TELA, e esta é a correção de uma regressão.
  //
  // O botão "Exportar CSV" vive DENTRO da seção "Com e-mail", debaixo da frase
  // que conta o filtro ("3 pessoas — prontas para sua lista"). Enquanto a rota
  // ignorava `?categoria=`, quem filtrava por "aluno", lia 3 e clicava, baixava
  // os e-mails da CONTA INTEIRA — com "interessado" e "ex-aluno" dentro. A
  // frase e o botão diziam coisas diferentes sobre o mesmo clique.
  //
  // A ESCOLHA FOI RESPEITAR O FILTRO, e não avisar que exporta tudo: o botão
  // está dentro da seção filtrada, embaixo do número filtrado, e é ali que ele
  // é lido. Um aviso deixaria o dono com o filtro na tela e nenhuma maneira de
  // exportar o recorte que ele acabou de fazer — que é justamente para o que a
  // categoria existe. Sem parâmetro nenhum (`/api/contatos/csv`, o link de
  // `/contatos` sem filtro) o comportamento é o mesmo de sempre: a conta
  // inteira.
  //
  // E A BUSCA TAMBEM, pelo MESMO argumento. O DEFEITO, achado por revisao em
  // 11/09/2026: com `categoria=aluno` (40 com e-mail) e busca "maria", a tela
  // dizia "1 pessoa — pronta para sua lista" e o botao logo abaixo baixava os 40
  // e-mails.
  //
  // AS DUAS CHEGAM JUNTAS, num tipo só (`recorteDaUrl`), e isso não é arrumação:
  // enquanto a categoria era lida por uma função e a busca por outra linha, o
  // botão NOVO podia nascer lendo só metade. O mesmo `Recorte` é o que a tela
  // escreve no link (`urlDaExportacao`), e o caso de ida-e-volta em
  // tests/exportacao-de-contatos.test.ts liga as duas pontas.
  const recorte = recorteDaUrl(req.nextUrl.searchParams);

  // O `where c.email is not null` SAIU DAQUI, e a saída é o Passo 1 da Parte 2.
  //
  // ELE ERA UMA SEGUNDA REGRA SOBRE QUEM TEM E-MAIL, e a partir do momento em
  // que a fonte passa a ser o registro ele não tem como ser a mesma que a tela
  // aplica: a coluna pode estar vazia para quem tem o e-mail COLETADO (o estado
  // que o Passo 2 cria para todo mundo), e o `where` deixaria essa pessoa de
  // fora do arquivo enquanto a seção "Com e-mail" — que é onde este botão MORA,
  // embaixo do número dela — a contaria dentro. É o defeito de 11/09/2026 por
  // uma porta nova: a frase e o botão falando de conjuntos diferentes.
  //
  // E AS DUAS JÁ DISCORDAVAM, ANTES DESTA TAREFA — medido em 25/09/2026 contra
  // o Postgres de teste, com as quatro formas que a coluna aceita (ela não tem
  // `check` de conteúdo, como a migração `012` registra):
  //
  //   coluna `''`        passava no `where`  →  entrava no arquivo, com a célula
  //                                             de e-mail EM BRANCO
  //   coluna `'   '`     passava no `where`  →  idem
  //   e as duas caíam fora do `filter(c => c.email)` da tela, que contava ZERO
  //
  // Ou seja: o arquivo do marketing já levava linhas que a tela dizia não
  // existir. Regra com dois donos é O defeito desta base, e esta era uma delas
  // de pé há semanas, calada, porque ninguém compara SQL com JS.
  //
  // A PENEIRA AGORA É UMA SÓ, EM JS, e é a MESMA da tela: `temEmail`, por dentro
  // de `recortarTela`. A régua que ela usa ("valor aparado não vazio") também
  // não é nova — é a que a própria migração `012` escolheu quando peneirou com
  // `btrim(email) <> ''`, com o motivo escrito lá: "é o que separa TEM E-MAIL de
  // TEM A COLUNA PREENCHIDA".
  //
  // O QUE ISTO CUSTA, ESCRITO: a consulta passa a trazer a conta INTEIRA em vez
  // de só quem tem e-mail. É o mesmo custo que `/contatos` já paga, pela mesma
  // razão e com o mesmo tamanho (127 contatos, a maior conta com 106) — e o
  // comentário da consulta de lá explica por que contar em SQL não serve quando
  // quem decide é uma função de JS. Trocar isso por um `where` que soubesse ler
  // `campos` seria escrever a regra pela TERCEIRA vez, agora em jsonb.
  const todos = (await sql().query(
    // `username` E `name` VEM SEPARADOS: e o que permite `casaComBusca` procurar
    // pelos MESMOS campos que a tabela procura (o @, o nome, o e-mail e o ramo,
    // estes dois resolvidos de `campos` por `peneirar`). O `nome` colapsado, um
    // `coalesce` dos dois, saiu em 8/12/2026: o Nome do arquivo e o que a pessoa
    // informou, e ele sai de `campos`.
    //
    // `c.campos` ENTROU COM O PASSO 1: é de lá que sai o e-mail que vale. Sem
    // ela o arquivo inteiro sai VAZIO de e-mail, em silêncio — e o `as` NÃO pega
    // isso, medido em 25/09/2026 (tsc verde, 1884 casos verdes). Quem pega é
    // `linhaDaListaDeEmail`, logo abaixo, e alto.
    //
    // `c.email` SAIU COM O PASSO 2a. Enquanto a queda de `lib/variables.ts`
    // existia, essa coluna era a segunda fonte e tinha de vir junto; hoje
    // ninguém a lê, e trazê-la aqui prenderia o arquivo do marketing a uma
    // coluna que o Passo 2b vai derrubar. A guarda de baixo deixou de exigi-la
    // no mesmo gesto — as duas listas são uma só promessa.
    `select c.username, c.name, c.campos, c.categoria
     from contacts c
     where c.account_id = $1
     order by c.first_contact_at desc`,
    [account.ig_user_id]
  )) as Record<string, unknown>[];

  // A TELA INTEIRA, PELA MESMA `recortarTela` QUE `app/contatos/page.tsx` CHAMA.
  //
  // AS DUAS PENEIRAS CONTINUAM SENDO AS MESMAS — `contatosDoFiltro` e
  // `casaComBusca`, por dentro de `peneirar`, e nunca um `where`/`ilike`
  // equivalente em SQL. `contatosDoFiltro` também é a única que trata o balde do
  // nulo: `categoria = null` em SQL não casa NINGUÉM, e a ficha "sem categoria"
  // sairia vazia.
  //
  // O QUE MUDOU É QUE O CORTE VEM JUNTO. Antes a rota peneirava (JS) sobre um
  // conjunto que o banco já tinha cortado (SQL); agora ela deriva a tela toda e
  // o arquivo É `tela.comEmail` — literalmente o conjunto que a frase da seção
  // conta, e não um conjunto parecido montado por outro caminho.
  const tela = recortarTela(todos.map(linhaDaListaDeEmail), recorte.filtro, recorte.busca);

  // `listaDeEmailDaTela` RECEBE O OBJETO, e não um conjunto solto: é o que tira
  // desta rota a escolha de qual conjunto mandar — a mesma disciplina, e o mesmo
  // defeito medido, da faixa de exportar (app/contatos/faixa-da-exportacao.tsx).
  const csv = csvDaListaDeEmail(listaDeEmailDaTela(tela));
  // Brasília, não UTC: exportar às 22h nomeava o arquivo com a data de amanhã.
  const nome = nomeDoArquivo(
    "emails",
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
