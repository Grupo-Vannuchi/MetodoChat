// AS PÁGINAS ABERTAS DIZEM O TEXTO APROVADO, INTEIRO, NA ORDEM E SEM NADA A MAIS (docs/specs/2026-12-17-youtube.md, §1, a
// Parte 1 do YouTube). O texto é o que a auditoria aprovou e a leitura jurídica leu em 21/12/2026, sem mudança. Ele mora
// em ./textos-das-paginas-abertas.json, um bloco por título, parágrafo ou item de lista, e o plano da Parte 1 confere esse
// arquivo contra o texto lido, por um roteiro. Aqui, cada página é desenhada em HTML de verdade, contra o banco
// descartável (a /termos, a política e a exclusão leem a `config`), e os blocos dela têm de ser IGUAIS aos do JSON, na
// ordem e sem nada a mais.
//
// OS BLOCOS: o fim de cada título, parágrafo ou item de lista vira uma quebra, e as marcas de dentro da frase (o link e
// o negrito) saem sem pôr espaço no lugar: um link no meio da frase não pode abrir um espaço que a pessoa não vê
// ("(/privacidade)", e não "( /privacidade )"). A comparação é bloco a bloco, como a do roteiro que confere o JSON: dois
// parágrafos num `<p>` só, ou um parágrafo partido em dois, também caem (o 812).
//
// O @ DO CONTATO é o da conta do Instagram do painel, pela `config`, como hoje: o JSON diz "@[a conta do painel]", e o
// arquivo grava uma conta de teste antes de desenhar. A data da versão dos termos vem do lib/termos.ts: o JSON diz
// "{data}", e um caso exige que ela seja uma data por extenso.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeAll, describe, expect, it } from "vitest";
import { bancoDescartavel } from "./harness";

type Pagina = "sobre" | "termos" | "privacidade" | "exclusao";
type ModuloSobre = typeof import("@/app/sobre/page");
type ModuloTermos = typeof import("@/app/termos/page");
type ModuloPrivacidade = typeof import("@/app/privacidade/page");
type ModuloExclusao = typeof import("@/app/exclusao-de-dados/page");
type ModuloVersao = typeof import("@/lib/termos");

const TEXTOS = JSON.parse(
  readFileSync(fileURLToPath(new URL("./textos-das-paginas-abertas.json", import.meta.url)), "utf8")
) as Record<Pagina, string[]>;
const PAGINAS: Pagina[] = ["sobre", "termos", "privacidade", "exclusao"];
const CONTA = "painel.de.teste";
const MESES = "janeiro|fevereiro|março|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro";

const banco = bancoDescartavel();

let sobre: ModuloSobre;
let termos: ModuloTermos;
let privacidade: ModuloPrivacidade;
let exclusao: ModuloExclusao;
let versao: ModuloVersao;

beforeAll(async () => {
  await banco.db().sql().query("update config set username = $1 where id = 1", [CONTA]);
  sobre = await import("@/app/sobre/page");
  termos = await import("@/app/termos/page");
  privacidade = await import("@/app/privacidade/page");
  exclusao = await import("@/app/exclusao-de-dados/page");
  versao = await import("@/lib/termos");
});

const desenhar: Record<Pagina, () => Promise<string>> = {
  sobre: async () => renderToStaticMarkup(sobre.default()),
  termos: async () => renderToStaticMarkup(await termos.default()),
  privacidade: async () => renderToStaticMarkup(await privacidade.default()),
  exclusao: async () => renderToStaticMarkup(await exclusao.default()),
};

/** Os blocos que a pessoa lê: o fim de cada título, parágrafo ou item de lista vira uma quebra; as outras marcas saem
 *  sem deixar espaço; as entidades voltam a ser letras; e cada linha fica com os espaços limpos, sem as vazias. */
const blocos = (html: string) =>
  html
    .replace(/<\/(p|li|h1|h2)>/g, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .split("\n")
    .map((linha) => linha.replace(/\s+/g, " ").trim())
    .filter((linha) => linha !== "");

/** Os blocos aprovados de uma página, com o @ da conta de teste e a data da versão dos termos. */
const esperado = (pagina: Pagina) =>
  TEXTOS[pagina].map((b) =>
    b.split("@[a conta do painel]").join(`@${CONTA}`).split("{data}").join(versao.TERMOS_DE_USO.data)
  );

describe("o texto aprovado, bloco a bloco, na ordem e sem nada a mais", () => {
  it("a /sobre", async () => {
    expect(blocos(await desenhar.sobre())).toEqual(esperado("sobre"));
  });

  it("a /termos", async () => {
    expect(blocos(await desenhar.termos())).toEqual(esperado("termos"));
  });

  it("a política de privacidade, com o YouTube e os cookies", async () => {
    expect(blocos(await desenhar.privacidade())).toEqual(esperado("privacidade"));
  });

  it("a exclusão de dados, com o YouTube", async () => {
    expect(blocos(await desenhar.exclusao())).toEqual(esperado("exclusao"));
  });
});

describe("os links e a data", () => {
  it("a /sobre liga a política, os termos, a exclusão e o login", async () => {
    const html = await desenhar.sobre();
    for (const href of ["/privacidade", "/termos", "/exclusao-de-dados", "/entrar"]) {
      expect(html, href).toContain(`href="${href}"`);
    }
  });

  it("a /termos liga os termos do YouTube, a política e a exclusão", async () => {
    const html = await desenhar.termos();
    for (const href of ["https://www.youtube.com/t/terms", "/privacidade", "/exclusao-de-dados"]) {
      expect(html, href).toContain(`href="${href}"`);
    }
  });

  it("a política liga os termos do YouTube, a política do Google, as permissões do Google e a exclusão", async () => {
    const html = await desenhar.privacidade();
    for (const href of [
      "https://www.youtube.com/t/terms",
      "https://policies.google.com/privacy",
      "https://security.google.com/settings/security/permissions",
      "/exclusao-de-dados",
    ]) {
      expect(html, href).toContain(`href="${href}"`);
    }
  });

  it("a exclusão liga a política e as permissões do Google", async () => {
    const html = await desenhar.exclusao();
    for (const href of ["/privacidade", "https://security.google.com/settings/security/permissions"]) {
      expect(html, href).toContain(`href="${href}"`);
    }
  });

  it("os termos são a versão 1, com uma data por extenso, e nenhuma página aberta mostra colchete, chave ou (novo)", async () => {
    expect(versao.TERMOS_DE_USO.versao).toBe(1);
    expect(versao.TERMOS_DE_USO.data).toMatch(new RegExp(`^([1-9]|[12][0-9]|3[01]) de (${MESES}) de 20[0-9]{2}$`));
    for (const pagina of PAGINAS) {
      const texto = blocos(await desenhar[pagina]()).join("\n");
      expect(texto, pagina).not.toMatch(/[[\]{}]/);
      expect(texto, pagina).not.toContain("(novo)");
    }
  });
});
