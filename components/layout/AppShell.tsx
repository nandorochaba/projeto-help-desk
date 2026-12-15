"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  HardDrive,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  Ticket,
  X,
} from "lucide-react";
import { signOutAction } from "@/app/actions/auth";
import { ROLE_LABELS, type Profile } from "@/types/domain";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/chamados", label: "Chamados", icon: Ticket },
  { href: "/inventario", label: "Inventário", icon: HardDrive },
];

export function AppShell({
  profile,
  children,
}: {
  profile: Profile | null;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const initials = (profile?.full_name || "SD")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");

  const renderNav = (onClickItem?: () => void) => (
    <nav className="flex flex-1 flex-col gap-1 px-3 py-4" aria-label="Navegação principal">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const active =
          pathname === item.href ||
          (item.href !== "/dashboard" && pathname.startsWith(`${item.href}/`));
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onClickItem}
            className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
              active
                ? "bg-blue-600 text-white"
                : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-[#F8F9FB]">
      {/* Sidebar desktop */}
      <aside className="hidden w-60 shrink-0 flex-col bg-slate-950 text-slate-100 lg:flex">
        <div className="flex h-16 items-center gap-2.5 border-b border-slate-800 px-5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
            <ShieldCheck className="h-4 w-4" />
          </div>
          <div>
            <p className="text-sm font-semibold tracking-tight text-white">SmartDesk</p>
            <p className="text-[11px] text-slate-400">Central de Suporte TI</p>
          </div>
        </div>

        {renderNav()}

        <div className="border-t border-slate-800 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-800 text-xs font-semibold text-slate-200">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-white">
                {profile?.full_name ?? "Usuário"}
              </p>
              <p className="truncate text-xs text-slate-400">
                {profile ? ROLE_LABELS[profile.role] : "Autenticado"}
              </p>
            </div>
          </div>

          <form action={signOutAction} className="mt-3">
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-300 transition-colors hover:border-slate-700 hover:bg-slate-800 hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sair da conta
            </button>
          </form>
        </div>
      </aside>

      {/* Mobile header & drawer */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4 lg:hidden">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100"
              aria-label="Abrir menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-sm font-semibold text-slate-900">SmartDesk</span>
          </div>
          <span className="text-xs font-medium text-slate-500">
            {profile?.full_name ?? ""}
          </span>
        </header>

        {mobileOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-slate-950/50"
              onClick={() => setMobileOpen(false)}
            />
            <div className="relative z-10 flex w-64 flex-col bg-slate-950 text-slate-100">
              <div className="flex h-14 items-center justify-between border-b border-slate-800 px-4">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-blue-500" />
                  <span className="text-sm font-semibold text-white">SmartDesk</span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
                  aria-label="Fechar menu"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {renderNav(() => setMobileOpen(false))}

              <div className="border-t border-slate-800 p-4">
                <p className="truncate text-sm font-medium text-white">
                  {profile?.full_name ?? "Usuário"}
                </p>
                <p className="truncate text-xs text-slate-400">{profile?.email}</p>
                <form action={signOutAction} className="mt-3">
                  <button
                    type="submit"
                    className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Sair da conta
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {profile?.role === "demo" && (
            <div className="mb-5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-blue-200 bg-blue-50/70 px-4 py-2.5 text-xs text-blue-900">
              <span>
                Sessão em <strong>conta de demonstração</strong>: criação e edição de
                chamados e inventário habilitadas; exclusão de registros desabilitada via RLS.
              </span>
              <span className="font-mono text-[11px] text-blue-700">{profile.email}</span>
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
