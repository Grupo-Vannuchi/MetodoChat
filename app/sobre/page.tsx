// A PÁGINA INICIAL ABERTA (docs/specs/2026-12-17-youtube.md, §1, a Parte 1 do YouTube): o que o painel faz, para quem
// e com quais redes, e os links das páginas abertas e do login. O app do Google pede uma página inicial que descreva o
// app e que não seja só a tela de login, com o link da política. O texto é o que a auditoria aprovou e a leitura
// jurídica leu em 21/12/2026, palavra por palavra: testes-integracao/paginas-abertas-textos.integracao.ts confere a
// página inteira. O YouTube aparece como "em breve" até a Parte 3, quando estas duas frases mudam para o que ele faz.
//
// O TEXTO MORA TODO AQUI, sem componente filho, como na /privacidade (o 375).
//
// ABERTA, SEM A SESSÃO: o "/sobre" está na PUBLIC_PREFIXES do proxy.ts e na PUBLIC_PATHS do app/app-shell.tsx, e
// tests/paginas-abertas.test.ts confere as duas listas e que esta pasta só tem esta página.
export const metadata = { title: "Sobre o MetodoChat" };

const LINK = "text-tinta underline dark:text-tinta-escuro";

export default function SobrePage() {
  return (
    <article className="mx-auto max-w-2xl space-y-4 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
      <h1 className="titulo text-2xl font-bold text-zinc-900 dark:text-zinc-100">MetodoChat</h1>
      <p>
        O MetodoChat é um painel em português para a equipe que cuida das redes sociais de uma empresa ou de um
        criador. Ele usa só as APIs oficiais de cada rede, sem robô de navegador.
      </p>
      <p>O que o painel faz:</p>
      <ul className="list-disc space-y-2 pl-5">
        <li>
          <strong>Comentário vira mensagem:</strong> quando alguém comenta uma palavra-chave num post do Instagram,
          responde a um story ou manda uma mensagem, o painel responde no privado com a mensagem e o link que a equipe
          configurou.
        </li>
        <li>
          <strong>Conversas e contatos:</strong> a caixa de entrada das mensagens e a lista de quem interagiu com a
          conta.
        </li>
        <li>
          <strong>Publicações:</strong> a equipe escreve, agenda e publica posts no Instagram e no LinkedIn. Em breve,
          também vai enviar vídeos ao canal do YouTube conectado, com o título, a descrição e o público que ela
          escolher.
        </li>
        <li>
          <strong>Desempenho e atividade:</strong> se as mensagens estão saindo e o registro do que aconteceu.
        </li>
      </ul>
      <p>
        Como se conecta uma rede: o dono da conta conecta o próprio Instagram ou LinkedIn (e, em breve, o canal do
        YouTube) pela tela oficial da rede, quase sempre por um link de convite. O painel só publica o que a equipe
        agenda, e o dono pode desconectar a qualquer momento.
      </p>
      <p>
        Quem usa: só quem tem um login liberado pelo administrador do painel. Cada pessoa vê só as contas liberadas
        para ela.
      </p>
      <p>
        Links: Política de Privacidade (
        <a href="/privacidade" className={LINK}>
          /privacidade
        </a>
        ), Termos de Uso (
        <a href="/termos" className={LINK}>
          /termos
        </a>
        ), Exclusão de Dados (
        <a href="/exclusao-de-dados" className={LINK}>
          /exclusao-de-dados
        </a>
        ) e Entrar no painel (
        <a href="/entrar" className={LINK}>
          /entrar
        </a>
        ).
      </p>
    </article>
  );
}
