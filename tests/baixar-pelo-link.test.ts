import { describe, expect, it } from "vitest";
import {
  codigoDoLink,
  FRASE_DE_OUTRO_HOST,
  FRASE_DO_LINK_DE_COMPARTILHAMENTO,
  FRASE_DO_PERFIL,
  FRASE_DO_STORY,
  fraseDoNaoAchado,
  postParaBaixar,
  PRAZO_DA_PROCURA_MS,
  procurarNasPaginas,
  TETO_DE_PAGINAS,
  type PaginaParaProcurar,
} from "@/lib/baixar-pelo-link";
import { fraseDoBaixarTodos, mostraBaixarTodos, nomeDoArquivo } from "@/lib/baixar-pelo-link-tela";

// O "BAIXAR PELO LINK", A PARTE SEM REDE (docs/specs/2026-11-27-baixar-pelo-link.md, "Os testes"): o código
// do link colado, o post no formato da tela, o nome do arquivo e a procura nas páginas. A procura recebe o
// leitor de páginas e o relógio como argumentos, e por isso o teto e o prazo se medem aqui sem rede e sem
// esperar 40 s de verdade.

const CODIGO = "DAbc_12-xyZ";

describe("codigoDoLink: as formas aceitas", () => {
  it.each([
    ["https://www.instagram.com/p/DAbc_12-xyZ/", "o permalink que a Meta devolve"],
    ["https://www.instagram.com/reel/DAbc_12-xyZ/", "o reel"],
    ["https://www.instagram.com/reels/DAbc_12-xyZ/", "o /reels/ do app"],
    ["https://www.instagram.com/tv/DAbc_12-xyZ/", "o /tv/ antigo"],
    ["instagram.com/p/DAbc_12-xyZ", "sem https, sem www e sem a barra final"],
    ["http://instagram.com/p/DAbc_12-xyZ/", "com http"],
    ["https://m.instagram.com/p/DAbc_12-xyZ/", "com m."],
    ["https://WWW.Instagram.COM/p/DAbc_12-xyZ/", "com o host em maiúsculas"],
    // O igsh é inventado (o base64 de "0000000000"): o de verdade liga o link a quem o compartilhou.
    ["https://www.instagram.com/p/DAbc_12-xyZ/?igsh=MDAwMDAwMDAwMA==", "com o ?igsh= do app do celular"],
    ["https://www.instagram.com/reel/DAbc_12-xyZ/?utm_source=ig_web_copy_link#comentarios", "com query e #"],
    ["https://www.instagram.com/perfil.da_loja/p/DAbc_12-xyZ/", "com o nome do perfil antes"],
    ["https://www.instagram.com/perfil/reel/DAbc_12-xyZ", "com o perfil antes, num reel"],
    ["   https://www.instagram.com/p/DAbc_12-xyZ/  \n", "com espaços em volta"],
  ])("%s (%s)", (link) => {
    expect(codigoDoLink(link)).toEqual({ ok: true, codigo: CODIGO });
  });

  it("o código vai de 5 a 64 caracteres", () => {
    expect(codigoDoLink("instagram.com/p/abcde")).toEqual({ ok: true, codigo: "abcde" });
    expect(codigoDoLink(`instagram.com/p/${"a".repeat(64)}`)).toEqual({ ok: true, codigo: "a".repeat(64) });
    expect(codigoDoLink("instagram.com/p/abcd")).toEqual({ ok: false, motivo: FRASE_DE_OUTRO_HOST });
    expect(codigoDoLink(`instagram.com/p/${"a".repeat(65)}`)).toEqual({ ok: false, motivo: FRASE_DE_OUTRO_HOST });
  });
});

