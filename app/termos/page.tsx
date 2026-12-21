import { getConfig } from "@/lib/db";
import { TERMOS_DE_USO } from "@/lib/termos";

// OS TERMOS DE USO (docs/specs/2026-12-17-youtube.md, §1, a Parte 1 do YouTube): o uso do painel e, para o YouTube,
// que quem conecta um canal aceita os Termos de Serviço do YouTube, com o link. O texto é o que a auditoria aprovou e a
// leitura jurídica leu em 21/12/2026, palavra por palavra: testes-integracao/paginas-abertas-textos.integracao.ts
// confere a página inteira. A versão e a data moram no lib/termos.ts, que a Parte 2 grava no aceite do convite.
//
// O CONTATO é o mesmo da política de privacidade: o @ da conta do Instagram do painel, pela `config`. O texto mora
// todo aqui, sem componente filho, como na /privacidade (o 375).
//
// ABERTA, SEM A SESSÃO: o "/termos" está na PUBLIC_PREFIXES do proxy.ts e na PUBLIC_PATHS do app/app-shell.tsx, e
// tests/paginas-abertas.test.ts confere as duas listas e que esta pasta só tem esta página.
export const metadata = { title: "Termos de Uso" };
export const dynamic = "force-dynamic";

const LINK = "text-tinta underline dark:text-tinta-escuro";

export default async function TermosPage() {
  const config = await getConfig().catch(() => null);
  const owner = config?.username ? `@${config.username}` : "a conta de Instagram conectada a esta instância";

  return (
    <article className="mx-auto max-w-2xl space-y-4 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
      <h1 className="titulo text-2xl font-bold text-zinc-900 dark:text-zinc-100">Termos de Uso</h1>
      <p>
        Versão {TERMOS_DE_USO.versao}, de {TERMOS_DE_USO.data}.
      </p>
      <p>
        <strong>1. O que é o MetodoChat.</strong> Um painel para automatizar e publicar nas redes sociais de contas
        profissionais, pelas APIs oficiais do Instagram e do LinkedIn (e, em breve, do YouTube).
      </p>
      <p>
        <strong>2. Quem pode usar.</strong> Só quem tem um login liberado pelo administrador do painel. Cada login é
        pessoal. Quem usa o painel vê e mexe só nas contas liberadas para ele.
      </p>
      <p>
        <strong>3. A conexão das redes.</strong> O dono de cada conta conecta a própria rede pela tela oficial dela e
        pode desconectar a qualquer momento. Ao conectar, ele autoriza a equipe da conta no painel a responder
        mensagens e a publicar em nome da conta o que ela agendar no painel.
      </p>
      <p>
        <strong>4. O conteúdo.</strong> A equipe que agenda um post responde pelo que publica: o texto, as imagens, os
        vídeos e os direitos sobre eles. O conteúdo precisa seguir as regras de cada rede. O painel não revisa o
        conteúdo antes de publicar.
      </p>
      <p>
        <strong>5. O YouTube.</strong> Quem conecta um canal do YouTube ao painel aceita os Termos de Serviço do
        YouTube (
        <a href="https://www.youtube.com/t/terms" className={LINK}>
          https://www.youtube.com/t/terms
        </a>
        ). O painel usa os YouTube API Services e só envia ao canal os vídeos que a equipe agenda. O que o painel
        guarda do canal, por quanto tempo e como apagar está na Política de Privacidade.
      </p>
      <p>
        <strong>6. Os dados.</strong> O que o painel guarda, para que e como apagar está na Política de
        Privacidade (
        <a href="/privacidade" className={LINK}>
          /privacidade
        </a>
        ) e na Exclusão de Dados (
        <a href="/exclusao-de-dados" className={LINK}>
          /exclusao-de-dados
        </a>
        ).
      </p>
      <p>
        <strong>7. O que o painel não garante.</strong> O painel depende das APIs de cada rede. Uma rede pode recusar,
        atrasar ou mudar uma publicação, ou mudar as próprias regras. Quando um post não sai, o painel mostra o motivo
        que a rede deu.
      </p>
      <p>
        <strong>8. Mudanças nestes termos.</strong> Uma versão nova tem número e data novos. Quem usa o painel aceita a
        versão nova antes de publicar de novo no YouTube.
      </p>
      <p>
        <strong>9. Contato.</strong> Dúvidas sobre estes termos: envie uma mensagem direta no Instagram
        para {owner}.
      </p>
    </article>
  );
}
