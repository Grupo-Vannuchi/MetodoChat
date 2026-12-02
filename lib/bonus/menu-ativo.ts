// O ITEM MARCADO NO MENU (spec da Etapa 10, adendo de 13/10). PURO, com teste: o menu (app/app-shell.tsx)
// pergunta aqui, para cada item, se ele é o da página aberta.
//
// O CARROSSEL DE BÔNUS mora embaixo do bônus (`/bonus/<id>/carrossel/<cid>`, carrossel-caminho.ts), mas é
// do menu "Carrosséis", como o avulso: quem entra nele pela lista não está no "Bônus" (decisão do Eduardo
// em 13/10). O segmento conta inteiro: `/bonus/<id>/carrosselX` não é carrossel. Todo o resto fica como
// era: "/" só na raiz, e os outros itens pelo começo do endereço.
//
// O BAIXAR PELO LINK (a emenda de 2/12 de docs/specs/2026-12-01-menu-do-celular.md) mora embaixo de Publicações
// (`/publicar/baixar`), mas tem item próprio no menu, e a página dele acende só esse item. O segmento conta inteiro,
// como no carrossel: `/publicar/baixarX` continua em Publicações.

const CARROSSEL_DE_BONUS = /^\/bonus\/[^/]+\/carrossel(\/|$)/;
const BAIXAR_PELO_LINK = /^\/publicar\/baixar(\/|$)/;

export function itemDoMenuAtivo(href: string, pathname: string): boolean {
  if (href === "/") return pathname === "/";
  if (CARROSSEL_DE_BONUS.test(pathname)) return href === "/carrosseis";
  const naPaginaDoBaixar = BAIXAR_PELO_LINK.test(pathname);
  if (href === "/publicar/baixar") return naPaginaDoBaixar;
  if (naPaginaDoBaixar) return false;
  return pathname.startsWith(href);
}
