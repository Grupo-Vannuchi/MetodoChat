import { describe, expect, it } from "vitest";
import { fmtDate } from "@/lib/format";
import { disponibilidadeDoLinkedin } from "@/lib/linkedin-publicacao";
import type { LinhaDaFila } from "@/lib/bonus/publicar-estado";
import {
  caixinhaDoLinkedin,
  estadoNoLinkedin,
  formaNoLinkedinDoCarrossel,
  linhasDoLinkedinDaArte,
  linkedinNaTela,
  linkedinTravado,
  recusaDaCaixinhaDoLinkedin,
  type EstadoNoLinkedin,
} from "@/lib/bonus/publicar-linkedin";
import {
  FRASE_DO_LINKEDIN_COM_PALAVRA,
  FRASE_DO_LINKEDIN_QUE_JA_SAIU,
  textoDaPublicacaoMandada,
  textoDaPublicacaoNasDuasRedes,
  textoDaRecusaDaPublicacaoDoCarrossel,
  textoDoEstadoNoLinkedin,
  textoDoPerfilNoLinkedin,
  tomDoEstadoNoLinkedin,
} from "@/lib/bonus/publicar-textos";

// O LINKEDIN NO CARROSSEL DO GERADOR (docs/specs/2026-12-14-linkedin-no-carrossel-do-gerador.md): a forma, as
// linhas guardadas na arte (a B3 do achado 730), o estado de cada linha, a trava (a caixa "Trava"), a caixinha (as
// caixas "Palavra" e "Trava", e a regra de Publicações) e as frases.

const AGORA = new Date("2026-12-14T15:00:00Z");
const antes = (ms: number) => new Date(AGORA.getTime() - ms);
const depois = (ms: number) => new Date(AGORA.getTime() + ms);
const DIA_MS = 86_400_000;
const ID_1 = "3f8a2c1e-5b7d-4e9f-8a6b-1c2d3e4f5a6b";
const ID_2 = "9b1c7e2a-4d3f-4a8b-9c6d-0e1f2a3b4c5d";

const linha = (p: Partial<LinhaDaFila> = {}): LinhaDaFila => ({
  id: ID_1,
  status: "pending",
  not_before: depois(3_600_000),
  sent_at: null,
  error: null,
  ...p,
});
const conexao = (dias: number) => ({ nome: "Dra. Ana Souza", expira_em: new Date(AGORA.getTime() + dias * DIA_MS) });
const motivoDe = (d: ReturnType<typeof disponibilidadeDoLinkedin>) => (d.disponivel ? "" : d.motivo);

const TODOS: EstadoNoLinkedin[] = [
  { tipo: "agendado", quando: depois(3_600_000), filaId: ID_1 },
  { tipo: "publicando", filaId: ID_1 },
  { tipo: "publicado", em: antes(60_000), filaId: ID_1 },
  { tipo: "publicado", em: null, filaId: ID_1 },
  { tipo: "falhou", motivo: "o LinkedIn recusou o documento.", filaId: ID_1 },
  { tipo: "falhou", motivo: null, filaId: ID_1 },
  { tipo: "cancelado", filaId: ID_1 },
  { tipo: "sumido" },
  { tipo: "desconhecido", filaId: ID_1 },
];

describe("a forma do carrossel no LinkedIn", () => {
  it("o post de um slide vai como imagem, e o de 2 a 10 como carrossel (o PDF de Publicações)", () => {
    expect(formaNoLinkedinDoCarrossel(1)).toBe("imagem");
    expect(formaNoLinkedinDoCarrossel(2)).toBe("carrossel");
    expect(formaNoLinkedinDoCarrossel(10)).toBe("carrossel");
  });
});

