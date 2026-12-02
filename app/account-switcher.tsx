"use client";
import { useState, useOptimistic, useTransition } from "react";
import Link from "next/link";
import Avatar from "./avatar";
import { selectAccount } from "./account-actions";
import { IconSettings } from "./icons";

export type SwitcherAccount = {
  ig_user_id: string;
  username: string | null;
  profile_picture_url: string | null;
};

// Seletor de conta na base da sidebar. Sem conta conectada, vira um atalho
// direto para a configuração.
//
// CONECTAR CONTA É DO ADMINISTRADOR (docs/specs/2026-11-05-contas-por-login.md,
// seção 3): o "+ Conectar outra conta" e o atalho "Conectar Instagram" só
// aparecem com `podeConectar`. O login comum sem contas não vê atalho nenhum.
// Esconder é conforto: quem confere é o `/api/oauth/login` e a Configuração,
// no servidor.
export default function AccountSwitcher({
  accounts,
  selectedId,
  podeConectar,
}: {
  accounts: SwitcherAccount[];
  selectedId: string | null;
  podeConectar: boolean;
}) {
  const [open, setOpen] = useState(false);
  // A troca envolve uma ida ao servidor (cookie + recarregar os dados da nova
  // conta). Sem estado otimista, o seletor continua mostrando a conta antiga
  // durante todo esse tempo e a interface parece travada. Aqui o nome/foto
  // mudam na hora e o pendente vira feedback visual.
  const [pending, startTransition] = useTransition();
  const [optimisticId, setOptimisticId] = useOptimistic(selectedId);

  // O ATALHO FICA DENTRO DO `podeConectar ?`, e não depois de um `return` antecipado: é assim que
  // tests/paginas-sem-conta.test.ts reconhece o link para a Configuração no ramo do administrador.
  if (!accounts.length) {
    return podeConectar ? (
      <Link
        href="/setup"
        className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-zinc-600 transition-colors hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800/60"
      >
        <IconSettings className="h-4 w-4" />
        Conectar Instagram
      </Link>
    ) : null;
  }

  const current = accounts.find((a) => a.ig_user_id === optimisticId) ?? accounts[0];

  // Fecha o menu e troca a conta imediatamente; o servidor confirma depois.
  const trocar = (id: string) => {
    if (id === optimisticId) {
      setOpen(false);
      return;
    }
    setOpen(false);
    startTransition(async () => {
      setOptimisticId(id);
      const fd = new FormData();
      fd.set("account_id", id);
      await selectAccount(fd);
    });
  };

  return (
    <div className="relative">
      {open && (
        <div className="absolute bottom-full left-0 right-0 mb-2 overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-lg dark:border-zinc-800 dark:bg-zinc-900">
          {/* O TETO DA LISTA (docs/specs/2026-12-01-menu-do-celular.md): ela abre para cima, e o pé do
              menu fica fixo embaixo, então nada rola para mostrar o que passar do topo da tela. Os 15rem
              cobrem o seletor até o fim da tela (174 px), o mb-2, o Conectar com as bordas e 8 px de folga. */}
          <ul className="max-h-[min(16rem,calc(100dvh-15rem))] overflow-y-auto py-1 rolagem-fina">
            {accounts.map((a) => (
              <li key={a.ig_user_id}>
                {/* Botão comum + transição: o menu fecha e o seletor já mostra
                    a nova conta, sem esperar o servidor. */}
                <button
                  type="button"
                  onClick={() => trocar(a.ig_user_id)}
                  className={`flex w-full items-center gap-2.5 px-3 py-2 text-left text-sm transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-800/60 ${
                    a.ig_user_id === current.ig_user_id
                      ? "font-semibold text-tinta dark:text-tinta-escuro"
                      : "text-zinc-700 dark:text-zinc-300"
                  }`}
                >
                  <Avatar
                    src={a.profile_picture_url}
                    name={a.username ?? "?"}
                    className="h-6 w-6"
                    textClassName="text-[11px]"
                  />
                  <span className="min-w-0 flex-1 truncate">@{a.username ?? a.ig_user_id}</span>
                  {a.ig_user_id === current.ig_user_id && (
                    <span className="text-tinta dark:text-tinta-escuro">✓</span>
                  )}
                </button>
              </li>
            ))}
          </ul>
          {podeConectar && (
            <div className="border-t border-zinc-200 dark:border-zinc-800">
              <a
                href="/api/oauth/login"
                className="block px-3 py-2 text-sm text-tinta transition-colors hover:bg-traco/40 dark:text-tinta-escuro dark:hover:bg-traco-escuro/60"
              >
                + Conectar outra conta
              </a>
            </div>
          )}
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center gap-2.5 rounded-lg px-3 py-1.5 text-left transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-800/60"
      >
        <Avatar
          src={current.profile_picture_url}
          name={current.username ?? "?"}
          className="h-8 w-8"
          textClassName="text-xs"
        />
        <div className="min-w-0 flex-1 leading-tight">
          <p className="truncate text-xs font-semibold text-zinc-900 dark:text-zinc-100">
            @{current.username ?? current.ig_user_id}
          </p>
          <p className="text-[11px] text-zinc-600 dark:text-zinc-400">
            {pending ? "trocando…" : accounts.length > 1 ? "trocar conta" : "conectado"}
          </p>
        </div>
        <span className="text-zinc-400">{open ? "▾" : "▸"}</span>
      </button>
    </div>
  );
}
