import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { fmtDate } from "@/lib/format";
import {
  ESPERA_DA_RESERVA_MS,
  MOTIVO_DA_COTA,
  artesParaPublicar,
  estadoDaPublicacao,
  faltasParaPublicar,
  publicacaoLivre,
  type EstadoDaPublicacao,
  type LinhaDaFila,
} from "@/lib/bonus/publicar-estado";
import type { PublicacaoGuardada } from "@/lib/bonus/publicar-regras";
import {
  listaDeSlides,
  rotuloDaPublicacao,
  textoDaFalta,
  textoDaRecusaDaPublicacaoDoCarrossel,
  textoDaTrava,
  textoDoCalendario,
  textoDoEstadoDaPublicacao,
  textoDoFunil,
  textoDoProblemaDaFoto,
  textoDoSlideQueNaoCabe,
  tomDoEstadoDaPublicacao,
  type RecusaDaPublicacaoDoCarrossel,
} from "@/lib/bonus/publicar-textos";

// O ESTADO DA PUBLICAÇÃO E A TRAVA (spec da Etapa 5, "O estado da publicação" e "A trava no
// servidor"). A trava se escreve pelo que LIBERA, e todo o resto trava: um estado novo da fila trava
// sozinho.

const AGORA = new Date("2026-10-05T15:00:00Z");
const antes = (ms: number) => new Date(AGORA.getTime() - ms);
const depois = (ms: number) => new Date(AGORA.getTime() + ms);

const reserva = (p: Partial<PublicacaoGuardada> = {}): PublicacaoGuardada => ({
  chave: "pub:178:carrossel:a,b",
  caminhos: ["a", "b"],
  reservadaEm: antes(1_000),
  enfileiradaEm: antes(900),
  ...p,
});
const linha = (p: Partial<LinhaDaFila> = {}): LinhaDaFila => ({
  id: "fila-1",
  status: "pending",
  not_before: depois(3_600_000),
  sent_at: null,
  error: null,
  ...p,
});