describe("as linhas do LinkedIn guardadas na arte", () => {
  it("sem a chave, nenhuma linha", () => {
    expect(linhasDoLinkedinDaArte({})).toEqual([]);
    expect(linhasDoLinkedinDaArte({ publicacao: { chave: "pub:1:carrossel:a,b" } })).toEqual([]);
    expect(linhasDoLinkedinDaArte(null)).toEqual([]);
  });

  it("os ids, na ordem em que entraram", () => {
    expect(linhasDoLinkedinDaArte({ linkedin: { linhas: [ID_1, ID_2] } })).toEqual([ID_1, ID_2]);
    expect(linhasDoLinkedinDaArte({ linkedin: { linhas: [] } })).toEqual([]);
  });

  it("a forma estranha é estranha, e não vazia: o que não se reconhece trava", () => {
    for (const linkedin of [null, "x", [ID_1], {}, { linhas: "x" }, { linhas: [ID_1, 7] }, { linhas: ["fila-1"] }]) {
      expect(linhasDoLinkedinDaArte({ linkedin }), JSON.stringify(linkedin)).toBe("estranha");
    }
  });
});

describe("o estado de uma linha do LinkedIn", () => {
  it("pendente com a hora no futuro e sem motivo é agendado", () => {
    expect(estadoNoLinkedin(linha(), AGORA)).toEqual({ tipo: "agendado", quando: depois(3_600_000), filaId: ID_1 });
  });

  it("pendente com a hora vencida, pendente com o motivo de uma nova tentativa, ou enviando, é publicando", () => {
    expect(estadoNoLinkedin(linha({ not_before: antes(1_000) }), AGORA)).toEqual({ tipo: "publicando", filaId: ID_1 });
    const processando = "o LinkedIn ainda está processando o documento; o post sai na próxima consulta";
    expect(estadoNoLinkedin(linha({ error: processando }), AGORA)).toEqual({ tipo: "publicando", filaId: ID_1 });
    expect(estadoNoLinkedin(linha({ status: "sending", not_before: antes(1_000) }), AGORA)).toEqual({
      tipo: "publicando",
      filaId: ID_1,
    });
  });

  it("enviado é publicado, com a hora; falhou leva o motivo; pulado é cancelado", () => {
    expect(estadoNoLinkedin(linha({ status: "sent", sent_at: antes(60_000) }), AGORA)).toEqual({
      tipo: "publicado",
      em: antes(60_000),
      filaId: ID_1,
    });
    expect(estadoNoLinkedin(linha({ status: "failed", error: "o LinkedIn recusou" }), AGORA)).toEqual({
      tipo: "falhou",
      motivo: "o LinkedIn recusou",
      filaId: ID_1,
    });
    expect(estadoNoLinkedin(linha({ status: "skipped" }), AGORA)).toEqual({ tipo: "cancelado", filaId: ID_1 });
  });

  it("a linha que não existe mais sumiu, e um status que o Chat não conhece é desconhecido", () => {
    expect(estadoNoLinkedin(null, AGORA)).toEqual({ tipo: "sumido" });
    expect(estadoNoLinkedin(linha({ status: "novo" }), AGORA)).toEqual({ tipo: "desconhecido", filaId: ID_1 });
  });
});

describe("a trava do LinkedIn (a caixa “Trava”)", () => {
  const falhou: EstadoNoLinkedin = { tipo: "falhou", motivo: null, filaId: ID_1 };
  const cancelado: EstadoNoLinkedin = { tipo: "cancelado", filaId: ID_2 };

  it("livre sem post no LinkedIn, ou com todos falhados ou cancelados", () => {
    expect(linkedinTravado([])).toBe(false);
    expect(linkedinTravado([falhou])).toBe(false);
    expect(linkedinTravado([falhou, cancelado])).toBe(false);
  });

  it("um post agendado, publicando, publicado, sumido ou desconhecido trava, mesmo depois de um falhado", () => {
    for (const e of TODOS.filter((x) => x.tipo !== "falhou" && x.tipo !== "cancelado")) {
      expect(linkedinTravado([e]), e.tipo).toBe(true);
      expect(linkedinTravado([falhou, e]), e.tipo).toBe(true);
    }
  });

  it("a lista estranha trava", () => {
    expect(linkedinTravado("estranha")).toBe(true);
  });
});

