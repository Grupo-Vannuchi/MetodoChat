import "server-only";
import { pastaDaConta, tetoDoBucket } from "@/lib/bucket";
import { publicacaoKey } from "@/lib/dedupe";
import { enqueuePublicacao, type ResultadoDaPublicacao } from "@/lib/engine";
import { resumoDaConexao } from "@/lib/linkedin-conexoes";
import { desfazerLinhaDoLinkedin, enqueuePublicacaoNoLinkedin, type ResultadoDoLinkedin } from "@/lib/linkedin-fila";
import { novoIdDoEnvio, problemaDoTextoDoLinkedin, textoDaRecusaNoLinkedin } from "@/lib/linkedin-publicacao";
import {
  decisaoDeAssinatura,
  problemaDaLegenda,
  recusaDaQuantidade,
  textoDaRecusaDaPublicacao,
  textoDoProblemaDaLegenda,
} from "@/lib/publicacao";
import { armarOTiqueDaLinha, drainQueue } from "@/lib/queue-drain";
import { textoQueVaiAoLinkedin } from "@/lib/redes-do-post";
import { resolverConta, type ContaDoCabecalho } from "./arte-conta";
import { comEspaco, ehCapa, escolhasDaArte, type EscolhasDaArte } from "./arte-escolhas";
import { slidesDoTexto, type SlideParaArte } from "./arte-slides";
import { cabecalhoParaVersao, versoesDosSlides } from "./arte-tela";
import type { LinhaDoCarrossel } from "./carrossel-linha";
import { lerCarrossel } from "./carrossel-repositorio";
import { textoDaLinhaDoCarrossel } from "./carrossel-tela";
import type { TextoDoCarrossel } from "./carrossel-texto";
import {
  apagarSemDerrubar,
  assinarCaminho,
  copiarTodasParaAFila,
  copiarTodasParaOLinkedin,
  type CopiaDoLinkedin,
} from "./publicar-bucket";
import { slidesQueSaemCortados } from "./publicar-cabimento";
import { publicacaoLivre } from "./publicar-estado";
import {
  caixinhaDoLinkedin,
  formaNoLinkedinDoCarrossel,
  linkedinNaTela,
  linkedinTravado,
  recusaDaCaixinhaDoLinkedin,
  type LinkedinNaTela,
} from "./publicar-linkedin";
import {
  caminhosNaFila,
  desfazerReserva,
  estadoDoCarrossel,
  estadosDoLinkedin,
  gravarImagemDoSlide,
  guardarLinhaDoLinkedin,
  marcarEnfileirada,
  reservarPublicacao,
  tirarLinhaDoLinkedin,
} from "./publicar-repositorio";
import {
  capaDaArte,
  ehCaminhoDoDestino,
  formaDoCarrossel,
  fotosDaArte,
  imagensDaArte,
  jeitoDoCaminho,
  problemaDaFotoDaCapa,
  problemaDaFotoDoEspaco,
  problemaDaProporcaoDoSlide,
  valeNoSlide,
  versaoDoDesenho,
  type DestinoDaImagem,
  type JeitoDaImagem,
} from "./publicar-regras";
import type { RecusaDaPublicacaoDoCarrossel } from "./publicar-textos";

// O PROCESSO DA PUBLICAÇÃO DO CARROSSEL (spec da Etapa 5, "Por dentro"): assinar, guardar e publicar.
// As actions (app/bonus/publicar-actions.ts) conferem a sessão, leem o formulário e chamam daqui; tudo
// o que decide e grava mora aqui, onde a integração alcança (o harness não forja sessão, de propósito).
//
// A CONTA É SEMPRE A DO CARROSSEL, gravada e conectada (origem `gravada` de `resolverConta`). O cookie
// não entra: nem para a pasta do bucket, nem para a fila.

type Recusa = { ok: false; recusa: RecusaDaPublicacaoDoCarrossel };
const recusa = (r: RecusaDaPublicacaoDoCarrossel): Recusa => ({ ok: false, recusa: r });

