// O "BAIXAR PELO LINK", A PARTE SEM REDE (docs/specs/2026-11-27-baixar-pelo-link.md): o código do link
// colado, a procura do post nas páginas da conta, o post no formato da tela e as frases do servidor. Tudo
// aqui se testa sem o Instagram: a procura recebe o leitor de páginas e o relógio como argumentos.
//
// O que a tela usa no navegador (os tipos, as frases do baixador e o nome do arquivo) mora em
// lib/baixar-pelo-link-tela.ts, e o cabeçalho de lá diz por quê.
import { urlDeFotoAceita } from "@/lib/bonus/arte-foto";
import type { ItemParaBaixar, PostParaBaixar, TipoDoItem } from "./baixar-pelo-link-tela";

type Json = Record<string, unknown>;

// ---------- O link colado ----------
//
// Os 605 permalinks medidos na sonda de 27/11 eram todos `https://www.instagram.com/(p|reel)/CODIGO/`. Os
// links que a pessoa cola não foram medidos (o do app do celular costuma vir com `?igsh=…`): as formas
// abaixo são a hipótese da spec, a conferir na prova.

export const FRASE_DE_OUTRO_HOST = "Cole o link de um post do Instagram.";
export const FRASE_DO_LINK_DE_COMPARTILHAMENTO =
  "Este é um link de compartilhamento. Abra-o no navegador e copie o endereço que aparecer (com /p/ ou /reel/).";
export const FRASE_DO_STORY = "Stories não entram: só posts do feed e reels.";
export const FRASE_DO_PERFIL = "Esse link é de um perfil. Cole o link de um post.";

const HOSTS_DO_INSTAGRAM = new Set(["instagram.com", "www.instagram.com", "m.instagram.com"]);
const CAMINHOS_DE_POST = new Set(["p", "reel", "reels", "tv"]);
const CODIGO = /^[A-Za-z0-9_-]{5,64}$/;
const NOME_DE_PERFIL = /^[A-Za-z0-9._]{1,30}$/;

export type CodigoDoLink = { ok: true; codigo: string } | { ok: false; motivo: string };

/**
 * O código do post num link do Instagram, ou o motivo da recusa. Aceita o link com ou sem `https://`, com
 * ou sem `www.` ou `m.`, com o nome do perfil antes (`/perfil/p/CODIGO`), com ou sem a barra final, com
 * qualquer query ou `#`, e com espaços em volta.
 *
 * O `/share/…` é recusado, e não seguido: o código dele não é o do post, e seguir o redirecionamento seria
 * ler o site do Instagram, o que este recurso não faz.
 */
