"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import AccountSwitcher, { SwitcherAccount } from "./account-switcher";
import {
  IconHome,
  IconSend,
  IconZap,
  IconUsers,
  IconActivity,
  IconBars,
  IconSettings,
  IconStore,
  IconSun,
  IconMoon,
  IconMenu,
  IconX,
  IconImage,
  IconMensagemLink,
  IconCamera,
  IconPessoa,
  IconBaixar,
} from "./icons";
import Progresso from "./publicar/progresso";
import { itemDoMenuAtivo } from "@/lib/bonus/menu-ativo";

// Agrupado: "Gerenciar" é o trabalho do dia a dia, "Sistema" é o que se mexe
// uma vez. Sem os grupos, cinco itens soltos têm todos o mesmo peso.
const NAV_GROUPS: {
  label: string | null;
  items: { href: string; label: string; icon: (p: { className?: string }) => React.ReactNode }[];
}[] = [
  {
    label: null,
    items: [{ href: "/", label: "Início", icon: IconHome }],
  },
  {
    label: "Gerenciar",
    items: [
      { href: "/conversas", label: "Conversas", icon: IconSend },
      // "PUBLICAÇÕES" E NÃO "PUBLICAR", e a troca é de CATEGORIA e não de
      // gosto: os itens desta barra nomeiam um LUGAR, e este era o único que
      // nomeava uma AÇÃO. Item de navegação diz onde você está; botão diz o que
      // acontece. O destino também mudou: era o formulário de compor, e passou a
      // ser o calendário — ver o cabeçalho de `app/publicar/page.tsx`.
      //
      // A EXCEÇÃO É O "BAIXAR PELO LINK", logo abaixo (a emenda de 2/12 de
      // docs/specs/2026-12-01-menu-do-celular.md): ele nomeia uma ação porque é o
      // nome da página e do botão de Publicações, e o item diz onde a pessoa
      // chega. Ele está no menu para a ferramenta ficar a um clique.
      { href: "/publicar", label: "Publicações", icon: IconImage },
      { href: "/publicar/baixar", label: "Baixar pelo link", icon: IconBaixar },
      { href: "/bonus", label: "Bônus", icon: IconMensagemLink },
      { href: "/carrosseis", label: "Carrosséis", icon: IconCamera },
      { href: "/automacoes", label: "Automações", icon: IconZap },
      { href: "/contatos", label: "Contatos", icon: IconUsers },
      { href: "/eventos", label: "Atividade", icon: IconActivity },
      { href: "/desempenho", label: "Desempenho", icon: IconBars },
    ],
  },
  {
    label: "Sistema",
    items: [{ href: "/produtos", label: "Produtos", icon: IconStore }],
  },
];

// OS ITENS DA CONFIGURAÇÃO E DOS LOGINS, SÓ PARA ADMINISTRADOR
// (docs/specs/2026-11-04-logins.md, seção 4, e docs/specs/2026-11-05-contas-por-login.md,
// seção 3: o login comum faz tudo nas contas dele, menos a Configuração e os
// logins). Esconder o item é conforto: quem confere é a página e as actions de
// cada um, no servidor. A ordem do grupo Sistema do administrador é a de antes:
// Produtos, Configuração e Logins.
const ITENS_DO_ADMINISTRADOR = [
  { href: "/setup", label: "Configuração", icon: IconSettings },
  { href: "/logins", label: "Logins", icon: IconPessoa },
];

function gruposDoMenu(administrador: boolean) {
  if (!administrador) return NAV_GROUPS;
  return NAV_GROUPS.map((g) => (g.label === "Sistema" ? { ...g, items: [...g.items, ...ITENS_DO_ADMINISTRADOR] } : g));
}

/** O login da sessão, como o menu precisa dele: o nome e se é administrador. */
export type LoginDoMenu = { nome: string; administrador: boolean };

// Páginas sem painel (login, páginas públicas exigidas pela Meta e o link de
// convite, que o cliente abre sem a senha do painel). A /sobre e a /termos são as
// páginas abertas que o app do Google pede (docs/specs/2026-12-17-youtube.md, §1).
// tests/paginas-abertas.test.ts confere que esta lista é a das páginas do proxy.ts.
const PUBLIC_PATHS = ["/entrar", "/privacidade", "/exclusao-de-dados", "/convite", "/sobre", "/termos"];