type CarrosselConferido = {
  ok: true;
  linha: LinhaDoCarrossel;
  texto: TextoDoCarrossel;
  escolhas: EscolhasDaArte;
  slides: SlideParaArte[];
  conta: string;
};

/**
 * O que as três operações conferem antes de tudo: pronto, com conta gravada e conectada, e a trava livre.
 * Exportada para o pedido de imagem (lib/bonus/imagem-processo.ts, Etapa 6), que confere igual.
 */
export async function conferirCarrossel(id: string, contas: ContaDoCabecalho[]): Promise<CarrosselConferido | Recusa> {
  const linha = await lerCarrossel(id);
  const texto = linha?.estado === "pronto" ? textoDaLinhaDoCarrossel(linha) : null;
  if (!linha || !texto) return recusa({ motivo: "nao_pronto" });
  const escolhas = escolhasDaArte(linha.arte, linha.total_slides);
  const { origem } = resolverConta(contas, escolhas, undefined);
  if (origem === "selecionada") return recusa({ motivo: "sem_conta" });
  if (origem !== "gravada" || !escolhas.conta) return recusa({ motivo: "conta_desconectada" });
  const estado = await estadoDoCarrossel(linha.arte);
  if (!publicacaoLivre(estado)) return recusa({ motivo: "travado", estado });
  return { ok: true, linha, texto, escolhas, slides: slidesDoTexto(texto), conta: escolhas.conta };
}

const numero = (v: unknown): number | undefined => (typeof v === "number" && Number.isFinite(v) ? v : undefined);
const mensagem = (e: unknown) => (e instanceof Error && e.message ? e.message : "erro sem mensagem");

/**
 * ASSINAR O UPLOAD DE UMA IMAGEM: no destino `slide`, o slide pronto do Canva de um slide com espaço;
 * no destino `foto`, a foto do espaço da arte (adendo da Etapa 5); no destino `fila`, a arte de um
 * slide que sai com a arte do Chat (o "Só texto" e o com foto), convertida no navegador na hora de
 * publicar. Só JPEG: a foto na proporção do espaço e até 2 MB (achado 79), o resto em 4:5; e tudo
 * pela `decisaoDeAssinatura` do /publicar com a forma do carrossel. As medidas são declaradas pelo
 * navegador, como no /publicar.
 *
 * NO DESTINO `capa` (spec da Etapa 11), a imagem da capa do slide 1 em capa, pela regra da foto da capa
 * (`problemaDaFotoDaCapa`: JPEG, 4:5 ou a gerada 1024×1536, e até 2 MB). Ela NÃO passa pela
 * `decisaoDeAssinatura`, de propósito: aquela é a régua da fila do /publicar, e recusa abaixo de 0,8 a
 * imagem gerada em pé (1024×1536, 0,667). A imagem da capa nunca vai à fila: vai a arte da capa, em
 * 1080×1350, que passa pela régua no destino `fila`. O teto de bytes da capa (2 MB) fica bem abaixo do
 * da Meta e do bucket.
 */
