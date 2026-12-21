import { getConfig } from "@/lib/db";

export const metadata = { title: "Política de Privacidade" };
export const dynamic = "force-dynamic";

export default async function PrivacidadePage() {
  const config = await getConfig().catch(() => null);
  const owner = config?.username ? `@${config.username}` : "a conta de Instagram conectada a esta instância";

  return (
    <article className="mx-auto max-w-2xl space-y-4 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
      <h1 className="titulo text-2xl font-bold text-zinc-900 dark:text-zinc-100">Política de Privacidade</h1>

      {/* A PROSPECÇÃO POR RAMO (docs/specs/2026-12-08-prospeccao-por-ramo.md, parte 4): os três trechos com o texto
          aprovado. O painel atende várias contas, e o `owner` ficou só no "Contato". */}
      <p>
        Este aplicativo é uma ferramenta de automação para contas profissionais do Instagram conectadas a este
        painel: quando alguém comenta uma palavra-chave em um post, responde a um story ou envia uma mensagem, o
        aplicativo envia uma mensagem direta automática em nome da conta conectada.
      </p>

      <h2 className="titulo text-lg font-semibold text-zinc-900 dark:text-zinc-100">Dados coletados</h2>
      <p>
        Para funcionar, o aplicativo recebe da API oficial do Instagram (Meta Platforms) e armazena, de quem
        interage com a conta conectada: o identificador, o nome de usuário, o nome e a foto do perfil; o texto de
        comentários e mensagens recebidos; e os horários dessas interações. Quando a automação pede para seguir a
        conta, o aplicativo também consulta se a pessoa já segue. Quando uma automação faz uma pergunta na
        conversa, o aplicativo guarda a resposta que a pessoa escreve, como o nome, o e-mail, o telefone, a data de
        nascimento ou o ramo de atuação. Não coletamos senhas nem dados de navegação.
      </p>

      {/* O LINKEDIN (docs/specs/2026-11-06-linkedin-no-perfil.md, §7). O "Desconectar" diz o que faz e o que não
          faz (achado 206): o LinkedIn não tem como revogar a autorização de fora, e ela vence sozinha lá. */}
      <h2 className="titulo text-lg font-semibold text-zinc-900 dark:text-zinc-100">LinkedIn</h2>
      <p>
        Quando o dono de uma conta conecta o próprio LinkedIn pelo link de convite, o aplicativo guarda o
        identificador dele no LinkedIn, o nome e a autorização de publicar que o LinkedIn entrega, válida por 60
        dias. Esses dados servem só para publicar no perfil dele o que for agendado no painel.
      </p>
      <p>
        Para apagar: o administrador usa o &quot;Desconectar&quot; na Configuração, ou você faz o pedido de
        exclusão (abaixo). O aplicativo apaga a autorização e para de usá-la; no LinkedIn, ela vence sozinha em
        até 60 dias.
      </p>

      {/* O YOUTUBE (docs/specs/2026-12-17-youtube.md, §1, o 777 e o 800): o texto que a auditoria aprovou e a leitura
          jurídica leu em 21/12/2026, palavra por palavra (testes-integracao/paginas-abertas-textos.integracao.ts). A
          seção vem antes de o YouTube funcionar no painel: ela diz o que acontece quando o dono conecta um canal, e o
          app do Google pede a política com ela antes da conexão (a Parte 2). O que o painel guarda e por quanto tempo
          é o da spec, §2 e §8. */}
      <h2 className="titulo text-lg font-semibold text-zinc-900 dark:text-zinc-100">YouTube</h2>
      <p>
        Quando o dono de um canal do YouTube conecta o canal pelo link de convite, este aplicativo passa a usar os
        YouTube API Services. Ao conectar, ele aceita os Termos de Serviço do YouTube (
        <a href="https://www.youtube.com/t/terms" className="text-tinta underline dark:text-tinta-escuro">
          https://www.youtube.com/t/terms
        </a>
        ), e os dados que o Google trata seguem a Política de Privacidade do Google (
        <a href="https://policies.google.com/privacy" className="text-tinta underline dark:text-tinta-escuro">
          https://policies.google.com/privacy
        </a>
        ).
      </p>
      <p>
        O que o aplicativo guarda: o identificador e o nome do canal e a autorização que o Google entrega. Quando um
        vídeo é publicado, ele guarda também o identificador do vídeo e o público com que o YouTube o publicou. O
        título, a descrição e as respostas sobre crianças e sobre IA são escritos pela equipe da conta no painel.
      </p>
      <p>
        Para que: só para enviar ao canal os vídeos que a equipe da conta agenda no painel, mostrar no painel o nome do
        canal e o andamento de cada envio, e conferir, de tempos em tempos, que a autorização continua valendo.
      </p>
      <p>
        Quem vê: o dono do canal, a equipe da conta que ele autorizou no convite e a operação do painel (o suporte e a
        auditoria), que vê o andamento dos envios. Os dados do YouTube não são vendidos nem compartilhados com
        terceiros, fora os serviços que guardam e rodam o painel. O vídeo, o título e a descrição vão só ao YouTube.
      </p>
      <p>
        Por quanto tempo: o identificador do vídeo e o público com que ele saiu são apagados 30 dias depois da
        publicação. O nome do canal e a autorização são conferidos de novo no Google pelo menos a cada 30 dias. Se a
        autorização deixar de valer, o aplicativo apaga a conexão do canal na hora em que percebe.
      </p>
      <p>Para apagar:</p>
      <ul className="list-disc space-y-1 pl-5">
        <li>
          o administrador usa o &quot;Desconectar&quot; na Configuração: o aplicativo cancela a autorização no Google e
          apaga na hora os dados do canal;
        </li>
        <li>
          o dono do canal pode tirar o acesso a qualquer momento na página de permissões da conta do Google (
          <a
            href="https://security.google.com/settings/security/permissions"
            className="text-tinta underline dark:text-tinta-escuro"
          >
            https://security.google.com/settings/security/permissions
          </a>
          ). O aplicativo percebe e apaga os dados do canal em até 30 dias;
        </li>
        <li>
          ou você faz o pedido de exclusão (
          <a href="/exclusao-de-dados" className="text-tinta underline dark:text-tinta-escuro">
            /exclusao-de-dados
          </a>
          ), atendido em até 7 dias.
        </li>
      </ul>
      <p>
        Apagar os dados deste aplicativo não apaga nada no YouTube: os vídeos já publicados continuam no canal, e só o
        dono os apaga pelo YouTube.
      </p>

      <h2 className="titulo text-lg font-semibold text-zinc-900 dark:text-zinc-100">Uso dos dados</h2>
      <p>
        Os dados são usados para enviar as respostas automáticas configuradas pelo administrador e para mostrar o
        histórico e a lista de contatos no painel privado. O que a pessoa escreve quando a automação pergunta (como
        o nome, o e-mail, o telefone e o ramo de atuação) pode ser exportado pelo titular da conta conectada para
        entrar em contato com ela, inclusive com ofertas, pelos canais que ela informou. As planilhas podem levar
        também a categoria que a equipe marca em cada contato no painel. O nome de usuário, o nome e a foto do perfil
        do Instagram servem só para as mensagens e para o painel. As planilhas exportadas ficam sob a
        responsabilidade do titular da conta conectada: o pedido de exclusão apaga os dados deste aplicativo, mas não
        as cópias que ele já tenha baixado. Os dados não são vendidos.
      </p>

      <h2 className="titulo text-lg font-semibold text-zinc-900 dark:text-zinc-100">Armazenamento</h2>
      <p>
        Os dados ficam em banco de dados PostgreSQL protegido, acessível apenas pelo servidor do
        aplicativo. O acesso ao painel é protegido por senha.
      </p>

      {/* OS COOKIES (o 806): a seção vale para a página inteira, e não só para o YouTube. O login do painel grava o
          cookie da sessão, e o link de convite de todas as redes grava os cookies que concluem a conexão. */}
      <h2 className="titulo text-lg font-semibold text-zinc-900 dark:text-zinc-100">Cookies</h2>
      <p>
        O aplicativo grava cookies no navegador de quem entra no painel e de quem abre um link de convite, só para
        manter a pessoa conectada e para concluir a conexão da rede com segurança. Ele não usa cookies de anúncio nem
        de rastreamento.
      </p>

      <h2 className="titulo text-lg font-semibold text-zinc-900 dark:text-zinc-100">Exclusão de dados</h2>
      <p>
        Você pode solicitar a exclusão dos seus dados a qualquer momento. Veja as instruções em{" "}
        <a href="/exclusao-de-dados" className="text-tinta underline dark:text-tinta-escuro">
          /exclusao-de-dados
        </a>
        .
      </p>

      <h2 className="titulo text-lg font-semibold text-zinc-900 dark:text-zinc-100">Contato</h2>
      <p>Dúvidas sobre esta política: envie uma mensagem direta no Instagram para {owner}.</p>
    </article>
  );
}
