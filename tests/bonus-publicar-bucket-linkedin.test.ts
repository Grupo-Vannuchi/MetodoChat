import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// A CÓPIA DOS SLIDES PARA O LINKEDIN (docs/specs/2026-12-14-linkedin-no-carrossel-do-gerador.md). A linha do LinkedIn
// leva cópias próprias dos slides: a cópia baixa todas, confere o que o PDF do carrossel pede (o JPEG que vai como está
// e o teto de 15 MB) e só então sobe. O `fetch` é falso, como em tests/bonus-publicar-bucket.test.ts: nada sai desta
// máquina, e cada chamada fica anotada.

process.env.SUPABASE_URL = "https://exemplo.supabase.co";
process.env.SUPABASE_SERVICE_ROLE_KEY = "chave-de-teste-que-nao-vale-nada";
process.env.SUPABASE_BUCKET = "MetodoChat";

const { copiarTodasParaOLinkedin, COPIA_MAX_BYTES } = await import("@/lib/bonus/publicar-bucket");

const CONTA = "17841400000000001";
const BASE = "https://exemplo.supabase.co/storage/v1";
const MB = 1024 * 1024;
const uuid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;

/** O slide pronto mora em `bonus` (a imagem que a pessoa subiu); a arte do Chat, em `bonus-fila`. */
const origem = (numero: number, pronto: boolean) => ({
  numero,
  caminho: `${CONTA}/${pronto ? "bonus" : "bonus-fila"}/${uuid(numero)}.jpg`,
  pronto,
});

/**
 * Um JPEG com o segmento SOF logo depois do começo (FF D8): o processo, a precisão, 1080×1350 e os componentes dados,
 * completado com zeros até o tamanho pedido. O byte 20 guarda o número do slide, para achar a subida de cada um.
 */
function jpeg(
  slide: number,
  o: { marcador?: number; precisao?: number; componentes?: number; bytes?: number } = {}
): Uint8Array<ArrayBuffer> {
  const { marcador = 0xc0, precisao = 8, componentes = 3, bytes = 64 } = o;
  const b = new Uint8Array(bytes);
  b.set([0xff, 0xd8, 0xff, marcador, 0x00, 0x11, precisao, 0x05, 0x46, 0x04, 0x38, componentes]);
  b[20] = slide;
  return b;
}

type Chamada = { metodo: string; url: string; cabecalhos: Record<string, string>; corpo: unknown };
let chamadas: Chamada[];
let guardadas: Map<string, Uint8Array<ArrayBuffer>>;
let responder: (c: Chamada) => Response;

beforeEach(() => {
  chamadas = [];
  guardadas = new Map();
  responder = (c) => {
    if (c.metodo === "POST" && c.url.includes("/object/upload/sign/")) {
      const caminho = c.url.split("/object/upload/sign/MetodoChat/")[1];
      return Response.json({ url: `/object/upload/sign/MetodoChat/${caminho}?token=t`, token: "t" });
    }
    if (c.metodo === "GET") {
      const b = guardadas.get(c.url.split("/object/public/MetodoChat/")[1]);
      return b ? new Response(b, { status: 200, headers: { "content-type": "image/jpeg" } }) : new Response("not found", { status: 400 });
    }
    return new Response("{}", { status: 200 });
  };
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init: RequestInit = {}) => {
      const c: Chamada = {
        metodo: init.method ?? "GET",
        url: String(url),
        cabecalhos: Object.fromEntries(new Headers(init.headers).entries()),
        corpo: init.body,
      };
      chamadas.push(c);
      return responder(c);
    })
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
});

const metodos = () => chamadas.map((c) => c.metodo);
const subidas = () => chamadas.filter((c) => c.metodo === "PUT");
const caminhoDaSubida = (c: Chamada) => c.url.split("MetodoChat/")[1].split("?")[0];
const slideDaSubida = (c: Chamada) => (c.corpo as Uint8Array)[20];