// A ROTA DO EDITOR, que recebe a janela inteira: nada de menu, nada de `max-w`,
// nada de padding. Enquanto se edita, o quadro é o aplicativo — e ele traz a
// própria barra com o caminho de volta, o nome da automação e o salvar
// (`app/automacoes/editor/quadro.tsx`).
//
// O casamento é pela FORMA DO ID, e não por `startsWith("/automacoes/")`, para
// `/automacoes/nova` — que é o passo curto de criação, e não o quadro —
// continuar dentro da casca normal. A forma é a MESMA que
// `app/automacoes/[id]/page.tsx` exige antes de ir ao banco, então as duas
// concordam sobre o que é um id de automação.
const EDITOR_PATH = /^\/automacoes\/[0-9a-f-]{36}$/i;

function ThemeToggle() {
  // O estado mora só na classe do <html> (posta pelo script no layout antes
  // da hidratação); o botão alterna via CSS — nada de estado React, nada de
  // divergência servidor/cliente.
  function toggle() {
    const dark = document.documentElement.classList.toggle("dark");
    try {
      localStorage.setItem("theme", dark ? "dark" : "light");
    } catch {}
  }
  return (
    <button
      type="button"
      onClick={toggle}
      className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-100/70 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800/40 dark:hover:text-zinc-100"
    >
      <IconSun className="hidden h-[17px] w-[17px] text-zinc-400 dark:block dark:text-zinc-500" />
      <IconMoon className="h-[17px] w-[17px] text-zinc-400 dark:hidden" />
      <span className="hidden dark:inline">Tema claro</span>
      <span className="dark:hidden">Tema escuro</span>
    </button>
  );
}