describe("o estado da publicação, lido da fila", () => {
  it("sem publicação, o carrossel está livre", () => {
    expect(estadoDaPublicacao(null, null, AGORA)).toEqual({ tipo: "livre" });
  });

  it("pendente com hora no futuro é agendado", () => {
    expect(estadoDaPublicacao(reserva(), linha(), AGORA)).toEqual({ tipo: "agendado", quando: depois(3_600_000), filaId: "fila-1" });
  });

  it("pendente com a hora vencida, ou enviando, é publicando", () => {
    expect(estadoDaPublicacao(reserva(), linha({ not_before: AGORA }), AGORA)).toEqual({ tipo: "publicando", filaId: "fila-1" });
    expect(estadoDaPublicacao(reserva(), linha({ status: "sending", not_before: antes(5) }), AGORA)).toEqual({
      tipo: "publicando",
      filaId: "fila-1",
    });
  });

  // A NOVA TENTATIVA NÃO É AGENDADO (achado 100, spec 2026-10-15-publicando-na-retentativa). O dreno
  // empurra o not_before para a frente e grava o motivo no error, e só a nova tentativa grava error numa
  // publicação pendente. Antes, o "Publicar agora" que esperava a Meta aparecia como "Agendado para".
  it("pendente com o motivo de uma tentativa, e a hora no futuro, é publicando", () => {
    for (const error of ["a Meta ainda esta processando a midia", "fetch failed", "a Meta respondeu 500"]) {
      expect(estadoDaPublicacao(reserva(), linha({ not_before: depois(60_000), error }), AGORA)).toEqual({
        tipo: "publicando",
        filaId: "fila-1",
      });
    }
  });

  // A COTA ESPERA UMA HORA, e por isso diz o motivo e a hora da nova tentativa (decisão do Eduardo).
  it("pendente esperando a cota da conta é publicando, com a espera e a hora da nova tentativa", () => {
    const error = `${MOTIVO_DA_COTA} (25 de 25 em 24h); o post sai assim que ela virar`;
    expect(estadoDaPublicacao(reserva(), linha({ not_before: depois(3_600_000), error }), AGORA)).toEqual({
      tipo: "publicando",
      filaId: "fila-1",
      espera: { motivo: "cota", ate: depois(3_600_000) },
    });
  });

  // VENCIDA, A COTA NÃO TEM MAIS O QUE ESPERAR: o dreno a pega na próxima passada.
  it("a cota com a hora vencida é publicando, sem espera", () => {
    const error = `${MOTIVO_DA_COTA} (25 de 25 em 24h); o post sai assim que ela virar`;
    expect(estadoDaPublicacao(reserva(), linha({ not_before: AGORA, error }), AGORA)).toEqual({ tipo: "publicando", filaId: "fila-1" });
  });

  it("enviado é publicado, com a hora do envio", () => {
    expect(estadoDaPublicacao(reserva(), linha({ status: "sent", sent_at: antes(60_000) }), AGORA)).toEqual({
      tipo: "publicado",
      em: antes(60_000),
      filaId: "fila-1",
    });
  });

  it("falhou leva o motivo da fila, e cancelado é cancelado", () => {
    expect(estadoDaPublicacao(reserva(), linha({ status: "failed", error: "a Meta recusou" }), AGORA)).toEqual({
      tipo: "falhou",
      motivo: "a Meta recusou",
      filaId: "fila-1",
    });
    expect(estadoDaPublicacao(reserva(), linha({ status: "skipped" }), AGORA)).toEqual({ tipo: "cancelado", filaId: "fila-1" });
  });

  it("um estado que a fila venha a ter, e que o Chat não conhece, é desconhecido", () => {
    expect(estadoDaPublicacao(reserva(), linha({ status: "guardado" }), AGORA)).toEqual({ tipo: "desconhecido", status: "guardado" });
  });

  it("a publicação de forma estranha é desconhecida, com ou sem linha", () => {
    expect(estadoDaPublicacao("estranha", null, AGORA)).toEqual({ tipo: "desconhecido" });
  });

  it("a reserva nunca enfileirada, sem linha, é publicando por 10 minutos, e depois não entrou", () => {
    const nunca = (ms: number) => reserva({ reservadaEm: antes(ms), enfileiradaEm: null });
    expect(ESPERA_DA_RESERVA_MS).toBe(10 * 60_000);
    expect(estadoDaPublicacao(nunca(ESPERA_DA_RESERVA_MS - 1), null, AGORA)).toEqual({ tipo: "publicando", filaId: null });
    expect(estadoDaPublicacao(nunca(ESPERA_DA_RESERVA_MS), null, AGORA)).toEqual({ tipo: "nao_entrou" });
  });

  // ACHADO 75: desconectar a conta apaga as linhas da fila dela (lib/db.ts:469-474). O carrossel
  // publicado não pode cair em "não entrou" e ficar livre: um clique publicaria de novo.
  it("a enfileirada sem linha saiu da fila, mesmo depois dos 10 minutos", () => {
    expect(estadoDaPublicacao(reserva({ reservadaEm: antes(86_400_000), enfileiradaEm: antes(86_399_000) }), null, AGORA)).toEqual({
      tipo: "saiu_da_fila",
    });
  });
});

// O ACOPLAMENTO AO TEXTO DO DRENO (spec 2026-10-15-publicando-na-retentativa, "A guarda do
// acoplamento"): o gerador reconhece a espera da cota pelo começo do error que o dreno grava. Se a frase
// mudar lá, este caso cai no verify, e não na tela de quem espera.
describe("o motivo da cota, como o dreno grava", () => {
  it("o error da cota em lib/queue-drain.ts começa por MOTIVO_DA_COTA", () => {
    const raiz = fileURLToPath(new URL("..", import.meta.url));
    const dreno = readFileSync(`${raiz}/lib/queue-drain.ts`, "utf8");
    expect(dreno).toContain("error: `" + MOTIVO_DA_COTA + " (");
  });
});

describe("a trava: o que libera", () => {
  const estados: [EstadoDaPublicacao, boolean][] = [
    [{ tipo: "livre" }, true],
    [{ tipo: "falhou", motivo: null, filaId: "f" }, true],
    [{ tipo: "cancelado", filaId: "f" }, true],
    [{ tipo: "nao_entrou" }, true],
    [{ tipo: "agendado", quando: AGORA, filaId: "f" }, false],
    [{ tipo: "publicando", filaId: null }, false],
    [{ tipo: "publicado", em: AGORA, filaId: "f" }, false],
    [{ tipo: "saiu_da_fila" }, false],
    [{ tipo: "desconhecido" }, false],
  ];
  it.each(estados)("%o: livre = %s", (estado, livre) => {
    expect(publicacaoLivre(estado)).toBe(livre);
  });
});

