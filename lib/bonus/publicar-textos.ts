import type { Aviso } from "@/lib/avisos";
import { fmtDate } from "@/lib/format";
import { TETO_DO_CARROSSEL_NO_LINKEDIN_BYTES } from "@/lib/linkedin-publicacao";
import type { EstadoDaPublicacao, FaltaParaPublicar } from "./publicar-estado";
import type { EstadoNoLinkedin } from "./publicar-linkedin";
import type { JeitoDaImagem, ProblemaDaFoto, ProblemaDaProporcao } from "./publicar-regras";
import type { TipoDoRotulo } from "./tela";
import type { TomDoQuadro } from "./textos";

// AS FRASES DA PUBLICAÇÃO DO CARROSSEL, fora do JSX e das actions (o princípio de
// lib/bonus/textos.ts): uma saída muda é indistinguível de sucesso, e cada saída tem frase, testada.

/** "o slide 2", "os slides 2 e 5", "os slides 2, 3 e 5". */
export function listaDeSlides(numeros: number[]): string {
  if (numeros.length === 1) return `o slide ${numeros[0]}`;
  return `os slides ${numeros.slice(0, -1).join(", ")} e ${numeros[numeros.length - 1]}`;
}

const doSlides = (numeros: number[]) => listaDeSlides(numeros).replace(/^os /, "dos ").replace(/^o /, "do ");
const noSlides = (numeros: number[]) => listaDeSlides(numeros).replace(/^os /, "nos ").replace(/^o /, "no ");

/** O estado no lugar do botão "Publicar". `null` quando o carrossel nunca foi mandado. */
export function textoDoEstadoDaPublicacao(e: EstadoDaPublicacao): string | null {
  switch (e.tipo) {
    case "livre":
      return null;
    case "agendado":
      return `Agendado para ${fmtDate(e.quando)} (horário de Brasília).`;
    case "publicando":
      // A ESPERA DA COTA DIZ O MOTIVO E A HORA (achado 100): ela dura uma hora, e repete até a janela
      // de 24 h virar. As outras esperas saem em 1 ou 2 minutos, e ficam com a frase de sempre.
      return e.espera
        ? `Publicando assim que o Instagram liberar: a conta chegou ao limite de posts das últimas 24 horas. Nova tentativa por volta de ${fmtDate(e.espera.ate)} (horário de Brasília).`
        : "Publicando. O Instagram leva até um minuto: recarregue a página para ver.";
    case "publicado":
      return e.em ? `Publicado em ${fmtDate(e.em)}.` : "Publicado.";
    case "falhou":
      return e.motivo
        ? `Não publicou: ${e.motivo.replace(/\.$/, "")}. Dá para publicar de novo.`
        : "Não publicou, e a fila não disse o motivo. Dá para publicar de novo.";
    case "cancelado":
      return "Cancelado no calendário. Dá para publicar de novo.";
    case "nao_entrou":
      return "A última tentativa não entrou na fila. Dá para publicar de novo.";
    case "saiu_da_fila":
      return "O registro deste post saiu da fila. A conta foi desconectada? O carrossel segue travado, para não publicar duas vezes.";
    case "desconhecido":
      return "O post deste carrossel está num estado que o Chat não reconhece. O carrossel segue travado: avise quem cuida do Chat.";
  }
}

/** A cor do estado na página: verde quando deu certo, amarelo quando espera, vermelho quando falhou. */
export function tomDoEstadoDaPublicacao(e: EstadoDaPublicacao): TomDoQuadro | null {
  switch (e.tipo) {
    case "livre":
      return null;
    case "agendado":
    case "publicado":
      return "ok";
    case "publicando":
    case "cancelado":
    case "nao_entrou":
      return "atencao";
    default:
      return "erro";
  }
}

/**
 * O AVISO DO FUNIL (spec da Etapa 7), depois de agendar ou publicar: o post é novo, e a automação da
 * palavra que já existe está presa a outro post (lib/engine.ts:269). Quem liga é o operador, no
 * /automacoes. Antes de mandar, e depois de cancelar ou de falhar, não há post a caminho. Sem
 * palavra-chave (spec da Etapa 8), não há automação para criar, e não há aviso.
 */