function NavLinks({ onNavigate, administrador }: { onNavigate?: () => void; administrador: boolean }) {
  const pathname = usePathname();
  return (
    <nav className="flex flex-col gap-5">
      {gruposDoMenu(administrador).map((group, gi) => (
        <div key={group.label ?? gi} className="flex flex-col gap-0.5">
          {group.label && (
            <p className="mb-1 px-3 text-[11px] font-semibold uppercase tracking-[0.1em] text-zinc-600 dark:text-zinc-400">
              {group.label}
            </p>
          )}
          {group.items.map((item) => {
            const active = itemDoMenuAtivo(item.href, pathname);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                /* O ACHADO D8: medido em `/contatos`, 23 focáveis visíveis, 6
                   com anel desenhado e 17 sem — e os 17 eram a navegação
                   inteira. Nela valia o anel padrão do navegador, `outline:
                   auto 1px rgb(113,113,123)`: um fio no mesmo cinza de baixo
                   contraste que o achado D3 tirou do resto do produto. Quem
                   navega por teclado atravessa esta lista em TODA página, então
                   era justamente o caminho mais percorrido que tinha o sinal
                   mais fraco. Agora é o mesmo anel de `acao` dos botões. */
                className={`group relative flex items-center gap-3 rounded-lg px-3 py-2 min-h-11 lg:min-h-[auto] text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-acao/25 dark:focus-visible:ring-acao-escuro/25 ${
                  active
                    ? "bg-zinc-100 text-zinc-900 dark:bg-zinc-800/70 dark:text-white"
                    : "text-zinc-600 hover:bg-zinc-100/70 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800/40 dark:hover:text-zinc-100"
                }`}
              >
                {/* marcador do item ativo: barra fina à esquerda */}
                <span
                  aria-hidden
                  className={`absolute left-0 top-1/2 h-4 w-0.5 -translate-y-1/2 rounded-full bg-acao transition-opacity dark:bg-acao-escuro ${
                    active ? "opacity-100" : "opacity-0"
                  }`}
                />
                <Icon
                  className={`h-[17px] w-[17px] shrink-0 transition-colors ${
                    active ? "text-tinta dark:text-tinta-escuro" : "text-quieto/70 group-hover:text-quieto dark:text-quieto-escuro/70 dark:group-hover:text-quieto-escuro"
                  }`}
                />
                {item.label}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}

function Brand() {
  return (
    <Link
      href="/"
      className="flex items-center px-3 text-base font-semibold tracking-[-0.02em] text-zinc-900 transition-opacity hover:opacity-70 dark:text-zinc-50"
    >
      MetodoChat<span className="text-quieto dark:text-quieto-escuro">.</span>
    </Link>
  );
}

// A MINHA CONTA E O SAIR, no rodapé do menu (docs/specs/2026-11-04-logins.md,
// seção 5). O SAIR É UM FORMULÁRIO (POST), e nunca um link (achado 169): o Next
// pré-carrega os links, e um Sair por GET derrubaria a sessão de quem só passou o
// mouse. A action chega pelo layout, que é do servidor, para esta casca, que é
// do cliente, não importar módulo de servidor.
function LoginNoRodape({ login, sair, onNavigate }: { login: LoginDoMenu; sair?: () => Promise<void>; onNavigate?: () => void }) {
  return (
    <div className="flex items-center gap-1 px-1">
      <Link
        href="/minha-conta"
        onClick={onNavigate}
        title="Minha conta"
        className="min-w-0 flex-1 truncate rounded-lg px-2 py-1.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100/70 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-acao/25 dark:text-zinc-300 dark:hover:bg-zinc-800/40"
      >
        {login.nome}
      </Link>
      {sair && (
        <form action={sair}>
          <button
            type="submit"
            className="rounded-lg px-2 py-1.5 text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-100/70 hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-acao/25 dark:text-zinc-400 dark:hover:bg-zinc-800/40 dark:hover:text-zinc-100"
          >
            Sair
          </button>
        </form>
      )}
    </div>
  );
}

function SidebarBody({
  accounts,
  selectedId,
  login,
  sair,
  onNavigate,
}: {
  accounts: SwitcherAccount[];
  selectedId: string | null;
  login: LoginDoMenu | null;
  sair?: () => Promise<void>;
  onNavigate?: () => void;
}) {
  return (
    <div className="flex h-full flex-col gap-6 py-5">
      <Brand />
      {/* O MEIO ROLA, E O PÉ FICA FIXO (o achado 386, docs/specs/2026-12-01-menu-do-celular.md). Sem o
          `min-h-0`, o `flex-1` não fica menor que os links, e nada rola: numa tela baixa, a troca de conta
          saía da tela. O `py-1` guarda o anel de foco dos links na borda da área que rola. */}
      <div className="min-h-0 flex-1 overflow-y-auto px-2 py-1 rolagem-fina">
        <NavLinks onNavigate={onNavigate} administrador={login?.administrador ?? false} />
      </div>
      <div className="space-y-1 px-2">
        <div className="mb-2 border-t border-zinc-200/70 pt-2 dark:border-zinc-800/70">
          <AccountSwitcher
            accounts={accounts}
            selectedId={selectedId}
            podeConectar={login?.administrador ?? false}
          />
        </div>
        {login && <LoginNoRodape login={login} sair={sair} onNavigate={onNavigate} />}
        <ThemeToggle />
        {/* Crédito: prioridade visual baixa de propósito — texto pequeno, cor
            apagada e só ganha contraste no hover. */}
        <a
          href="https://n8xmarketing.com.br"
          target="_blank"
          rel="noreferrer noopener"
          className="block px-3 pt-2 text-[11px] leading-relaxed text-zinc-600 dark:text-zinc-400 transition-colors hover:text-zinc-900 dark:hover:text-zinc-100"
        >
          Criado por N8X Marketing
        </a>
      </div>
    </div>
  );
}

export default function AppShell({
  accounts,
  selectedId,
  login = null,
  sair,
  children,
}: {
  accounts: SwitcherAccount[];
  selectedId: string | null;
  login?: LoginDoMenu | null;
  sair?: () => Promise<void>;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const isPublic = PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));

  // A JANELINHA DE PROGRESSO NAO ENTRA NAS PAGINAS PUBLICAS (login, privacidade,
  // exclusao de dados): quem esta nelas nao tem sessao, e nao ha envio dele para
  // mostrar. `resumoDoProgresso` devolveria `null` de qualquer jeito, mas nao
  // desenhar e mais honesto do que desenhar nada.
  if (isPublic) {
    return <main className="mx-auto max-w-3xl px-4 py-8">{children}</main>;
  }

  // Sem casca nenhuma: o quadro se vira com a janela toda e desenha o próprio
  // `<main>`. Vem ANTES do retorno com o menu porque a rota do editor também
  // passaria por ele.
  if (EDITOR_PATH.test(pathname)) {
    // A JANELINHA VEM JUNTO ATE AQUI. O quadro do editor toma a janela inteira,
    // mas um reels de 200 MB continua subindo em segundo plano, e a razao de a
    // janelinha existir e justamente sobreviver a navegacao — some-la na rota
    // que mais toma a tela seria desfazer o recurso.
    return (
      <>
        {children}
        <Progresso />
      </>
    );
  }

  return (
    <div>
      {/* O ATALHO PARA O CONTEÚDO — a metade VERDADEIRA do achado D9.
      
          Quem navega por teclado atravessa os onze itens da barra lateral em
          TODA página antes de chegar ao que veio ler. Este link é o primeiro
          foco do documento e salta direto para o `<main>`.

          ELE FICA INVISÍVEL ATÉ RECEBER FOCO, que é como este controle existe
          em todo lugar: `sr-only` o tira do desenho sem o tirar da ordem de
          tabulação, e `focus:not-sr-only` o traz de volta no instante em que
          alguém chega nele pelo teclado. Quem usa o mouse nunca o vê.

          O `tabIndex={-1}` no `<main>` é o que faz o salto de fato mover o
          foco: sem ele o navegador rola até a âncora e deixa o foco onde
          estava, e a tabulação seguinte volta para a barra lateral.

          A OUTRA METADE DO D9 ERA FALSA, e está corrigida no registro da
          auditoria: `<main>` sempre existiu — aqui, nas páginas públicas e no
          quadro do editor, que desenha o próprio. */}
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-acao focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-papel dark:focus:bg-acao-escuro dark:focus:text-papel-escuro"
      >
        Pular para o conteúdo
      </a>

      {/* Sidebar fixa (desktop) */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[248px] border-r border-zinc-200/80 bg-zinc-50/50 lg:block dark:border-zinc-800/80 dark:bg-zinc-950">
        <SidebarBody accounts={accounts} selectedId={selectedId} login={login} sair={sair} />
      </aside>

      {/* Barra superior + gaveta (mobile) */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-zinc-200 bg-white/90 px-4 py-3 backdrop-blur lg:hidden dark:border-zinc-800 dark:bg-black/90">
        <Brand />
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Abrir menu"
          className="rounded-lg p-3 text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
        >
          <IconMenu className="h-5 w-5" />
        </button>
      </header>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setOpen(false)}
            aria-hidden
          />
          <div className="absolute inset-y-0 left-0 w-64 bg-white shadow-xl dark:bg-black">
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Fechar menu"
              className="absolute right-3 top-4 rounded-lg p-3 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
            >
              <IconX className="h-5 w-5" />
            </button>
            <SidebarBody
              accounts={accounts}
              selectedId={selectedId}
              login={login}
              sair={sair}
              onNavigate={() => setOpen(false)}
            />
          </div>
        </div>
      )}

      <div className="lg:pl-[248px]">
        <main id="conteudo" tabIndex={-1} className="mx-auto max-w-5xl px-4 py-8 lg:px-8">
          {children}
        </main>
      </div>

      {/* A JANELINHA DE PROGRESSO MORA AQUI, E NAO NA TELA DE PUBLICAR, e e
          essa posicao que a faz SOBREVIVER A NAVEGACAO: o `app-shell` envolve
          `children`, entao trocar de rota troca o miolo e nao a casca. Quem
          esta enviando um reels de 200 MB pode ir para Conversas e continuar
          vendo o andamento.

          Ela nao desenha nada quando nao ha envio — `resumoDoProgresso`
          devolve `null`, e o componente devolve `null` junto. */}
      <Progresso />
    </div>
  );
}
