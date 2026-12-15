import "server-only";
import { apagarObjeto, pastaDaConta, urlAssinadaDeUpload, urlPublicaDoObjeto } from "@/lib/bucket";
import { TETO_DO_CARROSSEL_NO_LINKEDIN_BYTES, vaiCruParaOLinkedin } from "@/lib/linkedin-publicacao";
import { cabecalhoDoJpeg } from "./imagem-jpeg";
import type { FormaDoCarrosselNoLinkedin } from "./publicar-linkedin";
import { caminhoDaImagem, type DestinoDaImagem } from "./publicar-regras";

// O BUCKET DA PUBLICAÇÃO DO CARROSSEL (spec da Etapa 5). Só as chamadas que lib/bucket.ts já exporta
// e já mediu contra o projeto real (03/09/2026): assinar o upload, o GET público, o PUT na URL
// assinada e o DELETE. Nenhum endpoint novo do Supabase, e lib/bucket.ts não muda. A chave de
// serviço fica lá dentro: nada daqui a vê.
//
// A PASTA É SEMPRE A DA CONTA DO CARROSSEL, nunca a do cookie: quem chama passa a conta gravada no
// carrossel (arte-escolhas.ts), e a rota de assinar do /publicar, que usa o cookie, não é usada.

/** Um caminho novo no destino, na pasta da conta, e a URL assinada que vale só para ele. */
export async function assinarCaminho(
  conta: string,
  destino: DestinoDaImagem,
  uuid: string = crypto.randomUUID()
): Promise<{ caminho: string; url: string }> {
  const caminho = caminhoDaImagem(pastaDaConta(conta), destino, uuid);
  const { url } = await urlAssinadaDeUpload(caminho);
  return { caminho, url };
}

/** O teto da Meta para imagem (lib/publicacao.ts, `IMAGEM_BYTES_MAX`). Uma cópia maior não serviria. */
export const COPIA_MAX_BYTES = 8 * 1024 * 1024;

/**
 * COPIA UMA IMAGEM GUARDADA PARA A FILA, no servidor: baixa pelo endereço público (o mesmo que a Meta
 * busca, sem token), assina um caminho novo em `bonus-fila` e sobe os mesmos bytes. A fila leva a
 * cópia, e o dreno apaga só ela depois de publicar (lib/queue-drain.ts, `limparOBucket`): a guardada
 * fica no carrossel. Lança com a frase do que falhou; a URL assinada nunca entra na frase, porque o
 * token vai nela.
 */
export async function copiarParaAFila(origem: string, conta: string, uuid: string = crypto.randomUUID()): Promise<string> {
  const baixada = await fetch(urlPublicaDoObjeto(origem), { cache: "no-store" });
  if (!baixada.ok) throw new Error(`a imagem guardada não foi encontrada no armazenamento (HTTP ${baixada.status})`);
  const bytes = new Uint8Array(await baixada.arrayBuffer());
  if (bytes.length === 0 || bytes.length > COPIA_MAX_BYTES) {
    throw new Error(`a imagem guardada tem um tamanho que o Instagram não aceita (${bytes.length} bytes)`);
  }
  const { caminho, url } = await assinarCaminho(conta, "fila", uuid);
  const subida = await fetch(url, { method: "PUT", headers: { "Content-Type": "image/jpeg" }, body: bytes });
  if (!subida.ok) throw new Error(`o armazenamento recusou a cópia (HTTP ${subida.status})`);
  return caminho;
}

/**
 * COPIA AS IMAGENS DE TODOS OS SLIDES COM ESPAÇO, ao mesmo tempo. Se uma falha, as que já foram
 * feitas saem do bucket, e a resposta diz qual slide falhou.
 */
export async function copiarTodasParaAFila(
  origens: { numero: number; caminho: string }[],
  conta: string
): Promise<{ ok: true; copias: Record<number, string> } | { ok: false; numero: number }> {
  const resultados = await Promise.allSettled(origens.map((o) => copiarParaAFila(o.caminho, conta)));
  const feitas = resultados.flatMap((r) => (r.status === "fulfilled" ? [r.value] : []));
  const falhou = resultados.findIndex((r) => r.status === "rejected");
  if (falhou >= 0) {
    await apagarSemDerrubar(feitas);
    return { ok: false, numero: origens[falhou].numero };
  }
  return { ok: true, copias: Object.fromEntries(origens.map((o, i) => [o.numero, feitas[i]])) };
}

// ---------------------------------------------------------------------------------------------------------------
// A CÓPIA DOS SLIDES PARA O LINKEDIN (docs/specs/2026-12-14-linkedin-no-carrossel-do-gerador.md)
// ---------------------------------------------------------------------------------------------------------------

/**
 * UMA ORIGEM DA CÓPIA DO LINKEDIN: o slide, o caminho no bucket e de onde ele vem. O slide PRONTO é a imagem que a
 * pessoa subiu (guardada em `bonus`); o outro sai com a arte do Chat, que o navegador subiu para esta publicação (em
 * `bonus-fila`). Só o pronto pode ser subido de novo, menor: é ele que a recusa do teto nomeia (achado 731).
 */
export type OrigemDoLinkedin = { numero: number; caminho: string; pronto: boolean };

/** A volta da cópia do LinkedIn: a cópia de cada slide, ou o que impediu, com o slide. */
export type CopiaDoLinkedin =
  | { ok: true; copias: Record<number, string> }
  | { ok: false; motivo: "copia" | "jpeg"; numero: number }
  | { ok: false; motivo: "grande"; maior: { numero: number; bytes: number } | null };

