"use client";
import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { alertError, alertOk, alertWarn, btnPrimary, card, fieldError, hint, input, label, link, muted, numero } from "@/app/ui";
import type { SlidesCortados } from "@/lib/bonus/publicar-cabimento";
import { artesParaPublicar, faltasParaPublicar } from "@/lib/bonus/publicar-estado";
import { textoDaFalta, textoDoPerfilNoLinkedin, type AvisoDaPublicacao } from "@/lib/bonus/publicar-textos";
import type { TomDoQuadro } from "@/lib/bonus/textos";
import {
  LIMITE_DO_TEXTO_DO_LINKEDIN,
  NOTA_DO_CARROSSEL_NO_LINKEDIN,
  NOTA_DO_CONTADOR_DO_LINKEDIN,
  problemaDoTextoDoLinkedin,
  tamanhoDoTextoNoLinkedin,
  textoDaRecusaNoLinkedin,
} from "@/lib/linkedin-publicacao";
import { NOTA_DA_LEGENDA_NO_LINKEDIN, textoDoBotaoDePublicar, textoQueVaiAoLinkedin } from "@/lib/redes-do-post";
import { publicarDaTela } from "./imagem-no-navegador";
import type { ImagemNaTela, PublicacaoNaTela } from "./publicacao-na-tela";

// O CARD "PUBLICAR" (spec da Etapa 5, "A página"), no fim da página do carrossel: a conta em que o
// post vai sair, o "Agora" ou o "Agendar", e o botão, travado com a frase de cada falta (a conta, a
// imagem dos slides com espaço, o texto que sairia cortado, o "não salvo"). Depois de mandar, o estado
// lido da fila toma o lugar do botão, com o post no /publicar, onde se cancela ou remarca.
//
// NO SUCESSO A PÁGINA RECARREGA (`router.refresh`), ao contrário do salvar da Etapa 4 (achados 52 e
// 54): aqui é seguro, porque o botão só destrava com nenhum card "não salvo", e a página recarregada
// é a que mostra o estado e a trava.
//
// O clique prepara as artes do Chat (o "Só texto" e o slide com foto, `artesParaPublicar`) e manda
// cada uma com a versão que a rota desenhou (imagem-no-navegador.ts).
//
// DEPOIS DE AGENDAR OU PUBLICAR, O AVISO DO FUNIL (spec da Etapa 7), com o caminho do /automacoes: o
// post é novo, e ninguém liga a automação da palavra nele sozinho. A página decide quando ele aparece.
//
// O LINKEDIN (docs/specs/2026-12-14-linkedin-no-carrossel-do-gerador.md), só quando a página o manda
// (`publicacao.linkedin`): o grupo "Redes", com o "Instagram" marcado e travado (a caixa "Redes": ele sai sempre) e
// a caixinha "LinkedIn", que liga pelo que o servidor decidiu e, desligada, diz o motivo. Marcada, a nota do
// carrossel, o "Texto para o LinkedIn" (opcional) com o contador, e o botão que diz as redes, como em Publicações. O
// texto longo trava o botão; o vazio, o servidor recusa no clique. O estado do post do LinkedIn fica embaixo do do
// Instagram, e nunca no lugar dele.
const QUADRO: Record<TomDoQuadro, string> = { ok: alertOk, atencao: alertWarn, erro: alertError };