describe("codigoDoLink: as recusas, cada uma com a sua frase", () => {
  it.each([
    ["https://www.tiktok.com/@perfil/video/123456", FRASE_DE_OUTRO_HOST, "outro host"],
    ["https://instagram.com.exemplo.com/p/DAbc_12-xyZ/", FRASE_DE_OUTRO_HOST, "um host que só começa como o do Instagram"],
    ["https://exemploinstagram.com/p/DAbc_12-xyZ/", FRASE_DE_OUTRO_HOST, "um host que só termina como o do Instagram"],
    ["", FRASE_DE_OUTRO_HOST, "vazio"],
    ["não é link", FRASE_DE_OUTRO_HOST, "texto solto"],
    ["https://www.instagram.com/", FRASE_DE_OUTRO_HOST, "a página inicial"],
    ["https://www.instagram.com/p/", FRASE_DE_OUTRO_HOST, "o /p/ sem código"],
    ["https://www.instagram.com/p/DAb$c/", FRASE_DE_OUTRO_HOST, "um código com caractere fora da regra"],
    ["https://www.instagram.com/share/BAxyz12345/", FRASE_DO_LINK_DE_COMPARTILHAMENTO, "o /share/"],
    ["https://www.instagram.com/share/reel/BAxyz12345/", FRASE_DO_LINK_DE_COMPARTILHAMENTO, "o /share/reel/"],
    ["https://www.instagram.com/stories/perfil/3456789012345678901/", FRASE_DO_STORY, "um story"],
    ["https://www.instagram.com/perfil.da_loja/", FRASE_DO_PERFIL, "um perfil"],
    ["https://www.instagram.com/perfil.da_loja", FRASE_DO_PERFIL, "um perfil sem a barra final"],
    ["https://www.instagram.com/perfil/reels/", FRASE_DO_PERFIL, "a aba de reels de um perfil"],
  ])("%s (%s)", (link, frase) => {
    expect(codigoDoLink(link)).toEqual({ ok: false, motivo: frase });
  });
});

describe("postParaBaixar", () => {
  const FOTO = "https://scontent-gru2-1.cdninstagram.com/v/t51/foto.jpg?stp=dst-jpg&_nc_ht=x";
  const VIDEO = "https://scontent-gru1-1.cdninstagram.com/o1/v/t16/video.mp4?efg=x";
  const CAPA = "https://scontent-gru2-2.cdninstagram.com/v/t51/capa.jpg?stp=x";
  const FB = "https://video.xx.fbcdn.net/v/t42/video.mp4?x=1";

  it("uma foto: a capa é a própria foto", () => {
    expect(
      postParaBaixar({ id: "179001", media_type: "IMAGE", media_url: FOTO, caption: "Olá", permalink: "x" })
    ).toEqual({ id: "179001", tipo: "foto", legenda: "Olá", itens: [{ n: 1, tipo: "foto", url: FOTO, capa: FOTO }] });
  });

  it("um vídeo com o arquivo: a capa é a thumbnail, e o fbcdn.net também é da Meta", () => {
    expect(
      postParaBaixar({ id: "179002", media_type: "VIDEO", media_product_type: "REELS", media_url: FB, thumbnail_url: CAPA })
    ).toEqual({ id: "179002", tipo: "video", legenda: null, itens: [{ n: 1, tipo: "video", url: FB, capa: CAPA }] });
  });

  it("um vídeo sem o media_url: a url é null, e a capa continua", () => {
    expect(postParaBaixar({ id: "179003", media_type: "VIDEO", thumbnail_url: CAPA, caption: "x" }).itens).toEqual([
      { n: 1, tipo: "video", url: null, capa: CAPA },
    ]);
  });

  it("um carrossel misto, com o vídeo no meio, na ordem dos filhos", () => {
    const post = postParaBaixar({
      id: "179004",
      media_type: "CAROUSEL_ALBUM",
      caption: "Três",
      children: {
        data: [
          { id: "1", media_type: "IMAGE", media_url: FOTO },
          { id: "2", media_type: "VIDEO", media_url: VIDEO, thumbnail_url: CAPA },
          { id: "3", media_type: "IMAGE", media_url: FOTO },
        ],
      },
    });
    expect(post).toEqual({
      id: "179004",
      tipo: "carrossel",
      legenda: "Três",
      itens: [
        { n: 1, tipo: "foto", url: FOTO, capa: FOTO },
        { n: 2, tipo: "video", url: VIDEO, capa: CAPA },
        { n: 3, tipo: "foto", url: FOTO, capa: FOTO },
      ],
    });
  });

  it("a legenda ausente, vazia ou só com espaços vira null; a que tem texto passa inteira", () => {
    const legenda = (caption: unknown) => postParaBaixar({ id: "1", media_type: "IMAGE", media_url: FOTO, caption }).legenda;
    expect(legenda(undefined)).toBeNull();
    expect(legenda("")).toBeNull();
    expect(legenda("  \n\t ")).toBeNull();
    expect(legenda("  Com espaço em volta \n")).toBe("  Com espaço em volta \n");
  });

  it("um endereço fora da Meta vira null, no arquivo e na capa", () => {
    const post = postParaBaixar({
      id: "179005",
      media_type: "VIDEO",
      media_url: "https://exemplo.com/video.mp4",
      thumbnail_url: "http://scontent.cdninstagram.com/capa.jpg",
    });
    expect(post.itens).toEqual([{ n: 1, tipo: "video", url: null, capa: null }]);
    expect(postParaBaixar({ id: "1", media_type: "IMAGE", media_url: "https://cdninstagram.com.exemplo.com/f.jpg" }).itens[0].url).toBeNull();
  });
});