describe("as frases do estado", () => {
  it("livre não tem frase; os outros têm", () => {
    expect(textoDoEstadoDaPublicacao({ tipo: "livre" })).toBeNull();
    expect(textoDoEstadoDaPublicacao({ tipo: "agendado", quando: depois(3_600_000), filaId: "f" })).toBe(
      `Agendado para ${fmtDate(depois(3_600_000))} (horário de Brasília).`
    );
    expect(textoDoEstadoDaPublicacao({ tipo: "publicado", em: antes(60_000), filaId: "f" })).toBe(`Publicado em ${fmtDate(antes(60_000))}.`);
    expect(textoDoEstadoDaPublicacao({ tipo: "publicado", em: null, filaId: "f" })).toBe("Publicado.");
    expect(textoDoEstadoDaPublicacao({ tipo: "falhou", motivo: "a Meta recusou", filaId: "f" })).toBe(
      "Não publicou: a Meta recusou. Dá para publicar de novo."
    );
    expect(textoDoEstadoDaPublicacao({ tipo: "falhou", motivo: null, filaId: "f" })).toBe(
      "Não publicou, e a fila não disse o motivo. Dá para publicar de novo."
    );
    expect(textoDoEstadoDaPublicacao({ tipo: "nao_entrou" })).toBe("A última tentativa não entrou na fila. Dá para publicar de novo.");
    expect(textoDoEstadoDaPublicacao({ tipo: "saiu_da_fila" })).toContain("A conta foi desconectada?");
    for (const e of [
      { tipo: "publicando", filaId: null },
      { tipo: "cancelado", filaId: "f" },
      { tipo: "desconhecido" },
    ] as EstadoDaPublicacao[]) {
      expect(textoDoEstadoDaPublicacao(e)).toMatch(/\.$/);
    }
  });

  // A ESPERA DA COTA DIZ O MOTIVO E A HORA (achado 100, decisão do Eduardo): ela dura uma hora, e
  // repete até a janela de 24 h virar. O publicando sem espera fica com a frase de sempre.
  it("o publicando na espera da cota diz o motivo e a hora da nova tentativa", () => {
    const ate = depois(3_600_000);
    expect(textoDoEstadoDaPublicacao({ tipo: "publicando", filaId: "f", espera: { motivo: "cota", ate } })).toBe(
      `Publicando assim que o Instagram liberar: a conta chegou ao limite de posts das últimas 24 horas. Nova tentativa por volta de ${fmtDate(ate)} (horário de Brasília).`
    );
    expect(textoDoEstadoDaPublicacao({ tipo: "publicando", filaId: "f" })).toBe(
      "Publicando. O Instagram leva até um minuto: recarregue a página para ver."
    );
  });

  // A TRAVA APONTA O CALENDÁRIO NA ESPERA DA COTA (pedido da auditoria): o post que espera continua
  // cancelável, e "não muda até o post sair" esconderia a saída que existe.
  it("a trava na espera da cota aponta o calendário", () => {
    expect(textoDaTrava({ tipo: "publicando", filaId: "f", espera: { motivo: "cota", ate: AGORA } })).toBe(
      "Esperando o Instagram liberar: para mudar, cancele no calendário."
    );
  });

  it("a trava das edições diz por que o carrossel não muda", () => {
    expect(textoDaTrava({ tipo: "agendado", quando: AGORA, filaId: "f" })).toBe("Agendado: para mudar, cancele no calendário.");
    expect(textoDaTrava({ tipo: "publicando", filaId: null })).toBe("Publicando: o carrossel não muda até o post sair.");
    expect(textoDaTrava({ tipo: "publicado", em: AGORA, filaId: "f" })).toBe("Este carrossel já foi publicado, e fica só para leitura.");
    expect(textoDaTrava({ tipo: "saiu_da_fila" })).toBe(textoDoEstadoDaPublicacao({ tipo: "saiu_da_fila" }));
    expect(textoDaTrava({ tipo: "desconhecido" })).toBe(textoDoEstadoDaPublicacao({ tipo: "desconhecido" }));
  });

  it("o calendário é da conta selecionada no menu", () => {
    expect(textoDoCalendario("Thiago Vannuchi")).toBe("Para ver no calendário, selecione Thiago Vannuchi no menu.");
  });
});