export default function CardPublicar({
  publicacao,
  caminho,
  carrosselId,
  total,
  soTexto,
  capa = false,
  imagens,
  versoesDaMiniatura,
  slidesNaoSalvos,
  legendaNaoSalva,
  cortados,
}: {
  publicacao: PublicacaoNaTela;
  caminho: string;
  carrosselId: string;
  total: number;
  soTexto: number[];
  /** O slide 1 em "Capa com imagem" (Etapa 11): ele pede a imagem da capa e sai com a arte da capa. */
  capa?: boolean;
  imagens: Record<number, ImagemNaTela>;
  versoesDaMiniatura: string[];
  slidesNaoSalvos: number[];
  legendaNaoSalva: boolean;
  /** Os slides que sairiam cortados na imagem publicada, como os cards avisaram (Etapa 9). */
  cortados: SlidesCortados;
}) {
  const router = useRouter();
  const [quando, setQuando] = useState<"agora" | "depois">("agora");
  const [dataHora, setDataHora] = useState("");
  const [aviso, setAviso] = useState<AvisoDaPublicacao | null>(null);
  const [pendente, iniciar] = useTransition();
  const [noLinkedin, setNoLinkedin] = useState(false);
  const [textoProprio, setTextoProprio] = useState("");
  const { estado, linkedin } = publicacao;
  const faltas = faltasParaPublicar({ total, soTexto, imagens, capa, origem: publicacao.origem, slidesNaoSalvos, legendaNaoSalva, cortados });
  // O LINKEDIN MARCADO DE FATO: só com a caixinha ligada. A desligada nunca conta como marcada, mesmo que tenha sido
  // marcada antes de a página recarregar com ela desligada.
  const linkedinMarcado = linkedin && linkedin.caixinha.ligada && noLinkedin ? linkedin : null;
  // O texto conta como o LinkedIn conta, pela mesma função do servidor (o achado 212): o campo, ou a legenda salva.
  const textoDoLinkedin = linkedinMarcado ? textoQueVaiAoLinkedin({ legenda: linkedinMarcado.legenda, textoProprio }) : "";
  const textoLongoNoLinkedin = linkedinMarcado !== null && problemaDoTextoDoLinkedin(textoDoLinkedin, linkedinMarcado.forma) === "longo";
  const travado = pendente || faltas.length > 0 || (quando === "depois" && !dataHora) || textoLongoNoLinkedin;

  function publicar() {
    iniciar(async () => {
      const r = await publicarDaTela({
        caminho,
        carrosselId,
        desenhados: artesParaPublicar({ total, soTexto, imagens, capa }),
        versoesDaMiniatura,
        quando,
        dataHora: quando === "depois" ? dataHora : "",
        assinar: publicacao.acaoDaAssinatura,
        publicar: publicacao.acaoDaPublicacao,
        linkedin: linkedinMarcado ? { texto: textoProprio } : null,
      });
      setAviso(r);
      if (r.tom === "ok") {
        // A caixinha e o campo voltam ao começo (o achado 736): se ela ligar de novo sem a página remontar (o post do
        // LinkedIn que falhou, com o Instagram livre), ela não aparece marcada, nem com o texto do clique de antes.
        setNoLinkedin(false);
        setTextoProprio("");
        router.refresh();
      }
    });
  }

  return (
    <section className={`${card} space-y-3 p-6`}>
      <h2 className="text-base font-semibold">Publicar</h2>
      {estado.texto && <p className={QUADRO[estado.tom ?? "atencao"]}>{estado.texto}</p>}
      {estado.filaId && (
        <a href={`/publicar/post/${estado.filaId}`} className={link}>
          Ver no /publicar
        </a>
      )}
      {linkedin?.estado && (
        <>
          <p className={QUADRO[linkedin.estado.tom]}>{linkedin.estado.texto}</p>
          {linkedin.estado.filaId && (
            <a href={`/publicar/post/${linkedin.estado.filaId}`} className={link}>
              Ver o post do LinkedIn no /publicar
            </a>
          )}
        </>
      )}
      {publicacao.avisoDoCalendario && <p className={hint}>{publicacao.avisoDoCalendario}</p>}
      {publicacao.avisoDoFunil && (
        <p className={alertWarn}>
          {publicacao.avisoDoFunil}{" "}
          <Link href="/automacoes" className={link}>
            Abrir as automações
          </Link>
        </p>
      )}
      {estado.livre && (
        <div className="space-y-3">
          {publicacao.arroba && (
            <p className="text-sm">
              Vai sair em <strong>@{publicacao.arroba}</strong>.
            </p>
          )}
          {linkedin && (
            <fieldset className="space-y-2">
              <legend className={label}>Redes</legend>
              <div className="flex flex-wrap gap-4 text-sm">
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked readOnly disabled />
                  Instagram
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={linkedinMarcado !== null}
                    disabled={pendente || !linkedin.caixinha.ligada}
                    onChange={(e) => setNoLinkedin(e.target.checked)}
                  />
                  LinkedIn
                </label>
              </div>
              <p className={hint}>
                {linkedin.caixinha.ligada ? textoDoPerfilNoLinkedin(linkedin.caixinha.nome) : linkedin.caixinha.motivo}
              </p>
              {linkedinMarcado?.forma === "carrossel" && <p className={hint}>{NOTA_DO_CARROSSEL_NO_LINKEDIN}</p>}
            </fieldset>
          )}
          {linkedinMarcado && (
            <div>
              <label className={label} htmlFor="texto_linkedin">
                Texto para o LinkedIn (opcional)
              </label>
              <p className={hint}>{NOTA_DA_LEGENDA_NO_LINKEDIN}</p>
              <textarea
                id="texto_linkedin"
                rows={4}
                value={textoProprio}
                disabled={pendente}
                onChange={(e) => setTextoProprio(e.target.value)}
                className={input}
                placeholder="Vazio, vai a legenda."
              />
              <div className="mt-1.5 flex items-start justify-between gap-3">
                <p className={textoLongoNoLinkedin ? fieldError : hint}>
                  {textoLongoNoLinkedin ? textoDaRecusaNoLinkedin("texto_longo") : NOTA_DO_CONTADOR_DO_LINKEDIN}
                </p>
                <p className={`shrink-0 text-xs ${numero} ${muted}`}>
                  {tamanhoDoTextoNoLinkedin(textoDoLinkedin)}/{LIMITE_DO_TEXTO_DO_LINKEDIN}
                </p>
              </div>
            </div>
          )}
          <fieldset className="flex flex-wrap items-center gap-4 text-sm">
            <legend className="sr-only">Quando publicar</legend>
            <label className="flex items-center gap-2">
              <input type="radio" name="quando" checked={quando === "agora"} onChange={() => setQuando("agora")} />
              Agora
            </label>
            <label className="flex items-center gap-2">
              <input type="radio" name="quando" checked={quando === "depois"} onChange={() => setQuando("depois")} />
              Agendar
            </label>
          </fieldset>
          {quando === "depois" && (
            <input
              type="datetime-local"
              aria-label="Data e hora"
              value={dataHora}
              onChange={(e) => setDataHora(e.target.value)}
              className={input}
            />
          )}
          {faltas.map((f) => (
            <p key={f.tipo} className={hint}>
              {textoDaFalta(f)}
            </p>
          ))}
          <button type="button" onClick={publicar} disabled={travado} className={btnPrimary}>
            {pendente
              ? "Publicando…"
              : textoDoBotaoDePublicar({ comRedes: !!linkedin, instagram: true, linkedin: linkedinMarcado !== null, agendar: quando === "depois" })}
          </button>
        </div>
      )}
      {aviso && (
        <p role="status" className={aviso.tom === "ok" ? alertOk : alertError}>
          {aviso.texto}
        </p>
      )}
    </section>
  );
}