describe("nomeDoArquivo", () => {
  it("um item só: conta_CODIGO, sem número", () => {
    expect(nomeDoArquivo("loja", CODIGO, 1, 1, "video/mp4", "video")).toBe(`loja_${CODIGO}.mp4`);
  });

  it("num carrossel, o número tem dois dígitos, para a ordem se manter na pasta", () => {
    expect(nomeDoArquivo("loja", CODIGO, 3, 20, "image/jpeg", "foto")).toBe(`loja_${CODIGO}_03.jpg`);
    expect(nomeDoArquivo("loja", CODIGO, 12, 20, "image/jpeg", "foto")).toBe(`loja_${CODIGO}_12.jpg`);
  });

  it("a extensão sai do tipo do blob", () => {
    expect(nomeDoArquivo("l", "c0d1g", 1, 1, "image/png", "foto")).toBe("l_c0d1g.png");
    expect(nomeDoArquivo("l", "c0d1g", 1, 1, "image/webp", "foto")).toBe("l_c0d1g.webp");
    expect(nomeDoArquivo("l", "c0d1g", 1, 1, "IMAGE/JPEG; charset=binary", "foto")).toBe("l_c0d1g.jpg");
    // O tipo do blob vence o do item: um "foto" que chega como mp4 sai como mp4.
    expect(nomeDoArquivo("l", "c0d1g", 1, 1, "video/mp4", "foto")).toBe("l_c0d1g.mp4");
  });

  it("sem o tipo do blob, ou com um desconhecido, a extensão sai do tipo do item", () => {
    expect(nomeDoArquivo("l", "c0d1g", 1, 1, null, "video")).toBe("l_c0d1g.mp4");
    expect(nomeDoArquivo("l", "c0d1g", 1, 1, "", "foto")).toBe("l_c0d1g.jpg");
    expect(nomeDoArquivo("l", "c0d1g", 2, 2, "application/octet-stream", "video")).toBe("l_c0d1g_02.mp4");
  });
});

describe("a tela: o Baixar todos e o andamento", () => {
  const item = (n: number, url: string | null) => ({ n, tipo: "foto" as const, url, capa: url });

  it("o Baixar todos só aparece num carrossel com mais de um item que tenha arquivo", () => {
    expect(mostraBaixarTodos({ id: "1", tipo: "carrossel", legenda: null, itens: [item(1, "u"), item(2, "u")] })).toBe(true);
    expect(mostraBaixarTodos({ id: "1", tipo: "carrossel", legenda: null, itens: [item(1, "u"), item(2, null)] })).toBe(false);
    expect(mostraBaixarTodos({ id: "1", tipo: "foto", legenda: null, itens: [item(1, "u")] })).toBe(false);
  });

  it("o andamento diz quantos já foram e quantos são", () => {
    expect(fraseDoBaixarTodos(3, 20)).toBe("Baixando 3 de 20…");
  });
});

