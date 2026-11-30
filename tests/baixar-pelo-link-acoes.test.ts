import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Account } from "@/lib/db";
import { enderecosDoPost, procurarPost } from "@/app/publicar/baixar/actions";
import {
  FRASE_DO_INSTAGRAM,
  FRASE_DO_LINK_DE_COMPARTILHAMENTO,
  FRASE_DO_POST_INVALIDO,
  FRASE_DE_OUTRO_HOST,
  FRASE_SEM_CONTA,
  POSTS_POR_PAGINA,
} from "@/lib/baixar-pelo-link";

// AS DUAS ACTIONS DO "BAIXAR PELO LINK" (docs/specs/2026-11-27-baixar-pelo-link.md, "Os testes"), rodadas de
// verdade: `procurarPost` e `enderecosDoPost`, de app/publicar/baixar/actions.ts, com o lib/ig.ts de verdade
// por baixo.
//
// TRÊS DUBLÊS, E O PORQUÊ DE CADA UM:
//
//   O `fetch` (`vi.stubGlobal`). O lib/ig.ts recusa o dublê do `fetch` para o PORTÃO DE FOLLOW (o cabeçalho
//   de lá, "O QUE FOI RECUSADO"), porque o `checkFollowsAccount` engole o erro e o teste mediria o ramo
//   errado. Aqui é o contrário: o `graphFetch` roda inteiro (o `res.ok`, o `IgError`, o `JSON.parse` e a
//   troca do `TimeoutError` pelo `IgTimeoutError`), e só o fio muda. A URL de cada pedido fica anotada, e é
//   por ela que se confere o token, o `after` e os campos.
//
//   A sessão e a conta escolhida (`vi.mock` de @/lib/exigir-sessao e de @/lib/account), de fábrica e sem
//   `importOriginal`: os módulos de verdade puxam o banco (lib/db.ts) e o `cookies()` do Next, e esta suíte
//   é a pura. A conferência de que cada action CHAMA as duas é das varreduras (tests/sessao-nas-actions.test.ts
//   e tests/acesso-nas-actions.test.ts); aqui se mede o que a action faz com o que elas devolvem.
//
// POR QUE NÃO A INTEGRAÇÃO, no molde de testes-integracao/acoes-que-falam.integracao.ts: a promessa da spec
// é que a action só usa o token da conta que o login escolheu, e ela não depende do banco. A integração
// mediria a mesma coisa com o Docker de pé (a decisão está no plano, com a auditoria).
//
// O RELÓGIO: só o `Date` é falso, e só no caso do prazo (`toFake: ["Date"]`). Os temporizadores continuam os
// de verdade, e o `AbortSignal.timeout` do `graphFetch` não é tocado.
//
// Os `vi.mock` abaixo sobem para antes dos imports (o vitest os iça), e por isso as actions já carregam com
// os dublês.

const estado = vi.hoisted(() => ({
  sessao: true,
  conta: null as unknown,
  chamadas: [] as string[],
}));

vi.mock("@/lib/exigir-sessao", () => ({
  exigirSessao: async () => {
    estado.chamadas.push("sessao");
    if (!estado.sessao) throw new Error("NEXT_REDIRECT;replace;/entrar;307;");
  },
}));

vi.mock("@/lib/account", () => ({
  getSelectedAccount: async () => {
    estado.chamadas.push("conta");
    return estado.conta;
  },
}));

type Json = Record<string, unknown>;

// Contas inventadas: nenhum nome nem token de verdade entra em teste (COMECE-AQUI.md:7).
const conta = (ig_user_id: string, username: string, access_token: string): Account => ({
  ig_user_id,
  username,
  name: null,
  profile_picture_url: null,
  access_token,
  token_expires_at: null,
  connected_at: null,
  created_at: new Date(0),
});
const TOKEN_A = "token-da-conta-a-que-nao-vale-nada";
const TOKEN_B = "token-da-conta-b-que-nao-vale-nada";
const CONTA_A = conta("17841400000000001", "loja_a", TOKEN_A);
const CONTA_B = conta("17841400000000002", "loja_b", TOKEN_B);

const CODIGO = "DAbc_12-xyZ";
const LINK = `https://www.instagram.com/p/${CODIGO}/?igsh=abc`;
const ID_DO_POST = "17900000000000099";
const FOTO = "https://scontent-gru2-1.cdninstagram.com/v/t51/foto.jpg?stp=x";
const POST_DA_META: Json = { id: ID_DO_POST, media_type: "IMAGE", media_url: FOTO, caption: "Legenda", permalink: "x" };

let pedidos: URL[];
let responder: (u: URL) => Response | Promise<Response>;