describe("o que falta para publicar", () => {
  const base = {
    total: 5,
    soTexto: [1, 5],
    capa: false,
    imagens: { 2: { caminho: "c2", versao: "v" }, 3: { caminho: "c3", versao: "v" } },
    origem: "gravada" as const,
    slidesNaoSalvos: [],
    legendaNaoSalva: false,
    cortados: { slides: [], soTextoResolve: [] },
  };

  it("nada falta quando todo slide com espaço tem imagem e nada está sem salvar", () => {
    expect(faltasParaPublicar({ ...base, imagens: { ...base.imagens, 4: { caminho: "c4", versao: "v" } } })).toEqual([]);
  });

  it("os slides com espaço sem imagem; os só texto não pedem", () => {
    expect(faltasParaPublicar(base)).toEqual([{ tipo: "imagens", slides: [4] }]);
    expect(faltasParaPublicar({ ...base, imagens: {} })).toEqual([{ tipo: "imagens", slides: [2, 3, 4] }]);
  });

  // Adendo da foto no espaço: todo slide com espaço tem uma imagem, de qualquer jeito.
  it("a foto e o slide pronto contam do mesmo jeito", () => {
    const imagens = { 2: { jeito: "foto" }, 3: { jeito: "slide" }, 4: { jeito: "foto" } };
    expect(faltasParaPublicar({ ...base, imagens })).toEqual([]);
  });

  it("o não salvo, porque o que sai é o texto salvo", () => {
    const tudo = { ...base, imagens: { ...base.imagens, 4: { caminho: "c4", versao: "v" } } };
    expect(faltasParaPublicar({ ...tudo, slidesNaoSalvos: [3], legendaNaoSalva: true })).toEqual([
      { tipo: "nao_salvo", slides: [3], legenda: true },
    ]);
  });

  // O SLIDE QUE SAIRIA CORTADO (spec da Etapa 9): depois das imagens, porque a imagem do slide decide o
  // modo da conta, e antes do não salvo, porque encurtar o texto deixa o card sem salvar.
  it("o slide que sairia cortado, depois das imagens e antes do não salvo", () => {
    expect(faltasParaPublicar({ ...base, cortados: { slides: [2], soTextoResolve: [2] }, slidesNaoSalvos: [3] })).toEqual([
      { tipo: "imagens", slides: [4] },
      { tipo: "nao_cabe", slides: [2], soTextoResolve: [2] },
      { tipo: "nao_salvo", slides: [3], legenda: false },
    ]);
  });

  it("a conta vem antes de tudo: sem conta gravada, ou desconectada", () => {
    expect(faltasParaPublicar({ ...base, origem: "selecionada" })[0]).toEqual({ tipo: "sem_conta" });
    expect(faltasParaPublicar({ ...base, origem: "guardada" })[0]).toEqual({ tipo: "conta_desconectada" });
    expect(faltasParaPublicar({ ...base, origem: "gravada_saiu" })[0]).toEqual({ tipo: "conta_desconectada" });
  });

  it("as frases", () => {
    expect(listaDeSlides([2])).toBe("o slide 2");
    expect(listaDeSlides([2, 5])).toBe("os slides 2 e 5");
    expect(listaDeSlides([2, 3, 5])).toBe("os slides 2, 3 e 5");
    expect(textoDaFalta({ tipo: "imagens", slides: [2] })).toBe("Falta a imagem do slide 2.");
    expect(textoDaFalta({ tipo: "imagens", slides: [2, 5] })).toBe("Falta a imagem dos slides 2 e 5.");
    expect(textoDaFalta({ tipo: "nao_salvo", slides: [3], legenda: false })).toBe("Salve o slide 3 antes de publicar.");
    expect(textoDaFalta({ tipo: "nao_salvo", slides: [], legenda: true })).toBe("Salve a legenda antes de publicar.");
    expect(textoDaFalta({ tipo: "nao_salvo", slides: [2, 3], legenda: true })).toBe("Salve os slides 2 e 3 e a legenda antes de publicar.");
    expect(textoDaFalta({ tipo: "sem_conta" })).toContain("Fixar nesta conta");
    expect(textoDaFalta({ tipo: "conta_desconectada" })).toContain("desconectada");
  });
});

