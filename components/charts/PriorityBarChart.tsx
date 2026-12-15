"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, ListFilter } from "lucide-react";
import { TICKET_PRIORITY_LABELS, type TicketPriority } from "@/types/domain";

interface PriorityBarChartProps {
  byPriority: Record<TicketPriority, number>;
  total: number;
}

const PRIORITY_ORDER: readonly TicketPriority[] = ["critica", "alta", "media", "baixa"];

const PRIORITY_COLORS: Record<TicketPriority, string> = {
  critica: "#EF4444",
  alta: "#F59E0B",
  media: "#2563EB",
  baixa: "#94A3B8",
};

export function PriorityBarChart({ byPriority, total }: PriorityBarChartProps) {
  const [hovered, setHovered] = useState<TicketPriority | null>(null);
  const maxCount = Math.max(1, ...Object.values(byPriority));

  return (
    <section className="saas-card flex flex-col justify-between p-5 sm:p-6">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ListFilter className="h-[18px] w-[18px] text-[#334155]" />
          <h2 className="text-[15px] font-semibold text-[#111827]">
            Chamados por Prioridade
          </h2>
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
          <p className="text-sm font-medium text-[#334155]">
            Sem distribuição de prioridades
          </p>
          <p className="mt-1 text-xs text-[#64748B]">
            Os registros do período aparecerão proporcionalmente aqui.
          </p>
        </div>
      ) : (
        <div className="mt-6 flex-1 space-y-4">
          {PRIORITY_ORDER.map((priority) => {
            const count = byPriority[priority];
            const widthPct = count === 0 ? 0 : Math.max(8, Math.round((count / maxCount) * 92));
            const sharePct = total > 0 ? Math.round((count / total) * 100) : 0;
            const active = hovered === priority;

            return (
              <Link
                key={priority}
                href={`/chamados?prioridade=${priority}`}
                onMouseEnter={() => setHovered(priority)}
                onMouseLeave={() => setHovered(null)}
                className="group grid grid-cols-[68px_1fr_54px] items-center gap-3 rounded-lg py-1 transition-colors hover:bg-[#F8FAFC]"
              >
                <span className="text-[13.5px] font-medium text-[#334155] group-hover:text-[#111827]">
                  {TICKET_PRIORITY_LABELS[priority]}
                </span>

                <div className="relative h-5 w-full overflow-hidden rounded-[6px] bg-[#F1F5F9]/75">
                  <div
                    className="h-full rounded-[6px] transition-all duration-300"
                    style={{
                      width: `${widthPct}%`,
                      backgroundColor: PRIORITY_COLORS[priority],
                      opacity: hovered && !active ? 0.5 : 1,
                    }}
                  />
                </div>

                <div className="text-right tabular-nums">
                  <span className="text-[14px] font-semibold text-[#111827]">{count}</span>
                  {active && (
                    <span className="ml-1 text-[11px] font-medium text-[#64748B]">
                      ({sharePct}%)
                    </span>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      )}

      <p className="mt-5 border-t border-[#F1F5F9] pt-3 text-[11.5px] text-[#64748B]">
        Cálculo do tempo médio: média aritmética de{" "}
        <code className="font-mono text-[#334155]">resolved_at - created_at</code> em chamados
        resolvidos ou fechados.
      </p>
    </section>
  );
}
