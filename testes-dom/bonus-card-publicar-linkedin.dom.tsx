import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import CardPublicar from "@/app/bonus/[id]/carrossel/[cid]/card-publicar";
import type { PublicacaoNaTela } from "@/app/bonus/[id]/carrossel/[cid]/publicacao-na-tela";
import { linkedinNaTela, type EstadoNoLinkedin } from "@/lib/bonus/publicar-linkedin";
import type { SlidesCortados } from "@/lib/bonus/publicar-cabimento";
import {
  FRASE_DO_LINKEDIN_COM_PALAVRA,
  FRASE_DO_LINKEDIN_QUE_JA_SAIU,
  textoDoEstadoNoLinkedin,
  textoDoPerfilNoLinkedin,
  type AvisoDaPublicacao,
} from "@/lib/bonus/publicar-textos";
import {
  disponibilidadeDoLinkedin,
  NOTA_DO_CARROSSEL_NO_LINKEDIN,
  NOTA_DO_CONTADOR_DO_LINKEDIN,
  tamanhoDoTextoNoLinkedin,
  textoDaRecusaNoLinkedin,
} from "@/lib/linkedin-publicacao";
import { NOTA_DA_LEGENDA_NO_LINKEDIN } from "@/lib/redes-do-post";

// O LINKEDIN NO CARTÃO PUBLICAR (docs/specs/2026-12-14-linkedin-no-carrossel-do-gerador.md, "O cartão Publicar"): o
// grupo "Redes", com o "Instagram" marcado e travado e a caixinha "LinkedIn", ligada ou desligada com o motivo; com
// ela marcada, a nota do carrossel, o "Texto para o LinkedIn" com o contador, e o botão que diz as redes; o pedido com o
// LinkedIn só quando ela está marcada; e o estado das duas redes. O que a página manda sai das regras de verdade
// (`linkedinNaTela`); as actions e o roteador são falsos. Os nomes são inventados.

const refresh = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));

const CARROSSEL = "1a2b3c4d-5e6f-4a1b-8c2d-3e4f5a6b7c8d";
const CAMINHO = `/carrosseis/${CARROSSEL}`;
const FILA_DO_LINKEDIN = "2b3c4d5e-6f7a-4b2c-9d3e-4f5a6b7c8d9e";
const TODAS = {
  1: { url: "u1", versao: "t1", jeito: "slide" as const },
  2: { url: "u2", versao: "t2", jeito: "slide" as const },
  3: { url: "u3", versao: "t3", jeito: "slide" as const },
};
const NADA_CORTADO: SlidesCortados = { slides: [], soTextoResolve: [] };
const LEGENDA = "Três jeitos de trazer o cliente de volta.";
const NOME = "Dra. Ana Souza";
const CONECTADO = { nome: NOME, expira_em: new Date(Date.now() + 30 * 86_400_000) };
const FUSO = String(new Date().getTimezoneOffset());

beforeEach(() => {
  refresh.mockReset();
});

/** O LinkedIn que a página manda, pelas regras de verdade: sem palavra, conectado e sem post, salvo o que se pedir. */
function linkedin(p: Partial<Parameters<typeof linkedinNaTela>[0]> = {}) {
  return linkedinNaTela({ palavra: null, total: 3, legenda: LEGENDA, conexao: CONECTADO, estados: [], agora: new Date(), ...p });
}

function renderizar(p: Partial<PublicacaoNaTela> = {}, extra: { total?: number; respostas?: AvisoDaPublicacao[] } = {}) {
  const pedidos: unknown[] = [];
  const respostas = extra.respostas ?? [];
  const total = extra.total ?? 3;
  const imagens = Object.fromEntries(Object.entries(TODAS).slice(0, total));
  const completa: PublicacaoNaTela = {
    acaoDaAssinatura: async () => ({ ok: false, texto: "não devia assinar" }),
    acaoDaImagem: async () => ({ tom: "erro", texto: "não devia guardar", em: 1 }),
    acaoDaPublicacao: async (pedido: unknown) => {
      pedidos.push(pedido);
      return respostas.shift() ?? { tom: "ok", texto: "Na fila do /publicar.", em: 1 };
    },
    imagens,
    versoesDoTexto: ["t1", "t2", "t3"].slice(0, total),
    travado: null,
    origem: "gravada",
    arroba: "clinica.inventada",
    estado: { texto: null, tom: null, filaId: null, livre: true },
    avisoDoCalendario: null,
    ...p,
  };
  render(
    <CardPublicar
      publicacao={completa}
      caminho={CAMINHO}
      carrosselId={CARROSSEL}
      total={total}
      soTexto={[]}
      imagens={imagens}
      versoesDaMiniatura={["a1", "b1", "c1"].slice(0, total)}
      slidesNaoSalvos={[]}
      legendaNaoSalva={false}
      cortados={NADA_CORTADO}
    />
  );
  return pedidos;
}

