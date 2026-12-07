// A TRAVA DA SAÍDA DO ROTEIRO DE LEITURA DA AUDITORIA (docs/specs/2026-12-03-acesso-de-leitura.md, o 508): troca a
// URL, a senha, o host e o ref por "[oculto]" em todo texto que o roteiro imprime, inclusive nas frases de erro. O
// erro do pooler do Supabase traz o usuário com o ref ("tenant/user <papel>.<ref> not found"), e um erro de DNS traz
// o host.
//
// MÓDULO PURO: sem banco, sem rede e sem arquivo.

/** Os textos que nunca podem sair na tela, tirados da URL de conexão. */
export function segredosDaUrl(url) {
  const u = new URL(url);
  const usuario = decodeURIComponent(u.username);
  const ponto = usuario.indexOf(".");
  const ref = ponto >= 0 ? usuario.slice(ponto + 1) : "";
  return new Set([url, u.password, decodeURIComponent(u.password), u.hostname, ref].filter((s) => s.length > 0));
}

/** O texto com cada segredo trocado por "[oculto]", o mais longo primeiro (a URL contém a senha, o host e o ref). */
export function ocultar(texto, segredos) {
  let saida = String(texto);
  for (const segredo of [...segredos].sort((a, b) => b.length - a.length)) saida = saida.split(segredo).join("[oculto]");
  return saida;
}
