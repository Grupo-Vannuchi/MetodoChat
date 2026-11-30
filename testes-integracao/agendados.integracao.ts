// O CAMINHO DE VER, CANCELAR E REMARCAR O AGENDADO — `app/publicar/post/actions.ts`.
//
// -----------------------------------------------------------------------------
// POR QUE ELE EXISTE, E POR QUE É AQUI QUE O DEFEITO MORA
//
// As duas ações desta entrega são `update` CONDICIONAIS, e as três condições do
// `where` de cada uma são três defesas diferentes:
//
//   `status = 'pending'`  fecha a corrida com o dreno
//   `account_id`          impede cancelar o post de OUTRA conta
//   `kind = 'publicacao'` impede que um identificador trocado atinja uma MENSAGEM
//
// NENHUMA DAS TRÊS É VISÍVEL PARA OS QUATRO PORTÕES. Apagar qualquer uma delas
// passa por lint, typecheck, a suíte pura e a varredura — é a mesma cegueira que
// `enviarLote` mediu em 02/09, quando três perguntas soltas no corpo de uma ação
// eram invisíveis, e uma delas mandava a ficha "sem categoria" para a conta
// INTEIRA. Só um caminho que fale com o banco de verdade acusa.
//
// A CORRIDA COM O DRENO É A PEÇA CENTRAL DA ENTREGA. O dreno reivindica o item
// com `update ... set status='sending' where status='pending' and not_before <=
// now() ... for update skip locked`, e ele roda DENTRO do webhook — a qualquer
// instante. Entre a lista ser desenhada e o clique em cancelar, o item pode já
// estar em voo. Responder "cancelado" nesse caso seria a pior mentira que este
// painel pode contar: o dono fecharia a tela achando que impediu um post que já
// está no ar, e a API do Instagram NÃO APAGA MÍDIA (medido em 03/09 —
// `DELETE /{ig-media-id}` só existe no caminho do Login do Facebook).
//
// -----------------------------------------------------------------------------
// A MAQUINARIA É A DE `publicar-fala.integracao.ts`, e este arquivo não inventa
// nenhuma. `comoNumaRequisicao` (./semear-requisicao.ts) monta o contexto de
// requisição do Next SEM FORJAR COOKIE NENHUM — leia o cabeçalho de lá antes de
// mexer aqui. `desfechoDe` e `avisoDaUrlDeVolta` são a mesma leitura do `digest`
// daquele arquivo, copiada e não importada, pelo mesmo motivo de lá.
//
// A META FALSA E O BUCKET FALSO são os mesmos: um servidor HTTP na própria
// máquina para cada ponta, com `IG_GRAPH_BASE` e `SUPABASE_URL` presas ao
// loopback por guardas que falham ANTES de qualquer requisição sair.
// **NADA É PUBLICADO NO INSTAGRAM DE VERDADE, E NADA É ESCRITO NO BUCKET DE
// VERDADE POR ESTE ARQUIVO.**
//
// -----------------------------------------------------------------------------
// NENHUM COOKIE É FORJADO. A jarra sai vazia, e `getSelectedAccount` cai na
// PRIMEIRA conta do schema — o tombo DECLARADO da própria função. Por isso as
// contas nascem em ORDEM: CONTA_A primeiro, CONTA_B depois, e é essa ordem — não
// um cookie — que faz CONTA_A ser "a conta selecionada". O bloco confere essa
// precondição antes de medir.
//
// DESDE 26/10/2026, AS AÇÕES RODAM EM `comoNumaRequisicaoComSessao`: elas
// começam por `await exigirSessao()`, e com a jarra vazia iriam para /entrar.
// A sessão é a que a ação de entrar emitiu para a senha de teste (ver
// `semear-requisicao.ts`); nada é forjado, e o cookie de conta continua ausente.
import {
  createServer,
  type IncomingMessage,
  type Server,
  type ServerResponse,
} from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, describe, expect, test } from "vitest";
import { bancoDescartavel } from "./harness";
// A CONTA ESCOLHIDA E AS TELAS DE CONTA RODAM COM A SESSÃO DE TESTE (administrador, que vê todas): desde
// as contas por login (docs/specs/2026-11-05-contas-por-login.md), sem login não há conta escolhida
// (lib/account.ts). O cookie de conta continua ausente, e o tombo para a primeira conta continua valendo.
import { comoNumaRequisicao, comoNumaRequisicaoComSessao } from "./semear-requisicao";
import { textoDaArvore } from "./texto-da-arvore";

type ModuloAcoes = typeof import("@/app/publicar/post/actions");
type ModuloDreno = typeof import("@/lib/queue-drain");
type ModuloIg = typeof import("@/lib/ig");
type ModuloConta = typeof import("@/lib/account");
type ModuloTelaDosAgendados = typeof import("@/app/publicar/page");
type ModuloTelaDoDetalhe = typeof import("@/app/publicar/post/[id]/page");
type ModuloTelaDeEnvios = typeof import("@/app/eventos/page");
type ModuloFormato = typeof import("@/lib/format");

const banco = bancoDescartavel();

const CONTA_A = "17800000000002001";
const CONTA_B = "17800000000002002";
// Valores inventados. Nenhuma credencial de verdade entra em teste.
const TOKEN_A = "token-da-conta-a-dos-agendados-que-nao-vale-nada";
const TOKEN_B = "token-da-conta-b-dos-agendados-que-nao-vale-nada";
const CHAVE_DO_BUCKET_FALSO = "chave-de-servico-inventada-para-o-teste";
const BUCKET = "MetodoChatDeTeste";

const meta = {
  containers: [] as { igUserId: string; token: string }[],
  publicacoes: [] as { igUserId: string; token: string }[],
  desconhecidos: [] as string[],
  /** Toda LEITURA de mídia que a Meta falsa atendeu, na ordem: `"lista"` para a
   *  listagem dos 40 recentes (`getMedia`) e o próprio id para a busca avulsa
   *  (`getMediaById`). É com ela que o caso do permalink MEDE o custo da tela —
   *  contando requisição, e não cronometrando. */
  leiturasDeMidia: [] as string[],
};

/** O permalink que a Meta falsa devolve para o post publicado. Ele é o que a
 *  tela de detalhe tem de mostrar, e é INVENTADO — nada aqui sai da máquina. */
const PERMALINK_DO_POST = "https://www.instagram.com/p/post-publicado-pelo-painel";

/** O que foi APAGADO do bucket falso, na ordem. O caminho do objeto, sem o
 *  prefixo da API — que é o que `apagarObjeto` (lib/bucket.ts) monta. */
const bucket = { apagados: [] as string[] };

let servidorMeta: Server;
let servidorBucket: Server;
let acoes: ModuloAcoes;
let dreno: ModuloDreno;
let ig: ModuloIg;
let conta: ModuloConta;
let telaDosAgendados: ModuloTelaDosAgendados;
let telaDoDetalhe: ModuloTelaDoDetalhe;
let telaDeEnvios: ModuloTelaDeEnvios;
let formato: ModuloFormato;

function responderJson(res: ServerResponse, corpo: unknown) {
  res.writeHead(200, { "content-type": "application/json" });
  res.end(JSON.stringify(corpo));
}

function corpoDe(req: IncomingMessage): Promise<string> {
  return new Promise((pronto) => {
    const pedacos: Buffer[] = [];
    req.on("data", (d: Buffer) => pedacos.push(d));
    req.on("end", () => pronto(Buffer.concat(pedacos).toString("utf8")));
  });
}

