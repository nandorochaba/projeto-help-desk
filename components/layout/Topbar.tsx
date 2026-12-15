"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bell,
  ChevronDown,
  HardDrive,
  Loader2,
  LogOut,
  Menu,
  Search,
  Ticket,
  User,
  X,
} from "lucide-react";
import { signOutAction } from "@/app/actions/auth";
import {
  EquipmentStatusBadge,
  TicketPriorityBadge,
  TicketStatusBadge,
} from "@/components/ui/Badges";
import type { GlobalSearchResults, ShellNotificationItem } from "@/lib/data/queries";
import { formatDateTimeBR } from "@/lib/metrics";
import { ROLE_LABELS, type Profile } from "@/types/domain";

interface TopbarProps {
  profile: Profile | null;
  openAlertCount: number;
  notifications: ShellNotificationItem[];
  onOpenMobileMenu: () => void;
}

export function Topbar({
  profile,
  openAlertCount,
  notifications,
  onOpenMobileMenu,
}: TopbarProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState<GlobalSearchResults | null>(null);

  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      const target = e.target as Node;
      if (searchRef.current && !searchRef.current.contains(target)) setSearchOpen(false);
      if (notifRef.current && !notifRef.current.contains(target)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(target)) setProfileOpen(false);
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setSearchOpen(false);
        setNotifOpen(false);
        setProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleKey);
    };
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}`, {
          signal: controller.signal,
        });
        if (res.ok) {
          const data = (await res.json()) as GlobalSearchResults;
          setResults(data);
        }
      } catch {
        // Ignora abort durante digitação
      } finally {
        setSearching(false);
      }
    }, 220);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    setSearchOpen(false);
    router.push(`/chamados?q=${encodeURIComponent(trimmed)}`);
  }

  const initials = (profile?.full_name || "SH")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");

  const hasAnyResults = Boolean(
    results &&
      (results.tickets.length > 0 ||
        results.equipment.length > 0 ||
        results.profiles.length > 0)
  );

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-[#E5EAF1] bg-white px-4 sm:px-6 lg:px-8">
      {/* Esquerda: menu mobile + busca global */}
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E5EAF1] text-[#475569] transition-colors hover:bg-[#F5F7FB] lg:hidden"
          aria-label="Abrir menu lateral"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div ref={searchRef} className="relative w-full max-w-md">
          <form onSubmit={handleSearchSubmit}>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
            <input
              type="search"
              value={query}
              onFocus={() => setSearchOpen(true)}
              onChange={(e) => {
                const nextValue = e.target.value;
                setQuery(nextValue);
                setSearchOpen(true);
                if (nextValue.trim().length < 2) {
                  setResults(null);
                  setSearching(false);
                }
              }}
              placeholder="Buscar por ticket, usuário ou equipamento..."
              aria-label="Pesquisa global"
              className="h-10 w-full rounded-lg border border-transparent bg-[#F1F5F9] pl-10 pr-9 text-[13.5px] text-[#111827] placeholder:text-[#64748B] transition-all focus:border-[#2563EB]/40 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setResults(null);
                }}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[#94A3B8] hover:text-[#475569]"
                aria-label="Limpar busca"
              >
                {searching ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <X className="h-3.5 w-3.5" />
                )}
              </button>
            )}
          </form>

          {searchOpen && query.trim().length >= 2 && (
            <div className="animate-scale-in absolute left-0 right-0 top-full z-40 mt-2 max-h-[70vh] overflow-y-auto rounded-xl border border-[#E5EAF1] bg-white p-2 shadow-xl">
              {searching && !results ? (
                <div className="flex items-center justify-center gap-2 py-6 text-xs text-[#64748B]">
                  <Loader2 className="h-4 w-4 animate-spin text-[#2563EB]" />
                  Pesquisando registros...
                </div>
              ) : !hasAnyResults ? (
                <div className="px-3 py-6 text-center text-xs text-[#64748B]">
                  Nenhum resultado encontrado para &ldquo;{query.trim()}&rdquo;.
                </div>
              ) : (
                <div className="space-y-3 p-1">
                  {results && results.tickets.length > 0 && (
                    <div>
                      <p className="px-2 pb-1 text-[11px] font-semibold text-[#64748B]">
                        Chamados
                      </p>
                      <div className="space-y-0.5">
                        {results.tickets.map((t) => (
                          <Link
                            key={t.id}
                            href={`/chamados/${t.id}`}
                            onClick={() => setSearchOpen(false)}
                            className="flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-xs transition-colors hover:bg-[#F5F7FB]"
                          >
                            <div className="flex min-w-0 items-center gap-2">
                              <Ticket className="h-3.5 w-3.5 shrink-0 text-[#2563EB]" />
                              <span className="font-mono font-semibold text-[#111827]">
                                {t.code}
                              </span>
                              <span className="truncate text-[#334155]">{t.title}</span>
                            </div>
                            <div className="flex shrink-0 items-center gap-1.5">
                              <TicketPriorityBadge priority={t.priority} />
                              <TicketStatusBadge status={t.status} />
                            </div>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  {results && results.equipment.length > 0 && (
                    <div>
                      <p className="px-2 pb-1 text-[11px] font-semibold text-[#64748B]">
                        Equipamentos
                      </p>
                      <div className="space-y-0.5">
                        {results.equipment.map((eq) => (
                          <Link
                            key={eq.id}
                            href={`/inventario?q=${encodeURIComponent(eq.asset_tag)}`}
                            onClick={() => setSearchOpen(false)}
                            className="flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-xs transition-colors hover:bg-[#F5F7FB]"
                          >
                            <div className="flex min-w-0 items-center gap-2">
                              <HardDrive className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                              <span className="font-mono font-semibold text-[#111827]">
                                {eq.asset_tag}
                              </span>
                              <span className="truncate text-[#334155]">{eq.name}</span>
                            </div>
                            <EquipmentStatusBadge status={eq.status} />
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  {results && results.profiles.length > 0 && (
                    <div>
                      <p className="px-2 pb-1 text-[11px] font-semibold text-[#64748B]">
                        Usuários
                      </p>
                      <div className="space-y-0.5">
                        {results.profiles.map((p) => (
                          <Link
                            key={p.id}
                            href={`/inventario?q=${encodeURIComponent(p.full_name)}`}
                            onClick={() => setSearchOpen(false)}
                            className="flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-xs transition-colors hover:bg-[#F5F7FB]"
                          >
                            <div className="flex min-w-0 items-center gap-2">
                              <User className="h-3.5 w-3.5 shrink-0 text-[#64748B]" />
                              <span className="truncate font-medium text-[#111827]">
                                {p.full_name}
                              </span>
                            </div>
                            <span className="shrink-0 text-[11px] text-[#64748B]">
                              {p.department}
                            </span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Direita: notificações + menu da conta */}
      <div className="flex items-center gap-2 sm:gap-3">
        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setNotifOpen((prev) => !prev);
              setProfileOpen(false);
            }}
            aria-label="Atividades e alertas recentes"
            aria-expanded={notifOpen}
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#475569] transition-colors hover:bg-[#F5F7FB] hover:text-[#111827]"
          >
            <Bell className="h-5 w-5" />
            {openAlertCount > 0 && (
              <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#EF4444] px-1 text-[10px] font-semibold text-white tabular-nums">
                {openAlertCount > 99 ? "99+" : openAlertCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="animate-scale-in absolute right-0 top-full z-40 mt-2 w-80 rounded-xl border border-[#E5EAF1] bg-white shadow-xl sm:w-96">
              <div className="flex items-center justify-between border-b border-[#E5EAF1] px-4 py-3">
                <div>
                  <p className="text-sm font-semibold text-[#111827]">Atividades recentes</p>
                  <p className="text-[11px] text-[#64748B]">
                    {openAlertCount} chamados em fila ativa
                  </p>
                </div>
                <Link
                  href="/chamados"
                  onClick={() => setNotifOpen(false)}
                  className="text-xs font-medium text-[#2563EB] hover:underline"
                >
                  Ver chamados
                </Link>
              </div>

              <div className="max-h-80 divide-y divide-[#F1F5F9] overflow-y-auto">
                {notifications.length === 0 ? (
                  <p className="px-4 py-6 text-center text-xs text-[#64748B]">
                    Nenhuma atualização registrada recentemente.
                  </p>
                ) : (
                  notifications.map((item) => (
                    <Link
                      key={item.id}
                      href={`/chamados/${item.ticket_id}`}
                      onClick={() => setNotifOpen(false)}
                      className="block px-4 py-3 transition-colors hover:bg-[#F5F7FB]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-semibold text-[#2563EB]">
                          {item.ticket_code}
                        </span>
                        <span className="font-mono text-[11px] text-[#64748B] tabular-nums">
                          {formatDateTimeBR(item.created_at)}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-xs font-medium text-[#111827]">
                        {item.ticket_title}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#64748B]">
                        {item.actor_name}: {item.details}
                      </p>
                    </Link>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <div className="h-6 w-px bg-[#E5EAF1]" aria-hidden="true" />

        <div ref={profileRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setProfileOpen((prev) => !prev);
              setNotifOpen(false);
            }}
            aria-expanded={profileOpen}
            className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 transition-colors hover:bg-[#F5F7FB]"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#334155] text-xs font-semibold text-white">
              {initials}
            </div>
            <span className="hidden max-w-[140px] truncate text-[13.5px] font-medium text-[#111827] sm:inline">
              {profile?.full_name ?? "Usuário"}
            </span>
            <ChevronDown
              className={`h-4 w-4 text-[#64748B] transition-transform ${
                profileOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {profileOpen && (
            <div className="animate-scale-in absolute right-0 top-full z-40 mt-2 w-60 rounded-xl border border-[#E5EAF1] bg-white p-2 shadow-xl">
              <div className="border-b border-[#E5EAF1] px-3 py-2.5">
                <p className="truncate text-sm font-semibold text-[#111827]">
                  {profile?.full_name ?? "Usuário"}
                </p>
                <p className="truncate text-xs text-[#64748B]">{profile?.email}</p>
                <span className="mt-1.5 inline-block rounded-md bg-[#F5F7FB] px-2 py-0.5 text-[11px] font-medium text-[#475569]">
                  {profile ? ROLE_LABELS[profile.role] : "Autenticado"}
                  {profile?.department ? ` · ${profile.department}` : ""}
                </span>
              </div>

              <div className="mt-1 space-y-0.5">
                <Link
                  href="/chamados"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-[#334155] hover:bg-[#F5F7FB]"
                >
                  <Ticket className="h-3.5 w-3.5 text-[#64748B]" />
                  Meus chamados
                </Link>
                <Link
                  href="/inventario"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-[#334155] hover:bg-[#F5F7FB]"
                >
                  <HardDrive className="h-3.5 w-3.5 text-[#64748B]" />
                  Inventário de TI
                </Link>
                <form action={signOutAction}>
                  <button
                    type="submit"
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-red-600 transition-colors hover:bg-red-50"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Sair da conta
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