/**
 * A CÓPIA DOS SLIDES PARA O LINKEDIN, irmã de `copiarTodasParaAFila`, que não muda. A linha do LinkedIn leva cópias
 * próprias: o dreno apaga a mídia de cada linha depois de publicar (`limparOBucket`, lib/queue-drain.ts), a do
 * LinkedIn também (lib/linkedin-fila.ts), e as duas linhas não podem dividir um arquivo. Três passos, nesta ordem:
 *   1. BAIXA TODAS, ao mesmo tempo, pelo endereço público, com o teto de bytes da cópia do gerador;
 *   2. SÓ NO CARROSSEL (o documento PDF), confere o que o dreno encerraria depois de a linha nascer: cada JPEG tem de
 *      ir como está para o PDF (`vaiCruParaOLinkedin`, a regra de lib/pdf-de-fotos.ts), e os slides juntos cabem no
 *      teto. O post de um slide vai como imagem, sem o PDF, e não passa por aqui;
 *   3. SÓ ENTÃO SOBE cada uma num caminho novo de `bonus-fila`, na pasta da conta; se uma falha, as que já subiram
 *      saem do bucket.
 * Uma recusa dos passos 1 e 2 não subiu nada.
 */
export async function copiarTodasParaOLinkedin(
  origens: OrigemDoLinkedin[],
  conta: string,
  forma: FormaDoCarrosselNoLinkedin
): Promise<CopiaDoLinkedin> {
  const baixadas = await Promise.allSettled(origens.map((o) => baixarParaOLinkedin(o.caminho)));
  const naoBaixou = baixadas.findIndex((r) => r.status === "rejected");
  if (naoBaixou >= 0) return { ok: false, motivo: "copia", numero: origens[naoBaixou].numero };
  const bytes = baixadas.flatMap((r) => (r.status === "fulfilled" ? [r.value] : []));

  if (forma === "carrossel") {
    const torto = bytes.findIndex((b) => !vaiCruParaOLinkedin(cabecalhoDoJpeg(b)));
    if (torto >= 0) return { ok: false, motivo: "jpeg", numero: origens[torto].numero };
    if (bytes.reduce((soma, b) => soma + b.length, 0) > TETO_DO_CARROSSEL_NO_LINKEDIN_BYTES) {
      return { ok: false, motivo: "grande", maior: maiorSlidePronto(origens, bytes) };
    }
  }

  const subidas = await Promise.allSettled(bytes.map((b) => subirParaOLinkedin(b, conta)));
  const feitas = subidas.flatMap((r) => (r.status === "fulfilled" ? [r.value] : []));
  const naoSubiu = subidas.findIndex((r) => r.status === "rejected");
  if (naoSubiu >= 0) {
    await apagarSemDerrubar(feitas);
    return { ok: false, motivo: "copia", numero: origens[naoSubiu].numero };
  }
  return { ok: true, copias: Object.fromEntries(origens.map((o, i) => [o.numero, feitas[i]])) };
}

/** Baixa pelo endereço público (o mesmo GET da cópia do gerador), com o teto de bytes dela. Lança com o que falhou. */
async function baixarParaOLinkedin(origem: string): Promise<Uint8Array<ArrayBuffer>> {
  const baixada = await fetch(urlPublicaDoObjeto(origem), { cache: "no-store" });
  if (!baixada.ok) throw new Error(`a imagem do slide não foi encontrada no armazenamento (HTTP ${baixada.status})`);
  const bytes = new Uint8Array(await baixada.arrayBuffer());
  if (bytes.length === 0 || bytes.length > COPIA_MAX_BYTES) {
    throw new Error(`a imagem do slide tem um tamanho que a cópia não aceita (${bytes.length} bytes)`);
  }
  return bytes;
}

/**
 * Sobe num caminho novo de `bonus-fila`, na pasta da conta, com o mesmo PUT de `image/jpeg` da cópia do gerador. A
 * URL assinada nunca entra na frase, porque o token vai nela.
 */
async function subirParaOLinkedin(bytes: Uint8Array<ArrayBuffer>, conta: string): Promise<string> {
  const { caminho, url } = await assinarCaminho(conta, "fila");
  const subida = await fetch(url, { method: "PUT", headers: { "Content-Type": "image/jpeg" }, body: bytes });
  if (!subida.ok) throw new Error(`o armazenamento recusou a cópia (HTTP ${subida.status})`);
  return caminho;
}

/**
 * O MAIOR SLIDE PRONTO e os bytes dele, ou `null` quando todos saem com a arte do Chat (achado 731): a arte não se
 * sobe de novo, e a recusa do teto não pede isso. No empate, o primeiro.
 */
function maiorSlidePronto(origens: OrigemDoLinkedin[], bytes: Uint8Array[]): { numero: number; bytes: number } | null {
  let maior: { numero: number; bytes: number } | null = null;
  for (let i = 0; i < origens.length; i++) {
    if (origens[i].pronto && (maior === null || bytes[i].length > maior.bytes)) {
      maior = { numero: origens[i].numero, bytes: bytes[i].length };
    }
  }
  return maior;
}

/**
 * APAGA SEM DERRUBAR quem chama: o que falhar ao apagar fica no bucket sem dono (spec, "O que fica no
 * bucket sem dono"), e a operação que importa já terminou ou já foi recusada. É o molde de
 * `limparOBucket` (lib/queue-drain.ts).
 */
export async function apagarSemDerrubar(caminhos: string[]): Promise<void> {
  for (const caminho of caminhos) {
    try {
      await apagarObjeto(caminho);
    } catch {
      // Um arquivo que fica no bucket não quebra nada hoje; a recusa ou o sucesso já foram decididos.
    }
  }
}
