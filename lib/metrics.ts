import {
  TICKET_PRIORITIES,
  TICKET_STATUSES,
  type TicketPriority,
  type TicketStatus,
} from "../types/domain";

export const DASHBOARD_PERIODS = ["all", "7d", "30d", "90d"] as const;
export type DashboardPeriod = (typeof DASHBOARD_PERIODS)[number];

export const DASHBOARD_PERIOD_LABELS: Record<DashboardPeriod, string> = {
  all: "Todos os períodos",
  "7d": "Últimos 7 dias",
  "30d": "Últimos 30 dias",
  "90d": "Últimos 90 dias",
};

export interface MetricTicketInput {
  status: TicketStatus;
  priority: TicketPriority;
  created_at: string;
  resolved_at: string | null;
}

export interface DashboardMetrics {
  totalTickets: number;
  openTickets: number;
  activeTickets: number;
  resolvedCount: number;
  byStatus: Record<TicketStatus, number>;
  byPriority: Record<TicketPriority, number>;
  averageResolutionHours: number | null;
  resolvedSampleSize: number;
}

/**
 * Regra de cálculo do tempo médio de resolução (MTTR):
 * Considera exclusivamente chamados com status 'resolvido' ou 'fechado' que possuam
 * `resolved_at` preenchido e posterior ou igual a `created_at`.
 * O resultado é a média aritmética em horas da diferença `(resolved_at - created_at)`.
 */
export function calculateDashboardMetrics(tickets: MetricTicketInput[]): DashboardMetrics {
  const byStatus: Record<TicketStatus, number> = {
    aberto: 0,
    em_andamento: 0,
    aguardando: 0,
    resolvido: 0,
    fechado: 0,
  };

  const byPriority: Record<TicketPriority, number> = {
    baixa: 0,
    media: 0,
    alta: 0,
    critica: 0,
  };

  let totalResolutionMs = 0;
  let resolvedSampleSize = 0;

  for (const ticket of tickets) {
    if (TICKET_STATUSES.includes(ticket.status)) {
      byStatus[ticket.status] += 1;
    }
    if (TICKET_PRIORITIES.includes(ticket.priority)) {
      byPriority[ticket.priority] += 1;
    }

    if (
      (ticket.status === "resolvido" || ticket.status === "fechado") &&
      ticket.resolved_at
    ) {
      const createdMs = Date.parse(ticket.created_at);
      const resolvedMs = Date.parse(ticket.resolved_at);
      if (Number.isFinite(createdMs) && Number.isFinite(resolvedMs) && resolvedMs >= createdMs) {
        totalResolutionMs += resolvedMs - createdMs;
        resolvedSampleSize += 1;
      }
    }
  }

  const averageResolutionHours =
    resolvedSampleSize > 0
      ? Math.round((totalResolutionMs / resolvedSampleSize / 3_600_000) * 100) / 100
      : null;

  return {
    totalTickets: tickets.length,
    openTickets: byStatus.aberto,
    activeTickets: byStatus.aberto + byStatus.em_andamento + byStatus.aguardando,
    resolvedCount: byStatus.resolvido + byStatus.fechado,
    byStatus,
    byPriority,
    averageResolutionHours,
    resolvedSampleSize,
  };
}

/**
 * Calcula variação percentual entre período atual e período anterior.
 * Retorna null quando não há base histórica real no período anterior (evita números inventados).
 */
export function calculatePeriodTrend(
  current: number | null,
  previous: number | null
): number | null {
  if (current === null || previous === null || previous <= 0) {
    return null;
  }
  return Math.round(((current - previous) / previous) * 100);
}

/**
 * Agrupa datas reais em 7 pontos cronológicos para os mini gráficos de tendência (sparklines).
 * Retorna array de 7 valores inteiros derivados exclusivamente das datas fornecidas.
 */
export function buildDailySparkline(
  timestamps: Array<string | null | undefined>,
  windowDays = 7,
  referenceNow: Date = new Date()
): number[] {
  const buckets = 7;
  const spanDays = Math.max(7, windowDays);
  const endMs = referenceNow.getTime();
  const startMs = endMs - spanDays * 86_400_000;
  const bucketMs = (endMs - startMs) / buckets;
  const counts = new Array<number>(buckets).fill(0);

  for (const iso of timestamps) {
    if (!iso) continue;
    const ms = Date.parse(iso);
    if (!Number.isFinite(ms) || ms < startMs || ms > endMs) continue;
    const index = Math.min(buckets - 1, Math.max(0, Math.floor((ms - startMs) / bucketMs)));
    counts[index] += 1;
  }

  return counts;
}

export function formatDurationHours(hours: number | null): string {
  if (hours === null || !Number.isFinite(hours)) {
    return "Sem amostra";
  }
  const totalMinutes = Math.round(hours * 60);
  if (totalMinutes < 60) {
    return `${totalMinutes} min`;
  }
  const wholeHours = Math.floor(totalMinutes / 60);
  const remMinutes = totalMinutes % 60;
  if (remMinutes === 0) {
    return `${wholeHours}h`;
  }
  return `${wholeHours}h ${String(remMinutes).padStart(2, "0")}min`;
}

export function formatDateTimeBR(iso: string | null | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "America/Sao_Paulo",
  })
    .format(d)
    .replace(", ", " · ");
}

export function formatTimeBR(iso: string | null | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "America/Sao_Paulo",
  }).format(d);
}

export function formatDateBR(iso: string | null | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeZone: "America/Sao_Paulo",
  }).format(d);
}