export function textoDoFunil(e: EstadoDaPublicacao, palavra: string | null): string | null {
  if (palavra === null) return null;
  return e.tipo === "agendado" || e.tipo === "publicando" || e.tipo === "publicado"
    ? `O funil não liga sozinho: depois que o post sair, crie no /automacoes a automação da palavra ${palavra} para este post.`
    : null;
}

/** O estado da publicação na lista "Carrosséis" (Etapa 7): uma palavra e a cor. Livre, nada. */
export function rotuloDaPublicacao(e: EstadoDaPublicacao): { texto: string; tipo: TipoDoRotulo } | null {
  switch (e.tipo) {
    case "livre":
      return null;
    case "agendado":
      return { texto: "Agendado", tipo: "neutro" };
    case "publicando":
      return { texto: "Publicando", tipo: "neutro" };
    case "publicado":
      return { texto: "Publicado", tipo: "ok" };
    case "falhou":
      return { texto: "Não publicou", tipo: "erro" };
    case "cancelado":
      return { texto: "Cancelado", tipo: "neutro" };
    case "nao_entrou":
      return { texto: "Não entrou na fila", tipo: "atencao" };
    case "saiu_da_fila":
      return { texto: "Saiu da fila", tipo: "atencao" };
    case "desconhecido":
      return { texto: "Estado desconhecido", tipo: "atencao" };
  }
}

/** Por que uma edição foi recusada: o carrossel está na fila, ou já saiu. */
export function textoDaTrava(e: EstadoDaPublicacao): string {
  switch (e.tipo) {
    case "agendado":
      return "Agendado: para mudar, cancele no calendário.";
    case "publicando":
      // NA ESPERA DA COTA, O CALENDÁRIO (pedido da auditoria no achado 100): o post que espera continua
      // cancelável (o cancelar só exige `status = 'pending'`), e "não muda até o post sair" esconderia
      // a saída que existe.
      return e.espera
        ? "Esperando o Instagram liberar: para mudar, cancele no calendário."
        : "Publicando: o carrossel não muda até o post sair.";
    case "publicado":
      return "Este carrossel já foi publicado, e fica só para leitura.";
    default:
      return textoDoEstadoDaPublicacao(e) ?? "";
  }
}

/** O calendário do /publicar mostra só a conta selecionada no menu. */
export function textoDoCalendario(rotuloDaConta: string): string {
  return `Para ver no calendário, selecione ${rotuloDaConta} no menu.`;
}

export const TEXTO_SEM_CONTA_PARA_PUBLICAR =
  'Este carrossel é de antes de a conta ser gravada. Use "Fixar nesta conta" antes de publicar.';
export const TEXTO_CONTA_DESCONECTADA_PARA_PUBLICAR = "A conta deste carrossel foi desconectada do Chat. Conecte de novo para publicar.";
export const TEXTO_TEXTO_MUDOU = "O texto mudou depois desta imagem.";
export const TEXTO_IMAGEM_GUARDADA = "Imagem guardada.";

// O que o navegador recusa antes de subir (app/bonus/[id]/carrossel/[cid]/imagem-no-navegador.ts).
export const TEXTO_IMAGEM_ILEGIVEL = "Não consegui abrir esta imagem. Exporte de novo do Canva, em JPEG ou PNG.";
export const TEXTO_FORMATO_DA_IMAGEM = "Envie a imagem do Canva em JPEG, PNG ou WEBP.";
export const TEXTO_FOTO_ILEGIVEL = "Não consegui abrir esta foto. Envie em JPEG, PNG ou WEBP.";

/**
 * A ARTE DO SLIDE COM FOTO VEIO COM O ESPAÇO EM BRANCO (achado 78): ela não sobe, porque o post sairia
 * sem a foto. Uma busca que falhou fica guardada só 30 s na memória da rota: esperar resolve.
 */
export function textoDaFotoQueFaltou(numero: number): string {
  return `A foto do slide ${numero} não carregou. Espere um instante e publique de novo.`;
}

export function textoDaArteQueNaoVeio(numero: number): string {
  return `Não consegui preparar a arte do slide ${numero}. Recarregue a página e publique de novo.`;
}

