import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Baixador, {
  FRASE_DA_FALHA_SEM_RESPOSTA,
  LETRAS_POR_LINHA_NO_CELULAR,
  linhasDaLegenda,
} from "@/app/publicar/baixar/baixador";
import {
  AVISO_DO_VIDEO_SEM_ARQUIVO,
  FRASE_DA_COPIA_QUE_FALHOU,
  FRASE_DA_LEGENDA_COPIADA,
  ROTULO_DE_ABRIR_NUMA_ABA,
  type PostParaBaixar,
  type RespostaDaProcura,
  type RespostaDosEnderecos,
} from "@/lib/baixar-pelo-link-tela";

// O BAIXADOR (docs/specs/2026-11-27-baixar-pelo-link.md, "Os testes"): o aviso do vídeo sem arquivo, o "Copiar
// legenda" que some sem legenda, o "Baixar todos" só no carrossel e o link "Abrir o arquivo numa aba" quando o
// `fetch` falha. As duas actions entram por propriedade, como a página as entrega.
//
// O jsdom não baixa nada: o `fetch` é um dublê que anota cada endereço pedido, o `URL.createObjectURL` devolve um
// endereço de blob fixo, e o `click` do link de salvar é anotado com o nome do arquivo (o `download`), em vez de
// navegar. A área de transferência é a do molde de testes-dom/bonus-carrossel-campo.dom.tsx:12.
//
// O que este arquivo NÃO prova: que o Chrome salva sem perguntar, que o CDN libera o `fetch` vindo do navegador e
// onde o arquivo vai parar no celular. Isso é da prova na prévia (a spec, "A prova na prévia").

const CODIGO = "DAbc_12-xyZ";
const LINK = `https://www.instagram.com/p/${CODIGO}/`;
const CDN = "https://scontent-gru2-1.cdninstagram.com/v";
const FOTO = `${CDN}/foto.jpg`;
const FOTO_DE_AGORA = `${CDN}/foto-de-agora.jpg`;
const CAPA = `${CDN}/capa.jpg`;
const BLOB = "blob:http://localhost/baixador";

const foto = (legenda: string | null = "Uma legenda", url = FOTO): PostParaBaixar => ({
  id: "17900000000000001",
  tipo: "foto",
  legenda,
  itens: [{ n: 1, tipo: "foto", url, capa: url }],
});
const reelSemArquivo: PostParaBaixar = {
  id: "17900000000000002",
  tipo: "video",
  legenda: "Um reel",
  itens: [{ n: 1, tipo: "video", url: null, capa: CAPA }],
};
const carrossel = (prefixo = ""): PostParaBaixar => ({
  id: "17900000000000003",
  tipo: "carrossel",
  legenda: null,
  itens: [
    { n: 1, tipo: "foto", url: `${CDN}/${prefixo}1.jpg`, capa: `${CDN}/${prefixo}1.jpg` },
    { n: 2, tipo: "video", url: `${CDN}/${prefixo}2.mp4`, capa: CAPA },
    { n: 3, tipo: "foto", url: `${CDN}/${prefixo}3.jpg`, capa: `${CDN}/${prefixo}3.jpg` },
  ],
});
const achou = (post: PostParaBaixar): RespostaDaProcura => ({ ok: true, post, conta: "loja", codigo: CODIGO });

let salvos: { nome: string; href: string }[];
let buscados: string[];
let falharOFetch: boolean;
let escrever: ReturnType<typeof vi.fn>;
const DESCRITORES = {
  createObjectURL: Object.getOwnPropertyDescriptor(URL, "createObjectURL"),
  revokeObjectURL: Object.getOwnPropertyDescriptor(URL, "revokeObjectURL"),
};

beforeEach(() => {
  salvos = [];
  buscados = [];
  falharOFetch = false;
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string) => {
      buscados.push(url);
      if (falharOFetch) throw new TypeError("Failed to fetch");
      return new Response("x", { headers: { "content-type": url.endsWith(".mp4") ? "video/mp4" : "image/jpeg" } });
    })
  );
  Object.defineProperty(URL, "createObjectURL", { value: vi.fn(() => BLOB), configurable: true, writable: true });
  Object.defineProperty(URL, "revokeObjectURL", { value: vi.fn(), configurable: true, writable: true });
  // O `click()` mora no HTMLElement. O `fireEvent.click` não passa por ele (ele dispara o evento), então só o link
  // de salvar, que o baixador clica por código, cai aqui.
  vi.spyOn(HTMLElement.prototype, "click").mockImplementation(function (this: HTMLElement) {
    if (this instanceof HTMLAnchorElement) salvos.push({ nome: this.download, href: this.getAttribute("href") ?? "" });
  });
  escrever = vi.fn(async () => {});
  Object.defineProperty(navigator, "clipboard", { value: { writeText: escrever }, configurable: true });
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  for (const nome of ["createObjectURL", "revokeObjectURL"] as const) {
    const antes = DESCRITORES[nome];
    if (antes) Object.defineProperty(URL, nome, antes);
    else delete (URL as unknown as Record<string, unknown>)[nome];
  }
});

