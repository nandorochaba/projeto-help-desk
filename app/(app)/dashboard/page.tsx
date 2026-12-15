import { PriorityBarChart } from "@/components/charts/PriorityBarChart";
import { StatusDonutChart } from "@/components/charts/StatusDonutChart";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { KpiCard } from "@/components/dashboard/KpiCard";
import { RecentTicketsTable } from "@/components/tables/RecentTicketsTable";
import { getDashboardData, listEquipment, listProfiles } from "@/lib/data/queries";
import {
  DASHBOARD_PERIODS,
  formatDurationHours,
  type DashboardPeriod,
} from "@/lib/metrics";

export const dynamic = "force-dynamic";

interface DashboardPageProps {
  searchParams: Promise<{ periodo?: string }>;
}

function parsePeriod(raw?: string): DashboardPeriod {
  if (raw && (DASHBOARD_PERIODS as readonly string[]).includes(raw)) {
    return raw as DashboardPeriod;
  }
  return "30d";
}

export default async function DashboardPage({ searchParams }: DashboardPageProps) {
  const params = await searchParams;
  const period = parsePeriod(params.periodo);

  const [dashboardData, profiles, equipment] = await Promise.all([
    getDashboardData(period),
    listProfiles(),
    listEquipment(),
  ]);

  const { metrics, trends, sparklines, recentTickets } = dashboardData;

  const resolutionRate =
    metrics.totalTickets > 0
      ? Math.round((metrics.resolvedCount / metrics.totalTickets) * 100)
      : 0;

  return (
    <div className="space-y-6">
      <DashboardHeader period={period} profiles={profiles} equipment={equipment} />

      {/* 4 Indicadores principais */}
      <section
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
        aria-label="Indicadores principais do Help Desk"
      >
        <KpiCard
          title="Total de Chamados"
          value={metrics.totalTickets}
          icon="ticket"
          accent="blue"
          sparkline={sparklines.total}
          trend={trends.total}
          helperText={`${metrics.byPriority.critica} críticos · ${metrics.byPriority.alta} alta prioridade`}
        />

        <KpiCard
          title="Resolvidos"
          value={metrics.resolvedCount}
          icon="check"
          accent="green"
          sparkline={sparklines.resolved}
          trend={trends.resolved}
          helperText={
            metrics.totalTickets > 0
              ? `Taxa de resolução: ${resolutionRate}% no período`
              : "Sem chamados resolvidos no período"
          }
        />

        <KpiCard
          title="Tempo Médio de Resolução"
          value={formatDurationHours(metrics.averageResolutionHours)}
          icon="clock"
          accent="orange"
          sparkline={sparklines.mttr}
          trend={trends.mttr}
          invertTrend
          helperText={
            metrics.resolvedSampleSize > 0
              ? `Média de ${metrics.resolvedSampleSize} chamados concluídos`
              : "Sem amostra concluída no período"
          }
        />

        <KpiCard
          title="Abertos"
          value={metrics.activeTickets}
          icon="alert"
          accent="purple"
          sparkline={sparklines.active}
          trend={trends.active}
          invertTrend
          helperText={`${metrics.byStatus.aberto} abertos · ${metrics.byStatus.em_andamento} em andamento · ${metrics.byStatus.aguardando} aguardando`}
        />
      </section>

      {/* Gráficos lado a lado */}
      <section
        className="grid gap-4 xl:grid-cols-2"
        aria-label="Distribuição de chamados"
      >
        <StatusDonutChart byStatus={metrics.byStatus} total={metrics.totalTickets} />
        <PriorityBarChart byPriority={metrics.byPriority} total={metrics.totalTickets} />
      </section>

      {/* Tabela de chamados recentes */}
      <RecentTicketsTable tickets={recentTickets} />
    </div>
  );
}