export async function assinarImagem(p: {
  id: string;
  numero: number;
  destino: DestinoDaImagem;
  arquivo: unknown;
  contas: ContaDoCabecalho[];
}): Promise<{ ok: true; caminho: string; url: string } | Recusa> {
  const c = await conferirCarrossel(p.id, p.contas);
  if (!c.ok) return c;
  if (!Number.isInteger(p.numero) || !c.slides[p.numero - 1]) return recusa({ motivo: "slide" });
  const capa = ehCapa(c.escolhas, p.numero);
  const espaco = comEspaco(c.escolhas, p.numero);
  if (p.destino === "capa") {
    if (!capa) return recusa({ motivo: "sem_capa", numero: p.numero });
  } else if (p.destino !== "fila" && !espaco) {
    return recusa(capa ? { motivo: "na_capa", numero: p.numero } : { motivo: "sem_espaco", numero: p.numero });
  }
  if (p.destino === "fila") {
    // A arte da capa só sobe com a imagem da capa: sem ela, o slide 1 não está pronto para publicar.
    if (capa && capaDaArte(c.linha.arte, c.linha.total_slides).caminho === null) return recusa({ motivo: "faltam_imagens", slides: [p.numero] });
    const desenhado = capa || !espaco || fotosDaArte(c.linha.arte, c.linha.total_slides)[p.numero] !== undefined;
    if (!desenhado) return recusa({ motivo: "nao_e_so_texto", numero: p.numero });
  }
  const arquivo = (p.arquivo !== null && typeof p.arquivo === "object" ? p.arquivo : {}) as Record<string, unknown>;
  if (arquivo.mime !== "image/jpeg") return recusa({ motivo: "tipo" });
  if (p.destino === "capa") {
    const problema = problemaDaFotoDaCapa(numero(arquivo.largura), numero(arquivo.altura), numero(arquivo.bytes));
    if (problema) return recusa({ motivo: "capa_foto", problema });
    try {
      return { ok: true, ...(await assinarCaminho(c.conta, "capa")) };
    } catch (e) {
      return recusa({ motivo: "armazenamento", texto: mensagem(e) });
    }
  }
  if (p.destino === "foto") {
    const foto = problemaDaFotoDoEspaco(numero(arquivo.largura), numero(arquivo.altura), numero(arquivo.bytes));
    if (foto) return recusa({ motivo: "foto", problema: foto });
  } else {
    const proporcao = problemaDaProporcaoDoSlide(numero(arquivo.largura), numero(arquivo.altura));
    if (proporcao) return recusa({ motivo: "proporcao", problema: proporcao });
  }
  try {
    const decisao = decisaoDeAssinatura({ ...arquivo, forma: formaDoCarrossel(c.linha.total_slides) }, await tetoDoBucket());
    if (!decisao.ok) return recusa({ motivo: "arquivo", texto: decisao.erro });
    return { ok: true, ...(await assinarCaminho(c.conta, p.destino)) };
  } catch (e) {
    return recusa({ motivo: "armazenamento", texto: mensagem(e) });
  }
}

/**
 * GUARDAR A IMAGEM SUBIDA NO SLIDE. A anterior, de qualquer jeito, sai do bucket depois do `commit`,
 * sem derrubar a troca. Devolve o jeito, que o repositório leu do caminho, e a versão nova da
 * miniatura daquele slide: a foto muda o desenho, e o slide pronto o devolve ao espaço em branco.
 */
export async function guardarImagem(p: {
  id: string;
  numero: number;
  caminho: unknown;
  contas: ContaDoCabecalho[];
}): Promise<{ ok: true; versao: string; jeito: JeitoDaImagem; versaoDaMiniatura: string } | Recusa> {
  const c = await conferirCarrossel(p.id, p.contas);
  if (!c.ok) return c;
  if (typeof p.caminho !== "string") return recusa({ motivo: "caminho" });
  const r = await gravarImagemDoSlide(p.id, p.numero, p.caminho);
  if (!r.ok) return r;
  if (r.anterior) await apagarSemDerrubar([r.anterior]);
  const fotos = { ...fotosDaArte(c.linha.arte, c.linha.total_slides) };
  if (r.jeito === "foto") fotos[p.numero] = p.caminho;
  else delete fotos[p.numero];
  // A CAPA COM A IMAGEM NOVA (Etapa 11): guardada no slide 1, ela é a imagem da capa se for do jeito capa;
  // de outro jeito, a capa fica sem imagem. Em outro slide, a capa não muda.
  const capa =
    p.numero === 1
      ? { ligada: c.escolhas.capa, caminho: c.escolhas.capa && r.jeito === "capa" ? p.caminho : null }
      : capaDaArte(c.linha.arte, c.linha.total_slides);
  const { conta } = resolverConta(p.contas, c.escolhas, undefined);
  const versaoDaMiniatura = versoesDosSlides(c.slides, c.escolhas.soTexto, cabecalhoParaVersao(conta), fotos, capa)[p.numero - 1];
  return { ok: true, versao: r.versao, jeito: r.jeito, versaoDaMiniatura };
}