beforeAll(async () => {
  servidorMeta = createServer(async (req, res) => {
    const u = new URL(req.url ?? "/", "http://127.0.0.1");
    const token = u.searchParams.get("access_token") ?? "";
    const partes = u.pathname.split("/").filter(Boolean);
    const ultimo = partes[partes.length - 1] ?? "";
    const penultimo = partes[partes.length - 2] ?? "";

    if (req.method === "POST" && ultimo === "media") {
      meta.containers.push({ igUserId: penultimo, token });
      return responderJson(res, { id: `container-${meta.containers.length}` });
    }
    if (req.method === "POST" && ultimo === "media_publish") {
      await corpoDe(req);
      meta.publicacoes.push({ igUserId: penultimo, token });
      return responderJson(res, { id: `media-${meta.publicacoes.length}` });
    }
    if (req.method === "GET" && ultimo === "content_publishing_limit") {
      return responderJson(res, {
        config: { quota_total: 100, quota_duration: 86400 },
        quota_usage: 0,
      });
    }
    if (req.method === "GET" && (u.searchParams.get("fields") ?? "").includes("status_code")) {
      return responderJson(res, { id: ultimo, status_code: "FINISHED" });
    }
    // AS DUAS LEITURAS QUE `resolvePosts` (lib/media-lookup.ts) faz, nesta ordem:
    // a listagem dos 40 recentes e, para quem não estiver nela, a busca avulsa
    // pelo id. As duas pedem `permalink` no `fields` — é esse campo que a tela
    // de detalhe passou a oferecer, e por isso ele vem preenchido aqui.
    //
    // A LISTAGEM VOLTA VAZIA DE PROPÓSITO. Assim o caso exercita o caminho CARO
    // (listagem + avulsa), que é o teto do custo desta tela; se ela devolvesse o
    // post, a avulsa nunca aconteceria e o número medido seria o do melhor caso.
    if (req.method === "GET" && ultimo === "media") {
      meta.leiturasDeMidia.push("lista");
      return responderJson(res, { data: [] });
    }
    if (req.method === "GET" && (u.searchParams.get("fields") ?? "").includes("permalink")) {
      meta.leiturasDeMidia.push(ultimo);
      return responderJson(res, {
        id: ultimo,
        media_type: "IMAGE",
        media_url: "https://exemplo-do-teste.invalid/foto.jpg",
        caption: "a legenda que saiu",
        permalink: PERMALINK_DO_POST,
      });
    }
    meta.desconhecidos.push(`${req.method} ${u.pathname}`);
    res.writeHead(404, { "content-type": "application/json" });
    res.end(JSON.stringify({ error: { message: `a Meta falsa nao conhece ${u.pathname}` } }));
  });

  servidorBucket = createServer((req, res) => {
    const u = new URL(req.url ?? "/", "http://127.0.0.1");
    const prefixo = `/storage/v1/object/${BUCKET}/`;
    if (req.method === "DELETE" && u.pathname.startsWith(prefixo)) {
      bucket.apagados.push(decodeURIComponent(u.pathname.slice(prefixo.length)));
      return responderJson(res, { message: "ok" });
    }
    res.writeHead(404, { "content-type": "application/json" });
    res.end(JSON.stringify({ message: "o bucket falso nao conhece esse caminho" }));
  });

  await new Promise<void>((pronto) => servidorMeta.listen(0, "127.0.0.1", pronto));
  await new Promise<void>((pronto) => servidorBucket.listen(0, "127.0.0.1", pronto));

  process.env.IG_GRAPH_BASE = `http://127.0.0.1:${(servidorMeta.address() as AddressInfo).port}`;
  process.env.SUPABASE_URL = `http://127.0.0.1:${(servidorBucket.address() as AddressInfo).port}`;
  process.env.SUPABASE_SERVICE_ROLE_KEY = CHAVE_DO_BUCKET_FALSO;
  process.env.SUPABASE_BUCKET = BUCKET;
  // A SEGUNDA FRONTEIRA, herdada de `publicacao.integracao.ts`: sem token,
  // `scheduleTick` não sai da máquina.
  delete process.env.QSTASH_TOKEN;

  acoes = (await import("@/app/publicar/post/actions")) as ModuloAcoes;
  dreno = (await import("@/lib/queue-drain")) as ModuloDreno;
  ig = (await import("@/lib/ig")) as ModuloIg;
  conta = (await import("@/lib/account")) as ModuloConta;
  telaDosAgendados = (await import("@/app/publicar/page")) as ModuloTelaDosAgendados;
  telaDoDetalhe = (await import("@/app/publicar/post/[id]/page")) as ModuloTelaDoDetalhe;
  telaDeEnvios = (await import("@/app/eventos/page")) as ModuloTelaDeEnvios;
  formato = (await import("@/lib/format")) as ModuloFormato;

  // AS DUAS GUARDAS, ANTES DE QUALQUER REQUISIÇÃO.
  if (ig.baseDoGraph() !== process.env.IG_GRAPH_BASE) {
    throw new Error(
      `RECUSADO: a base do Graph é ${ig.baseDoGraph()}, e tinha de ser a desta ` +
        `rodada (${process.env.IG_GRAPH_BASE}). Sem o desvio, este teste tentaria ` +
        `PUBLICAR no Instagram de verdade.`
    );
  }
  if (!/^http:\/\/127\.0\.0\.1:\d+$/.test(process.env.SUPABASE_URL ?? "")) {
    throw new Error(
      "RECUSADO: a SUPABASE_URL desta rodada não é loopback. Sem isso, este " +
        "teste apagaria arquivos do bucket de verdade."
    );
  }

  // AS CONTAS NASCEM EM ORDEM. CONTA_A primeiro — ver o cabeçalho.
  for (const [id, token, nome] of [
    [CONTA_A, TOKEN_A, "conta_a_dos_agendados"],
    [CONTA_B, TOKEN_B, "conta_b_dos_agendados"],
  ] as const) {
    await banco.db().upsertAccount({
      ig_user_id: id,
      username: nome,
      name: nome,
      profile_picture_url: null,
      access_token: token,
      token_expires_at: null,
    });
  }
});

afterAll(async () => {
  delete process.env.IG_GRAPH_BASE;
  delete process.env.SUPABASE_URL;
  delete process.env.SUPABASE_SERVICE_ROLE_KEY;
  delete process.env.SUPABASE_BUCKET;
  await new Promise<void>((pronto) => servidorMeta.close(() => pronto()));
  await new Promise<void>((pronto) => servidorBucket.close(() => pronto()));
});

// ---------------------------------------------------------------------------
// O DESFECHO DE UM SERVER ACTION — cópia local da leitura de
// `publicar-fala.integracao.ts`. `redirect()` funciona LANÇANDO, e é isso que
// torna a saída assertável: uma ação que VOLTA (sem lançar) vira `digest: null`,
// e não um teste que morre com a mensagem de outra pessoa. É essa distinção que
// mata o plantio do `redirect` movido para dentro de um `try/catch`.
// ---------------------------------------------------------------------------

type Desfecho = { digest: string | null; url: string | null };

function urlDoDigest(digest: string | null): string | null {
  if (digest === null || !digest.startsWith("NEXT_REDIRECT;")) return null;
  return digest.split(";").slice(2, -2).join(";");
}

async function desfechoDe(
  acao: (form: FormData) => Promise<void>,
  form: FormData
): Promise<Desfecho> {
  const { valor } = await comoNumaRequisicaoComSessao("/publicar", async () => {
    try {
      await acao(form);
      return null as string | null;
    } catch (e) {
      const digest = (e as { digest?: unknown }).digest;
      if (typeof digest === "string") return digest;
      throw e;
    }
  });
  return { digest: valor, url: urlDoDigest(valor) };
}

/** O aviso que viajou na URL, já decodificado — texto e tom, como a tela os lê. */
function avisoDaUrlDeVolta(url: string | null): { texto: string | null; tom: string | null } {
  if (url === null) return { texto: null, tom: null };
  const sp = new URL(url, "http://127.0.0.1").searchParams;
  return { texto: sp.get("aviso"), tom: sp.get("tom") };
}