// ---------- A procura ----------

/** Uma conta falsa: `paginas[i]` é a página i, e cada leitura fica anotada com o `after` que recebeu. */
function contaFalsa(paginas: PaginaParaProcurar[]) {
  const pedidos: (string | null)[] = [];
  const lerPagina = async (after: string | null) => {
    pedidos.push(after);
    const pagina = paginas[pedidos.length - 1];
    if (!pagina) throw new Error(`pedido de página a mais: o ${pedidos.length}º`);
    return pagina;
  };
  return { pedidos, lerPagina };
}

const pagina = (n: number, after: string | null, extra: Record<string, unknown>[] = []): PaginaParaProcurar => ({
  itens: [
    ...Array.from({ length: 100 - extra.length }, (_, i) => ({
      id: `${n}${i}`,
      shortcode: `outro${n}x${i}`,
      permalink: `https://www.instagram.com/p/outro${n}x${i}/`,
    })),
    ...extra,
  ],
  after,
});

const relogioParado = () => 0;

describe("procurarNasPaginas", () => {
  it("acha na página 1, sem pedir a 2", async () => {
    const conta = contaFalsa([pagina(1, "c1", [{ id: "achado", shortcode: CODIGO, permalink: "x" }])]);
    expect(await procurarNasPaginas(CODIGO, conta.lerPagina, relogioParado, 0)).toEqual({ achado: true, id: "achado" });
    expect(conta.pedidos).toEqual([null]);
  });

  it("acha na página 3, seguindo o after de cada página", async () => {
    const conta = contaFalsa([
      pagina(1, "cursor-1"),
      pagina(2, "cursor-2"),
      pagina(3, "cursor-3", [{ id: "achado", shortcode: CODIGO, permalink: "x" }]),
    ]);
    expect(await procurarNasPaginas(CODIGO, conta.lerPagina, relogioParado, 0)).toEqual({ achado: true, id: "achado" });
    expect(conta.pedidos).toEqual([null, "cursor-1", "cursor-2"]);
  });

  it("acha pelo código do permalink quando o shortcode não vem", async () => {
    const conta = contaFalsa([
      pagina(1, null, [{ id: "pelo-permalink", permalink: `https://www.instagram.com/reel/${CODIGO}/` }]),
    ]);
    expect(await procurarNasPaginas(CODIGO, conta.lerPagina, relogioParado, 0)).toEqual({
      achado: true,
      id: "pelo-permalink",
    });
  });

  it("o teto: dez páginas, e o 11º pedido nunca sai", async () => {
    const conta = contaFalsa(Array.from({ length: TETO_DE_PAGINAS + 1 }, (_, i) => pagina(i + 1, `c${i + 1}`)));
    expect(await procurarNasPaginas(CODIGO, conta.lerPagina, relogioParado, 0)).toEqual({
      achado: false,
      motivo: "teto",
      vistos: 1000,
    });
    expect(conta.pedidos).toHaveLength(10);
  });

  it("o prazo: com páginas de 15 s, a 4ª não começa, porque os 40 s passaram", async () => {
    let agora = 1_000_000;
    const conta = contaFalsa(Array.from({ length: 10 }, (_, i) => pagina(i + 1, `c${i + 1}`)));
    const lenta = async (after: string | null) => {
      agora += 15_000;
      return conta.lerPagina(after);
    };
    expect(await procurarNasPaginas(CODIGO, lenta, () => agora, 1_000_000)).toEqual({
      achado: false,
      motivo: "prazo",
      vistos: 300,
    });
    expect(conta.pedidos).toHaveLength(3);
  });

  it("o prazo conta do início da action, e não do começo da procura", async () => {
    const conta = contaFalsa([pagina(1, "c1")]);
    const inicio = 5_000;
    expect(await procurarNasPaginas(CODIGO, conta.lerPagina, () => inicio + PRAZO_DA_PROCURA_MS, inicio)).toEqual({
      achado: false,
      motivo: "prazo",
      vistos: 0,
    });
    expect(conta.pedidos).toEqual([]);
  });

  it("o fim da lista sem next: para ali, sem pedir mais", async () => {
    const conta = contaFalsa([pagina(1, "c1"), { itens: [{ id: "9", shortcode: "outro", permalink: "x" }], after: null }]);
    expect(await procurarNasPaginas(CODIGO, conta.lerPagina, relogioParado, 0)).toEqual({
      achado: false,
      motivo: "fim",
      vistos: 101,
    });
    expect(conta.pedidos).toHaveLength(2);
  });

  it("o erro de uma leitura sobe, para a action dizer a frase do Instagram", async () => {
    const falha = new Error("a Meta caiu");
    await expect(procurarNasPaginas(CODIGO, async () => Promise.reject(falha), relogioParado, 0)).rejects.toBe(falha);
  });
});