describe("a cópia dos slides para o LinkedIn", () => {
  it("no carrossel, cada slide ganha uma cópia própria em bonus-fila, com os bytes dele", async () => {
    const origens = [origem(1, false), origem(2, true), origem(3, true)];
    for (const o of origens) guardadas.set(o.caminho, jpeg(o.numero));
    const r = await copiarTodasParaOLinkedin(origens, CONTA, "carrossel");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    // O GET público, sem a chave: o mesmo endereço da cópia do gerador.
    const baixadas = chamadas.filter((c) => c.metodo === "GET");
    expect(baixadas.map((c) => c.url).sort()).toEqual(origens.map((o) => `${BASE}/object/public/MetodoChat/${o.caminho}`).sort());
    for (const c of baixadas) expect(c.cabecalhos.apikey).toBeUndefined();
    expect(Object.keys(r.copias)).toEqual(["1", "2", "3"]);
    for (const o of origens) {
      const copia = r.copias[o.numero];
      expect(copia).toMatch(new RegExp(`^${CONTA}/bonus-fila/[0-9a-f-]{36}\\.jpg$`));
      expect(copia).not.toBe(o.caminho);
      const subida = subidas().find((c) => caminhoDaSubida(c) === copia);
      expect(subida?.cabecalhos["content-type"]).toBe("image/jpeg");
      expect(subida?.cabecalhos.authorization).toBeUndefined();
      expect(Array.from(subida?.corpo as Uint8Array)).toEqual(Array.from(jpeg(o.numero)));
    }
    expect(new Set(Object.values(r.copias)).size).toBe(3);
  });

  it("a origem que não baixa, a vazia e a acima de 8 MB são recusa da cópia, com o slide, e nada sobe", async () => {
    expect(COPIA_MAX_BYTES).toBe(8 * MB);
    const origens = [origem(1, false), origem(2, true), origem(3, true)];
    for (const terceira of [null, new Uint8Array(0), jpeg(3, { bytes: COPIA_MAX_BYTES + 1 })]) {
      chamadas.length = 0;
      guardadas.clear();
      guardadas.set(origens[0].caminho, jpeg(1));
      guardadas.set(origens[1].caminho, jpeg(2));
      if (terceira) guardadas.set(origens[2].caminho, terceira);
      expect(await copiarTodasParaOLinkedin(origens, CONTA, "carrossel")).toEqual({ ok: false, motivo: "copia", numero: 3 });
      expect(metodos()).toEqual(["GET", "GET", "GET"]);
    }
  });

  it("no carrossel, o JPEG que o PDF não leva como está é recusado com o slide, e nada sobe", async () => {
    const png = new Uint8Array(64);
    png.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    const tortos = [
      jpeg(2, { componentes: 4 }), // o CMYK de gráfica
      jpeg(2, { precisao: 12 }), // 12 bits
      jpeg(2, { marcador: 0xc3 }), // sem perda
      jpeg(2, { marcador: 0xc9 }), // aritmético
      png, // nem é JPEG
    ];
    const origens = [origem(1, false), origem(2, true), origem(3, true)];
    for (const torto of tortos) {
      chamadas.length = 0;
      guardadas.set(origens[0].caminho, jpeg(1));
      guardadas.set(origens[1].caminho, torto);
      guardadas.set(origens[2].caminho, jpeg(3));
      expect(await copiarTodasParaOLinkedin(origens, CONTA, "carrossel")).toEqual({ ok: false, motivo: "jpeg", numero: 2 });
      expect(metodos()).toEqual(["GET", "GET", "GET"]);
    }
  });

  it("no carrossel, o cinza, o estendido e o progressivo vão como estão para o PDF, e passam", async () => {
    const origens = [origem(1, true), origem(2, true), origem(3, true)];
    guardadas.set(origens[0].caminho, jpeg(1, { componentes: 1 }));
    guardadas.set(origens[1].caminho, jpeg(2, { marcador: 0xc1 }));
    guardadas.set(origens[2].caminho, jpeg(3, { marcador: 0xc2 }));
    expect((await copiarTodasParaOLinkedin(origens, CONTA, "carrossel")).ok).toBe(true);
    expect(subidas()).toHaveLength(3);
  });

  it("no carrossel, os slides acima de 15 MB juntos são recusados pelo maior slide pronto, e não pela arte do Chat (achado 731)", async () => {
    const origens = [origem(1, false), origem(2, true), origem(3, true), origem(4, true)];
    // A arte do slide 1 é a maior de todas, mas não se sobe de novo; a maior imagem que a pessoa subiu é a do slide 3.
    guardadas.set(origens[0].caminho, jpeg(1, { bytes: 6 * MB }));
    guardadas.set(origens[1].caminho, jpeg(2, { bytes: 3 * MB }));
    guardadas.set(origens[2].caminho, jpeg(3, { bytes: 3 * MB + 1 }));
    guardadas.set(origens[3].caminho, jpeg(4, { bytes: 3 * MB }));
    expect(await copiarTodasParaOLinkedin(origens, CONTA, "carrossel")).toEqual({
      ok: false,
      motivo: "grande",
      maior: { numero: 3, bytes: 3 * MB + 1 },
    });
    expect(metodos()).toEqual(["GET", "GET", "GET", "GET"]);
  });

  it("no carrossel, os slides com 15 MB juntos, no limite, passam", async () => {
    const origens = [origem(1, false), origem(2, true), origem(3, true)];
    for (const o of origens) guardadas.set(o.caminho, jpeg(o.numero, { bytes: 5 * MB }));
    expect((await copiarTodasParaOLinkedin(origens, CONTA, "carrossel")).ok).toBe(true);
    expect(subidas()).toHaveLength(3);
  });

  it("sem slide pronto, a recusa do teto não nomeia slide: a arte do Chat não se sobe de novo (achado 731)", async () => {
    const origens = [origem(1, false), origem(2, false), origem(3, false)];
    for (const o of origens) guardadas.set(o.caminho, jpeg(o.numero, { bytes: 5 * MB + 1 }));
    expect(await copiarTodasParaOLinkedin(origens, CONTA, "carrossel")).toEqual({ ok: false, motivo: "grande", maior: null });
    expect(subidas()).toHaveLength(0);
  });

  it("o post de um slide vai como imagem, sem o PDF: as conferências do documento não valem para ele", async () => {
    const unica = origem(1, true);
    guardadas.set(unica.caminho, jpeg(1, { componentes: 4 }));
    expect((await copiarTodasParaOLinkedin([unica], CONTA, "imagem")).ok).toBe(true);
    expect(metodos()).toEqual(["GET", "POST", "PUT"]);
  });

  it("se uma subida falha, as que já subiram saem do bucket, e a recusa diz o slide", async () => {
    const origens = [origem(1, false), origem(2, true), origem(3, true)];
    for (const o of origens) guardadas.set(o.caminho, jpeg(o.numero));
    const original = responder;
    responder = (c) => (c.metodo === "PUT" && slideDaSubida(c) === 2 ? new Response("{}", { status: 403 }) : original(c));
    expect(await copiarTodasParaOLinkedin(origens, CONTA, "carrossel")).toEqual({ ok: false, motivo: "copia", numero: 2 });
    const subiram = subidas().filter((c) => slideDaSubida(c) !== 2).map(caminhoDaSubida);
    const apagadas = chamadas.filter((c) => c.metodo === "DELETE").map((c) => c.url.split("MetodoChat/")[1]);
    expect(subiram).toHaveLength(2);
    expect(apagadas.sort()).toEqual(subiram.sort());
  });
});