const caixinha = (rede: "Instagram" | "LinkedIn") => screen.getByLabelText(rede) as HTMLInputElement;
const botao = () => screen.getByRole("button") as HTMLButtonElement;
const campo = () => screen.queryByLabelText("Texto para o LinkedIn (opcional)") as HTMLTextAreaElement | null;
const clicar = async () => {
  await act(async () => {
    fireEvent.click(botao());
  });
};

describe("sem o LinkedIn na página, o cartão é o de antes", () => {
  it("nem o grupo Redes nem a caixinha, e o botão diz só Publicar", () => {
    renderizar();
    expect(screen.queryByText("Redes")).toBeNull();
    expect(screen.queryByLabelText("LinkedIn")).toBeNull();
    expect(botao().textContent).toBe("Publicar");
  });
});

describe("a caixinha ligada", () => {
  it("o Instagram marcado e travado; o LinkedIn desmarcado, com o perfil embaixo; sem a nota nem o campo", () => {
    renderizar({ linkedin: linkedin() });
    expect(screen.getByText("Redes")).toBeTruthy();
    expect(caixinha("Instagram").checked).toBe(true);
    expect(caixinha("Instagram").disabled).toBe(true);
    expect(caixinha("LinkedIn").checked).toBe(false);
    expect(caixinha("LinkedIn").disabled).toBe(false);
    expect(screen.getByText(textoDoPerfilNoLinkedin(NOME))).toBeTruthy();
    expect(screen.queryByText(NOTA_DO_CARROSSEL_NO_LINKEDIN)).toBeNull();
    expect(campo()).toBeNull();
    expect(botao().textContent).toBe("Publicar no Instagram");
  });

  it("sem marcar, o pedido é o de antes, sem o campo do LinkedIn", async () => {
    const pedidos = renderizar({ linkedin: linkedin() });
    await clicar();
    expect(pedidos).toEqual([{ id: CARROSSEL, quando: "agora", dataHora: "", fuso: FUSO, artes: [] }]);
  });

  it("marcada no carrossel: a nota do PDF, o campo com a nota da legenda, o contador da legenda e o botão das duas redes", () => {
    renderizar({ linkedin: linkedin() });
    fireEvent.click(caixinha("LinkedIn"));
    expect(caixinha("LinkedIn").checked).toBe(true);
    expect(screen.getByText(NOTA_DO_CARROSSEL_NO_LINKEDIN)).toBeTruthy();
    expect(campo()?.value).toBe("");
    expect(screen.getByText(NOTA_DA_LEGENDA_NO_LINKEDIN)).toBeTruthy();
    expect(screen.getByText(NOTA_DO_CONTADOR_DO_LINKEDIN)).toBeTruthy();
    expect(screen.getByText(`${tamanhoDoTextoNoLinkedin(LEGENDA)}/3000`)).toBeTruthy();
    expect(botao().textContent).toBe("Publicar no Instagram e no LinkedIn");
  });

  it("o campo vazio manda o texto vazio, e o servidor leva a legenda", async () => {
    const pedidos = renderizar({ linkedin: linkedin() }, { respostas: [{ tom: "ok", texto: "Na fila nas duas redes.", em: 2 }] });
    fireEvent.click(caixinha("LinkedIn"));
    await clicar();
    expect(pedidos).toEqual([{ id: CARROSSEL, quando: "agora", dataHora: "", fuso: FUSO, artes: [], linkedin: { texto: "" } }]);
    expect(screen.getByText("Na fila nas duas redes.")).toBeTruthy();
    expect(refresh).toHaveBeenCalledTimes(1);
    expect(caixinha("LinkedIn").checked).toBe(false);
    expect(campo()).toBeNull();
  });

  it("o texto próprio vai como foi escrito, e o contador passa a contá-lo", async () => {
    const pedidos = renderizar({ linkedin: linkedin() });
    fireEvent.click(caixinha("LinkedIn"));
    fireEvent.change(campo()!, { target: { value: "  Um texto só do LinkedIn #clientes  " } });
    expect(screen.getByText(`${tamanhoDoTextoNoLinkedin("Um texto só do LinkedIn #clientes")}/3000`)).toBeTruthy();
    await clicar();
    expect(pedidos).toEqual([
      { id: CARROSSEL, quando: "agora", dataHora: "", fuso: FUSO, artes: [], linkedin: { texto: "  Um texto só do LinkedIn #clientes  " } },
    ]);
  });

  it("agendar com o LinkedIn: o botão diz Agendar nas duas redes, e o pedido leva a hora e o LinkedIn", async () => {
    const pedidos = renderizar({ linkedin: linkedin() });
    fireEvent.click(caixinha("LinkedIn"));
    fireEvent.click(screen.getByLabelText("Agendar"));
    fireEvent.change(screen.getByLabelText("Data e hora"), { target: { value: "2026-12-20T18:00" } });
    expect(botao().textContent).toBe("Agendar no Instagram e no LinkedIn");
    await clicar();
    expect(pedidos).toEqual([
      { id: CARROSSEL, quando: "depois", dataHora: "2026-12-20T18:00", fuso: FUSO, artes: [], linkedin: { texto: "" } },
    ]);
  });

  it("desmarcar tira a nota e o campo, e o pedido volta a ser o de antes", async () => {
    const pedidos = renderizar({ linkedin: linkedin() });
    fireEvent.click(caixinha("LinkedIn"));
    fireEvent.change(campo()!, { target: { value: "Um texto que não vai." } });
    fireEvent.click(caixinha("LinkedIn"));
    expect(screen.queryByText(NOTA_DO_CARROSSEL_NO_LINKEDIN)).toBeNull();
    expect(campo()).toBeNull();
    expect(botao().textContent).toBe("Publicar no Instagram");
    await clicar();
    expect(pedidos).toEqual([{ id: CARROSSEL, quando: "agora", dataHora: "", fuso: FUSO, artes: [] }]);
  });

  it("o texto acima do limite fica vermelho e trava o botão; encurtado, destrava", () => {
    renderizar({ linkedin: linkedin() });
    fireEvent.click(caixinha("LinkedIn"));
    fireEvent.change(campo()!, { target: { value: "a".repeat(3001) } });
    expect(screen.getByText(textoDaRecusaNoLinkedin("texto_longo"))).toBeTruthy();
    expect(screen.getByText("3001/3000")).toBeTruthy();
    expect(botao().disabled).toBe(true);
    fireEvent.change(campo()!, { target: { value: "a".repeat(3000) } });
    expect(screen.queryByText(textoDaRecusaNoLinkedin("texto_longo"))).toBeNull();
    expect(botao().disabled).toBe(false);
  });

  it("o post de um slide vai como imagem: marcado, sem a nota do PDF", () => {
    renderizar({ linkedin: linkedin({ total: 1 }) }, { total: 1 });
    fireEvent.click(caixinha("LinkedIn"));
    expect(screen.queryByText(NOTA_DO_CARROSSEL_NO_LINKEDIN)).toBeNull();
    expect(campo()).toBeTruthy();
    expect(botao().textContent).toBe("Publicar no Instagram e no LinkedIn");
  });
});

