"use client";

// O BAIXADOR (docs/specs/2026-11-27-baixar-pelo-link.md): o campo do link, o post achado, os botões e os avisos.
// Feito primeiro para o celular: uma coluna, alvos de toque de 44 px (`min-h-11`, como no PR #43) e as capas numa
// grade de duas colunas, que vira de quatro a partir de 640 px.
//
// O ARQUIVO VEM PELO NAVEGADOR (o caminho A2 da spec): o `fetch` busca no CDN da Meta, e o blob é salvo por um link
// `download` no endereço do próprio blob. Nada passa pela Vercel. Um `download` num link direto para o CDN não
// baixaria nada, porque o navegador só o respeita no mesmo domínio. Se o `fetch` falhar (a rede, o CORS ou um
// endereço vencido), o botão vira o link "Abrir o arquivo numa aba": é um clique da pessoa, e não um `window.open`
// depois de um `await`, que o bloqueador de janelas barraria. O link leva `noreferrer`, porque o CDN foi medido com
// `Origin`, e não com `Referer`.
//
// O ENDEREÇO É PEDIDO NA HORA DO CLIQUE (`enderecos`), e não reaproveitado da procura: quanto tempo ele dura não foi
// medido.
import { useState } from "react";
import {
  AVISO_DA_FOTO_SEM_ARQUIVO,
  AVISO_DO_VIDEO_SEM_ARQUIVO,
  FRASE_DA_COPIA_QUE_FALHOU,
  FRASE_DA_LEGENDA_COPIADA,
  ROTULO_DE_ABRIR_NUMA_ABA,
  fraseDoBaixarTodos,
  mostraBaixarTodos,
  nomeDoArquivo,
  type ItemParaBaixar,
  type PostParaBaixar,
  type RespostaDaProcura,
  type RespostaDosEnderecos,
} from "@/lib/baixar-pelo-link-tela";
import { alertError, btnGhost, btnPrimary, btnSecondary, card, hint, input, label, muted } from "../../ui";

/** A frase de quando a action nem respondeu: a rede caiu, ou o servidor falhou. */
export const FRASE_DA_FALHA_SEM_RESPOSTA = "Não deu certo agora. Tente de novo em instantes.";
/** A pausa entre um arquivo e o seguinte, no "Baixar todos". */
export const PAUSA_ENTRE_ARQUIVOS_MS = 300;
/** Quanto tempo o "Legenda copiada" fica na tela. */
const TEMPO_DO_AVISO_DE_COPIA_MS = 3_000;
/** Quanto tempo o endereço do blob vive depois do clique: o navegador precisa dele até o arquivo começar a baixar. */
const VIDA_DO_ENDERECO_DO_BLOB_MS = 60_000;

type Achado = { post: PostParaBaixar; conta: string; codigo: string };
type EstadoDoItem = { tipo: "baixando" } | { tipo: "falhou"; url: string } | { tipo: "sem-arquivo" };
type Recusa = { ok: false; frase: string };

/** Chama a action; se ela falhar sem responder, devolve a recusa com a frase de tentar de novo. */
async function chamar<T>(acao: () => Promise<T>): Promise<T | Recusa> {
  try {
    const resposta = await acao();
    return resposta ?? { ok: false, frase: FRASE_DA_FALHA_SEM_RESPOSTA };
  } catch {
    return { ok: false, frase: FRASE_DA_FALHA_SEM_RESPOSTA };
  }
}

/** O caminho A2: busca o arquivo, monta o blob e salva. Devolve `false` em qualquer falha, sem lançar. */
async function salvarPeloNavegador(url: string, nome: (tipoDoBlob: string) => string): Promise<boolean> {
  try {
    const resposta = await fetch(url, { referrerPolicy: "no-referrer" });
    if (!resposta.ok) return false;
    const blob = await resposta.blob();
    const endereco = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = endereco;
    a.download = nome(blob.type);
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => {
      try {
        URL.revokeObjectURL(endereco);
      } catch {
        // O endereço some com a página, de qualquer jeito.
      }
    }, VIDA_DO_ENDERECO_DO_BLOB_MS);
    return true;
  } catch {
    return false;
  }
}