/**
 * O SLIDE QUE SAIRIA CORTADO (spec da Etapa 9): a mesma frase no card "Publicar" e na recusa do
 * servidor. O "Só texto" entra só para o slide com foto cujo texto cabe sem o espaço
 * (publicar-cabimento.ts): no "Só texto" a caixa já está marcada, e no que não cabe nem sem o espaço
 * ela não resolve.
 */
export function textoDoSlideQueNaoCabe(slides: number[], soTextoResolve: number[]): string {
  const frase = `O texto ${doSlides(slides)} não cabe na arte e sairia cortado. Encurte o texto`;
  if (!soTextoResolve.length) return `${frase}.`;
  if (soTextoResolve.length === slides.length) return `${frase} ou marque "Só texto".`;
  return `${frase} ou, ${noSlides(soTextoResolve)}, marque "Só texto".`;
}

export function textoDaFalta(f: FaltaParaPublicar): string {
  switch (f.tipo) {
    case "sem_conta":
      return TEXTO_SEM_CONTA_PARA_PUBLICAR;
    case "conta_desconectada":
      return TEXTO_CONTA_DESCONECTADA_PARA_PUBLICAR;
    case "imagens":
      return `Falta a imagem ${doSlides(f.slides)}.`;
    case "nao_cabe":
      return textoDoSlideQueNaoCabe(f.slides, f.soTextoResolve);
    case "nao_salvo": {
      const partes = [...(f.slides.length ? [listaDeSlides(f.slides)] : []), ...(f.legenda ? ["a legenda"] : [])];
      return `Salve ${partes.join(" e ")} antes de publicar.`;
    }
  }
}

export function textoDaProporcao(p: ProblemaDaProporcao): string {
  return p === "proporcao"
    ? "A imagem do slide tem de ser 4:5, como a arte (1080×1350)."
    : "Não consegui ler o tamanho da imagem. Exporte de novo do Canva e tente outra vez.";
}

/**
 * A FOTO DO ESPAÇO DA ARTE que não serve (adendo de 05/10). O navegador recorta e reduz antes de
 * subir: a proporção e o "grande" só aparecem num pedido montado à mão ou numa página velha.
 */
export function textoDoProblemaDaFoto(p: ProblemaDaFoto): string {
  switch (p) {
    case "sem_medida":
      return "Não consegui ler o tamanho da foto. Tente outra foto.";
    case "proporcao":
      return "A foto tem de chegar cortada no formato do espaço da arte (860×573). Recarregue a página e tente de novo.";
    case "pequena":
      return "A foto é pequena para o espaço da arte: o mínimo é 860×573.";
    case "grande":
      return "A foto tem de chegar reduzida a no máximo 1720×1146. Recarregue a página e tente de novo.";
    case "pesada":
      return "A foto passou de 2 MB mesmo reduzida. Tente outra foto, ou exporte esta com menos qualidade.";
  }
}

/**
 * A FOTO DA CAPA que não serve (spec da Etapa 11). Como na foto do espaço, o navegador recorta e reduz
 * antes de subir: a proporção e o "grande" só aparecem num pedido montado à mão ou numa página velha.
 */
export function textoDoProblemaDaCapa(p: ProblemaDaFoto): string {
  switch (p) {
    case "sem_medida":
      return "Não consegui ler o tamanho da foto da capa. Tente outra foto.";
    case "proporcao":
      return "A foto da capa tem de chegar cortada em 4:5, em pé. Recarregue a página e tente de novo.";
    case "pequena":
      return "A foto é pequena para a capa: o mínimo é 1080×1350, depois do corte em 4:5.";
    case "grande":
      return "A foto da capa tem de chegar reduzida a no máximo 2160×2700. Recarregue a página e tente de novo.";
    case "pesada":
      return "A foto da capa passou de 2 MB mesmo reduzida. Tente outra foto, ou exporte esta com menos qualidade.";
  }
}

// ---------------------------------------------------------------------------------------------------------------
// O LINKEDIN NO CARROSSEL DO GERADOR (docs/specs/2026-12-14-linkedin-no-carrossel-do-gerador.md). As regras moram
// em publicar-linkedin.ts; as frases, aqui.
// ---------------------------------------------------------------------------------------------------------------