/** A arte de um slide que sai com a arte do Chat (o "Só texto" e o com foto), subida pelo navegador na hora de publicar. */
export type ArteSubida = { numero: number; caminho: unknown; versao: unknown };

/**
 * PUBLICAR OU AGENDAR (spec, "Publicar"): confere tudo antes de tocar o bucket; copia os slides
 * prontos guardados para a fila, fora de qualquer transação; reserva com a linha travada, conferindo
 * de novo; enfileira na conta do carrossel; marca a reserva como enfileirada (achado 75); e, com o
 * post que já vale pelo banco, drena a fila como o /publicar. Em qualquer recusa depois do navegador
 * ter subido as artes, as artes e as cópias desta tentativa saem do bucket.
 *
 * O SLIDE COM FOTO PUBLICA A ARTE DESENHADA, e não a foto (adendo da Etapa 5): ele vai com as artes
 * "Só texto", que o navegador baixou da rota e subiu em `bonus-fila`, com a versão do desenho (o
 * texto e o caminho da foto). A foto guardada nunca vai para a fila, nem como cópia.
 *
 * O LINKEDIN (docs/specs/2026-12-14-linkedin-no-carrossel-do-gerador.md, "Por dentro"), com a caixinha marcada
 * (`linkedin`, com o texto próprio, vazio quando vai a legenda), na ordem de Publicações (app/publicar/actions.ts,
 * `publicarNasDuasRedes`): a caixinha e o texto conferidos antes de gravar; a reserva, que confere a trava do LinkedIn
 * de novo; as cópias próprias do LinkedIn; a linha dele, com o id guardado no carrossel; e só então a do Instagram.
 * Se o Instagram não entra, a linha do LinkedIn é desfeita se ainda estiver pendente. No "agora", o clique só arma o
 * tique da linha do LinkedIn: o dreno do clique não a pega. Sem `linkedin`, tudo é como antes, e a volta também.
 *
 * `enfileirar`, `drenar`, `enfileirarNoLinkedin` e `armarOTique` entram por parâmetro só para o teste: em produção são
 * as do /publicar.
 *
 * `inicioDaFuncaoMs` é o começo da action que publica (a 3a-0; o 223): a hora de parar do dreno é contada dele. O
 * dreno daqui é o de um clique, sem o post do LinkedIn (o 224). Sem o começo, vale a hora desta chamada.
 */
