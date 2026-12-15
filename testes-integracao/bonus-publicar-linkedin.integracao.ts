// O LINKEDIN NO CARROSSEL DO GERADOR CONTRA O BANCO E UM BUCKET FALSO
// (docs/specs/2026-12-14-linkedin-no-carrossel-do-gerador.md).
//
// A FORMA É A DE `bonus-publicar-processo.integracao.ts`: o bucket é um servidor HTTP nesta máquina, as três variáveis
// do Supabase apontam para ele, e o `beforeAll` recusa rodar se a `SUPABASE_URL` não for loopback. **Nada sobe para o
// Supabase de verdade, e nada é publicado no Instagram nem no LinkedIn**: as duas linhas ficam na fila do banco de
// teste, o dreno é um falso que só anota a chamada, e o tique da linha do LinkedIn também.
//
// O que este arquivo prende é a COSTURA das duas redes no publicar do gerador: a caixinha conferida de novo no
// servidor; a ordem entre as cópias, a reserva, a linha do LinkedIn, o id guardado no carrossel e a linha do
// Instagram; e o que sobra no banco e no bucket em cada falha. A conta, a pessoa e os textos são inventados.
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { TextoDeCarrossel, TextoDePost } from "@/lib/bonus/carrossel-texto";
import { bancoDescartavel } from "./harness";

type ModuloProcesso = typeof import("@/lib/bonus/publicar-processo");
type ModuloRepo = typeof import("@/lib/bonus/carrossel-repositorio");
type ModuloRegras = typeof import("@/lib/bonus/publicar-regras");
type ModuloSlides = typeof import("@/lib/bonus/arte-slides");
type ModuloApagar = typeof import("@/lib/bonus/apagar-carrossel");
type ModuloFilaDoLinkedin = typeof import("@/lib/linkedin-fila");
type ContaDoCabecalho = import("@/lib/bonus/arte-conta").ContaDoCabecalho;
type Resultado = Awaited<ReturnType<ModuloProcesso["publicarNaFila"]>>;

const banco = bancoDescartavel();
const q = (texto: string, params: unknown[] = []) => banco.db().sql().query(texto, params) as Promise<Record<string, unknown>[]>;

const CONTA = "17841400000000001";
const CHAVE_DO_BUCKET_FALSO = "chave-de-servico-inventada-para-o-teste";
const BUCKET = "MetodoChatDeTeste";
const DECLARADO = { nome: "slide.jpg", mime: "image/jpeg", bytes: 1000, largura: 1080, altura: 1350 };
const MB = 1024 * 1024;

const slide = (i: number) => ({
  titulo: `Passo ${i} do atendimento`,
  texto: `Texto do passo ${i}, com mais de trinta caracteres para caber no slide.`,
});
// O CARROSSEL SEM PALAVRA-CHAVE: a chamada pede para salvar, e não para comentar.
const TEXTO: TextoDeCarrossel = {
  tipo: "carrossel",
  titulo: "Como responder rápido sem parecer robô",
  gancho: "Responder rápido não é responder igual para todo mundo.",
  slides: [slide(1), slide(2), slide(3)],
  chamada: "Salve este carrossel para usar no próximo atendimento.",
  legenda: "Cinco passos para responder rápido no WhatsApp sem perder o jeito de gente. Salve para consultar depois.",
};
const POST: TextoDePost = {
  tipo: "post",
  titulo: "Como responder rápido sem parecer robô",
  texto: "Responder rápido não é responder igual para todo mundo. Um passo muda o atendimento inteiro.",
  chamada: "Salve este post para usar no próximo atendimento.",
  legenda: TEXTO.legenda,
};
// 5 slides: o 1 (gancho) e o 5 (chamada) são "só texto"; o 2, o 3 e o 4 têm espaço de imagem.
const ARTE = { conta: CONTA, nome: "Dra. Ana Souza", arroba: "clinica.inventada", soTexto: [1, 5] };

/**
 * Um JPEG que o PDF do LinkedIn leva como está: o segmento SOF logo depois do começo, baseline (C0), 8 bits, 1080×1350
 * e três componentes, completado com zeros até o tamanho pedido (o molde de tests/bonus-publicar-bucket-linkedin.test.ts).
 * O byte 20 marca de onde a imagem veio, para achar cada cópia. O marcador C3 (sem perda) é o que o PDF não aceita.
 */
function jpeg(marca: number, o: { bytes?: number; marcador?: number } = {}): Uint8Array<ArrayBuffer> {
  const b = new Uint8Array(o.bytes ?? 64);
  b.set([0xff, 0xd8, 0xff, o.marcador ?? 0xc0, 0x00, 0x11, 8, 0x05, 0x46, 0x04, 0x38, 3]);
  b[20] = marca;
  return b;
}
/** A marca da imagem guardada no slide n é n; a da arte do Chat subida para o slide n é 100 + n. */
const marcaDaArte = (n: number) => 100 + n;