const semUso = async (): Promise<RespostaDosEnderecos> => ({ ok: false, frase: "não era para chamar" });

/** Monta o baixador, cola o link e clica em "Procurar". */
async function procurarCom(
  resposta: RespostaDaProcura | (() => Promise<RespostaDaProcura>),
  enderecos: (mediaId: string) => Promise<RespostaDosEnderecos> = semUso
) {
  const procurar = vi.fn(typeof resposta === "function" ? resposta : async () => resposta);
  render(<Baixador procurar={procurar} enderecos={enderecos} />);
  fireEvent.change(screen.getByLabelText("Link do post"), { target: { value: LINK } });
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "Procurar" }));
  });
  return { procurar };
}

const oPost = () => screen.findByRole("region", { name: "O post achado" });

describe("a procura", () => {
  it("procura pelo link colado e mostra o post, a conta, a legenda e o Copiar legenda", async () => {
    const { procurar } = await procurarCom(achou(foto()));
    expect(procurar).toHaveBeenCalledWith(LINK);
    const post = await oPost();
    expect(within(post).getByText("Uma foto")).toBeTruthy();
    expect(within(post).getByText("@loja")).toBeTruthy();
    expect(within(post).getByText("Uma legenda")).toBeTruthy();
    expect(within(post).getByRole("button", { name: "Copiar legenda" })).toBeTruthy();
    // A legenda curta cabe nas três linhas do recolhido, e não ganha o "ver tudo".
    expect(within(post).queryByRole("button", { name: "ver tudo" })).toBeNull();
  });

  it("a recusa da procura mostra a frase dela, e nada do post", async () => {
    await procurarCom({ ok: false, frase: "Cole o link de um post do Instagram." });
    expect((await screen.findByRole("alert")).textContent).toBe("Cole o link de um post do Instagram.");
    expect(screen.queryByRole("region", { name: "O post achado" })).toBeNull();
  });

  it("a procura que falha sem responder pede para tentar de novo", async () => {
    await procurarCom(() => Promise.reject(new Error("a rede caiu")));
    expect((await screen.findByRole("alert")).textContent).toBe(FRASE_DA_FALHA_SEM_RESPOSTA);
  });
});

describe("o que a tela mostra do post", () => {
  it("o vídeo sem arquivo mostra a capa e o aviso, sem o botão Baixar", async () => {
    await procurarCom(achou(reelSemArquivo));
    const post = await oPost();
    expect(within(post).getByText(AVISO_DO_VIDEO_SEM_ARQUIVO)).toBeTruthy();
    expect(post.querySelector("img")?.getAttribute("src")).toBe(CAPA);
    expect(within(post).queryByRole("button", { name: /^Baixar/ })).toBeNull();
  });

  it("sem legenda, a caixa e o Copiar legenda somem", async () => {
    await procurarCom(achou(foto(null)));
    const post = await oPost();
    expect(within(post).queryByRole("button", { name: "Copiar legenda" })).toBeNull();
    expect(within(post).getByRole("button", { name: "Baixar foto" })).toBeTruthy();
  });

  it("a foto sozinha não tem o Baixar todos", async () => {
    await procurarCom(achou(foto()));
    const post = await oPost();
    expect(within(post).getByRole("button", { name: "Baixar foto" })).toBeTruthy();
    expect(within(post).queryByRole("button", { name: "Baixar todos" })).toBeNull();
  });

  it("o carrossel tem o Baixar todos, e um Baixar por item", async () => {
    await procurarCom(achou(carrossel()));
    const post = await oPost();
    expect(within(post).getByRole("button", { name: "Baixar todos" })).toBeTruthy();
    for (const nome of ["Baixar foto 1", "Baixar vídeo 2", "Baixar foto 3"]) {
      expect(within(post).getByRole("button", { name: nome })).toBeTruthy();
    }
  });
});

