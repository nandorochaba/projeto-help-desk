"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart2,
  BookOpen,
  ChevronDown,
  Headphones,
  Home,
  LogOut,
  MessageSquareText,
  Monitor,
  Settings,
  X,
} from "lucide-react";
import { signOutAction } from "@/app/actions/auth";
import { formatTimeBR } from "@/lib/metrics";
import { ROLE_LABELS, type Profile } from "@/types/domain";

const ACTIVE_NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: Home },
  { href: "/chamados", label: "Chamados", icon: MessageSquareText },
  { href: "/inventario", label: "Inventário", icon: Monitor },
] as const;

const PLANNED_NAV_ITEMS = [
  { label: "Base de Conhecimento", icon: BookOpen },
  { label: "Relatórios", icon: BarChart2 },
  { label: "Configurações", icon: Settings },
] as const;

interface SidebarProps {
  profile: Profile | null;
  lastUpdatedAt: string | null;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  profile,
  lastUpdatedAt,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const pathname = usePathname();
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setAccountOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const initials = (profile?.full_name || "SH")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");

  const lastUpdateTime = formatTimeBR(lastUpdatedAt);

  const sidebarContent = (isMobile: boolean) => (
    <div
      className="relative flex h-full w-[262px] flex-col overflow-hidden bg-[#101522] text-slate-100 select-none"
      style={{
        backgroundImage:
          "radial-gradient(circle at 12% 88%, rgba(37, 99, 235, 0.14), transparent 46%), linear-gradient(180deg, #101522 0%, #0D121D 100%)",
      }}
    >
      {/* Cabeçalho da marca */}
      <div className="flex h-[74px] items-center justify-between px-5">
        <Link
          href="/dashboard"
          onClick={isMobile ? onCloseMobile : undefined}
          className="flex items-center gap-3"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white ring-1 ring-white/10">
            <Headphones className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <p className="text-[15px] font-semibold tracking-tight text-white">
              Sanyr Help Desk
            </p>
            <p className="mt-0.5 text-[11px] font-normal text-slate-400">
              Central de Suporte
            </p>
          </div>
        </Link>

        {isMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
            aria-label="Fechar navegação"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Menu principal */}
      <nav
        className="flex-1 space-y-1 overflow-y-auto px-3.5 py-3"
        aria-label="Navegação principal"
      >
        {ACTIVE_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active =
            pathname === item.href ||
            (item.href !== "/dashboard" && pathname.startsWith(`${item.href}/`));

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={isMobile ? onCloseMobile : undefined}
              className={`group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13.5px] font-medium transition-all ${
                active
                  ? "bg-gradient-to-r from-[#2563EB] to-[#1E40AF] text-white shadow-[0_6px_16px_-6px_rgba(37,99,235,0.65)]"
                  : "text-slate-300 hover:bg-[#171F30] hover:text-white"
              }`}
            >
              <Icon
                className={`h-[18px] w-[18px] shrink-0 transition-colors ${
                  active ? "text-white" : "text-slate-400 group-hover:text-slate-200"
                }`}
              />
              <span>{item.label}</span>
            </Link>
          );
        })}

        <div className="pt-3">
          <div className="mb-1.5 px-3.5 text-[10.5px] font-medium tracking-wider text-slate-500 uppercase">
            Evoluções previstas
          </div>
          <div className="space-y-1">
            {PLANNED_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  aria-disabled="true"
                  title="Módulo planejado para evolução futura"
                  className="flex cursor-not-allowed items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-[12.5px] font-medium text-slate-500"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <Icon className="h-[16px] w-[16px] shrink-0 text-slate-600" />
                    <span className="truncate">{item.label}</span>
                  </div>
                  <span className="shrink-0 rounded-md bg-white/[0.06] px-1.5 py-0.5 text-[9.5px] font-medium text-slate-400">
                    Em breve
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Rodapé: status do sistema + conta */}
      <div className="space-y-3 border-t border-white/[0.07] p-3.5">
        <div className="rounded-xl border border-white/[0.06] bg-[#171F30]/90 px-3.5 py-2.5">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#16A34A]" />
            </span>
            <span className="text-xs font-medium text-emerald-400">Sistema Online</span>
          </div>
          <p className="mt-1 pl-4 text-[11px] text-slate-400 tabular-nums">
            {lastUpdateTime !== "—"
              ? `Última atualização: ${lastUpdateTime}`
              : "Conectado ao Supabase"}
          </p>
        </div>

        <div ref={isMobile ? undefined : accountRef} className="relative">
          <button
            type="button"
            onClick={() => setAccountOpen((prev) => !prev)}
            aria-expanded={accountOpen}
            className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left transition-colors hover:bg-[#171F30]"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#243047] text-xs font-semibold text-white ring-1 ring-white/10">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-medium text-white">
                {profile?.full_name ?? "Usuário"}
              </p>
              <p className="truncate text-[11px] text-slate-400">
                {profile ? ROLE_LABELS[profile.role] : "Autenticado"}
              </p>
            </div>
            <ChevronDown
              className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
                accountOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {accountOpen && (
            <div className="animate-scale-in absolute bottom-full left-0 right-0 z-40 mb-2 rounded-xl border border-white/10 bg-[#171F30] p-2 shadow-xl">
              <div className="border-b border-white/[0.08] px-2.5 py-2">
                <p className="truncate text-xs font-medium text-white">
                  {profile?.full_name ?? "Usuário"}
                </p>
                <p className="truncate text-[11px] text-slate-400">{profile?.email}</p>
                {profile?.department && (
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    Setor: {profile.department}
                  </p>
                )}
              </div>
              <form action={signOutAction} className="mt-1.5">
                <button
                  type="submit"
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-red-300 transition-colors hover:bg-red-500/15 hover:text-red-200"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sair da conta
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Sidebar fixa em desktop */}
      <aside className="hidden h-screen shrink-0 lg:sticky lg:top-0 lg:block">
        {sidebarContent(false)}
      </aside>

      {/* Drawer em mobile / tablet */}
      {mobileOpen && (
        <div className="animate-fade-in fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#101522]/60 backdrop-blur-[1px]"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 h-full shadow-2xl">{sidebarContent(true)}</div>
        </div>
      )}
    </>
  );
}
