"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ExternalLink,
  Filter,
  MoreVertical,
  Plus,
  Search,
  Ticket,
  X,
} from "lucide-react";
import { changeTicketStatusAction } from "@/app/actions/tickets";
import {
  PriorityDot,
  TicketCategoryBadge,
  TicketPriorityBadge,
  TicketStatusBadge,
} from "@/components/ui/Badges";
import { NewTicketModal } from "@/components/ui/NewTicketModal";
import { useToast } from "@/components/ui/ToastProvider";
import { formatDateTimeBR } from "@/lib/metrics";
import {
  TICKET_PRIORITIES,
  TICKET_PRIORITY_LABELS,
  TICKET_STATUSES,
  TICKET_STATUS_LABELS,
  type EquipmentItem,
  type Profile,
  type TicketPriority,
  type TicketStatus,
  type TicketSummary,
} from "@/types/domain";

interface TicketsWorkspaceProps {
  tickets: TicketSummary[];
  profiles: Profile[];
  equipment: EquipmentItem[];
  initialFilters: {
    status: string;
    priority: string;
    q: string;
  };
  openModalOnMount?: boolean;
}

export function TicketsWorkspace({
  tickets,
  profiles,
  equipment,
  initialFilters,
  openModalOnMount = false,
}: TicketsWorkspaceProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const [isPending, startTransition] = useTransition();

  const [query, setQuery] = useState(initialFilters.q);
  const [status, setStatus] = useState(initialFilters.status);
  const [priority, setPriority] = useState(initialFilters.priority);
  const [modalOpen, setModalOpen] = useState(openModalOnMount);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const tableRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (tableRef.current && !tableRef.current.contains(e.target as Node)) {
        setOpenMenuId(null);
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpenMenuId(null);
    }
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleKey);
    };
  }, []);

  function applyFilters(next: { q?: string; status?: string; priority?: string }) {
    const nextQ = next.q !== undefined ? next.q : query;
    const nextStatus = next.status !== undefined ? next.status : status;
    const nextPriority = next.priority !== undefined ? next.priority : priority;

    const params = new URLSearchParams();
    if (nextQ.trim()) params.set("q", nextQ.trim());
    if (nextStatus && nextStatus !== "todos") params.set("status", nextStatus);
    if (nextPriority && nextPriority !== "todas") params.set("prioridade", nextPriority);

    const qs = params.toString();
    router.push(qs ? `/chamados?${qs}` : "/chamados");
  }

  function handleClearFilters() {
    setQuery("");
    setStatus("todos");
    setPriority("todas");
    router.push("/chamados");
  }

  function handleQuickStatus(ticketId: string, nextStatus: TicketStatus) {
    setOpenMenuId(null);
    startTransition(async () => {
      const res = await changeTicketStatusAction(ticketId, nextStatus);
      if (!res.ok) {
        showToast(res.error ?? "Erro ao alterar status.", "error");
        return;
      }
      showToast(res.message ?? "Status atualizado.", "success");
      router.refresh();
    });
  }

  const hasActiveFilters =
    Boolean(initialFilters.q) ||
    initialFilters.status !== "todos" ||
    initialFilters.priority !== "todas";

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-[26px] font-bold tracking-tight text-[#111827] sm:text-[28px]">
            Chamados
          </h1>
          <p className="mt-1 text-[13.5px] text-[#64748B]">
            {tickets.length}{" "}
            {tickets.length === 1 ? "registro encontrado" : "registros encontrados"} na central de
            suporte.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-4 text-[13.5px] font-medium text-white shadow-[0_4px_12px_-3px_rgba(37,99,235,0.45)] transition-colors hover:bg-[#1D4ED8]"
        >
          <Plus className="h-4 w-4" />
          Abrir chamado
        </button>
      </div>

      {/* Barra de busca e filtros */}
      <div className="saas-card p-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            applyFilters({});
          }}
          className="grid gap-3 md:grid-cols-12"
        >
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar por título ou código (ex.: HD-1001)..."
              aria-label="Buscar chamados"
              className="h-10 w-full rounded-lg border border-[#D8E0EB] bg-white pl-10 pr-3 text-[13.5px] text-[#111827] placeholder:text-[#94A3B8] transition-colors focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                applyFilters({ status: e.target.value });
              }}
              aria-label="Filtrar por status"
              className="h-10 w-full rounded-lg border border-[#D8E0EB] bg-white px-3 text-[13.5px] text-[#334155] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
            >
              <option value="todos">Status: Todos</option>
              {TICKET_STATUSES.map((st: TicketStatus) => (
                <option key={st} value={st}>
                  {TICKET_STATUS_LABELS[st]}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={priority}
              onChange={(e) => {
                setPriority(e.target.value);
                applyFilters({ priority: e.target.value });
              }}
              aria-label="Filtrar por prioridade"
              className="h-10 w-full rounded-lg border border-[#D8E0EB] bg-white px-3 text-[13.5px] text-[#334155] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
            >
              <option value="todas">Prioridade: Todas</option>
              {TICKET_PRIORITIES.map((pr: TicketPriority) => (
                <option key={pr} value={pr}>
                  {TICKET_PRIORITY_LABELS[pr]}
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-2 md:col-span-2">
            <button
              type="submit"
              className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#111827] px-3 text-[13px] font-medium text-white transition-colors hover:bg-[#1E293B]"
            >
              <Filter className="h-3.5 w-3.5" />
              Filtrar
            </button>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="inline-flex h-10 items-center justify-center rounded-lg border border-[#D8E0EB] bg-white px-2.5 text-xs font-medium text-[#475569] transition-colors hover:bg-[#F5F7FB]"
                title="Limpar filtros"
                aria-label="Limpar filtros"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Tabela de chamados */}
      <div ref={tableRef} className="saas-card overflow-hidden">
        {tickets.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F5F7FB] text-[#94A3B8]">
              <Ticket className="h-6 w-6" />
            </div>
            <p className="mt-3 text-sm font-semibold text-[#111827]">
              Nenhum chamado corresponde aos filtros aplicados
            </p>
            <p className="mt-1 text-xs text-[#64748B]">
              Ajuste os critérios de busca ou registre um novo chamado de suporte.
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="mt-4 rounded-lg border border-[#D8E0EB] bg-white px-3.5 py-2 text-xs font-medium text-[#334155] hover:bg-[#F5F7FB]"
              >
                Limpar filtros
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#E5EAF1] bg-[#F8FAFC] text-[12px] font-semibold text-[#64748B]">
                  <th className="w-10 py-3 pl-5 pr-2" aria-label="Prioridade" />
                  <th className="px-3 py-3">Código</th>
                  <th className="px-3 py-3">Título e solicitante</th>
                  <th className="px-3 py-3">Categoria</th>
                  <th className="px-3 py-3">Prioridade</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-3 py-3">Responsável</th>
                  <th className="px-3 py-3">Atualização</th>
                  <th className="w-12 py-3 pl-2 pr-5 text-right" aria-label="Ações" />
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9] text-[13.5px]">
                {tickets.map((ticket, rowIndex) => {
                  const menuOpen = openMenuId === ticket.id;
                  const openUpward = tickets.length >= 3 && rowIndex >= tickets.length - 2;

                  return (
                    <tr
                      key={ticket.id}
                      className="group transition-colors hover:bg-[#F8FAFC]"
                    >
                      <td className="py-3.5 pl-5 pr-2">
                        <PriorityDot priority={ticket.priority} />
                      </td>
                      <td className="whitespace-nowrap px-3 py-3.5">
                        <Link
                          href={`/chamados/${ticket.id}`}
                          className="font-mono text-[13px] font-semibold text-[#111827] transition-colors group-hover:text-[#2563EB]"
                        >
                          {ticket.code}
                        </Link>
                      </td>
                      <td className="max-w-[300px] px-3 py-3.5">
                        <Link
                          href={`/chamados/${ticket.id}`}
                          title={ticket.title}
                          className="block truncate font-medium text-[#111827] transition-colors hover:text-[#2563EB]"
                        >
                          {ticket.title}
                        </Link>
                        <p className="mt-0.5 truncate text-[12px] text-[#64748B]">
                          {ticket.requester?.full_name ?? "—"}
                          {ticket.equipment ? ` · ${ticket.equipment.asset_tag}` : ""}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-3 py-3.5">
                        <TicketCategoryBadge category={ticket.category} />
                      </td>
                      <td className="whitespace-nowrap px-3 py-3.5">
                        <TicketPriorityBadge priority={ticket.priority} />
                      </td>
                      <td className="whitespace-nowrap px-3 py-3.5">
                        <TicketStatusBadge status={ticket.status} />
                      </td>
                      <td className="whitespace-nowrap px-3 py-3.5 text-[#475569]">
                        {ticket.assignee?.full_name ?? (
                          <span className="text-[#94A3B8]">Não atribuído</span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3.5 font-mono text-[12.5px] text-[#475569] tabular-nums">
                        {formatDateTimeBR(ticket.updated_at)}
                      </td>
                      <td className="relative whitespace-nowrap py-3.5 pl-2 pr-5 text-right">
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => setOpenMenuId(menuOpen ? null : ticket.id)}
                          aria-label={`Ações para ${ticket.code}`}
                          aria-expanded={menuOpen}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#64748B] transition-colors hover:bg-[#EFF6FF] hover:text-[#111827] disabled:opacity-50"
                        >
                          <MoreVertical className="h-4 w-4" />
                        </button>

                        {menuOpen && (
                          <div
                            className={`animate-scale-in absolute right-5 z-30 w-52 rounded-xl border border-[#E5EAF1] bg-white p-1.5 text-left shadow-xl ${
                              openUpward ? "bottom-11" : "top-11"
                            }`}
                          >
                            <Link
                              href={`/chamados/${ticket.id}`}
                              onClick={() => setOpenMenuId(null)}
                              className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-[#111827] hover:bg-[#F5F7FB]"
                            >
                              <ExternalLink className="h-3.5 w-3.5 text-[#2563EB]" />
                              Abrir detalhes
                            </Link>
                            <div className="my-1 border-t border-[#F1F5F9]" />
                            <p className="px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-wide text-[#94A3B8]">
                              Alterar status
                            </p>
                            {TICKET_STATUSES.filter((st) => st !== ticket.status).map((st) => (
                              <button
                                key={st}
                                type="button"
                                onClick={() => handleQuickStatus(ticket.id, st)}
                                className="flex w-full items-center rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#334155] transition-colors hover:bg-[#F5F7FB] hover:text-[#111827]"
                              >
                                {TICKET_STATUS_LABELS[st]}
                              </button>
                            ))}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <NewTicketModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        profiles={profiles}
        equipment={equipment}
      />
    </div>
  );
}