// ---------------------------------------------------------------------------
// Semear e ler. Nada aqui decide nada.
// ---------------------------------------------------------------------------

let semente = 0;

/** O caminho do objeto que `semear` grava no payload de uma publicação. */
function caminhoSemeado(conta: string, n: number): string {
  return `${conta}/agendado-${n}.jpg`;
}

/** Um item de fila, gravado direto. O `not_before` e o `status` são
 *  PARÂMETRO porque é justamente sobre eles que as três defesas decidem. */
async function semear(item: {
  conta: string;
  kind?: string;
  status?: string;
  /** Segundos a partir de agora. Negativo é passado — o que o dreno reivindica. */
  emSegundos?: number;
  /** O id do post JÁ PUBLICADO, como o dreno o grava depois do `media_publish`
   *  (`guardarNoPayload`, lib/queue-drain.ts). Só faz sentido com `status`
   *  `sent` — é o que destrava o "Ver no Instagram" da tela de detalhe. */
  mediaId?: string;
}): Promise<string> {
  semente++;
  const kind = item.kind ?? "publicacao";
  const payload =
    kind === "publicacao"
      ? {
          forma: "imagem",
          caminhos: [caminhoSemeado(item.conta, semente)],
          ...(item.mediaId ? { media_id: item.mediaId } : {}),
        }
      : { text: "uma mensagem qualquer" };
  const linhas = (await banco
    .db()
    .sql()
    .query(
      // `sent_at` ACOMPANHA O `status`, e isso não é enfeite do semeador: em
      // produção `finish` (lib/queue-drain.ts) grava os dois JUNTOS, e é de
      // `sent_at` que nasce o `saiu` de `dataDaLinhaDeEnvio` — o sinal que a
      // tela usa para a frase da mídia e para o "Ver no Instagram". Semear
      // `status = 'sent'` com `sent_at` nulo fabricava uma linha que o dreno
      // nunca produz, e foi essa linha impossível que fez um caso desta suíte
      // ficar vermelho por um defeito que não existia no produto.
      `insert into queue (account_id, kind, contact_ig_id, payload, dedupe_key, status,
                          not_before, sent_at)
       values ($1, $2, $3, $4, $5, $6, now() + make_interval(secs => $7::int),
               case when $6 = 'sent' then now() + make_interval(secs => $7::int) end)
       returning id`,
      [
        item.conta,
        kind,
        kind === "publicacao" ? null : "99000000000001",
        payload,
        `agendados-teste-${semente}`,
        item.status ?? "pending",
        item.emSegundos ?? 3600,
      ]
    )) as { id: string }[];
  return linhas[0].id;
}

/** O caminho do objeto do último item semeado. */
function ultimoCaminhoSemeado(conta: string): string {
  return caminhoSemeado(conta, semente);
}

type LinhaDaFila = { id: string; status: string; error: string | null; not_before: Date };

async function lerItem(id: string): Promise<LinhaDaFila> {
  const linhas = (await banco
    .db()
    .sql()
    .query(`select id, status, error, not_before from queue where id = $1`, [id])) as LinhaDaFila[];
  return linhas[0];
}

/** O formulário de cancelar, com os mesmos `name` do JSX da tela. */
function pedidoDeCancelar(id: string, confirmo: string | null = "1"): FormData {
  const form = new FormData();
  form.set("id", id);
  if (confirmo !== null) form.set("confirmo", confirmo);
  return form;
}

/** O formulário de remarcar. `fuso` "0" é UTC, para o instante escrito no campo
 *  ser o mesmo que o banco guarda — sem conta nenhuma no meio para errar. */
function pedidoDeRemarcar(id: string, dataHora: string): FormData {
  const form = new FormData();
  form.set("id", id);
  form.set("data_hora", dataHora);
  form.set("fuso", "0");
  return form;
}

/** O formulário de remarcar SEM o campo `fuso` — que é o que a tela manda
 *  quando o JavaScript não rodou, e o que ela mandava SEMPRE até 09/09/2026.
 *  Ver `fusoDoCampo` (lib/publicacao.ts): o padrão é Brasília (180). */
function pedidoDeRemarcarSemFuso(id: string, dataHora: string): FormData {
  const form = new FormData();
  form.set("id", id);
  form.set("data_hora", dataHora);
  return form;
}

/** Um instante em UTC, escrito como o `<input type="datetime-local">` o manda. */
function campoDeDataHora(instante: number): string {
  return new Date(instante).toISOString().slice(0, 16);
}

