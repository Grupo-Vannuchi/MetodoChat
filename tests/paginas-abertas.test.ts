import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { describe, expect, it } from "vitest";

// AS PÁGINAS ABERTAS (docs/specs/2026-12-17-youtube.md, §1, a Parte 1 do YouTube). O app do Google pede uma página
// inicial e os termos abertos, sem login: a /sobre e a /termos. Abrir uma página são duas listas: a PUBLIC_PREFIXES do
// proxy.ts, que deixa o pedido passar sem a sessão, e a PUBLIC_PATHS do app/app-shell.tsx, que desenha a página sem o
// menu do painel. Uma página que está numa e não na outra fica pela metade: aberta com o menu (e sem login para ele),
// ou fechada sem o menu. Este arquivo confere que as páginas das duas listas são as mesmas, e que a /sobre e a /termos
// estão nelas. tests/proxy-ordem.test.ts confere o porteiro rodando, com os vizinhos que continuam fechados.

const RAIZ = fileURLToPath(new URL("..", import.meta.url));

/** Os textos de `const <nome> = [ ... ]`, no nível de cima do arquivo. */
function lista(arquivo: string, nome: string): string[] {
  const fonte = readFileSync(`${RAIZ}/${arquivo}`, "utf8");
  const sf = ts.createSourceFile(arquivo, fonte, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  for (const s of sf.statements) {
    if (!ts.isVariableStatement(s)) continue;
    for (const d of s.declarationList.declarations) {
      if (ts.isIdentifier(d.name) && d.name.text === nome && d.initializer && ts.isArrayLiteralExpression(d.initializer)) {
        return d.initializer.elements.map((e) => (ts.isStringLiteral(e) ? e.text : `<não é um texto: ${e.getText(sf)}>`));
      }
    }
  }
  throw new Error(`${nome} não encontrada em ${arquivo}`);
}

/** As páginas da lista do porteiro: sem as rotas de API e sem os arquivos do Next. */
const paginasDoPorteiro = () =>
  lista("proxy.ts", "PUBLIC_PREFIXES").filter((p) => !p.startsWith("/api/") && p !== "/_next" && p !== "/favicon.ico");

describe("as páginas abertas", () => {
  it("o leitor acha as duas listas, e acusa a que não existe", () => {
    expect(lista("proxy.ts", "PUBLIC_PREFIXES")).toContain("/api/webhook");
    expect(lista("app/app-shell.tsx", "PUBLIC_PATHS")).toContain("/entrar");
    expect(() => lista("proxy.ts", "NAO_EXISTE")).toThrow("NAO_EXISTE não encontrada em proxy.ts");
  });

  it("a /sobre e a /termos abrem sem a sessão e sem o menu", () => {
    for (const pagina of ["/sobre", "/termos"]) {
      expect(lista("proxy.ts", "PUBLIC_PREFIXES"), pagina).toContain(pagina);
      expect(lista("app/app-shell.tsx", "PUBLIC_PATHS"), pagina).toContain(pagina);
    }
  });

  it("as páginas que o porteiro abre são as que a casca desenha sem o menu", () => {
    expect([...lista("app/app-shell.tsx", "PUBLIC_PATHS")].sort()).toEqual(paginasDoPorteiro().sort());
  });

  // O PORTEIRO ABRE A PASTA INTEIRA (proxy.ts:45): uma rota, uma página filha ou uma action na /sobre ou na /termos
  // também passaria sem a sessão. A pasta de cada uma tem só a página, e a página não tem action nem formulário.
  it("a pasta da /sobre e a da /termos têm só a página, sem rota, sem página filha e sem action", () => {
    for (const pasta of ["app/sobre", "app/termos"]) {
      expect(readdirSync(`${RAIZ}/${pasta}`, { recursive: true }).map(String).sort(), pasta).toEqual(["page.tsx"]);
      expect(readFileSync(`${RAIZ}/${pasta}/page.tsx`, "utf8"), pasta).not.toMatch(/use server|<form/);
    }
  }, 60_000);
});
