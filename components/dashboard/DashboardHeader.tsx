"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Calendar, Check, ChevronDown, Plus } from "lucide-react";
import { NewTicketModal } from "@/components/ui/NewTicketModal";
import {
  DASHBOARD_PERIODS,
  DASHBOARD_PERIOD_LABELS,
  type DashboardPeriod,
} from "@/lib/metrics";
import type { EquipmentItem, Profile } from "@/types/domain";

interface DashboardHeaderProps {
  period: DashboardPeriod;
  profiles: Profile[];
  equipment: EquipmentItem[];
}

export function DashboardHeader({
  period,
  profiles,
  equipment,
}: DashboardHeaderProps) {
  const router = useRouter();
  const [periodOpen, setPeriodOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const periodRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (periodRef.current && !periodRef.current.contains(e.target as Node)) {
        setPeriodOpen(false);
      }
    }
    function handleEscape(e: KeyboardEvent) {
      if (e.key === "Escape") setPeriodOpen(false);
    }
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleEscape);
    };
  }, []);

  function selectPeriod(next: DashboardPeriod) {
    setPeriodOpen(false);
    if (next === period) return;
    router.push(next === "30d" ? "/dashboard" : `/dashboard?periodo=${next}`);
  }

  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-[26px] font-bold tracking-tight text-[#111827] sm:text-[28px]">
            Visão geral do Help Desk
          </h1>
          <p className="mt-1 text-[13.5px] text-[#64748B] sm:text-sm">
            Acompanhe o andamento dos chamados e a performance da equipe.
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
          {/* Seletor real de período */}
          <div ref={periodRef} className="relative">
            <button
              type="button"
              onClick={() => setPeriodOpen((prev) => !prev)}
              aria-haspopup="listbox"
              aria-expanded={periodOpen}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#E5EAF1] bg-white px-3.5 text-[13px] font-medium text-[#111827] shadow-[0_1px_2px_rgba(16,21,34,0.04)] transition-colors hover:border-[#CBD5E1] hover:bg-[#F8FAFC]"
            >
              <Calendar className="h-4 w-4 text-[#475569]" />
              <span>{DASHBOARD_PERIOD_LABELS[period]}</span>
              <ChevronDown
                className={`h-4 w-4 text-[#64748B] transition-transform ${
                  periodOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {periodOpen && (
              <div
                role="listbox"
                aria-label="Selecionar período de análise"
                className="animate-scale-in absolute right-0 top-full z-30 mt-2 w-48 rounded-xl border border-[#E5EAF1] bg-white p-1.5 shadow-xl"
              >
                {DASHBOARD_PERIODS.map((option) => {
                  const selected = option === period;
                  return (
                    <button
                      key={option}
                      type="button"
                      role="option"
                      aria-selected={selected}
                      onClick={() => selectPeriod(option)}
                      className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-[13px] transition-colors ${
                        selected
                          ? "bg-[#EFF6FF] font-medium text-[#2563EB]"
                          : "text-[#334155] hover:bg-[#F5F7FB]"
                      }`}
                    >
                      <span>{DASHBOARD_PERIOD_LABELS[option]}</span>
                      {selected && <Check className="h-3.5 w-3.5 text-[#2563EB]" />}
                    </button>
                  );
                })}
              </div>
            )}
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
      </div>

      <NewTicketModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        profiles={profiles}
        equipment={equipment}
      />
    </>
  );
}