export function codigoDoLink(texto: string): CodigoDoLink {
  const limpo = texto.trim();
  let u: URL;
  try {
    u = new URL(/^https?:\/\//i.test(limpo) ? limpo : `https://${limpo}`);
  } catch {
    return { ok: false, motivo: FRASE_DE_OUTRO_HOST };
  }
  if (!HOSTS_DO_INSTAGRAM.has(u.hostname.toLowerCase())) return { ok: false, motivo: FRASE_DE_OUTRO_HOST };

  const [a, b, c] = u.pathname.split("/").filter(Boolean);
  if (a === "share") return { ok: false, motivo: FRASE_DO_LINK_DE_COMPARTILHAMENTO };
  if (a === "stories") return { ok: false, motivo: FRASE_DO_STORY };
  if (a !== undefined && CAMINHOS_DE_POST.has(a)) {
    return b !== undefined && CODIGO.test(b) ? { ok: true, codigo: b } : { ok: false, motivo: FRASE_DE_OUTRO_HOST };
  }
  if (a !== undefined && NOME_DE_PERFIL.test(a)) {
    // `/perfil/p/CODIGO` é um post; `/perfil/`, `/perfil/reels/` e `/perfil/tagged/` são o perfil.
    if (b !== undefined && CAMINHOS_DE_POST.has(b) && c !== undefined) {
      return CODIGO.test(c) ? { ok: true, codigo: c } : { ok: false, motivo: FRASE_DE_OUTRO_HOST };
    }
    return { ok: false, motivo: FRASE_DO_PERFIL };
  }
  return { ok: false, motivo: FRASE_DE_OUTRO_HOST };
}

// ---------- A procura nas páginas da conta ----------

/** 100 por página é o `limit` do pedido (lib/ig.ts, `paginaDeMidiasParaProcurar`). */
export const POSTS_POR_PAGINA = 100;
/** O teto da procura: 10 páginas, ou 1.000 posts. */
export const TETO_DE_PAGINAS = 10;
/**
 * O prazo da procura, contado do início da action: depois dele, nenhuma página nova começa.
 *
 * A CONTA DO PIOR CASO (a spec, "O desenho do código"): cada leitura pode levar até 8 s antes do
 * `IgTimeoutError` (`TETO_DA_LEITURA_MS`, lib/ig.ts). Sem prazo, as 10 páginas dariam 80 s, acima dos 60 da
 * página, e a action cairia pelo teto da Vercel com um erro genérico, sem a frase da tela. Com ele, a última
 * página começa antes dos 40 s e acaba até os 48 s, e a releitura do post acaba até os 56 s, dentro dos 60.
 */
export const PRAZO_DA_PROCURA_MS = 40_000;

export type PaginaParaProcurar = { itens: Json[]; after: string | null };

export type ResultadoDaProcura =
  | { achado: true; id: string }
  | { achado: false; motivo: "teto" | "prazo" | "fim"; vistos: number };

/**
 * Percorre as páginas da conta, da mais recente para a mais antiga, até achar o item cujo `shortcode`, ou o
 * código do `permalink`, seja o procurado. Para no teto de páginas, no prazo, ou quando a lista acaba (sem
 * `after`). `inicio` é o instante em que a action começou, no mesmo relógio de `agora`.
 */
export async function procurarNasPaginas(
  codigo: string,
  lerPagina: (after: string | null) => Promise<PaginaParaProcurar>,
  agora: () => number,
  inicio: number
): Promise<ResultadoDaProcura> {
  let after: string | null = null;
  let vistos = 0;
  for (let pagina = 0; pagina < TETO_DE_PAGINAS; pagina++) {
    if (agora() - inicio >= PRAZO_DA_PROCURA_MS) return { achado: false, motivo: "prazo", vistos };
    const lida = await lerPagina(after);
    for (const item of lida.itens) {
      vistos++;
      if (item.shortcode === codigo || codigoDoPermalink(item.permalink) === codigo) {
        return { achado: true, id: String(item.id) };
      }
    }
    if (!lida.after) return { achado: false, motivo: "fim", vistos };
    after = lida.after;
  }
  return { achado: false, motivo: "teto", vistos };
}

function codigoDoPermalink(permalink: unknown): string | null {
  if (typeof permalink !== "string") return null;
  const lido = codigoDoLink(permalink);
  return lido.ok ? lido.codigo : null;
}

// ---------- As frases do servidor ----------

export const FRASE_SEM_CONTA = "Nenhuma conta do Instagram está selecionada. Escolha uma conta no menu antes de baixar.";
export const FRASE_DO_INSTAGRAM = "O Instagram não respondeu agora. Tente de novo em instantes.";
export const FRASE_DO_POST_INVALIDO = "Esse post não vale. Procure o link de novo.";

const milhar = (n: number) => n.toLocaleString("pt-BR");

/**
 * A frase de quando a procura não achou o post, pelo motivo de ter parado. O 0 e o 1 têm frase própria, para
 * a tela não dizer "os 1 posts" (o fim da lista numa conta com um post só, ou o prazo vencido antes da
 * primeira página).
 *
 * O TETO DIZ QUANTOS FORAM OLHADOS, e não o 1.000 da conta (o achado 389): a sonda viu as páginas cheias, mas a
 * Meta pode devolver menos que o `limit`. Com as dez páginas cheias, a frase é a da spec.
 */
export function fraseDoNaoAchado(resultado: { motivo: "teto" | "prazo" | "fim"; vistos: number }, conta: string): string {
  const confira = "Confira se o link é desta conta: o Método Chat só baixa os posts da conta escolhida no menu.";
  const { motivo, vistos } = resultado;
  switch (motivo) {
    case "teto":
      return vistos >= 2
        ? `Não achei esse post nos ${milhar(vistos)} mais recentes da @${conta}. ${confira}`
        : `Não achei esse post nos posts mais recentes da @${conta}. ${confira}`;
    case "prazo":
      return vistos === 0
        ? `Não terminei de procurar a tempo: não cheguei a olhar os posts da @${conta}. Tente de novo.`
        : `Não terminei de procurar a tempo: olhei ${vistos === 1 ? "o post mais recente" : `os ${milhar(vistos)} posts mais recentes`} da @${conta} e não achei esse. Tente de novo.`;
    case "fim":
      if (vistos === 0) return `Não achei esse post: a @${conta} não tem posts. ${confira}`;
      if (vistos === 1) return `Não achei esse post: a @${conta} tem um post só, e é outro. ${confira}`;
      return `Não achei esse post entre os ${milhar(vistos)} posts da @${conta}. ${confira}`;
  }
}

// ---------- O post no formato da tela ----------

const texto = (v: unknown): string | null => (typeof v === "string" ? v : null);

/**
 * Um endereço só passa se for https de um host da Meta. A regra é a de `urlDeFotoAceita`
 * (lib/bonus/arte-foto.ts): ela confere só o https e o host (`cdninstagram.com` e `fbcdn.net`), sem olhar o
 * formato, e por isso serve igual para vídeo, apesar do nome.
 */
function enderecoDaMeta(v: unknown): string | null {
  const bruto = texto(v);
  return bruto !== null && urlDeFotoAceita(bruto) ? bruto : null;
}

function itemDaMidia(n: number, m: Json): ItemParaBaixar {
  const tipo: TipoDoItem = m.media_type === "VIDEO" ? "video" : "foto";
  const url = enderecoDaMeta(m.media_url);
  return { n, tipo, url, capa: tipo === "video" ? enderecoDaMeta(m.thumbnail_url) : url };
}

/**
 * A resposta de `midiaParaBaixar` (lib/ig.ts) no formato da tela. Num vídeo, a capa é a `thumbnail_url`, e a
 * `url` é o `media_url` ou `null`: a falta dele, com a capa presente, é o único sinal medido de que o
 * Instagram não entrega o vídeo (o `media_audio_type` veio vazio em todas as 605 mídias da sonda).
 */
export function postParaBaixar(json: Json): PostParaBaixar {
  const bruta = texto(json.caption);
  const legenda = bruta !== null && bruta.trim() !== "" ? bruta : null;
  const id = String(json.id ?? "");
  if (json.media_type === "CAROUSEL_ALBUM") {
    const filhos = (json.children as { data?: Json[] } | undefined)?.data ?? [];
    return { id, tipo: "carrossel", legenda, itens: filhos.map((f, i) => itemDaMidia(i + 1, f)) };
  }
  const unico = itemDaMidia(1, json);
  return { id, tipo: unico.tipo, legenda, itens: [unico] };
}