/** A caixinha desligada no carrossel com palavra-chave (a caixa "Palavra", 14/12): a frase da spec. */
export const FRASE_DO_LINKEDIN_COM_PALAVRA =
  "Este carrossel tem palavra-chave, e no LinkedIn o painel não responde o comentário da palavra. Só o carrossel sem palavra vai ao LinkedIn.";

/**
 * A caixinha desligada depois que o post do LinkedIn saiu ou entrou na fila (a caixa "Trava", 14/12): a frase da
 * caixa. Ela liga de novo quando todo post do LinkedIn deste carrossel falhou ou foi cancelado.
 */
export const FRASE_DO_LINKEDIN_QUE_JA_SAIU = "O post do LinkedIn deste carrossel já saiu ou está na fila. Publique de novo só no Instagram.";

/** Embaixo da caixinha ligada, o perfil em que o post sai: a frase de Publicações (app/publicar/enviador.tsx). */
export function textoDoPerfilNoLinkedin(nome: string): string {
  return `No LinkedIn, o post sai no perfil de ${nome}.`;
}

/**
 * O ESTADO DO POST DO LINKEDIN NO CARTÃO, embaixo do estado do Instagram, e nunca no lugar dele. O publicando diz "em
 * alguns minutos" (um desvio da spec, que dizia "em instantes"): o clique só arma o tique da linha, que espera ao
 * menos 20 s, e o documento do carrossel pode pedir mais de uma passada.
 */
export function textoDoEstadoNoLinkedin(e: EstadoNoLinkedin): string {
  switch (e.tipo) {
    case "agendado":
      return `No LinkedIn, o post está agendado para ${fmtDate(e.quando)} (horário de Brasília).`;
    case "publicando":
      return "No LinkedIn, o post está na fila e sai em alguns minutos. Recarregue a página para ver.";
    case "publicado":
      return e.em ? `No LinkedIn, o post saiu em ${fmtDate(e.em)}.` : "No LinkedIn, o post saiu.";
    case "falhou":
      return e.motivo
        ? `No LinkedIn, o post não saiu: ${e.motivo.replace(/\.$/, "")}.`
        : "No LinkedIn, o post não saiu, e a fila não disse o motivo.";
    case "cancelado":
      return "No LinkedIn, o post foi cancelado e não saiu.";
    case "sumido":
      return "No LinkedIn, o registro do post saiu da fila. A conta foi desconectada? A caixinha do LinkedIn segue desligada, para não publicar duas vezes.";
    case "desconhecido":
      return "No LinkedIn, o post está num estado que o Chat não reconhece. A caixinha do LinkedIn segue desligada: avise quem cuida do Chat.";
  }
}

/** A cor do estado do LinkedIn, pela régua do Instagram (`tomDoEstadoDaPublicacao`). */
export function tomDoEstadoNoLinkedin(e: EstadoNoLinkedin): TomDoQuadro {
  switch (e.tipo) {
    case "agendado":
    case "publicado":
      return "ok";
    case "publicando":
    case "cancelado":
      return "atencao";
    default:
      return "erro";
  }
}

const TETO_DO_LINKEDIN_EM_MB = TETO_DO_CARROSSEL_NO_LINKEDIN_BYTES / (1024 * 1024);

/** "3,5" para 3,5 MB: o tamanho do maior slide na frase do teto do LinkedIn. */
const emMb = (bytes: number) => (bytes / (1024 * 1024)).toFixed(1).replace(".", ",");