describe("a caixinha do LinkedIn", () => {
  const base = { palavra: null, travado: false, conexao: conexao(30), agoraMs: AGORA.getTime() };

  it("liga sem palavra-chave, sem trava e com a conexão na validade, com o nome do perfil", () => {
    expect(caixinhaDoLinkedin(base)).toEqual({ ligada: true, nome: "Dra. Ana Souza" });
  });

  it("a palavra-chave desliga primeiro, com a frase da spec, mesmo travada e sem conexão", () => {
    expect(caixinhaDoLinkedin({ ...base, palavra: "GUIA", travado: true, conexao: null })).toEqual({
      ligada: false,
      por: "palavra",
      motivo: FRASE_DO_LINKEDIN_COM_PALAVRA,
    });
  });

  it("a trava desliga em segundo, com a frase da caixa, mesmo sem conexão", () => {
    expect(caixinhaDoLinkedin({ ...base, travado: true, conexao: null })).toEqual({
      ligada: false,
      por: "travado",
      motivo: FRASE_DO_LINKEDIN_QUE_JA_SAIU,
    });
  });

  it("sem conexão, ou com ela vencida, as frases de Publicações", () => {
    const sem = motivoDe(disponibilidadeDoLinkedin(null, AGORA.getTime()));
    const vencida = motivoDe(disponibilidadeDoLinkedin(conexao(-1), AGORA.getTime()));
    expect(sem).toContain("não tem LinkedIn conectado");
    expect(vencida).toContain("venceu");
    expect(caixinhaDoLinkedin({ ...base, conexao: null })).toEqual({ ligada: false, por: "conexao", motivo: sem });
    expect(caixinhaDoLinkedin({ ...base, conexao: conexao(-1) })).toEqual({ ligada: false, por: "conexao", motivo: vencida });
  });

  it("a recusa do servidor: uma por motivo, e a da conexão leva a frase dela", () => {
    expect(recusaDaCaixinhaDoLinkedin({ ligada: false, por: "palavra", motivo: FRASE_DO_LINKEDIN_COM_PALAVRA })).toEqual({
      motivo: "linkedin_com_palavra",
    });
    expect(recusaDaCaixinhaDoLinkedin({ ligada: false, por: "travado", motivo: FRASE_DO_LINKEDIN_QUE_JA_SAIU })).toEqual({
      motivo: "linkedin_travado",
    });
    expect(recusaDaCaixinhaDoLinkedin({ ligada: false, por: "conexao", motivo: "Outra frase." })).toEqual({
      motivo: "linkedin",
      texto: "Outra frase.",
    });
    expect(textoDaRecusaDaPublicacaoDoCarrossel({ motivo: "linkedin_com_palavra" })).toBe(FRASE_DO_LINKEDIN_COM_PALAVRA);
    expect(textoDaRecusaDaPublicacaoDoCarrossel({ motivo: "linkedin_travado" })).toBe(FRASE_DO_LINKEDIN_QUE_JA_SAIU);
    expect(textoDaRecusaDaPublicacaoDoCarrossel({ motivo: "linkedin", texto: "Outra frase." })).toBe("Outra frase.");
  });
});