describe("com a conta selecionada pelo tombo declarado (a primeira do schema)", () => {
  test("a condição deste bloco é CONTA_A vir sem cookie de conta — e ele confere isso antes de medir", async () => {
    const { valor } = await comoNumaRequisicaoComSessao("/publicar", () =>
      conta.getSelectedAccountId()
    );
    expect(valor).toBe(CONTA_A);
  });

  // =========================================================================
  // O CONTROLE POSITIVO, E ELE VEM PRIMEIRO DE PROPOSITO.
  //
  // O caso seguinte prova que um post CANCELADO nao sai no dreno. Sozinho, ele
  // nao distingue "o cancelamento funcionou" de "este harness nao publica
  // nada" — que e a forma classica de um instrumento passar sem medir. Este
  // caso fixa o outro lado: um item pendente e vencido SAI, pela Meta falsa,
  // com o token da conta certa.
  //
  // A HORA VENCIDA VEM DO RELOGIO DO BANCO (`now() + make_interval(...)` em
  // `semear`), e nao do da maquina: os dois estao a ~50 segundos de distancia
  // aqui, e a condicao do dreno (`not_before <= now()`) e julgada pelo do
  // banco. E a mesma licao que `drainQueue` ja documenta.
  // =========================================================================
  test("o controle positivo: um item pendente e vencido SAI no dreno", async () => {
    const id = await semear({ conta: CONTA_A, emSegundos: -30 });

    await comoNumaRequisicao("/publicar", () => dreno.drainQueue());

    expect((await lerItem(id)).status).toBe("sent");
    expect(meta.publicacoes.at(-1)).toEqual({ igUserId: CONTA_A, token: TOKEN_A });
  });

  // =========================================================================
  // O CASO CENTRAL DO CANCELAR, e o PLANTIO 4 mora aqui: o item está `pending`
  // e a hora dele JÁ CHEGOU, ou seja o dreno o levaria na próxima passada.
  // Cancelar tem de tirá-lo de circulação, e o dreno seguinte não pode publicar
  // nada — que é a única prova que interessa a quem clicou.
  // =========================================================================
  test("cancelar um item pendente funciona, e ele NÃO sai no dreno seguinte", async () => {
    const id = await semear({ conta: CONTA_A, emSegundos: -30 });
    const containersAntes = meta.containers.length;

    const d = await desfechoDe(acoes.cancelarPublicacao, pedidoDeCancelar(id));

    // A AÇÃO LANÇOU. Sem esta linha, o plantio do `redirect` movido para dentro
    // de um `try/catch` continuaria verde: uma ação que volta calada é
    // indistinguível de uma que concluiu.
    expect(d.digest ?? "").toMatch(/^NEXT_REDIRECT/);
    const aviso = avisoDaUrlDeVolta(d.url);
    expect(aviso.tom).toBe("ok");
    expect(aviso.texto).toContain("Post cancelado");

    const antes = await lerItem(id);
    expect(antes.status).toBe("skipped");
    expect(antes.error).toBe("cancelado por voce");

    // E O DRENO SEGUINTE NÃO O PUBLICA. É aqui que "cancelado" deixa de ser uma
    // palavra na tela e vira um fato.
    await comoNumaRequisicao("/publicar", () => dreno.drainQueue());
    expect((await lerItem(id)).status).toBe("skipped");
    expect(meta.containers.length).toBe(containersAntes);
  });

  // =========================================================================
  // A CORRIDA COM O DRENO, e o PLANTIO 1 mora aqui.
  //
  // O item já foi reivindicado (`sending`). Tirar `status = 'pending'` do
  // `where` faria esta ação cancelar um post EM VOO — e responder "cancelado"
  // sobre um post que já está a caminho do perfil público.
  // =========================================================================
  test("cancelar um item já em voo NÃO o cancela, e a frase diz que ele saiu", async () => {
    const id = await semear({ conta: CONTA_A, status: "sending", emSegundos: -30 });

    const d = await desfechoDe(acoes.cancelarPublicacao, pedidoDeCancelar(id));

    expect(d.digest ?? "").toMatch(/^NEXT_REDIRECT/);
    const aviso = avisoDaUrlDeVolta(d.url);
    // O TOM É VERMELHO. A faixa é lida antes da frase, e um "tarde demais"
    // pintado de verde contaria a mentira central só pela cor.
    expect(aviso.tom).toBe("erro");
    // A FRASE DIZ QUE O POST SAIU, e não só que o cancelamento falhou: são
    // fatos diferentes, e o segundo sozinho manda tentar de novo.
    expect((aviso.texto ?? "").toLowerCase()).toMatch(/saiu|saindo|publicad/);

    // E O ITEM CONTINUA EM VOO — nada foi tocado.
    const depois = await lerItem(id);
    expect(depois.status).toBe("sending");
    expect(depois.error).toBe(null);
  });

  // =========================================================================
  // A CONTA VEM DO COOKIE, NUNCA DO FORMULÁRIO, e o PLANTIO 2 mora aqui.
  //
  // O item é de CONTA_B, que NÃO é a selecionada. Tirar `account_id` do `where`
  // faria esta ação cancelar o post de outra conta a partir de um
  // `<input type="hidden">` trocado à mão.
  // =========================================================================
  test("cancelar um item de OUTRA conta não faz nada, e não conta sobre a fila alheia", async () => {
    // O ITEM DE CONTA_B NASCE NO FUTURO, e isso e do instrumento e nao do
    // caso: com a hora vencida, o dreno de um teste seguinte publicaria o post
    // DELA — legitimamente, porque e a fila dela — e sujaria a leitura de
    // `meta.publicacoes` no ultimo caso deste arquivo.
    const id = await semear({ conta: CONTA_B, emSegundos: 3600 });

    const d = await desfechoDe(acoes.cancelarPublicacao, pedidoDeCancelar(id));

    expect(d.digest ?? "").toMatch(/^NEXT_REDIRECT/);
    const aviso = avisoDaUrlDeVolta(d.url);
    expect(aviso.tom).toBe("erro");
    // "NÃO ACHEI", e não "já saiu": a segunda consulta também filtra por
    // `account_id`, então a tela não afirma nada sobre o post de outra conta.
    expect(aviso.texto).toContain("Não achei este post agendado nesta conta");
    expect((aviso.texto ?? "").toLowerCase()).not.toMatch(/saiu|saindo/);

    // O ITEM DE CONTA_B CONTINUA INTEIRO.
    const depois = await lerItem(id);
    expect(depois.status).toBe("pending");
    expect(depois.error).toBe(null);
  });

  // =========================================================================
  // O `kind` É A TERCEIRA DEFESA, e o PLANTIO 3 mora aqui.
  //
  // O `id` de `queue` é `uuid` e a tabela é a MESMA para os onze tipos: sem
  // `kind = 'publicacao'` no `where`, um identificador trocado atingiria uma
  // MENSAGEM da fila — que sairia da fila com "cancelado por voce" sem ninguém
  // ter pedido nada disso.
  // =========================================================================
  test("cancelar um dm_manual pelo identificador não faz nada", async () => {
    const id = await semear({ conta: CONTA_A, kind: "dm_manual", emSegundos: 3600 });

    const d = await desfechoDe(acoes.cancelarPublicacao, pedidoDeCancelar(id));

    expect(d.digest ?? "").toMatch(/^NEXT_REDIRECT/);
    const aviso = avisoDaUrlDeVolta(d.url);
    expect(aviso.tom).toBe("erro");
    expect(aviso.texto).toContain("Não achei este post agendado nesta conta");

    // A MENSAGEM CONTINUA NA FILA, e vai sair como sempre.
    const depois = await lerItem(id);
    expect(depois.status).toBe("pending");
    expect(depois.error).toBe(null);
  });

  // =========================================================================
  // A MENTIRA ESPELHADA, e ela passava pelos CINCO portões até 09/09/2026.
  //
  // `existeNaConta` perguntava só "existe?", então TODO "zero linhas com o item
  // existindo" virava `tarde_demais` — e a frase de `tarde_demais` afirma que o
  // post está no perfil público e que só o aplicativo do Instagram apaga.
  //
  // O CAMINHO É UM CLIQUE, e não um caso de laboratório: o dono deixa a lista
  // aberta em duas abas (ou volta com o botão do navegador), cancela na aba 1 e
  // clica em cancelar na aba 2. O painel respondia que o post dele estava no
  // ar — sobre um post que ele mesmo acabara de cancelar.
  //
  // Estes quatro casos (dois status × duas ações) exigem o oposto: a frase NÃO
  // pode conter "saiu" nem "saindo".
  // =========================================================================
  for (const [statusSemeado, comoChegouAli] of [
    ["skipped", "o proprio dono cancelou, talvez na outra aba"],
    ["failed", "a Meta recusou o post"],
  ] as const) {
    test(`cancelar de novo um item ${statusSemeado} (${comoChegouAli}) NAO diz que ele saiu`, async () => {
      const id = await semear({ conta: CONTA_A, status: statusSemeado, emSegundos: -30 });

      const d = await desfechoDe(acoes.cancelarPublicacao, pedidoDeCancelar(id));

      expect(d.digest ?? "").toMatch(/^NEXT_REDIRECT/);
      const aviso = avisoDaUrlDeVolta(d.url);
      expect(aviso.tom).toBe("erro");
      // A FRASE NÃO PODE AFIRMAR O PERFIL PÚBLICO. Este item nunca saiu.
      expect((aviso.texto ?? "").toLowerCase()).not.toMatch(/saiu|saindo/);
      expect(aviso.texto).toContain("Não achei este post agendado nesta conta");

      // E O ITEM CONTINUA COMO ESTAVA — nenhuma ação o tocou.
      expect((await lerItem(id)).status).toBe(statusSemeado);
    });

    test(`remarcar um item ${statusSemeado} NAO diz que ele saiu`, async () => {
      const id = await semear({ conta: CONTA_A, status: statusSemeado, emSegundos: -30 });
      const antes = await lerItem(id);
      const alvo = Math.floor((Date.now() + 4 * 24 * 3600 * 1000) / 60000) * 60000;

      const d = await desfechoDe(
        acoes.remarcarPublicacao,
        pedidoDeRemarcar(id, campoDeDataHora(alvo))
      );

      expect(d.digest ?? "").toMatch(/^NEXT_REDIRECT/);
      const aviso = avisoDaUrlDeVolta(d.url);
      expect(aviso.tom).toBe("erro");
      expect((aviso.texto ?? "").toLowerCase()).not.toMatch(/saiu|saindo/);
      expect(aviso.texto).toContain("Não achei este post agendado nesta conta");

      expect((await lerItem(id)).not_before.getTime()).toBe(antes.not_before.getTime());
    });
  }

  test("cancelar sem marcar a confirmação não cancela nada", async () => {
    const id = await semear({ conta: CONTA_A, emSegundos: 3600 });

    const d = await desfechoDe(acoes.cancelarPublicacao, pedidoDeCancelar(id, null));

    expect(d.digest ?? "").toMatch(/^NEXT_REDIRECT/);
    const aviso = avisoDaUrlDeVolta(d.url);
    expect(aviso.tom).toBe("erro");
    // A FRASE DIZ QUE NADA ACONTECEU. O pior desfecho aqui é a pessoa achar que
    // cancelou por ter clicado no botão.
    expect(aviso.texto).toContain("Nada foi cancelado");
    expect((await lerItem(id)).status).toBe("pending");
  });

  test("um identificador que não é uuid vira 'não achei', e não uma tela de erro", async () => {
    // Sem `identificadorDaFila`, este texto iria cru para uma coluna `uuid` e o
    // POSTGRES é quem recusaria — com uma exceção subindo pela ação.
    const d = await desfechoDe(acoes.cancelarPublicacao, pedidoDeCancelar("nao-sou-uuid"));
    expect(d.digest ?? "").toMatch(/^NEXT_REDIRECT/);
    expect(avisoDaUrlDeVolta(d.url).texto).toContain("Não achei este post agendado");
  });

  // =========================================================================
  // REMARCAR
  // =========================================================================

  // =========================================================================
  // "O ITEM SAI NA HORA NOVA" É MEDIDO PELA METADE QUE ESTA MÁQUINA CONSEGUE
  // MEDIR, e a outra metade está NOMEADA em vez de fingida.
  //
  // O plano pedia um caso de ponta a ponta: remarcar e ver o post sair na hora
  // nova. Ele NÃO é alcançável aqui, e a razão foi medida, não suposta: o
  // relógio desta máquina está ~49,8 s À FRENTE do banco (o mesmo desvio que
  // `drainQueue` já documenta, lá em 53,9 s). As duas barreiras julgam por
  // relógios diferentes:
  //
  //   `momentoDaPublicacao` recusa o que estiver mais de 60 s no passado — pelo
  //      relógio da APLICAÇÃO;
  //   o dreno reivindica o que tiver `not_before <= now()` — pelo relógio do
  //      BANCO, ~50 s atrás.
  //
  // A janela em que um `datetime-local` satisfaz as duas tem ~10 segundos, e
  // uma borda de minuto raramente cai dentro dela. Um caso escrito assim
  // passaria ou falharia pelo RELÓGIO, e não pelo código — que é pior do que
  // não existir. Em produção o desvio é de milissegundos (Vercel e banco no
  // mesmo lado), então o caminho de ponta a ponta é real lá e não aqui.
  //
  // O QUE SOBRA É PROVÁVEL, E É PROVADO: a hora nova é gravada EXATAMENTE, e o
  // dreno OBEDECE a ela — não publica antes dela. Com o controle positivo lá em
  // cima (um item vencido sai), a corrente fica fechada nos dois sentidos.
  // =========================================================================
  test("remarcar troca a hora do item, e o dreno obedece a hora NOVA", async () => {
    // Ele nasce marcado para daqui a um mês.
    const id = await semear({ conta: CONTA_A, emSegundos: 30 * 24 * 3600 });
    const alvo = Math.floor((Date.now() + 3 * 24 * 3600 * 1000) / 60000) * 60000;
    const containersAntes = meta.containers.length;

    const d = await desfechoDe(
      acoes.remarcarPublicacao,
      pedidoDeRemarcar(id, campoDeDataHora(alvo))
    );

    expect(d.digest ?? "").toMatch(/^NEXT_REDIRECT/);
    const aviso = avisoDaUrlDeVolta(d.url);
    expect(aviso.tom).toBe("ok");
    expect(aviso.texto).toContain("Post remarcado");

    // A HORA NOVA ESTÁ GRAVADA, ao minuto — e não "por volta de".
    const depois = await lerItem(id);
    expect(depois.not_before.getTime()).toBe(alvo);
    expect(depois.status).toBe("pending");

    // E O DRENO NÃO O PUBLICA ANTES DELA. O item continua na fila, e nenhum
    // contêiner nasceu deste pedido.
    await comoNumaRequisicao("/publicar", () => dreno.drainQueue());
    expect((await lerItem(id)).status).toBe("pending");
    expect(meta.containers.length).toBe(containersAntes);
  });

  // =========================================================================
  // O MINUTO CORRENTE (achado 99, spec da hora marcada).
  //
  // A tolerância de `momentoDaPublicacao` aceita até 60 s no passado, e o
  // remarcar para o minuto corrente gravava uma hora já vencida sem drenar e
  // sem tique (`atrasoDoTiqueDoRemarcar` não armava até 15 s). O post ficava
  // parado até a próxima drenagem de outra coisa. Agora o banco diz que já
  // vale, e o remarcar drena, como o compor.
  // =========================================================================
  test("remarcar para o minuto corrente sai no dreno, como o compor", async () => {
    const id = await semear({ conta: CONTA_A, emSegundos: 3600 });
    const minuto = Math.floor(Date.now() / 60000) * 60000;

    const d = await desfechoDe(acoes.remarcarPublicacao, pedidoDeRemarcar(id, campoDeDataHora(minuto)));

    expect(d.digest ?? "").toMatch(/^NEXT_REDIRECT/);
    expect(avisoDaUrlDeVolta(d.url).tom).toBe("ok");
    const item = await lerItem(id);
    expect(item.status).toBe("sent");
    // A HORA GRAVADA É A DO BANCO, e não o minuto que já passou: o `greatest` do
    // remarcar é o mesmo de `enqueuePublicacao`.
    expect(item.not_before.getTime()).toBeGreaterThan(minuto);
    expect(meta.publicacoes.at(-1)).toEqual({ igUserId: CONTA_A, token: TOKEN_A });
  });

  // =========================================================================
  // O FUSO, E O QUE A TELA DE VERDADE MANDA.
  //
  // Nenhum portão media isto até 09/09/2026: o único caso que exercitava o fuso
  // do remarcar (`pedidoDeRemarcar`) põe `fuso: "0"`, e a tela NÃO produzia esse
  // formulário — ela é 100% servidor e não tinha campo `fuso` nenhum. O padrão
  // de `fusoDoCampo` (180, Brasília) é que salvava a hora, e só no Brasil.
  //
  // Estes dois casos prendem os DOIS lados, e é o par que importa: um que manda
  // o campo (UTC) e um que não manda (o padrão). Ler `0` sempre quebra o
  // segundo; ler `180` sempre quebra o primeiro.
  // =========================================================================
  test("remarcar SEM o campo fuso cai no padrão de Brasília, e não em UTC", async () => {
    const id = await semear({ conta: CONTA_A, emSegundos: 30 * 24 * 3600 });
    // UM DIA À FRENTE, às 14:00 na cabeça de quem digitou. Em Brasília isso é
    // 17:00Z; lido como UTC seria 14:00Z — três horas antes do que ela marcou.
    const diaSeguinte = new Date(Date.now() + 24 * 3600 * 1000).toISOString().slice(0, 10);

    const d = await desfechoDe(
      acoes.remarcarPublicacao,
      pedidoDeRemarcarSemFuso(id, `${diaSeguinte}T14:00`)
    );

    expect(avisoDaUrlDeVolta(d.url).tom).toBe("ok");
    expect((await lerItem(id)).not_before.toISOString()).toBe(`${diaSeguinte}T17:00:00.000Z`);
  });

  test("remarcar COM o campo fuso usa o do navegador, e não o padrão", async () => {
    const id = await semear({ conta: CONTA_A, emSegundos: 30 * 24 * 3600 });
    const diaSeguinte = new Date(Date.now() + 24 * 3600 * 1000).toISOString().slice(0, 10);
    // `fuso: "0"` é UTC — o que um navegador em Londres mandaria. A hora
    // gravada tem de ser a do campo, sem as três horas de Brasília somadas.
    const form = new FormData();
    form.set("id", id);
    form.set("data_hora", `${diaSeguinte}T14:00`);
    form.set("fuso", "0");

    const d = await desfechoDe(acoes.remarcarPublicacao, form);

    expect(avisoDaUrlDeVolta(d.url).tom).toBe("ok");
    expect((await lerItem(id)).not_before.toISOString()).toBe(`${diaSeguinte}T14:00:00.000Z`);
  });

  test("remarcar para o passado é recusado, com a frase que já existe", async () => {
    const id = await semear({ conta: CONTA_A, emSegundos: 3600 });
    const antes = await lerItem(id);

    const d = await desfechoDe(
      acoes.remarcarPublicacao,
      pedidoDeRemarcar(id, "2020-01-01T10:00")
    );

    expect(d.digest ?? "").toMatch(/^NEXT_REDIRECT/);
    const aviso = avisoDaUrlDeVolta(d.url);
    expect(aviso.tom).toBe("erro");
    // A MESMA FRASE DA TELA DE COMPOR, palavra por palavra: uma segunda redação
    // faria quem lê achar que apareceu um problema novo.
    expect(aviso.texto).toBe(
      "A hora escolhida já passou. Escolha um horário à frente — publicar agora é a outra opção, e ela é a que não dá para desfazer."
    );
    // E A HORA NÃO SE MEXEU.
    expect((await lerItem(id)).not_before.getTime()).toBe(antes.not_before.getTime());
  });

  test("remarcar uma data que não existe é recusado, e não transborda para março", async () => {
    const id = await semear({ conta: CONTA_A, emSegundos: 3600 });
    const antes = await lerItem(id);

    const d = await desfechoDe(acoes.remarcarPublicacao, pedidoDeRemarcar(id, "2027-02-30T10:00"));

    expect(avisoDaUrlDeVolta(d.url).texto).toBe(
      "A data e a hora escolhidas não formam um dia que existe. Confira e tente de novo."
    );
    expect((await lerItem(id)).not_before.getTime()).toBe(antes.not_before.getTime());
  });

  // O REMARCAR TEM AS MESMAS TRÊS DEFESAS, e elas não são as do cancelar: são
  // outro `update`, no mesmo arquivo, e apagar uma condição de um não apaga a do
  // outro. Estes dois casos são o par mínimo que prende as duas mais caras.
  test("remarcar um item de OUTRA conta não faz nada", async () => {
    const id = await semear({ conta: CONTA_B, emSegundos: 3600 });
    const antes = await lerItem(id);
    const alvo = Math.floor((Date.now() + 5 * 24 * 3600 * 1000) / 60000) * 60000;

    const d = await desfechoDe(acoes.remarcarPublicacao, pedidoDeRemarcar(id, campoDeDataHora(alvo)));

    expect(avisoDaUrlDeVolta(d.url).tom).toBe("erro");
    expect((await lerItem(id)).not_before.getTime()).toBe(antes.not_before.getTime());
  });

  test("remarcar um item já em voo NÃO o remarca, e a frase diz que ele saiu", async () => {
    const id = await semear({ conta: CONTA_A, status: "sending", emSegundos: -30 });
    const antes = await lerItem(id);
    const alvo = Math.floor((Date.now() + 5 * 24 * 3600 * 1000) / 60000) * 60000;

    const d = await desfechoDe(acoes.remarcarPublicacao, pedidoDeRemarcar(id, campoDeDataHora(alvo)));

    const aviso = avisoDaUrlDeVolta(d.url);
    expect(aviso.tom).toBe("erro");
    expect((aviso.texto ?? "").toLowerCase()).toMatch(/saiu|saindo|publicad/);
    expect((await lerItem(id)).not_before.getTime()).toBe(antes.not_before.getTime());
  });

  // =========================================================================
  // A MIDIA DO POST CANCELADO SAI DO BUCKET.
  //
  // `limparOBucket` (lib/queue-drain.ts) so era chamada no ramo de sucesso da
  // publicacao, e o comentario dela explica por que: item `failed` mantem o
  // arquivo, porque quem for tentar de novo precisa da midia. ITEM CANCELADO NAO
  // VAI SER TENTADO DE NOVO — o arquivo ficava no bucket para sempre. O proprio
  // codigo precificava isso: "um reels sao 200 MB", e a conta do Supabase e em
  // tres meses.
  //
  // OS DOIS CONTROLES NEGATIVOS SAO O QUE IMPORTA AQUI, e nao o positivo:
  // apagar a midia de um post que a Meta esta BAIXANDO neste instante quebraria
  // a publicacao, do jeito dificil de ler que aquele cabecalho descreve.
  // =========================================================================
  test("cancelar apaga a mídia do bucket: item cancelado não vai ser tentado de novo", async () => {
    const id = await semear({ conta: CONTA_A, emSegundos: 3600 });
    const caminho = ultimoCaminhoSemeado(CONTA_A);
    bucket.apagados = [];

    const d = await desfechoDe(acoes.cancelarPublicacao, pedidoDeCancelar(id));

    expect(avisoDaUrlDeVolta(d.url).texto).toContain("Post cancelado");
    expect(bucket.apagados).toEqual([caminho]);
  });

  test("cancelar um item JÁ EM VOO não apaga mídia nenhuma", async () => {
    // A META ESTÁ BAIXANDO O ARQUIVO NESTE INSTANTE. Apagar aqui quebraria a
    // publicação, e quebraria de um jeito difícil de ler: a Meta responderia
    // erro de mídia inacessível para um arquivo que existia quando o contêiner
    // nasceu. O `update` afeta zero linhas, e é essa a defesa.
    const id = await semear({ conta: CONTA_A, status: "sending", emSegundos: -30 });
    bucket.apagados = [];

    await desfechoDe(acoes.cancelarPublicacao, pedidoDeCancelar(id));

    expect(bucket.apagados).toEqual([]);
    expect((await lerItem(id)).status).toBe("sending");
  });

  test("cancelar o post de OUTRA conta não apaga arquivo nenhum", async () => {
    const id = await semear({ conta: CONTA_B, emSegundos: 3600 });
    bucket.apagados = [];

    await desfechoDe(acoes.cancelarPublicacao, pedidoDeCancelar(id));

    expect(bucket.apagados).toEqual([]);
  });

  test("remarcar NÃO apaga mídia: o post ainda vai sair", async () => {
    const id = await semear({ conta: CONTA_A, emSegundos: 3600 });
    bucket.apagados = [];
    const alvo = Math.floor((Date.now() + 6 * 24 * 3600 * 1000) / 60000) * 60000;

    const d = await desfechoDe(acoes.remarcarPublicacao, pedidoDeRemarcar(id, campoDeDataHora(alvo)));

    expect(avisoDaUrlDeVolta(d.url).texto).toContain("Post remarcado");
    expect(bucket.apagados).toEqual([]);
  });

  // =========================================================================
  // A TELA, E OS DOIS PLANTIOS QUE SOBREVIVIAM AOS CINCO PORTOES
  //
  // A revisao de 09/09/2026 plantou onze defeitos nesta entrega. Oito morreram.
  // TRES SOBREVIVERAM a lint, typecheck, suite pura, integracao e varredura, e
  // os tres eram a MESMA costura: consulta -> tela. Nenhum passa pelas acoes, que
  // eram a unica coisa que a integracao alcancava.
  //
  //   plantio 7  — tirar `account_id` da consulta da LISTA (`page.tsx`): a tela
  //                passa a mostrar o post agendado de OUTRA conta, com o botao
  //                de cancelar do lado. A acao recusaria o cancelamento (o
  //                `where` dela esta certo), mas a tela ja teria contado sobre a
  //                fila alheia — que e justamente o que `statusNaConta` toma o
  //                cuidado de nao fazer.
  //   plantio 11 — Envios voltar a mostrar `sent_at ?? created_at` na linha.
  //
  // O INSTRUMENTO E O COMPONENTE DE VERDADE. Estes casos CHAMAM a funcao da
  // pagina dentro de um contexto de requisicao e leem a arvore que ela devolve.
  // Nao ha DOM, nao ha renderizador: uma arvore de elementos React ja carrega
  // todo o texto e todo `value` dos campos, que e tudo o que se precisa exigir
  // aqui. Foi assim que os plantios foram medidos.
  //
  // A LEITURA E `textoDaArvore` (./texto-da-arvore.ts), E NAO `JSON.stringify` —
  // desde 10/09/2026. Ate essa data era `JSON.stringify`, e ele PASSAVA AQUI POR
  // SORTE: ele estoura com "Converting circular structure to JSON" em qualquer
  // tela que desenhe um `<Link>` de `next/link`, e o unico `<Link>` desta tela
  // mora no ESTADO VAZIO — que nenhum caso deste arquivo alcanca, porque todos
  // semeiam um item pendente. O primeiro caso de estado vazio escrito aqui
  // receberia um rastro de pilha sobre `next/link` no lugar de um vermelho sobre
  // o proprio teste. Ver o cabecalho daquele arquivo para a medicao.
  // =========================================================================

  /** A arvore que a tela dos agendados devolve, em texto. */
  async function arvoreDosAgendados(): Promise<string> {
    const { valor } = await comoNumaRequisicaoComSessao("/publicar", async () =>
      textoDaArvore(await telaDosAgendados.default({ searchParams: Promise.resolve({}) }))
    );
    return valor;
  }

  /**
   * A arvore da tela de DETALHE de uma publicacao.
   *
   * ELA EXISTE DESDE 11/09/2026, quando a lista de agendados virou CALENDARIO a
   * pedido do dono. Num quadrado de dia nao cabe um formulario de remarcar com
   * campo de data mais a caixa de confirmacao do cancelamento, entao as acoes
   * mudaram de endereco: o clique no post leva para ca.
   *
   * O QUE NAO MUDOU sao as ACOES (`cancelarPublicacao`, `remarcarPublicacao`):
   * nenhuma linha delas foi tocada, e os casos que medem recusa de item alheio,
   * de item em voo e de item que nao e publicacao continuam passando por
   * `comoNumaRequisicao` direto na acao, sem tela nenhuma no meio.
   */
  async function arvoreDoDetalhe(id: string): Promise<string> {
    const { valor } = await comoNumaRequisicaoComSessao(`/publicar/post/${id}`, async () =>
      textoDaArvore(
        await telaDoDetalhe.default({
          params: Promise.resolve({ id }),
          searchParams: Promise.resolve({}),
        })
      )
    );
    return valor;
  }

  /** A arvore que a tela de Envios devolve, em texto. */
  async function arvoreDeEnvios(): Promise<string> {
    const { valor } = await comoNumaRequisicaoComSessao("/eventos", async () =>
      textoDaArvore(await telaDeEnvios.default({ searchParams: Promise.resolve({}) }))
    );
    return valor;
  }

  test("a lista mostra so a conta selecionada — e o item de CONTA_B nao aparece", async () => {
    // A LIMPEZA PASSOU A SER NECESSARIA EM 11/09/2026, e o motivo e o
    // calendario. Enquanto isto era uma LISTA, os restos dos casos anteriores
    // apenas apareciam junto e nao atrapalhavam nada. Na GRADE, cada quadrado
    // mostra no maximo `MAX_POR_DIA_NO_MES` e o resto vira "+N" — e os restos
    // empilhados no quadrado de hoje escondiam justamente o item que este caso
    // mede. O corte estava CERTO (ele ate declara quantos escondeu); o que
    // estava errado era o caso contar com uma fila que ele nao controlava.
    await banco.db().sql().query(`delete from queue where account_id = any($1)`, [
      [CONTA_A, CONTA_B],
    ]);
    const meu = await semear({ conta: CONTA_A, emSegundos: 4 * 3600 });
    const alheio = await semear({ conta: CONTA_B, emSegundos: 4 * 3600 });
    // OS DOIS VIZINHOS QUE A CONSULTA TAMBEM RECUSA, e eles nao sao enfeite: o
    // `where` tem TRES condicoes, e um caso que so mede a conta deixa as outras
    // duas sem rede pela segunda vez.
    const mensagem = await semear({ conta: CONTA_A, kind: "dm_manual", emSegundos: 4 * 3600 });
    const jaEnviado = await semear({ conta: CONTA_A, status: "sent", emSegundos: -4 * 3600 });

    const arvore = await arvoreDosAgendados();

    expect(arvore).toContain(meu);
    expect(arvore).not.toContain(alheio);
    expect(arvore).not.toContain(mensagem);
    // O POST JA ENVIADO PASSOU A APARECER, e isso e MUDANCA DE INTENCAO e nao
    // regressao. Ate 11/09/2026 esta tela era uma lista do que ainda vai sair, e
    // um item `sent` nela seria promessa de futuro sobre coisa que ja esta no
    // perfil. Ela virou CALENDARIO, e o dono decidiu que a grade mostra o
    // agendado E o publicado: uma grade so com futuro fica quase toda vazia, e
    // quadrado vazio le como defeito da tela em vez de "nao ha post marcado".
    //
    // O QUE CONTINUA VALENDO — e e o que este caso sempre existiu para medir —
    // e o RECORTE DA CONTA e o do TIPO: item de outra conta e item que nao e
    // publicacao continuam fora, e as duas ausencias acima nao se afrouxaram.
    expect(arvore).toContain(jaEnviado);
  });

  // O BAIXAR PELO LINK (docs/specs/2026-11-27-baixar-pelo-link.md): o cabeçalho de Publicações leva à página nova,
  // num botão ao lado do "Criar post". O menu lateral não ganha item (a spec, e o achado 386).
  test("o cabeçalho de Publicações leva ao Baixar pelo link, ao lado do Criar post", async () => {
    const linhas = (await arvoreDosAgendados()).split("\n");
    expect(linhas).toContain("href=/publicar/baixar");
    expect(linhas).toContain("Baixar pelo link");
    expect(linhas).toContain("href=/publicar/novo");
    expect(linhas.indexOf("href=/publicar/baixar")).toBeLessThan(linhas.indexOf("href=/publicar/novo"));
  });

  // AS FRASES MUDARAM DE TELA, E NAO DE DONO. Ate 11/09/2026 elas apareciam na
  // linha da lista; com o calendario, o quadrado do dia mostra hora e forma, e a
  // frase inteira ("Sai em" / "Estava marcado para") mora no DETALHE, que e para
  // onde o clique leva. A garantia medida continua a mesma: a frase vem de
  // `fraseDaDataDaLinha` e nao de um `if` escrito no JSX, e as duas nunca
  // aparecem juntas.
  test("o detalhe promete a hora no futuro, e avisa do prazo no atrasado", async () => {
    await banco.db().sql().query(`delete from queue where account_id = $1`, [CONTA_A]);
    const daquiAPouco = await semear({ conta: CONTA_A, emSegundos: 4 * 3600 });

    // O CALENDARIO CONTINUA SENDO A PORTA: sem o link para o detalhe, a frase
    // estaria certa numa tela que ninguem alcanca.
    const calendario = await arvoreDosAgendados();
    expect(calendario).toContain(`/publicar/post/${daquiAPouco}`);

    const comFuturo = await arvoreDoDetalhe(daquiAPouco);
    expect(comFuturo).toContain("Sai em ");
    expect(comFuturo).not.toContain("Estava marcado para ");

    await banco.db().sql().query(`delete from queue where account_id = $1`, [CONTA_A]);
    const atrasado = await semear({ conta: CONTA_A, emSegundos: -4 * 3600 });

    const comAtraso = await arvoreDoDetalhe(atrasado);
    expect(comAtraso).toContain("Estava marcado para ");
    expect(comAtraso).not.toContain("Sai em ");
    // O AVISO DO ITEM ATRASADO, que tambem morava no JSX.
    expect(comAtraso).toContain("não dá mais para cancelar");
  });

  test("o formulário de remarcar leva o campo do fuso", async () => {
    await banco.db().sql().query(`delete from queue where account_id = $1`, [CONTA_A]);
    const id = await semear({ conta: CONTA_A, emSegundos: 4 * 3600 });

    // O FORMULARIO MUDOU DE TELA em 11/09/2026 (a lista virou calendario), e
    // este caso o seguiu. A garantia e a mesma: SEM ESTE CAMPO a tela volta a
    // acertar a hora por acidente — `fusoDoCampo` cai no padrao de Brasilia, e
    // o painel deixa de funcionar fora do Brasil.
    const arvore = await arvoreDoDetalhe(id);

    expect(arvore).toContain("name=fuso");
    // E OS DOIS FORMULARIOS INTEIROS CHEGARAM JUNTO, e nao so o campo: e o
    // `value` do `<input hidden>` de cada um que prende o item a acao.
    expect(arvore).toContain(`value=${id}`);
    expect(arvore).toContain("name=data_hora");
    expect(arvore).toContain("name=confirmo");
  });

  // =========================================================================
  // A LINHA DE ENVIOS, e o plantio 11.
  //
  // A tela mostrava `sent_at ?? created_at`. Para um item que ainda nao saiu,
  // isso e a data em que ele foi AGENDADO: um post marcado para o dia 20, criado
  // hoje, aparecia com a DATA DE HOJE — a informacao que mais importa num item
  // agendado era justamente a que nao estava na tela.
  // =========================================================================
  test("a linha de Envios mostra a hora em que o post VAI sair, e nao a da criação", async () => {
    await banco.db().sql().query(`delete from queue where account_id = $1`, [CONTA_A]);
    const id = await semear({ conta: CONTA_A, emSegundos: 20 * 24 * 3600 });
    const linha = (await banco
      .db()
      .sql()
      .query(`select not_before, created_at from queue where id = $1`, [id])) as {
      not_before: Date;
      created_at: Date;
    }[];

    const arvore = await arvoreDeEnvios();

    expect(arvore).toContain(formato.fmtDate(linha[0].not_before));
    expect(arvore).not.toContain(formato.fmtDate(linha[0].created_at));
    // E A FRASE E A MESMA DA OUTRA TELA. Ate 09/09/2026 esta dizia "sai em" e a
    // dos agendados dizia "Sai em" — duas telas escolhendo palavras diferentes
    // para o mesmo fato, cada uma dentro do proprio JSX.
    expect(arvore).toContain("Sai em ");
  });

  // =========================================================================
  // "VER NO INSTAGRAM" — o link existe sem coluna nova, e o custo é MEDIDO AQUI.
  //
  // A PENDÊNCIA de 11/09/2026 dizia: "o permalink do post não é guardado, só o
  // `media_id` — então não dá para oferecer 'ver no Instagram'". A primeira
  // metade é verdade e continua sendo; a conclusão não era. O `media_id` já é
  // gravado pelo dreno desde 03/09/2026, e `getMediaById` (lib/ig.ts) já pede
  // `permalink` no `fields`. O que faltava era a tela LER as duas pontas.
  //
  // ESTES CASOS MEDEM O CUSTO CONTANDO REQUISIÇÃO, e não cronometrando: o
  // relógio de uma suíte contra um servidor de loopback não diz nada sobre a
  // Meta de verdade, mas o NÚMERO de idas à rede é o mesmo aqui e em produção.
  // Os milissegundos estão medidos no cabeçalho de `lib/media-lookup.ts`.
  // =========================================================================
  test("o post que saiu oferece o link, e custa no máximo DUAS leituras", async () => {
    await banco.db().sql().query(`delete from queue where account_id = $1`, [CONTA_A]);
    meta.leiturasDeMidia = [];
    const ID_NO_INSTAGRAM = "17900000000000123";
    const id = await semear({
      conta: CONTA_A,
      status: "sent",
      emSegundos: -2 * 3600,
      mediaId: ID_NO_INSTAGRAM,
    });

    const arvore = await arvoreDoDetalhe(id);

    // O LINK ESTÁ NA TELA. `textoDaArvore` imprime prop de valor simples, então
    // o `href` da âncora aparece no texto — é por isso que esta asserção
    // enxerga o endereço, e não só a frase do rótulo.
    expect(arvore).toContain(PERMALINK_DO_POST);
    expect(arvore).toContain("Ver no Instagram");

    // O CUSTO, MEDIDO: a listagem dos 40 (que quatro telas já aquecem e que em
    // produção passa por `unstable_cache` de 120 s) mais UMA busca avulsa pelo
    // id (cacheada 6 h). Duas idas no caminho FRIO, e este caso força o frio
    // porque a listagem falsa volta vazia.
    //
    // SOB O VITEST O CACHE NÃO GUARDA NADA — está medido e escrito em
    // `lib/media-lookup.ts`. Ou seja: este número é o do caminho frio a cada
    // render, e em produção ele é MENOR, nunca maior.
    expect(meta.leiturasDeMidia).toEqual(["lista", ID_NO_INSTAGRAM]);
  });

  // O PORTÃO É O QUE IMPEDE A TELA MAIS ABERTA DE PAGAR PELA MAIS RARA. O
  // detalhe de um post AGENDADO é o que se abre para remarcar ou cancelar, e ele
  // não tem post no Instagram para ver — se a tela fosse à rede assim mesmo,
  // toda visita a um agendado custaria duas idas à Meta por nada.
  test("o post agendado não oferece link e NÃO vai à rede", async () => {
    await banco.db().sql().query(`delete from queue where account_id = $1`, [CONTA_A]);
    meta.leiturasDeMidia = [];
    const id = await semear({ conta: CONTA_A, emSegundos: 4 * 3600 });

    const arvore = await arvoreDoDetalhe(id);

    expect(arvore).not.toContain("Ver no Instagram");
    expect(arvore).not.toContain(PERMALINK_DO_POST);
    // A PROVA DE QUE O PORTÃO É O QUE SEGURA, e não a rede ter falhado: zero
    // requisição. Um caso que só olhasse a ausência do texto ficaria verde
    // também se a tela tivesse ido à Meta e voltado sem nada.
    expect(meta.leiturasDeMidia).toEqual([]);
  });

  // `sent` SEM `media_id` É CASO REAL, e não defesa teórica: quando o contêiner
  // responde `PUBLISHED` numa segunda passada, o dreno NÃO republica — é a
  // defesa contra post em dobro — e por isso não colhe id nenhum.
  test("o post que saiu sem media_id cala, em vez de montar link quebrado", async () => {
    await banco.db().sql().query(`delete from queue where account_id = $1`, [CONTA_A]);
    meta.leiturasDeMidia = [];
    const id = await semear({ conta: CONTA_A, status: "sent", emSegundos: -2 * 3600 });

    const arvore = await arvoreDoDetalhe(id);

    expect(arvore).not.toContain("Ver no Instagram");
    expect(meta.leiturasDeMidia).toEqual([]);
    // A TELA CONTINUA INTEIRA: sem o link, o que ela sempre disse sobre a mídia
    // apagada segue lá. Sem isto, um "conserto" que derrubasse a seção passaria.
    expect(arvore).toContain("Este post já saiu");
  });

  test("a Meta falsa não viu nenhum caminho que este arquivo não conheça", () => {
    expect(meta.desconhecidos).toEqual([]);
    // E NUNCA O TOKEN DE CONTA_B: nenhuma ação desta rodada a selecionou.
    expect(JSON.stringify(meta.publicacoes)).not.toContain(TOKEN_B);
  });
});
