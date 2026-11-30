// O QUE A TELA DO "BAIXAR PELO LINK" USA (docs/specs/2026-11-27-baixar-pelo-link.md): os tipos do post que
// a action devolve, as frases que o baixador mostra e o nome do arquivo salvo. Puro, e sem nada de servidor.
//
// POR QUE ESTE ARQUIVO É SEPARADO DE lib/baixar-pelo-link.ts: aquele importa a regra do host
// (`urlDeFotoAceita`, lib/bonus/arte-foto.ts), e o arte-foto importa lib/bucket.ts, que é "server-only".
// O baixador.tsx é cliente, e o nome do arquivo só se monta no navegador, depois do `fetch`, porque a
// extensão sai do tipo do blob. Se ele importasse daquele arquivo, o build recusaria o "server-only" na
// árvore do cliente.

export type TipoDoItem = "foto" | "video";

export type ItemParaBaixar = {
  /** A posição no post, de 1 em diante. */
  n: number;
  tipo: TipoDoItem;
  /** O arquivo; `null` quando o Instagram não o entrega (ou quando ele não é de um host da Meta). */
  url: string | null;
  /** A imagem que a tela mostra: a própria foto, ou a capa do vídeo. */
  capa: string | null;
};

export type PostParaBaixar = {
  id: string;
  tipo: "foto" | "video" | "carrossel";
  /** `null` quando o post não tem legenda, ou quando ela é vazia ou só espaços. */
  legenda: string | null;
  itens: ItemParaBaixar[];
};

/** A resposta da procura: o post, com o nome da conta e o código do link, que vão no nome do arquivo. */
export type RespostaDaProcura =
  | { ok: true; post: PostParaBaixar; conta: string; codigo: string }
  | { ok: false; frase: string };

/** A resposta da releitura, pedida a cada "Baixar" e "Baixar todos": os endereços valem a partir daqui. */
export type RespostaDosEnderecos = { ok: true; post: PostParaBaixar } | { ok: false; frase: string };

export const AVISO_DO_VIDEO_SEM_ARQUIVO =
  "O Instagram não entrega este vídeo (isso costuma acontecer com reels que usam música da biblioteca).";
export const AVISO_DA_FOTO_SEM_ARQUIVO = "O Instagram não entregou o arquivo desta foto.";
export const FRASE_DA_LEGENDA_COPIADA = "Legenda copiada";
export const FRASE_DA_COPIA_QUE_FALHOU = "Não consegui copiar. Selecione o texto da legenda e copie.";
export const ROTULO_DE_ABRIR_NUMA_ABA = "Abrir o arquivo numa aba";

/** O andamento do "Baixar todos": "Baixando 3 de 20…". */
export function fraseDoBaixarTodos(n: number, total: number): string {
  return `Baixando ${n} de ${total}…`;
}

/** O "Baixar todos" só aparece num carrossel com mais de um item que tenha arquivo. */
export function mostraBaixarTodos(post: PostParaBaixar): boolean {
  return post.tipo === "carrossel" && post.itens.filter((i) => i.url !== null).length > 1;
}

const EXTENSAO_DO_TIPO: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "video/mp4": "mp4",
};

/**
 * O nome do arquivo salvo: `conta_CODIGO.mp4` num item só, e `conta_CODIGO_03.jpg` num carrossel, com dois
 * dígitos, para a ordem se manter na pasta (um carrossel tem até 20 itens). A extensão sai do tipo do blob e,
 * quando ele não é um dos quatro conhecidos, do tipo do item.
 */
export function nomeDoArquivo(
  conta: string,
  codigo: string,
  n: number,
  total: number,
  tipoDoBlob: string | null,
  tipoDoItem: TipoDoItem
): string {
  const doBlob = tipoDoBlob ? EXTENSAO_DO_TIPO[tipoDoBlob.split(";")[0].trim().toLowerCase()] : undefined;
  const extensao = doBlob ?? (tipoDoItem === "video" ? "mp4" : "jpg");
  const base = `${conta}_${codigo}`;
  return total > 1 ? `${base}_${String(n).padStart(2, "0")}.${extensao}` : `${base}.${extensao}`;
}