const pausa = (ms: number) => new Promise<void>((pronto) => setTimeout(pronto, ms));

/**
 * As letras de uma linha de tela no celular estreito, com folga (o achado 392). Estimado pela auditoria: os pixels
 * pelas classes (o `px-4` da página, a borda e o `p-4` do cartão) e as letras por uma largura média de letra, sem
 * medir num navegador. A medida de verdade fica para a prova. Os 30 cobrem a legenda em MAIÚSCULAS, que é mais larga
 * na fonte do texto (a IBM Plex Sans): umas 32 letras por linha num celular de 360 px, pela mesma estimativa.
 */
export const LETRAS_POR_LINHA_NO_CELULAR = 30;

/**
 * A largura de um parágrafo, em letras. O emoji conta 2, porque desenha com mais de duas letras de largura; e conta
 * como um só, e não como as duas metades dele (o `[...]` anda pelos caracteres, e não pelas unidades de UTF-16).
 */
const larguraEmLetras = (paragrafo: string) =>
  [...paragrafo].reduce((soma, c) => soma + (/\p{Extended_Pictographic}/u.test(c) ? 2 : 1), 0);

/**
 * QUANTAS LINHAS DE TELA A LEGENDA OCUPA, contadas com folga: cada parágrafo conta pelo menos uma linha (a linha em
 * branco também, porque o `whitespace-pre-line` a mostra), e mais uma a cada 30 letras, com o emoji valendo 2. A
 * legenda aparece recolhida em três linhas, e o "ver tudo" aparece quando esta conta passa de 3. Errar para o lado de
 * mostrar o botão não faz mal; o botão que falta esconde o fim da legenda.
 */
export function linhasDaLegenda(legenda: string): number {
  return legenda
    .split("\n")
    .reduce((soma, paragrafo) => soma + Math.max(1, Math.ceil(larguraEmLetras(paragrafo) / LETRAS_POR_LINHA_NO_CELULAR)), 0);
}

function tituloDoPost(post: PostParaBaixar): string {
  if (post.tipo === "carrossel") return `Um carrossel com ${post.itens.length} itens`;
  return post.tipo === "video" ? "Um vídeo" : "Uma foto";
}

function rotuloDoItem(item: ItemParaBaixar, total: number): string {
  const nome = item.tipo === "video" ? "Vídeo" : "Foto";
  return total > 1 ? `${nome} ${item.n}` : nome;
}