beforeEach(() => {
  estado.sessao = true;
  estado.conta = CONTA_B;
  estado.chamadas = [];
  pedidos = [];
  responder = () => new Response("{}", { status: 500 });
  vi.stubGlobal(
    "fetch",
    vi.fn(async (entrada: string) => {
      const u = new URL(entrada);
      pedidos.push(u);
      return responder(u);
    })
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

/** Uma página de `n` posts que não são o procurado, mais os `extra` no fim. */
const pagina = (n: number, extra: Json[] = []): Json[] => [
  ...Array.from({ length: n - extra.length }, (_, i) => ({
    id: `1${i}`,
    shortcode: `outro${i}`,
    permalink: `https://www.instagram.com/p/outro${i}/`,
  })),
  ...extra,
];

/**
 * A Meta falsa: a lista da conta em páginas, com o cursor `cursor-N` e o `paging.next` só quando há página
 * seguinte (a última traz o cursor, mas não o `next`), e os posts por id. O resto é o erro 400 da Meta.
 */
function metaFalsa(paginas: Json[][], midias: Record<string, Json> = {}, aCadaPagina?: () => void) {
  return (u: URL): Response => {
    if (/^\/v25\.0\/\d+\/media$/.test(u.pathname)) {
      aCadaPagina?.();
      const after = u.searchParams.get("after");
      const i = after ? Number(after.replace("cursor-", "")) : 0;
      const temMais = i + 1 < paginas.length;
      return Response.json({
        data: paginas[i] ?? [],
        paging: { cursors: { before: "x", after: `cursor-${i + 1}` }, ...(temMais ? { next: "https://graph.instagram.com/next" } : {}) },
      });
    }
    const id = u.pathname.match(/^\/v25\.0\/(\d+)$/)?.[1];
    if (id && midias[id]) return Response.json(midias[id]);
    return Response.json({ error: { message: "Unsupported get request", code: 100 } }, { status: 400 });
  };
}

const pedidosDaLista = () => pedidos.filter((u) => u.pathname.endsWith("/media"));
const pedidosDoPost = () => pedidos.filter((u) => !u.pathname.endsWith("/media"));

describe("procurarPost", () => {
  it("acha o post na página 1 e devolve o post, a conta e o código do link", async () => {
    responder = metaFalsa([pagina(100, [{ id: ID_DO_POST, shortcode: CODIGO, permalink: "x" }])], { [ID_DO_POST]: POST_DA_META });
    expect(await procurarPost(LINK)).toEqual({
      ok: true,
      post: { id: ID_DO_POST, tipo: "foto", legenda: "Legenda", itens: [{ n: 1, tipo: "foto", url: FOTO, capa: FOTO }] },
      conta: "loja_b",
      codigo: CODIGO,
    });
    expect(estado.chamadas).toEqual(["sessao", "conta"]);
    expect(pedidosDaLista()).toHaveLength(1);
    expect(pedidosDoPost().map((u) => u.pathname)).toEqual([`/v25.0/${ID_DO_POST}`]);
    expect(pedidosDoPost()[0].searchParams.get("fields")).toBe(
      "id,media_type,media_product_type,media_url,thumbnail_url,caption,permalink,shortcode,children{id,media_type,media_url,thumbnail_url}"
    );
  });

  it("acha na página 3, seguindo o after, com a página leve de 100", async () => {
    responder = metaFalsa([pagina(100), pagina(100), pagina(100, [{ id: ID_DO_POST, shortcode: CODIGO, permalink: "x" }])], {
      [ID_DO_POST]: POST_DA_META,
    });
    const r = await procurarPost(LINK);
    expect(r.ok).toBe(true);
    expect(pedidosDaLista().map((u) => u.searchParams.get("after"))).toEqual([null, "cursor-1", "cursor-2"]);
    for (const u of pedidosDaLista()) {
      expect(u.searchParams.get("fields")).toBe("id,shortcode,permalink");
      expect(u.searchParams.get("limit")).toBe(String(POSTS_POR_PAGINA));
    }
  });

  it("o teto: dez páginas, nenhum 11º pedido, e a frase dos 1.000", async () => {
    responder = metaFalsa(Array.from({ length: 12 }, () => pagina(100)));
    expect(await procurarPost(LINK)).toEqual({
      ok: false,
      frase:
        "Não achei esse post nos 1.000 mais recentes da @loja_b. Confira se o link é desta conta: o Método Chat só baixa os posts da conta escolhida no menu.",
    });
    expect(pedidosDaLista()).toHaveLength(10);
    expect(pedidosDoPost()).toHaveLength(0);
  });

  it("o prazo: com páginas de 15 s, a 4ª não começa, e a frase diz quantos foram olhados", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-11-30T12:00:00Z"));
    responder = metaFalsa(Array.from({ length: 10 }, () => pagina(100)), {}, () => {
      vi.setSystemTime(Date.now() + 15_000);
    });
    expect(await procurarPost(LINK)).toEqual({
      ok: false,
      frase: "Não terminei de procurar a tempo: olhei os 300 posts mais recentes da @loja_b e não achei esse. Tente de novo.",
    });
    expect(pedidosDaLista()).toHaveLength(3);
  });

  it("o fim da lista sem next: para ali, e diz quantos posts a conta tem", async () => {
    responder = metaFalsa([pagina(100), pagina(5)]);
    expect(await procurarPost(LINK)).toEqual({
      ok: false,
      frase:
        "Não achei esse post entre os 105 posts da @loja_b. Confira se o link é desta conta: o Método Chat só baixa os posts da conta escolhida no menu.",
    });
    expect(pedidosDaLista()).toHaveLength(2);
  });

  it("o IgError da Meta vira a frase do Instagram", async () => {
    responder = () => Response.json({ error: { message: "x", code: 4 } }, { status: 400 });
    expect(await procurarPost(LINK)).toEqual({ ok: false, frase: FRASE_DO_INSTAGRAM });
  });

  it("o IgTimeoutError (a leitura que passa do teto) vira a mesma frase", async () => {
    // O lib/ig.ts troca o erro pelo IgTimeoutError só quando ele é um Error de nome "TimeoutError".
    expect(new DOMException("x", "TimeoutError")).toBeInstanceOf(Error);
    responder = () => Promise.reject(new DOMException("The operation was aborted due to timeout", "TimeoutError"));
    expect(await procurarPost(LINK)).toEqual({ ok: false, frase: FRASE_DO_INSTAGRAM });
  });

  it("o IgError na releitura do post achado também vira a frase do Instagram", async () => {
    responder = metaFalsa([pagina(100, [{ id: ID_DO_POST, shortcode: CODIGO, permalink: "x" }])]);
    expect(await procurarPost(LINK)).toEqual({ ok: false, frase: FRASE_DO_INSTAGRAM });
    expect(pedidosDoPost()).toHaveLength(1);
  });

  it("o link recusado não chama o Instagram, e diz por quê", async () => {
    expect(await procurarPost("https://www.instagram.com/share/BAxyz12345/")).toEqual({
      ok: false,
      frase: FRASE_DO_LINK_DE_COMPARTILHAMENTO,
    });
    expect(await procurarPost({} as unknown as string)).toEqual({ ok: false, frase: FRASE_DE_OUTRO_HOST });
    expect(pedidos).toHaveLength(0);
  });
});

describe("enderecosDoPost", () => {
  it("relê o post pelo id e devolve os endereços de agora", async () => {
    responder = metaFalsa([], { [ID_DO_POST]: POST_DA_META });
    expect(await enderecosDoPost(ID_DO_POST)).toEqual({
      ok: true,
      post: { id: ID_DO_POST, tipo: "foto", legenda: "Legenda", itens: [{ n: 1, tipo: "foto", url: FOTO, capa: FOTO }] },
    });
    expect(estado.chamadas).toEqual(["sessao", "conta"]);
    expect(pedidos.map((u) => u.pathname)).toEqual([`/v25.0/${ID_DO_POST}`]);
  });

  it("o mediaId que não é só dígitos é recusado sem chamar o Instagram", async () => {
    for (const id of ["12a", "", " 123", "123/media", "../me", "123?fields=x", {} as unknown as string]) {
      expect(await enderecosDoPost(id)).toEqual({ ok: false, frase: FRASE_DO_POST_INVALIDO });
    }
    expect(pedidos).toHaveLength(0);
  });

  it("o erro do Instagram vira a frase", async () => {
    responder = metaFalsa([]);
    expect(await enderecosDoPost(ID_DO_POST)).toEqual({ ok: false, frase: FRASE_DO_INSTAGRAM });
  });
});

describe("as duas actions, sem sessão e sem conta", () => {
  it("sem sessão, nenhuma passa da conferência: nem a conta é lida, nem o Instagram é chamado", async () => {
    estado.sessao = false;
    await expect(procurarPost(LINK)).rejects.toThrow("NEXT_REDIRECT");
    await expect(enderecosDoPost(ID_DO_POST)).rejects.toThrow("NEXT_REDIRECT");
    expect(estado.chamadas).toEqual(["sessao", "sessao"]);
    expect(pedidos).toHaveLength(0);
  });

  it("sem conta escolhida, as duas dizem a frase e não chamam o Instagram", async () => {
    estado.conta = null;
    expect(await procurarPost(LINK)).toEqual({ ok: false, frase: FRASE_SEM_CONTA });
    expect(await enderecosDoPost(ID_DO_POST)).toEqual({ ok: false, frase: FRASE_SEM_CONTA });
    expect(pedidos).toHaveLength(0);
  });
});

describe("o token é o da conta escolhida, e não o de outra", () => {
  it("todos os pedidos das duas actions levam o token da conta escolhida, e a lista é a dela", async () => {
    estado.conta = CONTA_B;
    responder = metaFalsa([pagina(100), pagina(100, [{ id: ID_DO_POST, shortcode: CODIGO, permalink: "x" }])], {
      [ID_DO_POST]: POST_DA_META,
    });
    expect((await procurarPost(LINK)).ok).toBe(true);
    expect((await enderecosDoPost(ID_DO_POST)).ok).toBe(true);
    // Três pedidos de lista e de post na procura (duas páginas e a releitura), e mais um no enderecosDoPost.
    expect(pedidos).toHaveLength(4);
    for (const u of pedidos) {
      expect(u.searchParams.get("access_token")).toBe(TOKEN_B);
      expect(u.href).not.toContain(TOKEN_A);
    }
    for (const u of pedidosDaLista()) expect(u.pathname).toBe(`/v25.0/${CONTA_B.ig_user_id}/media`);
    expect(CONTA_A.access_token).not.toBe(CONTA_B.access_token);
  });
});