// O BUCKET FALSO: os objetos ficam num Map, e cada chamada fica anotada. `aoBaixar` roda uma vez, na primeira leitura
// pública seguinte: é a janela entre a conferência de fora e a reserva, enquanto as cópias do Instagram baixam.
const bucket = {
  objetos: new Map<string, Uint8Array>(),
  chamadas: [] as string[],
  recusarLeitura: new Set<string>(),
  aoBaixar: null as null | (() => Promise<void>),
};
let servidor: Server;
let processo: ModuloProcesso;
let repo: ModuloRepo;
let regras: ModuloRegras;
let slides: ModuloSlides;
let apagar: ModuloApagar;
let filaDoLinkedin: ModuloFilaDoLinkedin;
let contas: ContaDoCabecalho[];
let ordem: string[];
const drenar = async (o: { inicioDaFuncaoMs: number; doClique: boolean }) => {
  ordem.push(`dreno doClique=${o.doClique}`);
};
const armarOTique = async (id: string) => {
  ordem.push(`tique ${id}`);
};

beforeAll(async () => {
  servidor = createServer(async (req, res) => {
    const u = new URL(req.url ?? "/", "http://127.0.0.1");
    const corpo: Buffer[] = [];
    for await (const parte of req) corpo.push(parte as Buffer);
    const responder = (status: number, json: unknown) => {
      res.writeHead(status, { "content-type": "application/json" });
      res.end(JSON.stringify(json));
    };
    const depois = (prefixo: string) => decodeURIComponent(u.pathname.slice(prefixo.length));
    const comChave = () => req.headers["apikey"] === CHAVE_DO_BUCKET_FALSO;

    if (req.method === "GET" && u.pathname === `/storage/v1/bucket/${BUCKET}`) {
      if (!comChave()) return responder(401, { message: "sem apikey" });
      return responder(200, { file_size_limit: 52428800 });
    }
    const assinar = `/storage/v1/object/upload/sign/${BUCKET}/`;
    if (req.method === "POST" && u.pathname.startsWith(assinar)) {
      if (!comChave()) return responder(401, { message: "sem apikey" });
      const caminho = depois(assinar);
      bucket.chamadas.push(`assinou ${caminho}`);
      return responder(200, { url: `/object/upload/sign/${BUCKET}/${caminho}?token=tk`, token: "tk" });
    }
    if (req.method === "PUT" && u.pathname.startsWith(assinar)) {
      if (u.searchParams.get("token") !== "tk") return responder(400, { message: "sem token" });
      const caminho = depois(assinar);
      bucket.chamadas.push(`subiu ${caminho}`);
      bucket.objetos.set(caminho, new Uint8Array(Buffer.concat(corpo)));
      return responder(200, { Key: caminho });
    }
    const publico = `/storage/v1/object/public/${BUCKET}/`;
    if (req.method === "GET" && u.pathname.startsWith(publico)) {
      const caminho = depois(publico);
      bucket.chamadas.push(`baixou ${caminho}`);
      const antes = bucket.aoBaixar;
      bucket.aoBaixar = null;
      if (antes) await antes();
      const objeto = bucket.objetos.get(caminho);
      if (!objeto || bucket.recusarLeitura.has(caminho)) return responder(400, { message: "Object not found" });
      res.writeHead(200, { "content-type": "image/jpeg" });
      return res.end(Buffer.from(objeto));
    }
    const objeto = `/storage/v1/object/${BUCKET}/`;
    if (req.method === "DELETE" && u.pathname.startsWith(objeto)) {
      if (!comChave()) return responder(401, { message: "sem apikey" });
      const caminho = depois(objeto);
      bucket.chamadas.push(`apagou ${caminho}`);
      return bucket.objetos.delete(caminho) ? responder(200, {}) : responder(400, { message: "Object not found" });
    }
    responder(404, { message: `o bucket falso nao conhece ${req.method} ${u.pathname}` });
  });
  await new Promise<void>((pronto) => servidor.listen(0, "127.0.0.1", pronto));
  process.env.SUPABASE_URL = `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`;
  process.env.SUPABASE_SERVICE_ROLE_KEY = CHAVE_DO_BUCKET_FALSO;
  process.env.SUPABASE_BUCKET = BUCKET;
  // Sem token, `scheduleTick` não sai da máquina: o agendado fica na fila do banco de teste.
  delete process.env.QSTASH_TOKEN;
  if (!/^http:\/\/127\.0\.0\.1:\d+$/.test(process.env.SUPABASE_URL ?? "")) {
    throw new Error("RECUSADO: a SUPABASE_URL desta rodada nao e loopback. Sem isso, este teste escreveria no bucket de verdade.");
  }

  processo = await import("@/lib/bonus/publicar-processo");
  repo = await import("@/lib/bonus/carrossel-repositorio");
  regras = await import("@/lib/bonus/publicar-regras");
  slides = await import("@/lib/bonus/arte-slides");
  apagar = await import("@/lib/bonus/apagar-carrossel");
  filaDoLinkedin = await import("@/lib/linkedin-fila");
  await banco.db().upsertAccount({
    ig_user_id: CONTA,
    username: "clinica.inventada",
    name: "Dra. Ana Souza",
    profile_picture_url: null,
    access_token: "token-que-nao-vale-nada",
    token_expires_at: null,
  });
  contas = await repo.contasParaArte();
});

