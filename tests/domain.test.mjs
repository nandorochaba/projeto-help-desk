import assert from "node:assert/strict";
import test from "node:test";
import {
  buildDailySparkline,
  calculateDashboardMetrics,
  calculatePeriodTrend,
  formatDurationHours,
} from "../lib/metrics.ts";
import {
  createEquipmentSchema,
  createTicketSchema,
  loginSchema,
} from "../lib/validation/schemas.ts";

test("calculateDashboardMetrics calcula totais e tempo médio apenas de chamados resolvidos/fechados", () => {
  const result = calculateDashboardMetrics([
    {
      status: "aberto",
      priority: "critica",
      created_at: "2026-12-10T10:00:00Z",
      resolved_at: null,
    },
    {
      status: "em_andamento",
      priority: "alta",
      created_at: "2026-12-10T10:00:00Z",
      resolved_at: null,
    },
    {
      status: "resolvido",
      priority: "media",
      created_at: "2026-12-10T10:00:00Z",
      resolved_at: "2026-12-10T12:00:00Z", // 2h
    },
    {
      status: "fechado",
      priority: "baixa",
      created_at: "2026-12-10T10:00:00Z",
      resolved_at: "2026-12-10T16:00:00Z", // 6h
    },
  ]);

  assert.equal(result.totalTickets, 4);
  assert.equal(result.openTickets, 1);
  assert.equal(result.activeTickets, 2);
  assert.equal(result.resolvedCount, 2);
  assert.equal(result.resolvedSampleSize, 2);
  assert.equal(result.averageResolutionHours, 4);
  assert.equal(result.byPriority.critica, 1);
  assert.equal(result.byStatus.fechado, 1);
});

test("formatDurationHours formata horas, minutos e ausência de amostra", () => {
  assert.equal(formatDurationHours(null), "Sem amostra");
  assert.equal(formatDurationHours(0.5), "30 min");
  assert.equal(formatDurationHours(2), "2h");
  assert.equal(formatDurationHours(3.5), "3h 30min");
});

test("schemas Zod validam entradas de login, chamado e equipamento", () => {
  assert.equal(loginSchema.safeParse({ email: "invalido", password: "123" }).success, false);
  assert.equal(
    loginSchema.safeParse({ email: "demo@smartdesk.app", password: "Demo@SmartDesk2026" }).success,
    true
  );

  assert.equal(
    createTicketSchema.safeParse({
      title: "Oi",
      description: "Curto",
      category: "rede",
      priority: "alta",
    }).success,
    false
  );

  const validTicket = createTicketSchema.safeParse({
    title: "VPN fora do ar no financeiro",
    description: "Erro de autenticação ao conectar externamente desde 09h.",
    category: "rede",
    priority: "critica",
    assignee_id: "",
    equipment_id: "",
  });
  assert.equal(validTicket.success, true);

  const validEquip = createEquipmentSchema.safeParse({
    asset_tag: "pat-2050",
    name: "Notebook Financeiro",
    type: "notebook",
    brand: "Dell",
    model: "Latitude 5440",
    department: "Financeiro",
    status: "ativo",
  });
  assert.equal(validEquip.success, true);
  if (validEquip.success) {
    assert.equal(validEquip.data.asset_tag, "PAT-2050");
  }
});

test("calculatePeriodTrend omite tendência quando não há base real no período anterior", () => {
  assert.equal(calculatePeriodTrend(15, 0), null);
  assert.equal(calculatePeriodTrend(15, null), null);
  assert.equal(calculatePeriodTrend(null, 10), null);
  assert.equal(calculatePeriodTrend(12, 10), 20);
  assert.equal(calculatePeriodTrend(8, 10), -20);
  assert.equal(calculatePeriodTrend(10, 10), 0);
});

test("buildDailySparkline agrupa datas reais em 7 pontos cronológicos sem inventar valores", () => {
  const refNow = new Date("2026-12-15T12:00:00Z");
  const series = buildDailySparkline(
    [
      "2026-12-09T10:00:00Z", // dentro da janela de 7 dias
      "2026-12-15T10:00:00Z", // último bucket
      "2026-12-15T11:00:00Z", // último bucket
      "2026-11-01T10:00:00Z", // fora da janela -> ignorado
      null,
    ],
    7,
    refNow
  );

  assert.equal(series.length, 7);
  assert.equal(
    series.reduce((acc, n) => acc + n, 0),
    3
  );
  assert.equal(series[6], 2);
});
