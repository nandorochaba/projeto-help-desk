"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, BarChart3 } from "lucide-react";
import {
  TICKET_STATUSES,
  TICKET_STATUS_LABELS,
  type TicketStatus,
} from "@/types/domain";

interface StatusDonutChartProps {
  byStatus: Record<TicketStatus, number>;
  total: number;
}

const STATUS_COLORS: Record<TicketStatus, string> = {
  aberto: "#2563EB",
  em_andamento: "#F59E0B",
  aguardando: "#9333EA",
  resolvido: "#16A34A",
  fechado: "#94A3B8",
};

export function StatusDonutChart({ byStatus, total }: StatusDonutChartProps) {
  const [hovered, setHovered] = useState<TicketStatus | null>(null);

  const radius = 64;
  const strokeWidth = 24;
  const circumference = 2 * Math.PI * radius;

  const activeItems = TICKET_STATUSES.map((status) => ({
    status,
    count: byStatus[status],
    color: STATUS_COLORS[status],
  }));

  const nonZeroCount = activeItems.filter((item) => item.count > 0).length;
  const gapPx = nonZeroCount > 1 ? 2.5 : 0;

  const segments = activeItems.reduce<
    Array<{
      status: TicketStatus;
      count: number;
      color: string;
      fraction: number;
      arcLength: number;
      offset: number;
      endFraction: number;
    }>
  >((acc, item) => {
    const startFraction = acc.length > 0 ? acc[acc.length - 1].endFraction : 0;
    const fraction = total > 0 ? item.count / total : 0;
    const rawArc = fraction * circumference;
    const arcLength = rawArc > gapPx ? rawArc - gapPx : rawArc;
    const offset = -startFraction * circumference;
    acc.push({
      ...item,
      fraction,
      arcLength,
      offset,
      endFraction: startFraction + fraction,
    });
    return acc;
  }, []);

  const hoveredItem = hovered ? segments.find((s) => s.status === hovered) ?? null : null;
  const centerNumber = hoveredItem ? hoveredItem.count : total;
  const centerLabel = hoveredItem
    ? `${TICKET_STATUS_LABELS[hoveredItem.status]} (${Math.round(hoveredItem.fraction * 100)}%)`
    : "Total";

  return (
    <section className="saas-card flex flex-col justify-between p-5 sm:p-6">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-[18px] w-[18px] text-[#334155]" />
          <h2 className="text-[15px] font-semibold text-[#111827]">Chamados por Status</h2>
        </div>

        <Link
          href="/chamados"
          className="inline-flex items-center gap-1 text-[13px] font-medium text-[#2563EB] transition-colors hover:text-[#1D4ED8]"
        >
          Ver detalhes
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {total === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
          <div className="h-28 w-28 rounded-full border-[14px] border-[#F1F5F9]" />
          <p className="mt-4 text-sm font-medium text-[#334155]">
            Nenhum chamado neste período
          </p>
          <p className="mt-1 text-xs text-[#64748B]">
            Altere o filtro de período ou abra um novo chamado.
          </p>
        </div>
      ) : (
        <div className="mt-5 flex flex-col items-center justify-around gap-6 sm:flex-row">
          {/* Donut SVG */}
          <div className="relative flex h-[176px] w-[176px] shrink-0 items-center justify-center">
            <svg
              viewBox="0 0 180 180"
              className="h-full w-full -rotate-90"
              role="img"
              aria-label={`Distribuição de ${total} chamados por status`}
            >
              <circle
                cx="90"
                cy="90"
                r={radius}
                fill="none"
                stroke="#F1F5F9"
                strokeWidth={strokeWidth}
              />
              {segments.map((seg) => {
                if (seg.count === 0) return null;
                const dimmed = hovered !== null && hovered !== seg.status;
                const highlighted = hovered === seg.status;
                return (
                  <circle
                    key={seg.status}
                    cx="90"
                    cy="90"
                    r={radius}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth={highlighted ? strokeWidth + 3 : strokeWidth}
                    strokeDasharray={`${seg.arcLength} ${circumference}`}
                    strokeDashoffset={seg.offset}
                    strokeLinecap="butt"
                    opacity={dimmed ? 0.35 : 1}
                    onMouseEnter={() => setHovered(seg.status)}
                    onMouseLeave={() => setHovered(null)}
                    className="cursor-pointer transition-all duration-200"
                  />
                );
              })}
            </svg>

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
              <span className="text-[30px] font-bold leading-none tracking-tight text-[#111827] tabular-nums">
                {centerNumber}
              </span>
              <span className="mt-1.5 max-w-[100px] truncate text-[12px] font-medium text-[#64748B]">
                {centerLabel}
              </span>
            </div>
          </div>

          {/* Legenda interativa */}
          <ul className="w-full max-w-[260px] flex-1 space-y-2">
            {segments.map((seg) => {
              const active = hovered === seg.status;
              return (
                <li key={seg.status}>
                  <Link
                    href={`/chamados?status=${seg.status}`}
                    onMouseEnter={() => setHovered(seg.status)}
                    onMouseLeave={() => setHovered(null)}
                    className={`flex items-center justify-between gap-3 rounded-lg px-2.5 py-1.5 text-[13.5px] transition-colors ${
                      active ? "bg-[#F5F7FB]" : "hover:bg-[#F5F7FB]"
                    }`}
                  >
                    <span className="flex items-center gap-2.5 text-[#334155]">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: seg.color }}
                      />
                      <span className="font-medium">{TICKET_STATUS_LABELS[seg.status]}</span>
                    </span>
                    <span className="font-semibold text-[#111827] tabular-nums">
                      {seg.count}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </section>
  );
}
