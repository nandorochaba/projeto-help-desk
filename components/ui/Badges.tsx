import {
  EQUIPMENT_STATUS_LABELS,
  TICKET_CATEGORY_LABELS,
  TICKET_PRIORITY_LABELS,
  TICKET_STATUS_LABELS,
  type EquipmentStatus,
  type TicketCategory,
  type TicketPriority,
  type TicketStatus,
} from "@/types/domain";

const STATUS_STYLES: Record<TicketStatus, string> = {
  aberto: "bg-blue-50 text-blue-700 border-blue-200/80",
  em_andamento: "bg-amber-50 text-amber-700 border-amber-200/80",
  aguardando: "bg-purple-50 text-purple-700 border-purple-200/80",
  resolvido: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
  fechado: "bg-slate-100 text-slate-600 border-slate-200/90",
};

const PRIORITY_STYLES: Record<TicketPriority, string> = {
  critica: "bg-red-50 text-red-700 border-red-200/80",
  alta: "bg-orange-50 text-orange-700 border-orange-200/80",
  media: "bg-blue-50 text-blue-700 border-blue-200/80",
  baixa: "bg-slate-100 text-slate-600 border-slate-200/90",
};

const PRIORITY_DOT_COLORS: Record<TicketPriority, string> = {
  critica: "bg-[#EF4444]",
  alta: "bg-[#F59E0B]",
  media: "bg-[#2563EB]",
  baixa: "bg-[#94A3B8]",
};

const EQUIPMENT_STATUS_STYLES: Record<EquipmentStatus, string> = {
  ativo: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
  em_manutencao: "bg-amber-50 text-amber-700 border-amber-200/80",
  estoque: "bg-blue-50 text-blue-700 border-blue-200/80",
  inativo: "bg-slate-100 text-slate-600 border-slate-200/90",
  descartado: "bg-red-50 text-red-700 border-red-200/80",
};

export function PriorityDot({ priority }: { priority: TicketPriority }) {
  return (
    <span
      className={`inline-block h-2.5 w-2.5 shrink-0 rounded-full ${PRIORITY_DOT_COLORS[priority]}`}
      aria-hidden="true"
    />
  );
}

export function TicketStatusBadge({ status }: { status: TicketStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLES[status]}`}
    >
      {TICKET_STATUS_LABELS[status]}
    </span>
  );
}

export function TicketPriorityBadge({ priority }: { priority: TicketPriority }) {
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-medium ${PRIORITY_STYLES[priority]}`}
    >
      {TICKET_PRIORITY_LABELS[priority]}
    </span>
  );
}

export function TicketCategoryBadge({ category }: { category: TicketCategory }) {
  return (
    <span className="inline-flex items-center rounded-md border border-[#E5EAF1] bg-[#F5F7FB] px-2.5 py-0.5 text-xs font-medium text-[#475569]">
      {TICKET_CATEGORY_LABELS[category]}
    </span>
  );
}

export function EquipmentStatusBadge({ status }: { status: EquipmentStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-medium ${EQUIPMENT_STATUS_STYLES[status]}`}
    >
      {EQUIPMENT_STATUS_LABELS[status]}
    </span>
  );
}