describe("a caixinha desligada, com o motivo embaixo", () => {
  const VENCIDA = { nome: NOME, expira_em: new Date(Date.now() - 86_400_000) };
  const motivo = (d: ReturnType<typeof disponibilidadeDoLinkedin>) => (d.disponivel ? "" : d.motivo);
  const CASOS: [string, Partial<Parameters<typeof linkedinNaTela>[0]>, string][] = [
    ["com palavra-chave", { palavra: "SUMIDO" }, FRASE_DO_LINKEDIN_COM_PALAVRA],
    ["sem LinkedIn conectado", { conexao: null }, motivo(disponibilidadeDoLinkedin(null, Date.now()))],
    ["com a conexão vencida", { conexao: VENCIDA }, motivo(disponibilidadeDoLinkedin(VENCIDA, Date.now()))],
  ];

  it.each(CASOS)("%s: travada, com a frase, e o clique não manda o LinkedIn", async (_nome, p, frase) => {
    expect(frase).not.toBe("");
    const pedidos = renderizar({ linkedin: linkedin(p) });
    expect(caixinha("LinkedIn").disabled).toBe(true);
    expect(caixinha("LinkedIn").checked).toBe(false);
    expect(screen.getByText(frase)).toBeTruthy();
    expect(screen.queryByText(textoDoPerfilNoLinkedin(NOME))).toBeNull();
    fireEvent.click(caixinha("LinkedIn"));
    expect(campo()).toBeNull();
    expect(botao().textContent).toBe("Publicar no Instagram");
    await clicar();
    expect(pedidos).toEqual([{ id: CARROSSEL, quando: "agora", dataHora: "", fuso: FUSO, artes: [] }]);
  });

  it("travada pelo post que já saiu: a frase da trava, e o estado do post do LinkedIn em cima", () => {
    const publicado: EstadoNoLinkedin = { tipo: "publicado", em: new Date("2026-12-14T15:00:00Z"), filaId: FILA_DO_LINKEDIN };
    renderizar({
      estado: { texto: "Não publicou: a Meta recusou. Dá para publicar de novo.", tom: "erro", filaId: "f1", livre: true },
      linkedin: linkedin({ estados: [publicado] }),
    });
    expect(caixinha("LinkedIn").disabled).toBe(true);
    expect(screen.getByText(FRASE_DO_LINKEDIN_QUE_JA_SAIU)).toBeTruthy();
    expect(screen.getByText(textoDoEstadoNoLinkedin(publicado))).toBeTruthy();
    expect(botao().disabled).toBe(false);
  });
});