// AS ARTES QUE A TELA PREPARA AO PUBLICAR (adendo da Etapa 5): o "Só texto" e o slide com foto saem
// com a arte do Chat. O com foto exige a foto desenhada (achado 78); o slide pronto sai com a cópia.
describe("as artes que a tela prepara ao publicar", () => {
  it("o só texto e o com foto, em ordem; o slide pronto e o sem imagem, não", () => {
    const imagens = { 2: { jeito: "foto" as const }, 3: { jeito: "slide" as const } };
    expect(artesParaPublicar({ total: 5, soTexto: [1, 5], imagens, capa: false })).toEqual([
      { numero: 1, comFoto: false },
      { numero: 2, comFoto: true },
      { numero: 5, comFoto: false },
    ]);
  });

  it("a foto guardada num slide só texto não conta: o espaço não existe", () => {
    expect(artesParaPublicar({ total: 3, soTexto: [2], imagens: { 2: { jeito: "foto" } }, capa: false })).toEqual([{ numero: 2, comFoto: false }]);
  });
});

describe("as frases da foto no espaço", () => {
  it("cada problema da foto tem frase própria, terminada em ponto", () => {
    const frases = (["sem_medida", "proporcao", "pequena", "grande", "pesada"] as const).map(textoDoProblemaDaFoto);
    for (const f of frases) expect(f).toMatch(/\.$/);
    expect(new Set(frases).size).toBe(frases.length);
  });

  it("a pequena diz o mínimo do espaço, e a pesada diz os 2 MB (achado 79)", () => {
    expect(textoDoProblemaDaFoto("pequena")).toBe("A foto é pequena para o espaço da arte: o mínimo é 860×573.");
    expect(textoDoProblemaDaFoto("pesada")).toContain("2 MB");
  });
});

describe("as recusas da publicação têm frase, cada uma", () => {
  const recusas: RecusaDaPublicacaoDoCarrossel[] = [
    { motivo: "nao_pronto" },
    { motivo: "sem_conta" },
    { motivo: "conta_desconectada" },
    { motivo: "travado", estado: { tipo: "agendado", quando: AGORA, filaId: "f" } },
    { motivo: "slide" },
    { motivo: "sem_espaco", numero: 2 },
    { motivo: "nao_e_so_texto", numero: 3 },
    { motivo: "tipo" },
    { motivo: "proporcao", problema: "proporcao" },
    { motivo: "proporcao", problema: "sem_medida" },
    { motivo: "foto", problema: "pequena" },
    { motivo: "foto", problema: "pesada" },
    { motivo: "arquivo", texto: "A imagem é estreita demais: a largura mínima é 320 pixels." },
    { motivo: "caminho" },
    { motivo: "faltam_imagens", slides: [2, 4] },
    { motivo: "arte_so_texto", numero: 5 },
    { motivo: "arte_velha", numero: 5 },
    { motivo: "caminho_na_fila" },
    { motivo: "nao_cabe", slides: [2], soTextoResolve: [] },
    { motivo: "legenda", texto: "A legenda passa de 2.200 caracteres." },
    { motivo: "quantidade", texto: "Um carrossel precisa de pelo menos duas mídias." },
    { motivo: "copia", numero: 2 },
    { motivo: "mudou" },
    { motivo: "fila" },
    { motivo: "armazenamento", texto: "Nao foi possivel assinar o upload no bucket: HTTP 500" },
    // O LINKEDIN NO CARROSSEL DO GERADOR (docs/specs/2026-12-14-linkedin-no-carrossel-do-gerador.md).
    { motivo: "linkedin_com_palavra" },
    { motivo: "linkedin_travado" },
    { motivo: "linkedin", texto: "Esta conta não tem LinkedIn conectado. Quem administra o painel manda o convite pela Configuração." },
    { motivo: "linkedin_jpeg", numero: 3 },
    { motivo: "linkedin_grande", numero: 4, bytes: 3_670_016 },
    { motivo: "linkedin_seguiu" },
  ];

  it("toda recusa tem frase própria, terminada em ponto", () => {
    const frases = recusas.map(textoDaRecusaDaPublicacaoDoCarrossel);
    for (const f of frases) expect(f).toMatch(/\.$/);
    expect(new Set(frases).size).toBe(frases.length);
  });

  it("a proporção diz o 4:5 e o tamanho da arte", () => {
    expect(textoDaRecusaDaPublicacaoDoCarrossel({ motivo: "proporcao", problema: "proporcao" })).toBe(
      "A imagem do slide tem de ser 4:5, como a arte (1080×1350)."
    );
  });

  it("a travada usa a frase da trava, e a de imagens usa a lista de slides", () => {
    const estado: EstadoDaPublicacao = { tipo: "publicado", em: AGORA, filaId: "f" };
    expect(textoDaRecusaDaPublicacaoDoCarrossel({ motivo: "travado", estado })).toBe(textoDaTrava(estado));
    expect(textoDaRecusaDaPublicacaoDoCarrossel({ motivo: "faltam_imagens", slides: [2, 4] })).toBe("Falta a imagem dos slides 2 e 4.");
  });
});