describe("o LinkedIn no cartão", () => {
  const base = { palavra: null, total: 6, legenda: "A legenda salva.", conexao: conexao(30), agora: AGORA };
  const falhou: EstadoNoLinkedin = { tipo: "falhou", motivo: null, filaId: ID_1 };

  it("sem post no LinkedIn: a caixinha ligada, a forma, a legenda salva e nenhum estado", () => {
    expect(linkedinNaTela({ ...base, estados: [] })).toEqual({
      caixinha: { ligada: true, nome: "Dra. Ana Souza" },
      forma: "carrossel",
      legenda: "A legenda salva.",
      estado: null,
    });
    expect(linkedinNaTela({ ...base, total: 1, estados: [] }).forma).toBe("imagem");
  });

  it("o estado é o do último post, e um falhado antes dele não trava sozinho", () => {
    const agendado: EstadoNoLinkedin = { tipo: "agendado", quando: depois(3_600_000), filaId: ID_2 };
    const dois = linkedinNaTela({ ...base, estados: [falhou, agendado] });
    expect(dois.estado).toEqual({ texto: textoDoEstadoNoLinkedin(agendado), tom: "ok", filaId: ID_2 });
    expect(dois.caixinha).toEqual({ ligada: false, por: "travado", motivo: FRASE_DO_LINKEDIN_QUE_JA_SAIU });
    const um = linkedinNaTela({ ...base, estados: [falhou] });
    expect(um.estado).toEqual({ texto: textoDoEstadoNoLinkedin(falhou), tom: "erro", filaId: ID_1 });
    expect(um.caixinha).toEqual({ ligada: true, nome: "Dra. Ana Souza" });
  });

  it("a lista estranha trava e mostra o estado desconhecido, sem link", () => {
    const t = linkedinNaTela({ ...base, estados: "estranha" });
    expect(t.caixinha).toEqual({ ligada: false, por: "travado", motivo: FRASE_DO_LINKEDIN_QUE_JA_SAIU });
    expect(t.estado).toEqual({ texto: textoDoEstadoNoLinkedin({ tipo: "desconhecido", filaId: null }), tom: "erro", filaId: null });
  });

  it("o post que sumiu trava, e não tem link", () => {
    const t = linkedinNaTela({ ...base, estados: [falhou, { tipo: "sumido" }] });
    expect(t.caixinha.ligada).toBe(false);
    expect(t.estado).toEqual({ texto: textoDoEstadoNoLinkedin({ tipo: "sumido" }), tom: "erro", filaId: null });
  });

  it("com palavra-chave, a caixinha desliga pela palavra, mesmo sem post e sem conexão", () => {
    expect(linkedinNaTela({ ...base, palavra: "GUIA", conexao: null, estados: [] }).caixinha).toEqual({
      ligada: false,
      por: "palavra",
      motivo: FRASE_DO_LINKEDIN_COM_PALAVRA,
    });
  });
});

describe("as frases do LinkedIn no cartão", () => {
  it("cada estado tem frase própria, começada por “No LinkedIn, ” e terminada em ponto", () => {
    const frases = TODOS.map(textoDoEstadoNoLinkedin);
    for (const f of frases) {
      expect(f).toMatch(/^No LinkedIn, /);
      expect(f).toMatch(/\.$/);
    }
    expect(new Set(frases).size).toBe(frases.length);
  });

  it("o agendado e o publicado dizem a hora de Brasília; o falhou diz o motivo, sem ponto dobrado", () => {
    expect(textoDoEstadoNoLinkedin({ tipo: "agendado", quando: depois(3_600_000), filaId: ID_1 })).toBe(
      `No LinkedIn, o post está agendado para ${fmtDate(depois(3_600_000))} (horário de Brasília).`
    );
    expect(textoDoEstadoNoLinkedin({ tipo: "publicado", em: antes(60_000), filaId: ID_1 })).toBe(
      `No LinkedIn, o post saiu em ${fmtDate(antes(60_000))}.`
    );
    expect(textoDoEstadoNoLinkedin({ tipo: "falhou", motivo: "o LinkedIn recusou o documento.", filaId: ID_1 })).toBe(
      "No LinkedIn, o post não saiu: o LinkedIn recusou o documento."
    );
  });

  // O DESVIO 5 DA SPEC (o plano, "Os desvios da spec"): a spec dizia "em instantes"; o clique só arma o tique da
  // linha, que espera ao menos 20 s, e o documento do carrossel pode pedir mais de uma passada.
  it("o publicando diz “em alguns minutos”, e não “em instantes”", () => {
    const f = textoDoEstadoNoLinkedin({ tipo: "publicando", filaId: ID_1 });
    expect(f).toContain("em alguns minutos");
    expect(f).not.toContain("instantes");
  });

  it("as cores: verde no agendado e no publicado, amarelo no publicando e no cancelado, vermelho no resto", () => {
    expect(TODOS.map((e) => `${e.tipo}:${tomDoEstadoNoLinkedin(e)}`)).toEqual([
      "agendado:ok",
      "publicando:atencao",
      "publicado:ok",
      "publicado:ok",
      "falhou:erro",
      "falhou:erro",
      "cancelado:atencao",
      "sumido:erro",
      "desconhecido:erro",
    ]);
  });

  it("o perfil embaixo da caixinha ligada é a frase de Publicações", () => {
    expect(textoDoPerfilNoLinkedin("Dra. Ana Souza")).toBe("No LinkedIn, o post sai no perfil de Dra. Ana Souza.");
  });
});