afterAll(async () => {
  delete process.env.SUPABASE_URL;
  delete process.env.SUPABASE_SERVICE_ROLE_KEY;
  delete process.env.SUPABASE_BUCKET;
  await new Promise<void>((pronto) => servidor.close(() => pronto()));
});

/** A conexão do LinkedIn da conta, com a validade dada em dias (negativa: vencida). */
async function conectarOLinkedin(dias: number): Promise<void> {
  await q(`delete from linkedin_conexoes`);
  await q(
    `insert into linkedin_conexoes (account_id, pessoa_id, nome, access_token, expira_em)
     values ($1, 'pessoaInventadaDoGerador', 'Dra. Ana Souza', 'AQVautorizacaoInventadaQueNaoValeNada', now() + $2::int * interval '1 day')`,
    [CONTA, dias]
  );
}

beforeEach(async () => {
  await q(`delete from queue`);
  await q(`delete from carrosseis_gerados`);
  await conectarOLinkedin(60);
  bucket.objetos.clear();
  bucket.chamadas = [];
  bucket.recusarLeitura.clear();
  bucket.aoBaixar = null;
  ordem = [];
});

/** Um carrossel avulso do texto livre; sem palavra-chave, a não ser que se peça uma. */
async function carrossel(
  o: { palavra?: string; arte?: Record<string, unknown>; texto?: TextoDeCarrossel | TextoDePost } = {}
): Promise<string> {
  const texto = o.texto ?? TEXTO;
  const total = texto.tipo === "post" ? 1 : texto.slides.length + 2;
  const [c] = (await q(
    `insert into carrosseis_gerados (origem, total_slides, palavra, acao_da_chamada, contexto, estado, gerado, arte)
     values ('livre', $1, $2, $3, $4::jsonb, 'pronto', $5::jsonb, $6::jsonb) returning id`,
    [
      total,
      o.palavra ?? null,
      o.palavra ? null : "salvar",
      { tipo: "livre", tema: "Atendimento", conteudo: "Como responder rápido no WhatsApp sem parecer robô." },
      texto,
      o.arte ?? ARTE,
    ]
  )) as { id: string }[];
  return c.id;
}

/** Assina, sobe pelo PUT de verdade (no bucket falso) e devolve o caminho. */
async function subir(id: string, numero: number, destino: "slide" | "fila", bytes: Uint8Array<ArrayBuffer>): Promise<string> {
  const a = await processo.assinarImagem({ id, numero, destino, arquivo: DECLARADO, contas });
  if (!a.ok) throw new Error(`assinar recusou: ${a.recusa.motivo}`);
  const r = await fetch(a.url, { method: "PUT", headers: { "Content-Type": "image/jpeg" }, body: bytes });
  if (!r.ok) throw new Error(`o PUT falhou: ${r.status}`);
  return a.caminho;
}

/** O carrossel com as imagens do Canva guardadas nos slides com espaço (2, 3 e 4); `bytes` troca a de um slide. */
async function comImagens(
  o: { palavra?: string; bytes?: Record<number, Uint8Array<ArrayBuffer>> } = {}
): Promise<{ id: string; guardadas: Record<number, string> }> {
  const id = await carrossel({ palavra: o.palavra });
  const guardadas: Record<number, string> = {};
  for (const n of [2, 3, 4]) {
    guardadas[n] = await subir(id, n, "slide", o.bytes?.[n] ?? jpeg(n));
    const g = await processo.guardarImagem({ id, numero: n, caminho: guardadas[n], contas });
    if (!g.ok) throw new Error(`guardar recusou: ${g.recusa.motivo}`);
  }
  return { id, guardadas };
}

const versaoDo = (n: number) => regras.versaoDoTextoDoSlide(slides.slidesDoTexto(TEXTO)[n - 1]);

/** As artes "Só texto" (1 e 5), subidas como o navegador sobe na hora de publicar. */
async function artesDe(id: string) {
  return Promise.all(
    [1, 5].map(async (n) => ({ numero: n, caminho: await subir(id, n, "fila", jpeg(marcaDaArte(n))), versao: versaoDo(n) }))
  );
}

