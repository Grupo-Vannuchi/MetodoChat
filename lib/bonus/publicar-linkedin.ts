// O LINKEDIN NO CARROSSEL DO GERADOR (docs/specs/2026-12-14-linkedin-no-carrossel-do-gerador.md). PURO: o
// repositório lê as linhas da fila e o processo lê a conexão; estas funções decidem a forma, a trava, a caixinha e o
// estado na tela, e o cartão e o servidor leem as mesmas regras. As frases moram em publicar-textos.ts.
import { disponibilidadeDoLinkedin, type FormaNoLinkedin } from "@/lib/linkedin-publicacao";
import type { LinhaDaFila } from "./publicar-estado";
import {
  FRASE_DO_LINKEDIN_COM_PALAVRA,
  FRASE_DO_LINKEDIN_QUE_JA_SAIU,
  textoDoEstadoNoLinkedin,
  tomDoEstadoNoLinkedin,
  type RecusaDaPublicacaoDoCarrossel,
} from "./publicar-textos";
import type { TomDoQuadro } from "./textos";

/** As duas formas do carrossel do gerador no LinkedIn. */
export type FormaDoCarrosselNoLinkedin = Extract<FormaNoLinkedin, "imagem" | "carrossel">;

/**
 * A FORMA NO LINKEDIN (a spec, "O que não virou caixa"): o carrossel vai como o documento PDF de Publicações (a
 * parte 3a), e o post de um slide vai como imagem, a forma que Publicações já manda. É a mesma divisão do Instagram
 * (`formaDoCarrossel`, publicar-regras.ts).
 */
export function formaNoLinkedinDoCarrossel(total: number): FormaDoCarrosselNoLinkedin {
  return total === 1 ? "imagem" : "carrossel";
}

const ID_DA_LINHA = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const objeto = (v: unknown): Record<string, unknown> | null =>
  v !== null && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : null;

/**
 * AS LINHAS DO LINKEDIN DESTE CARROSSEL (`arte.linkedin.linhas`; a B3 do achado 730): o id de cada linha
 * `publicacao_linkedin` que um "Publicar" com o LinkedIn marcado pôs na fila, na ordem em que entraram. A trava do
 * LinkedIn não lê a reserva do Instagram (`arte.publicacao`), porque ela troca a cada tentativa. Sem a chave, nenhuma
 * linha. A FORMA ESTRANHA é "estranha", e não vazia, como em `publicacaoDaArte`: o que não se reconhece trava.
 */
export function linhasDoLinkedinDaArte(arte: unknown): string[] | "estranha" {
  const o = objeto(arte);
  if (!o || !("linkedin" in o)) return [];
  const linhas = objeto(o.linkedin)?.linhas;
  if (!Array.isArray(linhas)) return "estranha";
  const ids: string[] = [];
  for (const id of linhas) {
    if (typeof id !== "string" || !ID_DA_LINHA.test(id)) return "estranha";
    ids.push(id);
  }
  return ids;
}

export type EstadoNoLinkedin =
  | { tipo: "agendado"; quando: Date; filaId: string }
  | { tipo: "publicando"; filaId: string }
  | { tipo: "publicado"; em: Date | null; filaId: string }
  | { tipo: "falhou"; motivo: string | null; filaId: string }
  | { tipo: "cancelado"; filaId: string }
  | { tipo: "sumido" }
  | { tipo: "desconhecido"; filaId: string | null };

/**
 * O ESTADO DE UMA LINHA DO LINKEDIN, lida pelo id; `null` é a linha que não existe mais. O pendente segue o critério
 * do Instagram (o achado 100, `estadoDaPublicacao`): só a nova tentativa grava `error` numa linha pendente, e o dreno
 * do LinkedIn também o grava (o documento ainda em processamento, a passada sem tempo). Com a hora no futuro e sem
 * motivo, é o agendado; o resto do pendente é o publicando.
 *
 * A LINHA QUE SUMIU é a apagada com a conta (`deleteAccount`, lib/db.ts): o post pode ter saído, e ela trava.
 */
export function estadoNoLinkedin(linha: LinhaDaFila | null, agora: Date): EstadoNoLinkedin {
  if (!linha) return { tipo: "sumido" };
  switch (linha.status) {
    case "pending":
      return linha.not_before.getTime() > agora.getTime() && linha.error === null
        ? { tipo: "agendado", quando: linha.not_before, filaId: linha.id }
        : { tipo: "publicando", filaId: linha.id };
    case "sending":
      return { tipo: "publicando", filaId: linha.id };
    case "sent":
      return { tipo: "publicado", em: linha.sent_at, filaId: linha.id };
    case "failed":
      return { tipo: "falhou", motivo: linha.error, filaId: linha.id };
    case "skipped":
      return { tipo: "cancelado", filaId: linha.id };
    default:
      return { tipo: "desconhecido", filaId: linha.id };
  }
}