/** As recusas de assinar, guardar e publicar (publicar-processo.ts). */
export type RecusaDaPublicacaoDoCarrossel =
  | { motivo: "nao_pronto" }
  | { motivo: "sem_conta" }
  | { motivo: "conta_desconectada" }
  | { motivo: "travado"; estado: EstadoDaPublicacao }
  | { motivo: "slide" }
  | { motivo: "sem_espaco"; numero: number }
  | { motivo: "nao_e_so_texto"; numero: number }
  | { motivo: "tipo" }
  | { motivo: "proporcao"; problema: ProblemaDaProporcao }
  | { motivo: "foto"; problema: ProblemaDaFoto }
  | { motivo: "capa_foto"; problema: ProblemaDaFoto }
  | { motivo: "sem_capa"; numero: number }
  | { motivo: "na_capa"; numero: number }
  | { motivo: "arquivo"; texto: string }
  | { motivo: "caminho" }
  | { motivo: "faltam_imagens"; slides: number[] }
  | { motivo: "arte_so_texto"; numero: number }
  | { motivo: "arte_velha"; numero: number }
  | { motivo: "caminho_na_fila" }
  | { motivo: "nao_cabe"; slides: number[]; soTextoResolve: number[] }
  | { motivo: "legenda"; texto: string }
  | { motivo: "quantidade"; texto: string }
  | { motivo: "copia"; numero: number }
  | { motivo: "mudou" }
  | { motivo: "fila" }
  | { motivo: "armazenamento"; texto: string }
  // O LINKEDIN NO CARROSSEL DO GERADOR: a caixinha que o servidor confere de novo (a palavra, a trava e a conexão ou o
  // texto), a cópia que o PDF não aceita (o JPEG e o teto), e o Instagram que falhou com o LinkedIn já saindo.
  | { motivo: "linkedin_com_palavra" }
  | { motivo: "linkedin_travado" }
  | { motivo: "linkedin"; texto: string }
  | { motivo: "linkedin_jpeg"; numero: number }
  | { motivo: "linkedin_grande"; numero: number; bytes: number }
  // O teto sem slide pronto (achado 731): todos saem com a arte do Chat, e a frase não pede para subir nada.
  | { motivo: "linkedin_grande"; numero: null }
  | { motivo: "linkedin_seguiu" };

export function textoDaRecusaDaPublicacaoDoCarrossel(r: RecusaDaPublicacaoDoCarrossel): string {
  switch (r.motivo) {
    case "nao_pronto":
      return "A publicação só existe para carrossel pronto, com o texto conferido.";
    case "sem_conta":
      return TEXTO_SEM_CONTA_PARA_PUBLICAR;
    case "conta_desconectada":
      return TEXTO_CONTA_DESCONECTADA_PARA_PUBLICAR;
    case "travado":
      return textoDaTrava(r.estado);
    case "slide":
      return "Esse slide não existe neste carrossel. Recarregue a página.";
    case "sem_espaco":
      return `O slide ${r.numero} está marcado como "só texto": ele sai com a arte do Chat, sem foto nem slide pronto.`;
    case "nao_e_so_texto":
      return `O slide ${r.numero} tem espaço de imagem: ele sai com a imagem do Canva, e não com a arte do Chat.`;
    case "tipo":
      return "A imagem tem de chegar em JPEG. Recarregue a página e tente de novo.";
    case "proporcao":
      return textoDaProporcao(r.problema);
    case "foto":
      return textoDoProblemaDaFoto(r.problema);
    case "capa_foto":
      return textoDoProblemaDaCapa(r.problema);
    case "sem_capa":
      return `O slide ${r.numero} não está como capa: a imagem da capa só entra com a "Capa com imagem" ligada. Recarregue a página.`;
    case "na_capa":
      return `O slide ${r.numero} está como capa: ele recebe só a foto da capa, e não a foto do espaço nem o slide pronto. Recarregue a página.`;
    case "arquivo":
      return r.texto;
    case "caminho":
      return "O endereço da imagem não é deste carrossel. Recarregue a página e suba de novo.";
    case "faltam_imagens":
      return `Falta a imagem ${doSlides(r.slides)}.`;
    case "arte_so_texto":
      return `A arte do slide ${r.numero} não chegou. Recarregue a página e publique de novo.`;
    case "arte_velha":
      return `O slide ${r.numero} mudou enquanto a arte era preparada. Publique de novo.`;
    case "caminho_na_fila":
      return "Uma das imagens já está na fila de outro post. Recarregue a página e publique de novo.";
    case "nao_cabe":
      return textoDoSlideQueNaoCabe(r.slides, r.soTextoResolve);
    case "legenda":
    case "quantidade":
      return r.texto;
    case "copia":
      return `Não consegui preparar a imagem do slide ${r.numero} para a fila. Nada foi publicado; tente de novo em instantes.`;
    case "mudou":
      return "O carrossel mudou enquanto a publicação era preparada. Confira e publique de novo.";
    case "fila":
      return "Não consegui pôr o post na fila. Nada foi publicado; tente de novo.";
    case "armazenamento":
      return `Não consegui falar com o armazenamento das imagens: ${r.texto.replace(/\.$/, "")}.`;
    case "linkedin_com_palavra":
      return FRASE_DO_LINKEDIN_COM_PALAVRA;
    case "linkedin_travado":
      return FRASE_DO_LINKEDIN_QUE_JA_SAIU;
    case "linkedin":
      return r.texto;
    case "linkedin_jpeg":
      return `Nada foi publicado: a imagem do slide ${r.numero} é um JPEG que o PDF do LinkedIn não aceita. Suba esse slide de novo em PNG, ou desmarque o LinkedIn para publicar só no Instagram.`;
    case "linkedin_grande":
      // O achado 731: a frase nomeia o maior slide PRONTO, a imagem que a pessoa subiu e pode subir de novo menor. Sem
      // slide pronto, todos saem com a arte do Chat, e ela não pede para subir nada.
      return r.numero === null
        ? `Nada foi publicado: as imagens dos slides passam de ${TETO_DO_LINKEDIN_EM_MB} MB juntas, o limite do LinkedIn neste painel. Desmarque o LinkedIn para publicar só no Instagram.`
        : `Nada foi publicado: as imagens dos slides passam de ${TETO_DO_LINKEDIN_EM_MB} MB juntas, o limite do LinkedIn neste painel. A maior imagem que você subiu é a do slide ${r.numero}, com ${emMb(r.bytes)} MB: suba esse slide de novo menor, ou desmarque o LinkedIn para publicar só no Instagram.`;
    case "linkedin_seguiu":
      return "O post do Instagram não entrou na fila, e o do LinkedIn já tinha começado a sair. Confira em Publicações antes de publicar de novo.";
  }
}

