import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  HardDrive,
  Plus,
  Ticket,
} from "lucide-react";
import { TicketPriorityBadge, TicketStatusBadge } from "@/components/ui/Badges";
import { getDashboardData } from "@/lib/data/queries";
import { formatDateTimeBR, formatDurationHours } from "@/lib/metrics";
import {
  TICKET_PRIORITY_LABELS,
  TICKET_STATUSES,
  TICKET_STATUS_LABELS,
  type TicketPriority,
  type TicketStatus,
} from "@/types/domain";

export const dynamic = "force-dynamic";

const STATUS_BAR_COLORS: Record<TicketStatus, string> = {
  aberto: "bg-sky-500",
  em_andamento: "bg-amber-500",
  aguardando: "bg-violet-500",
  resolvido: "bg-emerald-500",
  fechado: "bg-slate-400",
};

const PRIORITY_BAR_COLORS: Record<TicketPriority, string> = {
  critica: "bg-red-500",
  alta: "bg-orange-500",
  media: "bg-blue-500",
  baixa: "bg-slate-400",
};

export default async function DashboardPage() {
  const { metrics, recentTickets, equipmentSummary } = await getDashboardData();
  const maxStatusCount = Math.max(1, ...Object.values(metrics.byStatus));
  const maxPriorityCount = Math.max(1, ...Object.values(metrics.byPriority));

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Visão operacional
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Indicadores calculados em tempo real a partir dos registros do PostgreSQL.
          </p>
        </div>

        <Link
          href="/chamados?novo=1"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          Abrir chamado
        </Link>
      </div>

      {/* KPIs principais */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Indicadores principais">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-sm font-medium">Chamados abertos</span>
            <AlertCircle className="h-4 w-4 text-sky-600" />
          </div>
          <p className="mt-3 font-mono text-3xl font-semibold text-slate-900 tabular-nums">
            {metrics.openTickets}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {metrics.activeTickets} em fila ativa (abertos, andamento e aguardando)
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-sm font-medium">Total de chamados</span>
            <Ticket className="h-4 w-4 text-blue-600" />
          </div>
          <p className="mt-3 font-mono text-3xl font-semibold text-slate-900 tabular-nums">
            {metrics.totalTickets}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {metrics.byPriority.critica} críticos · {metrics.byPriority.alta} alta prioridade
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-sm font-medium">Tempo médio de resolução</span>
            <Clock className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-3 font-mono text-3xl font-semibold text-slate-900 tabular-nums">
            {formatDurationHours(metrics.averageResolutionHours)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Média de {metrics.resolvedSampleSize} chamados resolvidos/fechados
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-sm font-medium">Equipamentos cadastrados</span>
            <HardDrive className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-3 font-mono text-3xl font-semibold text-slate-900 tabular-nums">
            {equipmentSummary.total}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {equipmentSummary.active} ativos · {equipmentSummary.maintenance} em manutenção
          </p>
        </div>
      </section>

      {/* Distribuições por Status e Prioridade */}
      <section className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Chamados por status</h2>
            <span className="text-xs text-slate-500">Total: {metrics.totalTickets}</span>
          </div>

          <div className="mt-5 space-y-3.5">
            {TICKET_STATUSES.map((status) => {
              const count = metrics.byStatus[status];
              const pct = Math.round((count / maxStatusCount) * 100);
              return (
                <div key={status}>
                  <div className="mb-1.5 flex items-center justify-between text-sm">
                    <Link
                      href={`/chamados?status=${status}`}
                      className="font-medium text-slate-700 hover:text-blue-600"
                    >
                      {TICKET_STATUS_LABELS[status]}
                    </Link>
                    <span className="font-mono text-xs font-medium text-slate-600 tabular-nums">
                      {count}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${STATUS_BAR_COLORS[status]}`}
                      style={{ width: `${count === 0 ? 0 : Math.max(6, pct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Chamados por prioridade</h2>
            <span className="text-xs text-slate-500">
              Resolvidos: {metrics.resolvedCount}
            </span>
          </div>

          <div className="mt-5 space-y-3.5">
            {(["critica", "alta", "media", "baixa"] as const satisfies readonly TicketPriority[]).map(
              (priority) => {
                const count = metrics.byPriority[priority];
                const pct = Math.round((count / maxPriorityCount) * 100);
                return (
                  <div key={priority}>
                    <div className="mb-1.5 flex items-center justify-between text-sm">
                      <Link
                        href={`/chamados?prioridade=${priority}`}
                        className="font-medium text-slate-700 hover:text-blue-600"
                      >
                        {TICKET_PRIORITY_LABELS[priority]}
                      </Link>
                      <span className="font-mono text-xs font-medium text-slate-600 tabular-nums">
                        {count}
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full ${PRIORITY_BAR_COLORS[priority]}`}
                        style={{ width: `${count === 0 ? 0 : Math.max(6, pct)}%` }}
                      />
                    </div>
                  </div>
                );
              }
            )}
          </div>

          <div className="mt-5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600">
            <span className="font-medium text-slate-800">Regra do tempo médio:</span> média
            aritmética de <code className="font-mono">resolved_at - created_at</code> apenas para
            chamados com status <em>Resolvido</em> ou <em>Fechado</em>.
          </div>
        </div>
      </section>

      {/* Chamados recentes */}
      <section className="rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Chamados recentes</h2>
            <p className="text-xs text-slate-500">Últimos registros abertos na central</p>
          </div>
          <Link
            href="/chamados"
            className="text-sm font-medium text-blue-600 hover:text-blue-700"
          >
            Ver todos
          </Link>
        </div>

        {recentTickets.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
            <CheckCircle2 className="h-8 w-8 text-slate-300" />
            <p className="mt-2 text-sm font-medium text-slate-700">Nenhum chamado registrado</p>
            <p className="mt-1 text-xs text-slate-500">
              Abra o primeiro chamado para começar a acompanhar a fila.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                  <th className="px-5 py-3">Código</th>
                  <th className="px-5 py-3">Título</th>
                  <th className="px-5 py-3">Prioridade</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Responsável</th>
                  <th className="px-5 py-3">Abertura</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentTickets.map((ticket) => (
                  <tr key={ticket.id} className="hover:bg-slate-50/80">
                    <td className="whitespace-nowrap px-5 py-3.5 font-mono text-xs font-semibold text-slate-700">
                      <Link href={`/chamados/${ticket.id}`} className="hover:text-blue-600">
                        {ticket.code}
                      </Link>
                    </td>
                    <td className="max-w-xs truncate px-5 py-3.5 font-medium text-slate-900">
                      <Link href={`/chamados/${ticket.id}`} className="hover:text-blue-600">
                        {ticket.title}
                      </Link>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5">
                      <TicketPriorityBadge priority={ticket.priority} />
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5">
                      <TicketStatusBadge status={ticket.status} />
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-slate-600">
                      {ticket.assignee?.full_name ?? "Não atribuído"}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 font-mono text-xs text-slate-500 tabular-nums">
                      {formatDateTimeBR(ticket.created_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