type Linha = {
  id: string;
  account_id: string;
  payload: { forma: string; caminhos: string[]; legenda?: string; texto?: string };
  dedupe_key: string;
  status: string;
  not_before: Date;
  error: string | null;
};
async function linhas(kind: "publicacao" | "publicacao_linkedin"): Promise<Linha[]> {
  return (await q(
    `select id, account_id, payload, dedupe_key, status, not_before, error from queue where kind = $1 order by created_at`,
    [kind]
  )) as unknown as Linha[];
}

async function arteDe(id: string): Promise<Record<string, unknown>> {
  const [l] = (await q(`select arte from carrosseis_gerados where id = $1`, [id])) as { arte: Record<string, unknown> }[];
  return l.arte;
}
const linhasNoCarrossel = async (id: string) => ((await arteDe(id)).linkedin as { linhas?: unknown } | undefined)?.linhas;
const daFila = () => [...bucket.objetos.keys()].filter((k) => k.startsWith(`${CONTA}/bonus-fila/`)).sort();
const recusaDe = (r: Resultado) => (r.ok ? null : r.recusa);
const amanha = () => new Date(Date.now() + 86_400_000);

/** Nada desta tentativa ficou: nenhuma linha, nada em `bonus-fila`, nenhuma reserva e nenhum id do LinkedIn. */
async function nadaFicou(id: string): Promise<void> {
  expect(await linhas("publicacao")).toEqual([]);
  expect(await linhas("publicacao_linkedin")).toEqual([]);
  expect(daFila()).toEqual([]);
  expect(regras.publicacaoDaArte(await arteDe(id))).toBeNull();
  expect(await linhasNoCarrossel(id)).toBeUndefined();
}