export async function publicarNaFila(p: {
  id: string;
  quando: Date | null;
  artes: ArteSubida[];
  contas: ContaDoCabecalho[];
  linkedin?: { texto: string } | null;
  inicioDaFuncaoMs?: number;
  enfileirar?: typeof enqueuePublicacao;
  drenar?: (opcoes: { inicioDaFuncaoMs: number; doClique: boolean }) => Promise<unknown>;
  enfileirarNoLinkedin?: typeof enqueuePublicacaoNoLinkedin;
  armarOTique?: (id: string) => Promise<void>;
}): Promise<{ ok: true; quando: Date | null; jaVale: boolean; linkedin?: true } | Recusa> {
  const inicioDaFuncaoMs = p.inicioDaFuncaoMs ?? Date.now();
  const enfileirar = p.enfileirar ?? enqueuePublicacao;
  const drenar = p.drenar ?? drainQueue;
  const enfileirarNoLinkedin = p.enfileirarNoLinkedin ?? enqueuePublicacaoNoLinkedin;
  const armarOTique = p.armarOTique ?? armarOTiqueDaLinha;
  const c = await conferirCarrossel(p.id, p.contas);
  if (!c.ok) return c;
  const total = c.linha.total_slides;
  const forma = formaDoCarrossel(total);
  const quantidade = recusaDaQuantidade(forma, total);
  if (quantidade) return recusa({ motivo: "quantidade", texto: textoDaRecusaDaPublicacao(quantidade) });

  const imagens = imagensDaArte(c.linha.arte, total);
  const comImagem = c.slides.filter((s) => comEspaco(c.escolhas, s.numero));
  // A IMAGEM QUE VALE NO JEITO DO SLIDE (spec da Etapa 11): a capa pede a imagem dela, e a imagem de
  // outro jeito conta como a que falta. Sem isso, a imagem da capa guardada num slide com espaço (a capa
  // desligada depois de subir) iria para a fila como cópia de slide pronto.
  const capa = capaDaArte(c.linha.arte, total);
  const vale = (n: number) => imagens[n] !== undefined && valeNoSlide(c.escolhas, n, jeitoDoCaminho(imagens[n].caminho));
  const faltam = c.slides
    .filter((s) => (comEspaco(c.escolhas, s.numero) || ehCapa(c.escolhas, s.numero)) && !vale(s.numero))
    .map((s) => s.numero);
  if (faltam.length) return recusa({ motivo: "faltam_imagens", slides: faltam });
  // OS SLIDES QUE SAEM COM A ARTE DO CHAT: o "Só texto", o com foto e a capa. O resto sai com a cópia do
  // slide pronto. A foto de cada um é a do slide com espaço; no "Só texto" a foto guardada não conta. O
  // desenho da capa leva a imagem da capa.
  const fotos = fotosDaArte(c.linha.arte, total);
  const fotoDe = (n: number) => (comEspaco(c.escolhas, n) ? (fotos[n] ?? null) : null);
  const desenhoDe = (n: number) => (ehCapa(c.escolhas, n) ? capa.caminho : fotoDe(n));
  const desenhados = c.slides.filter((s) => !comEspaco(c.escolhas, s.numero) || fotoDe(s.numero) !== null).map((s) => s.numero);

  // AS ARTES, conferidas antes de tudo. Os caminhos que o navegador subiu só servem para apagar numa
  // recusa quando passam na forma exata de `bonus-fila` da pasta do carrossel e não estão em payload
  // nenhum da fila: sem isso, um pedido montado à mão faria esta tentativa apagar o arquivo de outro
  // post.
  const pasta = pastaDaConta(c.conta);
  const subidas = p.artes.filter((a) => ehCaminhoDoDestino(a.caminho, pasta, "fila")).map((a) => a.caminho as string);
  const descartaveis = subidas.filter((x, i) => subidas.indexOf(x) === i);
  const naFila = await caminhosNaFila(descartaveis);
  const descartar = (outros: string[] = []) => apagarSemDerrubar([...outros, ...descartaveis.filter((x) => !naFila.includes(x))]);
  if (naFila.length) {
    await descartar();
    return recusa({ motivo: "caminho_na_fila" });
  }
  // O SLIDE QUE SAI CORTADO NÃO SAI (spec da Etapa 9, achado 87): a conta da arte no modo em que cada
  // slide sai, sobre o texto salvo. Vem depois do `descartar`, para as artes que o navegador subiu
  // saírem do bucket na recusa, e antes de conferir as artes, reservar e enfileirar.
  const cortados = slidesQueSaemCortados(
    c.slides,
    desenhados.map((n) => ({ numero: n, comFoto: desenhoDe(n) !== null, ...(ehCapa(c.escolhas, n) ? { capa: true as const } : {}) }))
  );
  if (cortados.slides.length) {
    await descartar();
    return recusa({ motivo: "nao_cabe", ...cortados });
  }
  const artes = new Map<number, string>();
  for (const a of p.artes) {
    if (!desenhados.includes(a.numero)) {
      await descartar();
      return recusa({ motivo: "nao_e_so_texto", numero: a.numero });
    }
  }
  for (const n of desenhados) {
    const a = p.artes.find((x) => x.numero === n);
    const caminho = a?.caminho;
    if (!a || !ehCaminhoDoDestino(caminho, pasta, "fila") || [...artes.values()].includes(caminho)) {
      await descartar();
      return recusa({ motivo: "arte_so_texto", numero: n });
    }
    if (a.versao !== versaoDoDesenho(c.slides[n - 1], desenhoDe(n))) {
      await descartar();
      return recusa({ motivo: "arte_velha", numero: n });
    }
    artes.set(n, caminho);
  }

  const legenda = c.texto.legenda.trim();
  const problema = problemaDaLegenda(legenda);
  if (problema) {
    await descartar();
    return recusa({ motivo: "legenda", texto: textoDoProblemaDaLegenda(problema) });
  }

  // O LINKEDIN, CONFERIDO ANTES DE GRAVAR (a spec, "Por dentro", passo 1): a caixinha de novo, pelas regras do cartão (a
  // palavra-chave, a trava e a conexão na validade, lida só pelo resumo), e o texto que vai, o próprio ou a legenda. Uma
  // recusa aqui só tira do bucket as artes que o navegador subiu.
  const formaNoLinkedin = formaNoLinkedinDoCarrossel(total);
  let textoDoLinkedin: string | null = null;
  if (p.linkedin) {
    const caixinha = caixinhaDoLinkedin({
      palavra: c.linha.palavra,
      travado: linkedinTravado(await estadosDoLinkedin(c.linha.arte)),
      conexao: await resumoDaConexao(c.conta),
      agoraMs: Date.now(),
    });
    if (!caixinha.ligada) {
      await descartar();
      return recusa(recusaDaCaixinhaDoLinkedin(caixinha));
    }
    const texto = textoQueVaiAoLinkedin({ legenda, textoProprio: p.linkedin.texto });
    const problemaNoLinkedin = problemaDoTextoDoLinkedin(texto, formaNoLinkedin);
    if (problemaNoLinkedin) {
      await descartar();
      return recusa({
        motivo: "linkedin",
        texto: textoDaRecusaNoLinkedin(problemaNoLinkedin === "vazio" ? "texto_vazio" : "texto_longo"),
      });
    }
    textoDoLinkedin = texto;
  }

  // AS CÓPIAS, só dos slides prontos e fora de qualquer transação: segurar a linha enquanto se baixa e
  // sobe até 10 imagens prenderia uma conexão por segundos e travaria os outros salvamentos do carrossel.
  const origens = comImagem
    .filter((s) => !desenhados.includes(s.numero))
    .map((s) => ({ numero: s.numero, caminho: imagens[s.numero].caminho }));
  const copiadas = await copiarTodasParaAFila(origens, c.conta);
  if (!copiadas.ok) {
    await descartar();
    return recusa({ motivo: "copia", numero: copiadas.numero });
  }
  const caminhos = c.slides.map((s) => (desenhados.includes(s.numero) ? (artes.get(s.numero) as string) : copiadas.copias[s.numero]));
  const chave = publicacaoKey(c.conta, forma, caminhos);

  // A reserva confere de novo TODAS as imagens dos slides com espaço, as fotos inclusive: a arte com
  // foto foi desenhada com a foto que estava guardada na hora. E a capa (Etapa 11): se ela continua
  // ligada, e com a mesma imagem com que a arte dela foi desenhada.
  const reserva = await reservarPublicacao(
    p.id,
    {
      texto: JSON.stringify(c.texto),
      soTexto: c.escolhas.soTexto,
      capa: c.escolhas.capa,
      imagens: Object.fromEntries([
        ...comImagem.map((s) => [s.numero, imagens[s.numero].caminho] as const),
        ...(capa.ligada && capa.caminho ? [[1, capa.caminho] as const] : []),
      ]),
    },
    chave,
    caminhos,
    { linkedin: textoDoLinkedin !== null }
  );
  if (!reserva.ok) {
    await descartar(Object.values(copiadas.copias));
    return reserva;
  }
  if (reserva.velha) {
    // A RESERVA VELHA, QUE NUNCA ENTROU NA FILA, sai do bucket: o que está em payload da fila fica,
    // e o que esta tentativa vai publicar também (revisão do plano: um pedido montado à mão que
    // repetisse a arte da reserva velha apagaria um arquivo do post que está entrando).
    const daVelhaNaFila = await caminhosNaFila(reserva.velha.caminhos);
    await apagarSemDerrubar(reserva.velha.caminhos.filter((x) => !daVelhaNaFila.includes(x) && !caminhos.includes(x)));
  }

  // O LINKEDIN, ANTES DO INSTAGRAM (a spec, "Por dentro", passos 3 e 4). AS CÓPIAS são próprias, porque o dreno apaga
  // a mídia de cada linha depois de publicar, e saem das mesmas origens das do Instagram, nunca das cópias dele: do
  // slide pronto, a imagem guardada; do que sai com a arte do Chat, a arte que o navegador subiu. A LINHA leva as
  // cópias, e a chave pelos caminhos do Instagram, como em Publicações: cada tentativa faz cópias novas. O id dela vai
  // para o carrossel (`arte.linkedin.linhas`) antes de a do Instagram entrar. Em qualquer falha daqui, nada fica: a
  // reserva é desfeita, e as cópias das duas redes e as artes saem do bucket.
  let linkedin: { id: string; jaVale: boolean; copias: string[] } | null = null;
  if (textoDoLinkedin !== null) {
    const copiasDoLinkedin = await copiarTodasParaOLinkedin(
      c.slides.map((s) =>
        desenhados.includes(s.numero)
          ? { numero: s.numero, caminho: artes.get(s.numero) as string, pronto: false }
          : { numero: s.numero, caminho: imagens[s.numero].caminho, pronto: true }
      ),
      c.conta,
      formaNoLinkedin
    );
    if (!copiasDoLinkedin.ok) {
      await desfazerReserva(p.id, chave);
      await descartar(Object.values(copiadas.copias));
      return recusa(recusaDaCopiaDoLinkedin(copiasDoLinkedin));
    }
    const copias = c.slides.map((s) => copiasDoLinkedin.copias[s.numero]);
    const desfazerTudo = async () => {
      await desfazerReserva(p.id, chave);
      await descartar([...Object.values(copiadas.copias), ...copias]);
    };
    let li: ResultadoDoLinkedin = { entrou: false };
    try {
      li = await enfileirarNoLinkedin(
        c.conta,
        { forma: formaNoLinkedin, caminhos: copias, texto: textoDoLinkedin, idDoEnvio: novoIdDoEnvio() },
        p.quando,
        { caminhosDaChave: caminhos }
      );
    } catch {
      li = { entrou: false };
    }
    if (!li.entrou) {
      await desfazerTudo();
      return recusa({ motivo: "fila" });
    }
    let guardou = false;
    try {
      guardou = await guardarLinhaDoLinkedin(p.id, chave, li.id);
    } catch {
      guardou = false;
    }
    if (!guardou) {
      let desfez = false;
      try {
        desfez = await desfazerLinhaDoLinkedin(li.id);
      } catch {
        desfez = false;
      }
      if (desfez) {
        await desfazerTudo();
        return recusa({ motivo: "fila" });
      }
      // O RESÍDUO, ESCRITO NO PLANO: o id não foi guardado e a linha já tinha saído da espera. O post do LinkedIn segue,
      // e o do Instagram também; só a trava e o estado no cartão não o veem.
    }
    linkedin = { id: li.id, jaVale: li.jaVale, copias };
  }

  let r: ResultadoDaPublicacao = { entrou: false };
  try {
    r = await enfileirar(c.conta, { forma, caminhos, legenda: reserva.legenda }, p.quando);
  } catch {
    // SÓ O ERRO DE ANTES DO INSERT CHEGA AQUI: o do tique fica dentro de `enqueuePublicacao`
    // (achado 101), e desfazer a reserva com o post na fila apagaria a mídia dele.
    r = { entrou: false };
  }
  if (!r.entrou) {
    // O INSTAGRAM QUE NÃO ENTROU, COM O LINKEDIN JÁ NA FILA (achados 192 e 199, como em Publicações): a linha do
    // LinkedIn é desfeita só se ainda estiver pendente, e só então as cópias dela saem e o id sai da lista. Se um dreno
    // já a pegou, ela segue com as cópias, o id fica na lista (a trava a segura), e a recusa diz isso.
    let seguiu = false;
    if (linkedin) {
      let desfez = false;
      try {
        desfez = await desfazerLinhaDoLinkedin(linkedin.id);
      } catch {
        desfez = false;
      }
      if (desfez) {
        await apagarSemDerrubar(linkedin.copias);
        try {
          await tirarLinhaDoLinkedin(p.id, linkedin.id);
        } catch {
          // A linha desfeita fica na lista como cancelada, e cancelada não trava.
        }
      } else {
        seguiu = true;
      }
    }
    await desfazerReserva(p.id, chave);
    await descartar(Object.values(copiadas.copias));
    return recusa(seguiu ? { motivo: "linkedin_seguiu" } : { motivo: "fila" });
  }

  // A MARCA DE ENFILEIRADA (achado 75). Se ela falhar, o post já está na fila e a resposta é de
  // sucesso: a linha da fila existe, e o estado vem dela.
  try {
    await marcarEnfileirada(p.id, chave);
  } catch {
    // O resíduo está escrito na spec: a marca falhar E a conta ser desconectada depois.
  }

  // ENFILEIRAR NÃO ENVIA (app/publicar/actions.ts, o bloco "ENFILEIRAR NÃO ENVIA"): o que já vale pelo
  // banco não ganha tique, e sem a drenagem o post sairia no próximo tique de outra coisa. Quem diz que
  // já vale é o banco, e não `quando === null`: o "depois" no minuto corrente nasce vencido (achado
  // 99). O que ainda não vale não drena.
  //
  // O LINKEDIN NÃO SAI NESTE CLIQUE (a spec, "O que não virou caixa"): o documento pede uma passada que não cabe aqui.
  // O clique só arma o tique da linha dele, como o vídeo de Publicações, e o dreno do clique abaixo não a pega. A
  // linha agendada já ganhou o tique dela ao entrar.
  if (linkedin?.jaVale) await armarOTique(linkedin.id);
  if (r.jaVale) {
    try {
      await drenar({ inicioDaFuncaoMs, doClique: true });
    } catch {
      // A trava atômica do dreno garante que o próximo recupera; o estado na página diz "publicando".
    }
  }
  return { ok: true, quando: p.quando, jaVale: r.jaVale, ...(linkedin ? { linkedin: true as const } : {}) };
}