describe("o download", () => {
  it("o Baixar pede o endereço de agora e salva pelo blob, com o nome da conta e do código", async () => {
    const enderecos = vi.fn(async (): Promise<RespostaDosEnderecos> => ({ ok: true, post: foto("x", FOTO_DE_AGORA) }));
    await procurarCom(achou(foto()), enderecos);
    const post = await oPost();
    await act(async () => {
      fireEvent.click(within(post).getByRole("button", { name: "Baixar foto" }));
    });
    await waitFor(() => expect(salvos).toEqual([{ nome: `loja_${CODIGO}.jpg`, href: BLOB }]));
    expect(enderecos).toHaveBeenCalledWith("17900000000000001");
    expect(buscados).toEqual([FOTO_DE_AGORA]);
  });

  it("quando o fetch falha, o botão vira o link Abrir o arquivo numa aba, para o endereço de agora", async () => {
    falharOFetch = true;
    const enderecos = async (): Promise<RespostaDosEnderecos> => ({ ok: true, post: foto("x", FOTO_DE_AGORA) });
    await procurarCom(achou(foto()), enderecos);
    const post = await oPost();
    await act(async () => {
      fireEvent.click(within(post).getByRole("button", { name: "Baixar foto" }));
    });
    const abrir = await within(post).findByRole("link", { name: ROTULO_DE_ABRIR_NUMA_ABA });
    expect(abrir.getAttribute("href")).toBe(FOTO_DE_AGORA);
    expect(abrir.getAttribute("target")).toBe("_blank");
    expect(abrir.getAttribute("rel")).toBe("noreferrer noopener");
    expect(within(post).queryByRole("button", { name: "Baixar foto" })).toBeNull();
    expect(salvos).toEqual([]);
  });

  it("o Baixar todos pede os endereços uma vez e salva os três, um depois do outro, com dois dígitos", async () => {
    const enderecos = vi.fn(async (): Promise<RespostaDosEnderecos> => ({ ok: true, post: carrossel("agora-") }));
    await procurarCom(achou(carrossel()), enderecos);
    const post = await oPost();
    await act(async () => {
      fireEvent.click(within(post).getByRole("button", { name: "Baixar todos" }));
    });
    await waitFor(
      () => expect(salvos.map((s) => s.nome)).toEqual([`loja_${CODIGO}_01.jpg`, `loja_${CODIGO}_02.mp4`, `loja_${CODIGO}_03.jpg`]),
      { timeout: 3000 }
    );
    expect(enderecos).toHaveBeenCalledTimes(1);
    expect(buscados).toEqual([`${CDN}/agora-1.jpg`, `${CDN}/agora-2.mp4`, `${CDN}/agora-3.jpg`]);
  });
});

describe("a legenda recolhida e o ver tudo (o achado 392)", () => {
  it("conta as linhas de tela da legenda com folga: cada parágrafo, e mais uma a cada 30 letras, com o emoji valendo 2", () => {
    expect(LETRAS_POR_LINHA_NO_CELULAR).toBe(30);
    const letras = (n: number) => "a".repeat(n);
    expect(linhasDaLegenda("Uma legenda")).toBe(1);
    expect(linhasDaLegenda(letras(30))).toBe(1);
    expect(linhasDaLegenda(letras(31))).toBe(2);
    expect(linhasDaLegenda(letras(90))).toBe(3);
    expect(linhasDaLegenda(letras(91))).toBe(4);
    expect(linhasDaLegenda(letras(140))).toBe(5);
    // Uma abertura de 100 letras em maiúsculas passa das três linhas no celular de 360 px.
    expect(linhasDaLegenda("A".repeat(100))).toBe(4);
    expect(linhasDaLegenda("um\ndois\ntrês")).toBe(3);
    expect(linhasDaLegenda("um\ndois\ntrês\nquatro")).toBe(4);
    // A linha em branco conta: o whitespace-pre-line a mostra.
    expect(linhasDaLegenda("um\n\ndois\n")).toBe(4);
    // Um parágrafo longo no meio de três curtos passa das três linhas.
    expect(linhasDaLegenda(`um\n${letras(40)}\ntrês`)).toBe(4);
    // O emoji conta 2 (ele desenha com mais de duas letras de largura), e conta como um, e não como as duas metades
    // dele: 15 cabem numa linha, e 16 passam para a segunda.
    expect(linhasDaLegenda("🙂".repeat(15))).toBe(1);
    expect(linhasDaLegenda("🙂".repeat(16))).toBe(2);
  });

  it("uma legenda de 140 letras, que passa das três linhas no celular, tem o ver tudo, e ele abre e fecha", async () => {
    const longa = "Uma legenda de verdade costuma ter uma frase de abertura, um parágrafo do meio e um convite no fim, e passa disso.".padEnd(140, ".");
    expect([...longa]).toHaveLength(140);
    await procurarCom(achou(foto(longa)));
    const post = await oPost();
    const texto = within(post).getByText(longa);
    expect(texto.className).toContain("line-clamp-3");
    await act(async () => {
      fireEvent.click(within(post).getByRole("button", { name: "ver tudo" }));
    });
    expect(texto.className).not.toContain("line-clamp-3");
    await act(async () => {
      fireEvent.click(within(post).getByRole("button", { name: "ver menos" }));
    });
    expect(texto.className).toContain("line-clamp-3");
  });
});

describe("o Copiar legenda", () => {
  it("copia o texto da tela e diz Legenda copiada", async () => {
    await procurarCom(achou(foto("O texto da legenda")));
    const post = await oPost();
    await act(async () => {
      fireEvent.click(within(post).getByRole("button", { name: "Copiar legenda" }));
    });
    expect(escrever).toHaveBeenCalledWith("O texto da legenda");
    expect((await within(post).findByRole("status")).textContent).toBe(FRASE_DA_LEGENDA_COPIADA);
  });

  it("se a cópia falhar, a tela pede para copiar à mão", async () => {
    escrever.mockImplementation(async () => {
      throw new Error("sem permissão");
    });
    await procurarCom(achou(foto("O texto da legenda")));
    const post = await oPost();
    await act(async () => {
      fireEvent.click(within(post).getByRole("button", { name: "Copiar legenda" }));
    });
    expect((await within(post).findByRole("alert")).textContent).toBe(FRASE_DA_COPIA_QUE_FALHOU);
  });
});