describe("publicar com o LinkedIn marcado", () => {
  it("agendado: as duas linhas; a do LinkedIn com cópias próprias na ordem dos slides, a legenda, a chave pelos caminhos do Instagram e o id no carrossel", async () => {
    const { id, guardadas } = await comImagens();
    const artes = await artesDe(id);
    const quando = amanha();
    const r = await processo.publicarNaFila({ id, quando, artes, contas, linkedin: { texto: "" }, drenar, armarOTique });
    expect(r).toEqual({ ok: true, quando, jaVale: false, linkedin: true });

    const [ig, ...outrasDoInstagram] = await linhas("publicacao");
    const [li, ...outrasDoLinkedin] = await linhas("publicacao_linkedin");
    expect([outrasDoInstagram, outrasDoLinkedin]).toEqual([[], []]);
    expect([ig.account_id, ig.payload.forma, ig.payload.legenda]).toEqual([CONTA, "carrossel", TEXTO.legenda]);
    expect([li.account_id, li.payload.forma, li.payload.texto, li.status]).toEqual([CONTA, "carrossel", TEXTO.legenda, "pending"]);
    expect(li.not_before.getTime()).toBe(quando.getTime());
    expect(li.dedupe_key).toBe(`pub-linkedin:${CONTA}:carrossel:${ig.payload.caminhos.join(",")}`);

    // AS CÓPIAS PRÓPRIAS: nenhum arquivo do Instagram, todas em bonus-fila, cada uma com os bytes do seu slide (a arte
    // nos slides 1 e 5, a imagem guardada nos 2 a 4), e as guardadas ficam.
    const doLinkedin = li.payload.caminhos;
    expect(doLinkedin).toHaveLength(5);
    for (const c of doLinkedin) {
      expect(c).toMatch(new RegExp(`^${CONTA}/bonus-fila/[0-9a-f-]{36}\\.jpg$`));
      expect(ig.payload.caminhos).not.toContain(c);
    }
    expect(doLinkedin.map((c) => bucket.objetos.get(c)?.[20])).toEqual([marcaDaArte(1), 2, 3, 4, marcaDaArte(5)]);
    for (const n of [2, 3, 4]) expect(bucket.objetos.has(guardadas[n])).toBe(true);
    expect(daFila()).toEqual([...ig.payload.caminhos, ...doLinkedin].sort());

    expect(await linhasNoCarrossel(id)).toEqual([li.id]);
    expect(regras.publicacaoDaArte(await arteDe(id))).toMatchObject({ chave: ig.dedupe_key });
    // Agendado: nem o tique do clique, nem o dreno.
    expect(ordem).toEqual([]);
  });

  it("agora: as duas linhas valendo; o clique arma o tique da linha do LinkedIn e depois drena uma vez, a do clique, que não a pega", async () => {
    const { id } = await comImagens();
    const r = await processo.publicarNaFila({ id, quando: null, artes: await artesDe(id), contas, linkedin: { texto: "" }, drenar, armarOTique });
    expect(r).toEqual({ ok: true, quando: null, jaVale: true, linkedin: true });
    const [li] = await linhas("publicacao_linkedin");
    expect(ordem).toEqual([`tique ${li.id}`, "dreno doClique=true"]);
    expect(li.status).toBe("pending");
  });

  it("o texto próprio vai ao LinkedIn, aparado, e o Instagram segue com a legenda; o campo só com espaços leva a legenda", async () => {
    const proprio = await comImagens();
    const texto = "Um texto só para o LinkedIn, escrito por quem publica, com outro tom.";
    const r1 = await processo.publicarNaFila({
      id: proprio.id,
      quando: amanha(),
      artes: await artesDe(proprio.id),
      contas,
      linkedin: { texto: `  ${texto}  ` },
      drenar,
      armarOTique,
    });
    expect(r1.ok).toBe(true);
    expect((await linhas("publicacao_linkedin"))[0].payload.texto).toBe(texto);
    expect((await linhas("publicacao"))[0].payload.legenda).toBe(TEXTO.legenda);

    const vazio = await comImagens();
    const r2 = await processo.publicarNaFila({
      id: vazio.id,
      quando: amanha(),
      artes: await artesDe(vazio.id),
      contas,
      linkedin: { texto: "   " },
      drenar,
      armarOTique,
    });
    expect(r2.ok).toBe(true);
    expect((await linhas("publicacao_linkedin"))[1].payload.texto).toBe(TEXTO.legenda);
  });

  it("o texto acima do limite do LinkedIn é recusado antes de gravar, com a frase de Publicações", async () => {
    const { id } = await comImagens();
    const r = await processo.publicarNaFila({ id, quando: null, artes: await artesDe(id), contas, linkedin: { texto: "a".repeat(3001) }, drenar, armarOTique });
    expect(recusaDe(r)).toEqual({
      motivo: "linkedin",
      texto: "O texto passa de 3.000 caracteres no LinkedIn, onde as hashtags e alguns sinais contam mais. Encurte o texto.",
    });
    await nadaFicou(id);
  });

  it("com palavra-chave, o LinkedIn é recusado no servidor e nada é gravado; sem ele, o Instagram publica", async () => {
    const { id } = await comImagens({ palavra: "ATENDER" });
    const r = await processo.publicarNaFila({ id, quando: null, artes: await artesDe(id), contas, linkedin: { texto: "" }, drenar, armarOTique });
    expect(recusaDe(r)).toEqual({ motivo: "linkedin_com_palavra" });
    await nadaFicou(id);
    expect((await processo.publicarNaFila({ id, quando: amanha(), artes: await artesDe(id), contas, drenar, armarOTique })).ok).toBe(true);
    expect([(await linhas("publicacao")).length, (await linhas("publicacao_linkedin")).length]).toEqual([1, 0]);
  });

  it("sem LinkedIn conectado, e com a conexão vencida, a recusa é a frase de Publicações, e nada é gravado", async () => {
    const { id } = await comImagens();
    await q(`delete from linkedin_conexoes`);
    const sem = await processo.publicarNaFila({ id, quando: null, artes: await artesDe(id), contas, linkedin: { texto: "" }, drenar, armarOTique });
    expect(recusaDe(sem)).toEqual({
      motivo: "linkedin",
      texto: "Esta conta não tem LinkedIn conectado. Quem administra o painel manda o convite pela Configuração.",
    });
    await nadaFicou(id);

    await conectarOLinkedin(-1);
    const vencida = await processo.publicarNaFila({ id, quando: null, artes: await artesDe(id), contas, linkedin: { texto: "" }, drenar, armarOTique });
    expect(recusaDe(vencida)).toEqual({
      motivo: "linkedin",
      texto: "O LinkedIn de Dra. Ana Souza venceu. Quem administra o painel manda o convite de novo pela Configuração.",
    });
    await nadaFicou(id);
  });

  it("a trava: o post do LinkedIn agendado ou publicado recusa a caixinha; com todos falhados ou cancelados, ela liga de novo", async () => {
    const { id } = await comImagens();
    const comLinkedin = async () =>
      processo.publicarNaFila({ id, quando: amanha(), artes: await artesDe(id), contas, linkedin: { texto: "" }, drenar, armarOTique });
    expect((await comLinkedin()).ok).toBe(true);
    const [primeira] = await linhas("publicacao_linkedin");

    // O Instagram falhou depois, e o LinkedIn segue agendado: o Instagram fica livre, e o LinkedIn trava.
    await q(`update queue set status = 'failed', error = 'falhou no teste' where kind = 'publicacao'`);
    expect(recusaDe(await comLinkedin())).toEqual({ motivo: "linkedin_travado" });
    await q(`update queue set status = 'sent', sent_at = now() where kind = 'publicacao_linkedin'`);
    expect(recusaDe(await comLinkedin())).toEqual({ motivo: "linkedin_travado" });
    expect([(await linhas("publicacao")).length, (await linhas("publicacao_linkedin")).length]).toEqual([1, 1]);

    // Todos falhados: liga de novo, e a lista ganha o segundo id, no fim.
    await q(`update queue set status = 'failed', error = 'falhou no teste' where kind = 'publicacao_linkedin'`);
    expect((await comLinkedin()).ok).toBe(true);
    const [, segunda] = await linhas("publicacao_linkedin");
    expect(await linhasNoCarrossel(id)).toEqual([primeira.id, segunda.id]);

    // Todos cancelados (o Instagram também, para ele ficar livre): liga de novo.
    await q(`update queue set status = 'skipped' where status = 'pending'`);
    expect((await comLinkedin()).ok).toBe(true);
    const [, , terceira] = await linhas("publicacao_linkedin");
    expect(await linhasNoCarrossel(id)).toEqual([primeira.id, segunda.id, terceira.id]);
  });

  it("a trava conferida de novo dentro da reserva: o post do LinkedIn que entra entre a conferência e a reserva recusa, e nada desta tentativa fica", async () => {
    const { id } = await comImagens();
    const artes = await artesDe(id);
    let outra = "";
    // As cópias do Instagram baixam as imagens guardadas depois da conferência de fora e antes da reserva: é aí que o
    // post do LinkedIn de outro clique entra na fila e no carrossel.
    bucket.aoBaixar = async () => {
      const [l] = (await q(
        `insert into queue (account_id, kind, payload, dedupe_key) values ($1, 'publicacao_linkedin', $2::jsonb, 'pub-linkedin:outro-clique') returning id`,
        [CONTA, { forma: "carrossel", caminhos: [`${CONTA}/bonus-fila/outro-a.jpg`, `${CONTA}/bonus-fila/outro-b.jpg`], texto: "Outro clique." }]
      )) as { id: string }[];
      outra = l.id;
      await q(
        `update carrosseis_gerados set arte = arte || jsonb_build_object('linkedin', jsonb_build_object('linhas', jsonb_build_array($2::text))) where id = $1`,
        [id, outra]
      );
    };
    const r = await processo.publicarNaFila({ id, quando: null, artes, contas, linkedin: { texto: "" }, drenar, armarOTique });
    expect(recusaDe(r)).toEqual({ motivo: "linkedin_travado" });
    expect(await linhas("publicacao")).toEqual([]);
    expect((await linhas("publicacao_linkedin")).map((l) => l.id)).toEqual([outra]);
    expect(daFila()).toEqual([]);
    expect(regras.publicacaoDaArte(await arteDe(id))).toBeNull();
  });

  it("o slide pronto num JPEG que o PDF não aceita: a recusa diz o slide, e nada fica; as guardadas ficam", async () => {
    const { id, guardadas } = await comImagens({ bytes: { 3: jpeg(3, { marcador: 0xc3 }) } });
    const r = await processo.publicarNaFila({ id, quando: null, artes: await artesDe(id), contas, linkedin: { texto: "" }, drenar, armarOTique });
    expect(recusaDe(r)).toEqual({ motivo: "linkedin_jpeg", numero: 3 });
    await nadaFicou(id);
    for (const n of [2, 3, 4]) expect(bucket.objetos.has(guardadas[n])).toBe(true);
  });

  it("os slides acima de 15 MB juntos: a recusa nomeia o maior slide pronto, com os bytes dele, e nada fica", async () => {
    const maior = Math.round(7.7 * MB);
    const { id } = await comImagens({ bytes: { 2: jpeg(2, { bytes: Math.round(7.6 * MB) }), 3: jpeg(3, { bytes: maior }) } });
    const r = await processo.publicarNaFila({ id, quando: null, artes: await artesDe(id), contas, linkedin: { texto: "" }, drenar, armarOTique });
    expect(recusaDe(r)).toEqual({ motivo: "linkedin_grande", numero: 3, bytes: maior });
    await nadaFicou(id);
  });

  it("a cópia do LinkedIn que falha: a recusa diz o slide, a reserva é desfeita, e nada fica", async () => {
    const { id } = await comImagens();
    const artes = await artesDe(id);
    // A arte do slide 5 não se lê: o Instagram não a baixa (ela vai como está), e a cópia do LinkedIn baixa.
    bucket.recusarLeitura.add(artes[1].caminho);
    const r = await processo.publicarNaFila({ id, quando: null, artes, contas, linkedin: { texto: "" }, drenar, armarOTique });
    expect(recusaDe(r)).toEqual({ motivo: "copia", numero: 5 });
    await nadaFicou(id);
  });

  it("a linha do LinkedIn que não entra: a recusa é a da fila, e nada fica", async () => {
    const { id } = await comImagens();
    const r = await processo.publicarNaFila({
      id,
      quando: null,
      artes: await artesDe(id),
      contas,
      linkedin: { texto: "" },
      drenar,
      armarOTique,
      enfileirarNoLinkedin: async () => ({ entrou: false as const }),
    });
    expect(recusaDe(r)).toEqual({ motivo: "fila" });
    await nadaFicou(id);
  });

  it("o id que não se guarda no carrossel: a linha do LinkedIn, ainda pendente, é desfeita, e as cópias e as artes saem", async () => {
    const { id } = await comImagens();
    const r = await processo.publicarNaFila({
      id,
      quando: null,
      artes: await artesDe(id),
      contas,
      linkedin: { texto: "" },
      drenar,
      armarOTique,
      // A reserva troca de dono entre a linha do LinkedIn e o guardar do id: o `where` do guardar não a acha.
      enfileirarNoLinkedin: async (...a) => {
        const entrou = await filaDoLinkedin.enqueuePublicacaoNoLinkedin(...a);
        await q(`update carrosseis_gerados set arte = jsonb_set(arte, '{publicacao,chave}', '"pub:de-outra-tentativa"') where id = $1`, [id]);
        return entrou;
      },
    });
    expect(recusaDe(r)).toEqual({ motivo: "fila" });
    const [li, ...outras] = await linhas("publicacao_linkedin");
    expect(outras).toEqual([]);
    expect([li.status, li.error]).toEqual(["skipped", filaDoLinkedin.MOTIVO_DESFEITO_PELO_INSTAGRAM]);
    expect(await linhas("publicacao")).toEqual([]);
    expect(daFila()).toEqual([]);
    expect(await linhasNoCarrossel(id)).toBeUndefined();
  });

  it("o Instagram que não entra com o LinkedIn pendente: a linha do LinkedIn é desfeita, as cópias dela saem, o id sai da lista, e a reserva é desfeita", async () => {
    const { id } = await comImagens();
    const r = await processo.publicarNaFila({
      id,
      quando: amanha(),
      artes: await artesDe(id),
      contas,
      linkedin: { texto: "" },
      drenar,
      armarOTique,
      enfileirar: async () => ({ entrou: false as const }),
    });
    expect(recusaDe(r)).toEqual({ motivo: "fila" });
    const [li] = await linhas("publicacao_linkedin");
    expect([li.status, li.error]).toEqual(["skipped", filaDoLinkedin.MOTIVO_DESFEITO_PELO_INSTAGRAM]);
    expect(await linhas("publicacao")).toEqual([]);
    expect(daFila()).toEqual([]);
    expect(await linhasNoCarrossel(id)).toEqual([]);
    expect(regras.publicacaoDaArte(await arteDe(id))).toBeNull();
  });

  it("o Instagram que não entra com o LinkedIn já saindo: a linha segue com as cópias, o id fica na lista e trava, e a recusa diz isso", async () => {
    const { id } = await comImagens();
    const r = await processo.publicarNaFila({
      id,
      quando: null,
      artes: await artesDe(id),
      contas,
      linkedin: { texto: "" },
      drenar,
      armarOTique,
      // Um dreno pega a linha do LinkedIn antes de a do Instagram falhar.
      enfileirar: async () => {
        await q(`update queue set status = 'sending' where kind = 'publicacao_linkedin'`);
        return { entrou: false as const };
      },
    });
    expect(recusaDe(r)).toEqual({ motivo: "linkedin_seguiu" });
    const [li] = await linhas("publicacao_linkedin");
    expect(li.status).toBe("sending");
    expect(daFila()).toEqual([...li.payload.caminhos].sort());
    expect(await linhasNoCarrossel(id)).toEqual([li.id]);
    expect(regras.publicacaoDaArte(await arteDe(id))).toBeNull();
    expect(ordem).toEqual([]);
    const denovo = await processo.publicarNaFila({ id, quando: null, artes: await artesDe(id), contas, linkedin: { texto: "" }, drenar, armarOTique });
    expect(recusaDe(denovo)).toEqual({ motivo: "linkedin_travado" });
  });

  it("dois cliques juntos com o LinkedIn: um post em cada rede, e o bucket só com o que as duas linhas usam", async () => {
    const { id } = await comImagens();
    const [artesA, artesB] = [await artesDe(id), await artesDe(id)];
    const [a, b] = await Promise.all([
      processo.publicarNaFila({ id, quando: amanha(), artes: artesA, contas, linkedin: { texto: "" }, drenar, armarOTique }),
      processo.publicarNaFila({ id, quando: amanha(), artes: artesB, contas, linkedin: { texto: "" }, drenar, armarOTique }),
    ]);
    expect([a.ok, b.ok].sort()).toEqual([false, true]);
    expect(recusaDe(a.ok ? b : a)?.motivo).toBe("travado");
    const [ig, ...maisDoInstagram] = await linhas("publicacao");
    const [li, ...maisDoLinkedin] = await linhas("publicacao_linkedin");
    expect([maisDoInstagram, maisDoLinkedin]).toEqual([[], []]);
    expect(daFila()).toEqual([...ig.payload.caminhos, ...li.payload.caminhos].sort());
  });

  it("o post de um slide vai ao LinkedIn como imagem, sem as conferências do documento", async () => {
    const id = await carrossel({ arte: { ...ARTE, soTexto: [] }, texto: POST });
    // Um JPEG que o PDF não aceitaria: a imagem não passa pelo PDF.
    const caminho = await subir(id, 1, "slide", jpeg(1, { marcador: 0xc3 }));
    const g = await processo.guardarImagem({ id, numero: 1, caminho, contas });
    expect(g.ok).toBe(true);
    const r = await processo.publicarNaFila({ id, quando: amanha(), artes: [], contas, linkedin: { texto: "" }, drenar, armarOTique });
    expect(r.ok).toBe(true);
    const [ig] = await linhas("publicacao");
    const [li] = await linhas("publicacao_linkedin");
    expect([ig.payload.forma, li.payload.forma]).toEqual(["imagem", "imagem"]);
    expect(li.payload.caminhos).toHaveLength(1);
    expect(li.payload.caminhos[0]).not.toBe(ig.payload.caminhos[0]);
    expect(li.dedupe_key).toBe(`pub-linkedin:${CONTA}:imagem:${ig.payload.caminhos[0]}`);
  });

  it("o apagar do carrossel com a linha do LinkedIn na fila: o carrossel sai, e a linha do LinkedIn e as cópias dela ficam", async () => {
    const { id, guardadas } = await comImagens();
    expect(
      (await processo.publicarNaFila({ id, quando: amanha(), artes: await artesDe(id), contas, linkedin: { texto: "" }, drenar, armarOTique })).ok
    ).toBe(true);
    // O Instagram cancelado em Publicações: o carrossel fica livre para apagar, e o LinkedIn segue agendado.
    await q(`update queue set status = 'skipped' where kind = 'publicacao'`);
    expect(await apagar.apagarCarrossel(id)).toEqual({ ok: true });
    expect(await q(`select 1 from carrosseis_gerados where id = $1`, [id])).toEqual([]);
    const [li] = await linhas("publicacao_linkedin");
    expect(li.status).toBe("pending");
    for (const c of li.payload.caminhos) expect(bucket.objetos.has(c)).toBe(true);
    for (const n of [2, 3, 4]) expect(bucket.objetos.has(guardadas[n])).toBe(false);
  });
});

