"use server";

// AS DUAS ACTIONS DO "BAIXAR PELO LINK" (docs/specs/2026-11-27-baixar-pelo-link.md, "O desenho do código").
//
// Cada uma começa pela sessão e pela conta escolhida, e só usa o token DESSA conta: a que o login vê, escolhida
// no menu (lib/account.ts). O que se procura e o que se relê é sempre da lista dela, e nunca de um id ou de um
// token que tenha vindo do navegador. A procura em si (o teto, o prazo e o `after`) mora em
// lib/baixar-pelo-link.ts, como função pura com teste; aqui ela só é ligada à conta e ao relógio.
//
// NADA É GRAVADO: nenhuma tabela, nenhum arquivo. O endereço do arquivo é pedido de novo a cada clique de
// "Baixar" (`enderecosDoPost`), porque quanto tempo o endereço do CDN dura não foi medido.
import { getSelectedAccount } from "@/lib/account";
import { exigirSessao } from "@/lib/exigir-sessao";
import { IgError, IgTimeoutError, midiaParaBaixar, paginaDeMidiasParaProcurar } from "@/lib/ig";
import {
  codigoDoLink,
  FRASE_DO_INSTAGRAM,
  FRASE_DO_POST_INVALIDO,
  FRASE_SEM_CONTA,
  fraseDoNaoAchado,
  postParaBaixar,
  procurarNasPaginas,
} from "@/lib/baixar-pelo-link";
import type { RespostaDaProcura, RespostaDosEnderecos } from "@/lib/baixar-pelo-link-tela";

/** O erro ou a demora do Instagram. Qualquer outro erro sobe, e não vira a frase de "tente de novo". */
function ehDoInstagram(e: unknown): boolean {
  return e instanceof IgError || e instanceof IgTimeoutError;
}

/**
 * Acha, na lista da conta escolhida, o post do link colado, e devolve o post no formato da tela.
 *
 * O PRAZO DE 40 S CONTA DAQUI, logo depois da sessão: a primeira instrução de toda action é a conferência
 * (tests/sessao-nas-actions.test.ts), e o relógio começa na seguinte, como em app/publicar/actions.ts. A leitura
 * da conta entra dentro do prazo. A folga da conta do pior caso (56 s dos 60 da página) cobre a sessão.
 */
export async function procurarPost(link: string): Promise<RespostaDaProcura> {
  await exigirSessao();
  const inicio = Date.now();
  const conta = await getSelectedAccount();
  if (!conta) return { ok: false, frase: FRASE_SEM_CONTA };
  const lido = codigoDoLink(typeof link === "string" ? link : "");
  if (!lido.ok) return { ok: false, frase: lido.motivo };
  const nome = conta.username ?? conta.ig_user_id;
  try {
    const procura = await procurarNasPaginas(
      lido.codigo,
      (after) => paginaDeMidiasParaProcurar(conta.ig_user_id, conta.access_token, after),
      Date.now,
      inicio
    );
    if (!procura.achado) return { ok: false, frase: fraseDoNaoAchado(procura, nome) };
    const post = postParaBaixar(await midiaParaBaixar(procura.id, conta.access_token));
    return { ok: true, post, conta: nome, codigo: lido.codigo };
  } catch (e) {
    if (ehDoInstagram(e)) return { ok: false, frase: FRASE_DO_INSTAGRAM };
    throw e;
  }
}

/**
 * Relê o post achado e devolve os endereços de agora, para o "Baixar" e o "Baixar todos".
 *
 * SÓ UM ID DE DÍGITOS: o id vem do navegador e vai no caminho do pedido à Meta, e um "/", um "?" ou um "../"
 * mudariam o pedido. Com o token da conta escolhida, espera-se (sem ter medido) que o id de um post de outra
 * conta volte como erro do Instagram.
 */
export async function enderecosDoPost(mediaId: string): Promise<RespostaDosEnderecos> {
  await exigirSessao();
  const conta = await getSelectedAccount();
  if (!conta) return { ok: false, frase: FRASE_SEM_CONTA };
  if (typeof mediaId !== "string" || !/^\d+$/.test(mediaId)) return { ok: false, frase: FRASE_DO_POST_INVALIDO };
  try {
    return { ok: true, post: postParaBaixar(await midiaParaBaixar(mediaId, conta.access_token)) };
  } catch (e) {
    if (ehDoInstagram(e)) return { ok: false, frase: FRASE_DO_INSTAGRAM };
    throw e;
  }
}
