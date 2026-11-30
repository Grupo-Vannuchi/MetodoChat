import Link from "next/link";
import { getSelectedAccount } from "@/lib/account";
import { textoSemConta } from "@/lib/logins-textos";
import { sessaoAtual } from "@/lib/sessao";
import { emptyWrap, link, muted, pageSubtitle, pageTitle } from "../../ui";
import Baixador from "./baixador";
import { enderecosDoPost, procurarPost } from "./actions";

// BAIXAR PELO LINK — componente de SERVIDOR (docs/specs/2026-11-27-baixar-pelo-link.md).
//
// O único pedaço de cliente é o `<Baixador>`: o arquivo é buscado e salvo pelo navegador, e a cópia da legenda
// precisa do gesto da pessoa. A página decide só a conta, como o /publicar/novo, e entrega as duas actions ao
// baixador por propriedade.
//
// A `key` DO BAIXADOR É A CONTA ESCOLHIDA: trocar de conta no menu zera o post achado, e o "Baixar" não pede o
// post de uma conta com o token de outra.

export const dynamic = "force-dynamic";
// O TETO VALE PARA AS ACTIONS DESTA PÁGINA (o guia do Next, 01-app/03-api-reference/03-file-conventions/
// 02-route-segment-config/maxDuration.md:18). A procura para de começar páginas aos 40 s, e a conta do pior caso
// fecha em 56 s (lib/baixar-pelo-link.ts, `PRAZO_DA_PROCURA_MS`). O Next exige um literal aqui.
export const maxDuration = 60;

export default async function BaixarPeloLink() {
  const conta = await getSelectedAccount();
  // SEM CONTA, O PAPEL DECIDE O QUE A TELA DIZ (docs/specs/2026-11-05-contas-por-login.md, seção 3).
  const administrador = (await sessaoAtual())?.administrador ?? false;

  return (
    <div className="space-y-6">
      <div>
        <h1 className={pageTitle}>Baixar pelo link</h1>
        <p className={pageSubtitle}>
          {/* Sem conta, o subtítulo do comum fica vazio: ele lê a frase no corpo, uma vez só. */}
          {conta
            ? `as fotos e os vídeos de um post do perfil de @${conta.username ?? conta.ig_user_id}`
            : administrador
              ? "Nenhuma conta selecionada."
              : null}
        </p>
        <p className="mt-2 text-sm">
          <Link href="/publicar" className={link}>
            ← Publicações
          </Link>
        </p>
      </div>

      {!conta ? (
        <div className={emptyWrap}>
          <p className={muted}>
            {textoSemConta(administrador, "Conecte uma conta do Instagram em Configuração para baixar os posts dela.")}
          </p>
        </div>
      ) : (
        <Baixador key={conta.ig_user_id} procurar={procurarPost} enderecos={enderecosDoPost} />
      )}
    </div>
  );
}