describe("as recusas do LinkedIn no servidor", () => {
  it("o JPEG que o PDF não aceita diz o slide e o que fazer", () => {
    expect(textoDaRecusaDaPublicacaoDoCarrossel({ motivo: "linkedin_jpeg", numero: 3 })).toBe(
      "Nada foi publicado: a imagem do slide 3 é um JPEG que o PDF do LinkedIn não aceita. Suba esse slide de novo em PNG, ou desmarque o LinkedIn para publicar só no Instagram."
    );
  });

  it("o teto diz os 15 MB, o maior slide pronto e o tamanho dele, e o que fazer (achado 731)", () => {
    expect(textoDaRecusaDaPublicacaoDoCarrossel({ motivo: "linkedin_grande", numero: 4, bytes: 3.5 * 1024 * 1024 })).toBe(
      "Nada foi publicado: as imagens dos slides passam de 15 MB juntas, o limite do LinkedIn neste painel. A maior imagem que você subiu é a do slide 4, com 3,5 MB: suba esse slide de novo menor, ou desmarque o LinkedIn para publicar só no Instagram."
    );
  });

  it("sem slide pronto, o teto não pede para subir nada: a arte do Chat não se sobe de novo (achado 731)", () => {
    expect(textoDaRecusaDaPublicacaoDoCarrossel({ motivo: "linkedin_grande", numero: null })).toBe(
      "Nada foi publicado: as imagens dos slides passam de 15 MB juntas, o limite do LinkedIn neste painel. Desmarque o LinkedIn para publicar só no Instagram."
    );
  });

  it("o LinkedIn que seguiu sem o Instagram (a frase C da auditoria)", () => {
    expect(textoDaRecusaDaPublicacaoDoCarrossel({ motivo: "linkedin_seguiu" })).toBe(
      "O post do Instagram não entrou na fila, e o do LinkedIn já tinha começado a sair. Confira em Publicações antes de publicar de novo."
    );
  });
});

describe("a frase do Publicar com o LinkedIn marcado", () => {
  it("diz as duas redes, e a frase de uma rede só não muda", () => {
    expect(textoDaPublicacaoNasDuasRedes(true)).toBe(
      "Agendado no Instagram e no LinkedIn. Os dois posts estão no calendário do /publicar."
    );
    expect(textoDaPublicacaoNasDuasRedes(false)).toBe(
      "Na fila do /publicar. O Instagram leva até um minuto para mostrar o post, e o do LinkedIn sai em alguns minutos."
    );
    expect(textoDaPublicacaoMandada(true)).toBe("Agendado. O post está no calendário do /publicar.");
    expect(textoDaPublicacaoMandada(false)).toBe("Na fila do /publicar. O Instagram leva até um minuto para mostrar o post.");
  });
});
