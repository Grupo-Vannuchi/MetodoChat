import { getConfig } from "@/lib/db";

export const metadata = { title: "Exclusão de Dados" };
export const dynamic = "force-dynamic";

export default async function ExclusaoDeDadosPage() {
  const config = await getConfig().catch(() => null);
  const owner = config?.username ? `@${config.username}` : "a conta de Instagram conectada a esta instância";

  return (
    <article className="mx-auto max-w-2xl space-y-4 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
      <h1 className="titulo text-2xl font-bold text-zinc-900 dark:text-zinc-100">Exclusão de Dados</h1>
      {/* A PROSPECÇÃO POR RAMO (docs/specs/2026-12-08-prospeccao-por-ramo.md, parte 4; o 624): a lista do que o
          aplicativo guarda mora só na Política de Privacidade, e esta página manda para lá. */}
      <p>
        O que este aplicativo guarda de quem interage com a conta conectada, e para que serve, está na Política de
        Privacidade, em{" "}
        <a href="/privacidade" className="text-tinta underline dark:text-tinta-escuro">
          /privacidade
        </a>
        .
      </p>
      <p>
        Para solicitar a exclusão de todos os seus dados, envie uma mensagem direta no Instagram
        para {owner} pedindo a exclusão dos seus dados.
      </p>
      <p>
        A exclusão é feita em até 7 dias e remove todos os registros associados ao seu usuário do
        banco de dados desta instância.
      </p>
      {/* O LINKEDIN (docs/specs/2026-11-06-linkedin-no-perfil.md, §7; achado 206). */}
      <p>
        Se você conectou o seu LinkedIn a este aplicativo, ele guarda o seu identificador no LinkedIn, o seu
        nome e a autorização de publicar, válida por 60 dias. A exclusão apaga esses dados, e o aplicativo para
        de usar a autorização; no LinkedIn, ela vence sozinha em até 60 dias. O administrador também pode
        apagá-los na hora, pelo &quot;Desconectar&quot; da Configuração.
      </p>
      {/* O YOUTUBE (docs/specs/2026-12-17-youtube.md, §1 e §8): o texto que a auditoria aprovou e a leitura jurídica leu
          em 21/12/2026 (testes-integracao/paginas-abertas-textos.integracao.ts). A exclusão cancela a autorização no
          Google, e o Desconectar também (a spec, §3). */}
      <p>
        Se você conectou um canal do YouTube a este aplicativo, ele guarda o identificador e o nome do canal, a
        autorização que o Google entrega e, por até 30 dias depois de cada publicação, o identificador do vídeo e o
        público com que ele saiu. A exclusão apaga esses dados em até 7 dias e cancela a autorização no Google. O
        administrador também pode apagá-los na hora, pelo &quot;Desconectar&quot; da Configuração, e você pode tirar o
        acesso pela página de permissões da sua conta do Google (
        <a
          href="https://security.google.com/settings/security/permissions"
          className="text-tinta underline dark:text-tinta-escuro"
        >
          https://security.google.com/settings/security/permissions
        </a>
        ). Apagar os dados deste aplicativo não apaga nada no YouTube: os vídeos já publicados continuam no seu canal.
      </p>
    </article>
  );
}
