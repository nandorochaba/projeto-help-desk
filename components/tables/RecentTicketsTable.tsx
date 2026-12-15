"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ArrowUpDown,
  CheckCircle2,
  Clock,
  ExternalLink,
  MoreVertical,
} from "lucide-react";
import { changeTicketStatusAction } from "@/app/actions/tickets";
import {
  PriorityDot,
  TicketPriorityBadge,
  TicketStatusBadge,
} from "@/components/ui/Badges";
import { useToast } from "@/components/ui/ToastProvider";
import { formatDateTimeBR } from "@/lib/metrics";
import {
  TICKET_STATUS_LABELS,
  type TicketPriority,
  type TicketStatus,
  type TicketSummary,
} from "@/types/domain";

interface RecentTicketsTableProps {
  tickets: TicketSummary[];
}

type SortField = "code" | "priority" | "status" | "updated_at";

const PRIORITY_WEIGHT: Record<TicketPriority, number> = {
  critica: 4,
  alta: 3,
  media: 2,
  baixa: 1,
};

const STATUS_WEIGHT: Record<TicketStatus, number> = {
  aberto: 1,
  em_andamento: 2,
  aguardando: 3,
  resolvido: 4,
  fechado: 5,
};

const QUICK_STATUS_OPTIONS: TicketStatus[] = [
  "aberto",
  "em_andamento",
  "aguardando",
  "resolvido",
  "fechado",
];

export function RecentTicketsTable({ tickets }: RecentTicketsTableProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const [sortField, setSortField] = useState<SortField>("updated_at");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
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

  function toggleSort(field: SortField) {
    if (sortField === field) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir("desc");
    }
  }

  const sortedTickets = useMemo(() => {
    const list = [...tickets];
    list.sort((a, b) => {
      let cmp = 0;
      if (sortField === "code") {
        cmp = a.ticket_number - b.ticket_number;
      } else if (sortField === "priority") {
        cmp = PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority];
      } else if (sortField === "status") {
        cmp = STATUS_WEIGHT[a.status] - STATUS_WEIGHT[b.status];
      } else {
        cmp = Date.parse(a.updated_at) - Date.parse(b.updated_at);
      }
      return sortDir === "asc" ? cmp : -cmp;
    });
    return list;
  }, [tickets, sortField, sortDir]);

  function handleQuickStatus(ticketId: string, status: TicketStatus) {
    setOpenMenuId(null);
    startTransition(async () => {
      const res = await changeTicketStatusAction(ticketId, status);
      if (!res.ok) {
        showToast(res.error ?? "Erro ao alterar status.", "error");
        return;
      }
      showToast(res.message ?? "Status atualizado.", "success");
      router.refresh();
    });
  }

  return (
    <section ref={tableRef} className="saas-card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E5EAF1] bg-[#F8FAFC] text-[#334155]">
            <Clock className="h-[18px] w-[18px]" />
          </div>
          <div>
            <h2 className="text-[15.5px] font-semibold text-[#111827]">
              Chamados Recentes
            </h2>
            <p className="text-[12px] text-[#64748B]">Últimas atualizações no sistema</p>
          </div>
        </div>

        <Link
          href="/chamados"
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#111827] px-3.5 py-2 text-[13px] font-medium text-white transition-colors hover:bg-[#1E293B]"
        >
          Ver todos
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {sortedTickets.length === 0 ? (
        <div className="flex flex-col items-center justify-center border-t border-[#E5EAF1] px-6 py-12 text-center">
          <CheckCircle2 className="h-8 w-8 text-[#CBD5E1]" />
          <p className="mt-2.5 text-sm font-medium text-[#334155]">
            Nenhum chamado encontrado no período
          </p>
          <p className="mt-1 text-xs text-[#64748B]">
            Use o botão &ldquo;Abrir chamado&rdquo; para registrar um novo atendimento.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left">
            <thead>
              <tr className="border-y border-[#E5EAF1] bg-[#F8FAFC] text-[12px] font-semibold text-[#64748B]">
                <th className="w-10 py-3 pl-5 pr-2 sm:pl-6" aria-label="Indicador de prioridade" />
                <th className="px-3 py-3">
                  <button
                    type="button"
                    onClick={() => toggleSort("code")}
                    className="inline-flex items-center gap-1 hover:text-[#111827]"
                  >
                    Código
                    <ArrowUpDown className="h-3 w-3 opacity-60" />
                  </button>
                </th>
                <th className="px-3 py-3">Título</th>
                <th className="px-3 py-3">
                  <button
                    type="button"
                    onClick={() => toggleSort("priority")}
                    className="inline-flex items-center gap-1 hover:text-[#111827]"
                  >
                    Prioridade
                    <ArrowUpDown className="h-3 w-3 opacity-60" />
                  </button>
                </th>
                <th className="px-3 py-3">
                  <button
                    type="button"
                    onClick={() => toggleSort("status")}
                    className="inline-flex items-center gap-1 hover:text-[#111827]"
                  >
                    Status
                    <ArrowUpDown className="h-3 w-3 opacity-60" />
                  </button>
                </th>
                <th className="px-3 py-3">Responsável</th>
                <th className="px-3 py-3">
                  <button
                    type="button"
                    onClick={() => toggleSort("updated_at")}
                    className="inline-flex items-center gap-1 hover:text-[#111827]"
                  >
                    Atualização
                    <ArrowUpDown className="h-3 w-3 opacity-60" />
                  </button>
                </th>
                <th className="w-12 py-3 pl-2 pr-5 text-right sm:pr-6" aria-label="Ações" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9] text-[13.5px]">
              {sortedTickets.map((ticket, rowIndex) => {
                const menuOpen = openMenuId === ticket.id;
                const openUpward =
                  sortedTickets.length >= 3 && rowIndex >= sortedTickets.length - 2;
                return (
                  <tr
                    key={ticket.id}
                    className="group transition-colors hover:bg-[#F8FAFC]"
                  >
                    <td className="py-3.5 pl-5 pr-2 sm:pl-6">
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
                        className="block truncate font-medium text-[#1F2937] transition-colors hover:text-[#2563EB]"
                      >
                        {ticket.title}
                      </Link>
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
                    <td className="relative whitespace-nowrap py-3.5 pl-2 pr-5 text-right sm:pr-6">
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
                          className={`animate-scale-in absolute right-6 z-30 w-52 rounded-xl border border-[#E5EAF1] bg-white p-1.5 text-left shadow-xl ${
                            openUpward ? "bottom-11" : "top-11"
                          }`}
                        >
                          <Link
                            href={`/chamados/${ticket.id}`}
                            onClick={() => setOpenMenuId(null)}
                            className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-[#111827] hover:bg-[#F5F7FB]"
                          >
                            <ExternalLink className="h-3.5 w-3.5 text-[#2563EB]" />
                            Abrir detalhes do chamado
                          </Link>
                          <div className="my-1 border-t border-[#F1F5F9]" />
                          <p className="px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-wide text-[#94A3B8]">
                            Alterar status
                          </p>
                          {QUICK_STATUS_OPTIONS.filter((st) => st !== ticket.status).map(
                            (st) => (
                              <button
                                key={st}
                                type="button"
                                onClick={() => handleQuickStatus(ticket.id, st)}
                                className="flex w-full items-center rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#334155] transition-colors hover:bg-[#F5F7FB] hover:text-[#111827]"
                              >
                                {TICKET_STATUS_LABELS[st]}
                              </button>
                            )
                          )}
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
    </section>
  );
}