describe("o estado das duas redes, depois do clique", () => {
  it("cada rede com o seu estado e o seu post no /publicar, sem o botão", () => {
    const agendado: EstadoNoLinkedin = { tipo: "agendado", quando: new Date("2026-12-20T21:00:00Z"), filaId: FILA_DO_LINKEDIN };
    renderizar({
      estado: { texto: "Agendado para 20/12/2026, 18:00 (horário de Brasília).", tom: "ok", filaId: "f1", livre: false },
      linkedin: linkedin({ estados: [agendado] }),
    });
    expect(screen.getByText("Agendado para 20/12/2026, 18:00 (horário de Brasília).")).toBeTruthy();
    expect(screen.getByText(textoDoEstadoNoLinkedin(agendado))).toBeTruthy();
    expect(screen.getByRole("link", { name: "Ver no /publicar" }).getAttribute("href")).toBe("/publicar/post/f1");
    expect(screen.getByRole("link", { name: "Ver o post do LinkedIn no /publicar" }).getAttribute("href")).toBe(
      `/publicar/post/${FILA_DO_LINKEDIN}`
    );
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.queryByLabelText("LinkedIn")).toBeNull();
  });

  it("o post do LinkedIn que sumiu da fila: o estado, sem o link", () => {
    renderizar({
      estado: { texto: "Agendado para 20/12/2026, 18:00 (horário de Brasília).", tom: "ok", filaId: "f1", livre: false },
      linkedin: linkedin({ estados: [{ tipo: "sumido" }] }),
    });
    expect(screen.getByText(textoDoEstadoNoLinkedin({ tipo: "sumido" }))).toBeTruthy();
    expect(screen.queryByRole("link", { name: "Ver o post do LinkedIn no /publicar" })).toBeNull();
  });

  it("sem post do LinkedIn, nenhum estado dele", () => {
    renderizar({
      estado: { texto: "Agendado para 20/12/2026, 18:00 (horário de Brasília).", tom: "ok", filaId: "f1", livre: false },
      linkedin: linkedin(),
    });
    expect(screen.queryByText(/^No LinkedIn,/)).toBeNull();
    expect(screen.queryByRole("link", { name: "Ver o post do LinkedIn no /publicar" })).toBeNull();
  });
});