export default function Baixador({
  procurar,
  enderecos,
}: {
  procurar: (link: string) => Promise<RespostaDaProcura>;
  enderecos: (mediaId: string) => Promise<RespostaDosEnderecos>;
}) {
  const [link, setLink] = useState("");
  const [procurando, setProcurando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [achado, setAchado] = useState<Achado | null>(null);
  const [estados, setEstados] = useState<Record<number, EstadoDoItem>>({});
  const [andamento, setAndamento] = useState<string | null>(null);
  const [copia, setCopia] = useState<"copiada" | "falhou" | null>(null);
  const [legendaAberta, setLegendaAberta] = useState(false);

  const ocupado = procurando || andamento !== null || Object.values(estados).some((e) => e.tipo === "baixando");

  const marcar = (n: number, estado: EstadoDoItem | null) =>
    setEstados((antes) => {
      const depois = { ...antes };
      if (estado) depois[n] = estado;
      else delete depois[n];
      return depois;
    });

  async function procurarAgora() {
    setErro(null);
    setAchado(null);
    setEstados({});
    setCopia(null);
    setLegendaAberta(false);
    setProcurando(true);
    const r = await chamar(() => procurar(link));
    setProcurando(false);
    if (r.ok) setAchado({ post: r.post, conta: r.conta, codigo: r.codigo });
    else setErro(r.frase);
  }

  async function baixarUm(alvo: Achado, n: number) {
    setErro(null);
    marcar(n, { tipo: "baixando" });
    const r = await chamar(() => enderecos(alvo.post.id));
    if (!r.ok) {
      marcar(n, null);
      setErro(r.frase);
      return;
    }
    const item = r.post.itens.find((i) => i.n === n);
    if (!item || item.url === null) {
      marcar(n, { tipo: "sem-arquivo" });
      return;
    }
    const url = item.url;
    const total = r.post.itens.length;
    const salvou = await salvarPeloNavegador(url, (tipo) => nomeDoArquivo(alvo.conta, alvo.codigo, n, total, tipo, item.tipo));
    marcar(n, salvou ? null : { tipo: "falhou", url });
  }

  async function baixarTodos(alvo: Achado) {
    setErro(null);
    setAndamento(fraseDoBaixarTodos(1, alvo.post.itens.filter((i) => i.url !== null).length));
    const r = await chamar(() => enderecos(alvo.post.id));
    if (!r.ok) {
      setAndamento(null);
      setErro(r.frase);
      return;
    }
    const total = r.post.itens.length;
    const comArquivo = r.post.itens.flatMap((i) => (i.url === null ? [] : [{ ...i, url: i.url }]));
    for (const i of r.post.itens) if (i.url === null) marcar(i.n, { tipo: "sem-arquivo" });
    for (const [k, item] of comArquivo.entries()) {
      setAndamento(fraseDoBaixarTodos(k + 1, comArquivo.length));
      const salvou = await salvarPeloNavegador(item.url, (tipo) =>
        nomeDoArquivo(alvo.conta, alvo.codigo, item.n, total, tipo, item.tipo)
      );
      if (!salvou) marcar(item.n, { tipo: "falhou", url: item.url });
      if (k < comArquivo.length - 1) await pausa(PAUSA_ENTRE_ARQUIVOS_MS);
    }
    setAndamento(null);
  }

  function copiarLegenda(texto: string) {
    // SEM NENHUM `await` ANTES DA ESCRITA: o Safari exige que a cópia aconteça na mesma volta do gesto da pessoa.
    let escrita: Promise<void>;
    try {
      escrita = navigator.clipboard.writeText(texto);
    } catch {
      setCopia("falhou");
      return;
    }
    escrita.then(
      () => {
        setCopia("copiada");
        setTimeout(() => setCopia((agora) => (agora === "copiada" ? null : agora)), TEMPO_DO_AVISO_DE_COPIA_MS);
      },
      () => setCopia("falhou")
    );
  }

  const alvo = achado;

  return (
    <div className="space-y-6">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void procurarAgora();
        }}
        className={`${card} space-y-3 p-4`}
      >
        <label className={label} htmlFor="link-do-post">
          Link do post
        </label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="min-w-0 flex-1">
            {/* TEXTO, e não `type="url"`: o navegador recusaria o link colado sem o https://, que a procura aceita. */}
            <input
              id="link-do-post"
              name="link"
              type="text"
              inputMode="url"
              autoComplete="off"
              spellCheck={false}
              value={link}
              onChange={(e) => setLink(e.target.value)}
              placeholder="https://www.instagram.com/p/…"
              className={input}
            />
          </div>
          <button
            type="submit"
            disabled={ocupado || link.trim() === ""}
            className={`${btnPrimary} min-h-11 sm:min-h-[auto]`}
          >
            {procurando ? "Procurando…" : "Procurar"}
          </button>
        </div>
        {/* O 1.000 É O TETO DA PROCURA (`TETO_DE_PAGINAS` vezes `POSTS_POR_PAGINA`, lib/baixar-pelo-link.ts), escrito
            aqui à mão porque aquele arquivo é do servidor e o cliente não o importa. Se o teto mudar, esta dica muda junto. */}
        <p className={hint}>Só os posts do feed e os reels da conta escolhida no menu, entre os 1.000 mais recentes.</p>
      </form>

      {erro && (
        <div role="alert" className={alertError}>
          {erro}
        </div>
      )}

      {alvo && (
        <section aria-label="O post achado" className={`${card} space-y-4 p-4`}>
          <div>
            <p className="titulo text-sm font-semibold">{tituloDoPost(alvo.post)}</p>
            <p className={`text-xs ${muted}`}>@{alvo.conta}</p>
          </div>

          {/* SEM LEGENDA, A CAIXA E O "COPIAR LEGENDA" SOMEM: seis reels da conta medida vieram sem ela. */}
          {alvo.post.legenda !== null && (
            <div className="space-y-2">
              <p className={`whitespace-pre-line text-sm ${legendaAberta ? "" : "line-clamp-3"}`}>{alvo.post.legenda}</p>
              <div className="flex flex-wrap items-center gap-2">
                {linhasDaLegenda(alvo.post.legenda) > 3 && (
                  <button
                    type="button"
                    onClick={() => setLegendaAberta((aberta) => !aberta)}
                    className={`${btnGhost} min-h-11 sm:min-h-[auto]`}
                  >
                    {legendaAberta ? "ver menos" : "ver tudo"}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => alvo.post.legenda !== null && copiarLegenda(alvo.post.legenda)}
                  className={`${btnSecondary} min-h-11 sm:min-h-[auto]`}
                >
                  Copiar legenda
                </button>
                {copia === "copiada" && (
                  <p role="status" className={`text-sm ${muted}`}>
                    {FRASE_DA_LEGENDA_COPIADA}
                  </p>
                )}
                {copia === "falhou" && (
                  <p role="alert" className="text-sm text-parou dark:text-parou-escuro">
                    {FRASE_DA_COPIA_QUE_FALHOU}
                  </p>
                )}
              </div>
            </div>
          )}

          {mostraBaixarTodos(alvo.post) && (
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => void baixarTodos(alvo)}
                disabled={ocupado}
                className={`${btnPrimary} min-h-11 sm:min-h-[auto]`}
              >
                Baixar todos
              </button>
              {andamento && (
                <p aria-live="polite" className={`text-sm ${muted}`}>
                  {andamento}
                </p>
              )}
            </div>
          )}

          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {alvo.post.itens.map((item) => {
              const estado = estados[item.n];
              const semArquivo = item.url === null || estado?.tipo === "sem-arquivo";
              return (
                <li key={item.n} className="flex flex-col gap-2">
                  {item.capa ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.capa}
                      alt=""
                      className="aspect-square w-full rounded-lg border border-traco object-cover dark:border-traco-escuro"
                    />
                  ) : (
                    <div
                      aria-hidden="true"
                      className="aspect-square w-full rounded-lg border border-dashed border-traco dark:border-traco-escuro"
                    />
                  )}
                  <p className="text-xs font-medium">{rotuloDoItem(item, alvo.post.itens.length)}</p>
                  {semArquivo ? (
                    <p className="text-xs text-fecha dark:text-fecha-escuro">
                      {item.tipo === "video" ? AVISO_DO_VIDEO_SEM_ARQUIVO : AVISO_DA_FOTO_SEM_ARQUIVO}
                    </p>
                  ) : estado?.tipo === "falhou" ? (
                    <a
                      href={estado.url}
                      target="_blank"
                      rel="noreferrer noopener"
                      className={`${btnSecondary} min-h-11 sm:min-h-[auto]`}
                    >
                      {ROTULO_DE_ABRIR_NUMA_ABA}
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => void baixarUm(alvo, item.n)}
                      disabled={ocupado}
                      aria-label={`Baixar ${rotuloDoItem(item, alvo.post.itens.length).toLowerCase()}`}
                      className={`${btnSecondary} min-h-11 sm:min-h-[auto]`}
                    >
                      {estado?.tipo === "baixando" ? "Baixando…" : "Baixar"}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