/** O pedido que chegou à action sem a forma que a tela manda: página velha, ou montado à mão. */
export const TEXTO_PEDIDO_INVALIDO = "O pedido chegou incompleto. Recarregue a página e tente de novo.";

/** O "Publicar" deu certo: o post está na fila, e não publicado ainda. */
export function textoDaPublicacaoMandada(agendada: boolean): string {
  return agendada
    ? "Agendado. O post está no calendário do /publicar."
    : "Na fila do /publicar. O Instagram leva até um minuto para mostrar o post.";
}

/**
 * O "Publicar" com o LinkedIn marcado deu certo: os dois posts estão na fila, com a mesma hora. O do LinkedIn sai "em
 * alguns minutos" (o desvio 5 da spec). A frase de uma rede só (`textoDaPublicacaoMandada`) não muda.
 */
export function textoDaPublicacaoNasDuasRedes(agendada: boolean): string {
  return agendada
    ? "Agendado no Instagram e no LinkedIn. Os dois posts estão no calendário do /publicar."
    : "Na fila do /publicar. O Instagram leva até um minuto para mostrar o post, e o do LinkedIn sai em alguns minutos.";
}

/** A resposta de assinar: o caminho e a URL assinada, ou a frase da recusa. */
export type RespostaDaAssinatura = { ok: true; caminho: string; url: string } | { ok: false; texto: string };

/**
 * A resposta de guardar a imagem de um slide, como ESTADO (achado 52): com a versão do texto, para o
 * aviso "o texto mudou", e o endereço público da imagem, para a miniatura do card. Do adendo da foto:
 * o jeito, que o servidor leu do caminho, e a versão nova da miniatura, que muda com a foto.
 */
export type AvisoDaImagem = Aviso & {
  em: number;
  versao?: string;
  imagem?: string | null;
  jeito?: JeitoDaImagem;
  versaoDaMiniatura?: string;
};

/** A resposta do "Publicar", como ESTADO. */
export type AvisoDaPublicacao = Aviso & { em: number };