// O SLIDE QUE SAIRIA CORTADO (spec da Etapa 9): a mesma frase no card "Publicar" e na recusa do
// servidor. O "Só texto" entra só para o slide com foto cujo texto cabe sem o espaço: no "Só texto" a
// caixa já está marcada, e no que não cabe nem sem o espaço ela não resolve.
describe("a frase do slide que sairia cortado", () => {
  it("diz o slide e manda encurtar", () => {
    expect(textoDoSlideQueNaoCabe([2], [])).toBe("O texto do slide 2 não cabe na arte e sairia cortado. Encurte o texto.");
    expect(textoDoSlideQueNaoCabe([2, 5], [])).toBe("O texto dos slides 2 e 5 não cabe na arte e sairia cortado. Encurte o texto.");
  });

  it("no slide com foto que cabe sem o espaço, oferece o Só texto", () => {
    expect(textoDoSlideQueNaoCabe([2], [2])).toBe('O texto do slide 2 não cabe na arte e sairia cortado. Encurte o texto ou marque "Só texto".');
    expect(textoDoSlideQueNaoCabe([2, 4], [2, 4])).toBe(
      'O texto dos slides 2 e 4 não cabe na arte e sairia cortado. Encurte o texto ou marque "Só texto".'
    );
  });

  it("com os dois casos juntos, diz em qual o Só texto resolve", () => {
    expect(textoDoSlideQueNaoCabe([1, 2, 4], [2])).toBe(
      'O texto dos slides 1, 2 e 4 não cabe na arte e sairia cortado. Encurte o texto ou, no slide 2, marque "Só texto".'
    );
    expect(textoDoSlideQueNaoCabe([1, 2, 4], [2, 4])).toBe(
      'O texto dos slides 1, 2 e 4 não cabe na arte e sairia cortado. Encurte o texto ou, nos slides 2 e 4, marque "Só texto".'
    );
  });

  it("a recusa do servidor tem a mesma frase", () => {
    expect(textoDaRecusaDaPublicacaoDoCarrossel({ motivo: "nao_cabe", slides: [1, 2], soTextoResolve: [2] })).toBe(
      textoDoSlideQueNaoCabe([1, 2], [2])
    );
  });

  it("a falta da tela tem a mesma frase da recusa", () => {
    expect(textoDaFalta({ tipo: "nao_cabe", slides: [1, 2], soTextoResolve: [2] })).toBe(
      textoDaRecusaDaPublicacaoDoCarrossel({ motivo: "nao_cabe", slides: [1, 2], soTextoResolve: [2] })
    );
  });
});