/**
 * A TRAVA DO LINKEDIN (a caixa "Trava", 14/12: "Travar o LinkedIn"): a caixinha volta a ligar só quando TODO post do
 * LinkedIn deste carrossel falhou ou foi cancelado. Como a do Instagram (`publicacaoLivre`), ela se escreve pelo que
 * libera: o agendado, o publicando, o publicado, o que sumiu, o estado que o Chat não conhece e a lista estranha
 * travam. Um post repetido sairia público no perfil de quem conectou, e só sairia de lá à mão.
 */
export function linkedinTravado(estados: readonly EstadoNoLinkedin[] | "estranha"): boolean {
  if (estados === "estranha") return true;
  return !estados.every((e) => e.tipo === "falhou" || e.tipo === "cancelado");
}

export type CaixinhaDoLinkedin =
  | { ligada: true; nome: string }
  | { ligada: false; por: "palavra" | "travado" | "conexao"; motivo: string };

/**
 * A CAIXINHA DO LINKEDIN NO CARTÃO PUBLICAR, e a mesma conferência no servidor, nesta ordem: a palavra-chave (a
 * caixa "Palavra": só o carrossel sem palavra vai ao LinkedIn); a trava (a caixa "Trava", que a spec não previa: o
 * que já saiu vem antes da conexão, porque nenhuma conexão nova o desfaz); e a conexão na validade, pela regra e com
 * as frases de Publicações (`disponibilidadeDoLinkedin`).
 */
export function caixinhaDoLinkedin(p: {
  palavra: string | null;
  travado: boolean;
  conexao: { nome: string; expira_em: Date | string } | null;
  agoraMs: number;
}): CaixinhaDoLinkedin {
  if (p.palavra !== null) return { ligada: false, por: "palavra", motivo: FRASE_DO_LINKEDIN_COM_PALAVRA };
  if (p.travado) return { ligada: false, por: "travado", motivo: FRASE_DO_LINKEDIN_QUE_JA_SAIU };
  const d = disponibilidadeDoLinkedin(p.conexao, p.agoraMs);
  return d.disponivel ? { ligada: true, nome: d.nome } : { ligada: false, por: "conexao", motivo: d.motivo };
}

/** A recusa do servidor com a caixinha desligada: uma por motivo, e a da conexão com a frase de Publicações. */
export function recusaDaCaixinhaDoLinkedin(c: Extract<CaixinhaDoLinkedin, { ligada: false }>): RecusaDaPublicacaoDoCarrossel {
  switch (c.por) {
    case "palavra":
      return { motivo: "linkedin_com_palavra" };
    case "travado":
      return { motivo: "linkedin_travado" };
    case "conexao":
      return { motivo: "linkedin", texto: c.motivo };
  }
}

/** O que o cartão Publicar recebe do servidor para o LinkedIn: tudo decidido, e a tela só desenha. */
export type LinkedinNaTela = {
  caixinha: CaixinhaDoLinkedin;
  forma: FormaDoCarrosselNoLinkedin;
  /** A legenda salva: com o campo "Texto para o LinkedIn" vazio, é ela que vai, e o contador a conta. */
  legenda: string;
  /** O último post do LinkedIn deste carrossel; `null` quando nenhum foi à fila. */
  estado: { texto: string; tom: TomDoQuadro; filaId: string | null } | null;
};

/**
 * O LINKEDIN NO CARTÃO: a caixinha, a forma, a legenda e o estado do ÚLTIMO post do LinkedIn. Um post novo só entra
 * com a trava livre, isto é, com todos os de antes falhados ou cancelados: o último é o único que pode estar vivo. A
 * lista estranha mostra o estado desconhecido, e o post que sumiu não tem link, porque não há linha para abrir.
 */
export function linkedinNaTela(p: {
  palavra: string | null;
  total: number;
  legenda: string;
  conexao: { nome: string; expira_em: Date | string } | null;
  estados: readonly EstadoNoLinkedin[] | "estranha";
  agora: Date;
}): LinkedinNaTela {
  const ultimo: EstadoNoLinkedin | null =
    p.estados === "estranha" ? { tipo: "desconhecido", filaId: null } : (p.estados[p.estados.length - 1] ?? null);
  return {
    caixinha: caixinhaDoLinkedin({
      palavra: p.palavra,
      travado: linkedinTravado(p.estados),
      conexao: p.conexao,
      agoraMs: p.agora.getTime(),
    }),
    forma: formaNoLinkedinDoCarrossel(p.total),
    legenda: p.legenda,
    estado: ultimo && {
      texto: textoDoEstadoNoLinkedin(ultimo),
      tom: tomDoEstadoNoLinkedin(ultimo),
      filaId: "filaId" in ultimo ? ultimo.filaId : null,
    },
  };
}