describe("fraseDoNaoAchado", () => {
  it("o teto fala dos 1.000 mais recentes", () => {
    expect(fraseDoNaoAchado({ motivo: "teto", vistos: 1000 }, "loja")).toBe(
      "Não achei esse post nos 1.000 mais recentes da @loja. Confira se o link é desta conta: o Método Chat só baixa os posts da conta escolhida no menu."
    );
  });

  it("o teto com páginas curtas diz quantos foram olhados, e não os 1.000 (o achado 389)", () => {
    const confira = "Confira se o link é desta conta: o Método Chat só baixa os posts da conta escolhida no menu.";
    expect(fraseDoNaoAchado({ motivo: "teto", vistos: 950 }, "loja")).toBe(
      `Não achei esse post nos 950 mais recentes da @loja. ${confira}`
    );
    expect(fraseDoNaoAchado({ motivo: "teto", vistos: 1 }, "loja")).toBe(
      `Não achei esse post nos posts mais recentes da @loja. ${confira}`
    );
  });

  it("o prazo diz quantos posts foram olhados", () => {
    expect(fraseDoNaoAchado({ motivo: "prazo", vistos: 300 }, "loja")).toBe(
      "Não terminei de procurar a tempo: olhei os 300 posts mais recentes da @loja e não achei esse. Tente de novo."
    );
  });

  it("o fim da lista diz quantos posts a conta tem", () => {
    expect(fraseDoNaoAchado({ motivo: "fim", vistos: 105 }, "loja")).toBe(
      "Não achei esse post entre os 105 posts da @loja. Confira se o link é desta conta: o Método Chat só baixa os posts da conta escolhida no menu."
    );
    expect(fraseDoNaoAchado({ motivo: "fim", vistos: 1200 }, "loja")).toContain("entre os 1.200 posts da @loja.");
  });

  it("o 0 e o 1 têm frase própria, e nenhuma diz 'os 1 posts' nem 'os 0 posts'", () => {
    const confira = "Confira se o link é desta conta: o Método Chat só baixa os posts da conta escolhida no menu.";
    expect(fraseDoNaoAchado({ motivo: "fim", vistos: 0 }, "loja")).toBe(`Não achei esse post: a @loja não tem posts. ${confira}`);
    expect(fraseDoNaoAchado({ motivo: "fim", vistos: 1 }, "loja")).toBe(
      `Não achei esse post: a @loja tem um post só, e é outro. ${confira}`
    );
    expect(fraseDoNaoAchado({ motivo: "prazo", vistos: 0 }, "loja")).toBe(
      "Não terminei de procurar a tempo: não cheguei a olhar os posts da @loja. Tente de novo."
    );
    expect(fraseDoNaoAchado({ motivo: "prazo", vistos: 1 }, "loja")).toBe(
      "Não terminei de procurar a tempo: olhei o post mais recente da @loja e não achei esse. Tente de novo."
    );
  });
});