describe("a cor do estado na página", () => {
  it("verde no agendado e no publicado; amarelo no publicando, cancelado e não entrou; vermelho no resto", () => {
    expect(tomDoEstadoDaPublicacao({ tipo: "livre" })).toBeNull();
    expect(tomDoEstadoDaPublicacao({ tipo: "agendado", quando: AGORA, filaId: "f" })).toBe("ok");
    expect(tomDoEstadoDaPublicacao({ tipo: "publicado", em: AGORA, filaId: "f" })).toBe("ok");
    expect(tomDoEstadoDaPublicacao({ tipo: "publicando", filaId: null })).toBe("atencao");
    expect(tomDoEstadoDaPublicacao({ tipo: "publicando", filaId: "f", espera: { motivo: "cota", ate: AGORA } })).toBe("atencao");
    expect(tomDoEstadoDaPublicacao({ tipo: "cancelado", filaId: "f" })).toBe("atencao");
    expect(tomDoEstadoDaPublicacao({ tipo: "nao_entrou" })).toBe("atencao");
    expect(tomDoEstadoDaPublicacao({ tipo: "falhou", motivo: null, filaId: "f" })).toBe("erro");
    expect(tomDoEstadoDaPublicacao({ tipo: "saiu_da_fila" })).toBe("erro");
    expect(tomDoEstadoDaPublicacao({ tipo: "desconhecido" })).toBe("erro");
  });
});

// O AVISO DO FUNIL (spec da Etapa 7): o post é novo, e a automação da palavra que já existe está presa
// a outro post (lib/engine.ts:269). Vale para todo carrossel, o de bônus e o avulso.
describe("o aviso do funil", () => {
  it("depois de agendar ou publicar, diz a palavra", () => {
    const frase =
      "O funil não liga sozinho: depois que o post sair, crie no /automacoes a automação da palavra BRUTAL para este post.";
    expect(textoDoFunil({ tipo: "agendado", quando: AGORA, filaId: "f" }, "BRUTAL")).toBe(frase);
    expect(textoDoFunil({ tipo: "publicando", filaId: null }, "BRUTAL")).toBe(frase);
    expect(textoDoFunil({ tipo: "publicado", em: AGORA, filaId: "f" }, "BRUTAL")).toBe(frase);
  });

  it.each([
    { tipo: "livre" },
    { tipo: "falhou", motivo: null, filaId: "f" },
    { tipo: "cancelado", filaId: "f" },
    { tipo: "nao_entrou" },
    { tipo: "saiu_da_fila" },
    { tipo: "desconhecido" },
  ] as EstadoDaPublicacao[])("sem post a caminho, nada: %j", (e) => {
    expect(textoDoFunil(e, "BRUTAL")).toBeNull();
  });

  // SEM PALAVRA-CHAVE (spec da Etapa 8): não há automação para criar, e o aviso não aparece.
  it("sem palavra-chave, nada, nem depois de agendar ou publicar", () => {
    expect(textoDoFunil({ tipo: "agendado", quando: AGORA, filaId: "f" }, null)).toBeNull();
    expect(textoDoFunil({ tipo: "publicando", filaId: null }, null)).toBeNull();
    expect(textoDoFunil({ tipo: "publicado", em: AGORA, filaId: "f" }, null)).toBeNull();
  });
});

// O ESTADO DA PUBLICAÇÃO NA LISTA "CARROSSÉIS" (spec da Etapa 7): uma palavra e a cor, quando há
// publicação.
describe("o rótulo da publicação na lista", () => {
  it("cada estado tem rótulo, e o livre não tem", () => {
    expect(rotuloDaPublicacao({ tipo: "livre" })).toBeNull();
    expect(rotuloDaPublicacao({ tipo: "agendado", quando: AGORA, filaId: "f" })).toEqual({ texto: "Agendado", tipo: "neutro" });
    expect(rotuloDaPublicacao({ tipo: "publicando", filaId: null })).toEqual({ texto: "Publicando", tipo: "neutro" });
    expect(rotuloDaPublicacao({ tipo: "publicado", em: AGORA, filaId: "f" })).toEqual({ texto: "Publicado", tipo: "ok" });
    expect(rotuloDaPublicacao({ tipo: "falhou", motivo: null, filaId: "f" })).toEqual({ texto: "Não publicou", tipo: "erro" });
    expect(rotuloDaPublicacao({ tipo: "cancelado", filaId: "f" })).toEqual({ texto: "Cancelado", tipo: "neutro" });
    expect(rotuloDaPublicacao({ tipo: "nao_entrou" })).toEqual({ texto: "Não entrou na fila", tipo: "atencao" });
    expect(rotuloDaPublicacao({ tipo: "saiu_da_fila" })).toEqual({ texto: "Saiu da fila", tipo: "atencao" });
    expect(rotuloDaPublicacao({ tipo: "desconhecido" })).toEqual({ texto: "Estado desconhecido", tipo: "atencao" });
  });
});
