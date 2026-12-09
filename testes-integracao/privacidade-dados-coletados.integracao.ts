// A POLÍTICA DE PRIVACIDADE DIZ O QUE O APP GUARDA DE QUEM INTERAGE, E O QUE AS PLANILHAS LEVAM
// (docs/specs/2026-12-08-prospeccao-por-ramo.md, parte 4): o texto aprovado, palavra por palavra, nos três trechos que
// mudaram — o primeiro parágrafo, "Dados coletados" e "Uso dos dados".
//
// A FRASE DO PERFIL SÓ É VERDADE COM A PARTE 3: "O nome de usuário, o nome e a foto do perfil do Instagram servem só
// para as mensagens e para o painel" vale porque nenhuma planilha leva o @ nem o nome do perfil (o 598). A página é
// desenhada em HTML de verdade, contra o banco descartável (ela lê a `config`), como em privacidade-linkedin.
import { renderToStaticMarkup } from "react-dom/server";
import { beforeAll, describe, expect, it } from "vitest";
import { bancoDescartavel } from "./harness";

type ModuloPrivacidade = typeof import("@/app/privacidade/page");
type ModuloExclusao = typeof import("@/app/exclusao-de-dados/page");

bancoDescartavel();

let privacidade: ModuloPrivacidade;
let exclusao: ModuloExclusao;

beforeAll(async () => {
  privacidade = await import("@/app/privacidade/page");
  exclusao = await import("@/app/exclusao-de-dados/page");
});

// O `renderToStaticMarkup` troca as aspas por entidade; o texto lido é o que a pessoa vê.
const texto = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/&quot;/g, '"').replace(/\s+/g, " ");

describe("a política nova, nos três trechos que mudaram", () => {
  it("o primeiro parágrafo e os dados coletados são os da spec, palavra por palavra", async () => {
    const t = texto(renderToStaticMarkup(await privacidade.default()));
    expect(t).toContain(
      "Este aplicativo é uma ferramenta de automação para contas profissionais do Instagram conectadas " +
        "a este painel: quando alguém comenta uma palavra-chave em um post, responde a um story ou envia " +
        "uma mensagem, o aplicativo envia uma mensagem direta automática em nome da conta conectada."
    );
    expect(t).toContain(
      "Para funcionar, o aplicativo recebe da API oficial do Instagram (Meta Platforms) e armazena, de " +
        "quem interage com a conta conectada: o identificador, o nome de usuário, o nome e a foto do " +
        "perfil; o texto de comentários e mensagens recebidos; e os horários dessas interações. Quando a " +
        "automação pede para seguir a conta, o aplicativo também consulta se a pessoa já segue. Quando uma " +
        "automação faz uma pergunta na conversa, o aplicativo guarda a resposta que a pessoa escreve, como " +
        "o nome, o e-mail, o telefone, a data de nascimento ou o ramo de atuação. Não coletamos senhas nem " +
        "dados de navegação."
    );
  });

  it("o uso dos dados é o da spec, palavra por palavra", async () => {
    const t = texto(renderToStaticMarkup(await privacidade.default()));
    expect(t).toContain(
      "Os dados são usados para enviar as respostas automáticas configuradas pelo administrador e para " +
        "mostrar o histórico e a lista de contatos no painel privado. O que a pessoa escreve quando a " +
        "automação pergunta (como o nome, o e-mail, o telefone e o ramo de atuação) pode ser exportado pelo " +
        "titular da conta conectada para entrar em contato com ela, inclusive com ofertas, pelos canais que " +
        "ela informou. As planilhas podem levar também a categoria que a equipe marca em cada contato no " +
        "painel. O nome de usuário, o nome e a foto do perfil do Instagram servem só para as mensagens e " +
        "para o painel. As planilhas exportadas ficam sob a responsabilidade do titular da conta conectada: " +
        "o pedido de exclusão apaga os dados deste aplicativo, mas não as cópias que ele já tenha baixado. " +
        "Os dados não são vendidos."
    );
  });

  it("as frases que a spec tirou não voltam, e o resto da página fica como estava", async () => {
    const t = texto(renderToStaticMarkup(await privacidade.default()));
    expect(t).not.toContain("de uso pessoal");
    expect(t).not.toContain("Nenhum outro dado do Instagram é coletado");
    expect(t).not.toContain("Não coletamos senhas, e-mails, telefones");
    expect(t).not.toContain("exclusivamente");
    expect(t).not.toContain("compartilhados nem usados para publicidade");
    expect(t).toContain(
      "Os dados ficam em banco de dados PostgreSQL protegido, acessível apenas pelo servidor do aplicativo. O acesso " +
        "ao painel é protegido por senha."
    );
    expect(t).toContain("Você pode solicitar a exclusão dos seus dados a qualquer momento.");
    expect(t).toContain("Dúvidas sobre esta política: envie uma mensagem direta no Instagram para");
  });
});

// A PÁGINA DE EXCLUSÃO MANDA PARA A POLÍTICA (o 624; a caixa "Exclusão", 8/12/2026): a lista do que o aplicativo
// guarda mora num lugar só. A frase de antes dizia que ele guarda "apenas" o identificador, o nome de usuário e as
// mensagens, e contradizia a política nova.
describe("a página de exclusão de dados, com a política nova", () => {
  it("manda para a política, com o link, e não repete a lista", async () => {
    const html = renderToStaticMarkup(await exclusao.default());
    const t = texto(html);
    expect(t).toContain(
      "O que este aplicativo guarda de quem interage com a conta conectada, e para que serve, está na Política " +
        "de Privacidade, em /privacidade"
    );
    expect(html).toContain('href="/privacidade"');
    expect(t).not.toContain("armazena apenas");
  });
});