describe("sem o LinkedIn marcado, o publicar é o de antes", () => {
  it("uma linha só, a do Instagram, e a volta sem o campo do LinkedIn, com a conexão na validade", async () => {
    for (const linkedin of [undefined, null]) {
      await q(`delete from queue`);
      const { id } = await comImagens();
      ordem = [];
      const r = await processo.publicarNaFila({ id, quando: null, artes: await artesDe(id), contas, linkedin, drenar, armarOTique });
      expect(r).toEqual({ ok: true, quando: null, jaVale: true });
      expect([(await linhas("publicacao")).length, (await linhas("publicacao_linkedin")).length]).toEqual([1, 0]);
      expect(await linhasNoCarrossel(id)).toBeUndefined();
      expect(ordem).toEqual(["dreno doClique=true"]);
    }
  });
});

describe("o LinkedIn do carrossel para a página", () => {
  it("a caixinha ligada com o perfil, a forma, a legenda e nenhum estado; depois do publicar, travada, com o estado do post", async () => {
    const { id } = await comImagens();
    const antes = await processo.linkedinDoCarrossel((await repo.lerCarrossel(id))!);
    expect(antes).toEqual({
      caixinha: { ligada: true, nome: "Dra. Ana Souza" },
      forma: "carrossel",
      legenda: TEXTO.legenda,
      estado: null,
    });
    expect((await processo.publicarNaFila({ id, quando: amanha(), artes: await artesDe(id), contas, linkedin: { texto: "" }, drenar, armarOTique })).ok).toBe(
      true
    );
    const [li] = await linhas("publicacao_linkedin");
    const depois = await processo.linkedinDoCarrossel((await repo.lerCarrossel(id))!);
    expect(depois?.caixinha).toMatchObject({ ligada: false, por: "travado" });
    expect(depois?.estado).toMatchObject({ filaId: li.id, tom: "ok" });
    expect(depois?.estado?.texto).toMatch(/^No LinkedIn, o post está agendado para /);
  });

  it("com palavra-chave, a caixinha desligada pela palavra; sem a conta gravada, nada", async () => {
    const comPalavra = await carrossel({ palavra: "ATENDER" });
    expect((await processo.linkedinDoCarrossel((await repo.lerCarrossel(comPalavra))!))?.caixinha).toMatchObject({
      ligada: false,
      por: "palavra",
    });
    const semConta = await carrossel({ arte: { soTexto: [1, 5] } });
    expect(await processo.linkedinDoCarrossel((await repo.lerCarrossel(semConta))!)).toBeNull();
  });
});