/** A recusa da cópia do LinkedIn, na língua do cartão: o teto nomeia o maior slide pronto, ou nenhum (o achado 731). */
function recusaDaCopiaDoLinkedin(c: Extract<CopiaDoLinkedin, { ok: false }>): RecusaDaPublicacaoDoCarrossel {
  switch (c.motivo) {
    case "copia":
      return { motivo: "copia", numero: c.numero };
    case "jpeg":
      return { motivo: "linkedin_jpeg", numero: c.numero };
    case "grande":
      return c.maior ? { motivo: "linkedin_grande", numero: c.maior.numero, bytes: c.maior.bytes } : { motivo: "linkedin_grande", numero: null };
  }
}

/**
 * O LINKEDIN DO CARROSSEL PARA A PÁGINA (o cartão Publicar): a caixinha, a forma, a legenda e o estado do último post,
 * pelas regras de publicar-linkedin.ts, que o servidor confere de novo no publicar. A conexão vem só pelo resumo, o
 * nome e o vencimento, nunca com a autorização (tests/linkedin-token-fora-do-cliente.test.ts). Sem o carrossel pronto,
 * ou sem a conta gravada, `null`: o cartão não mostra o LinkedIn.
 */
export async function linkedinDoCarrossel(linha: LinhaDoCarrossel): Promise<LinkedinNaTela | null> {
  const texto = linha.estado === "pronto" ? textoDaLinhaDoCarrossel(linha) : null;
  const { conta } = escolhasDaArte(linha.arte, linha.total_slides);
  if (!texto || !conta) return null;
  const [estados, conexao] = await Promise.all([estadosDoLinkedin(linha.arte), resumoDaConexao(conta)]);
  return linkedinNaTela({
    palavra: linha.palavra,
    total: linha.total_slides,
    legenda: texto.legenda.trim(),
    conexao,
    estados,
    agora: new Date(),
  });
}
