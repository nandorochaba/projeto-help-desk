import { TicketsWorkspace } from "@/components/tickets/TicketsWorkspace";
import { listEquipment, listProfiles, listTickets } from "@/lib/data/queries";
import {
  TICKET_PRIORITIES,
  TICKET_STATUSES,
  type TicketPriority,
  type TicketStatus,
} from "@/types/domain";

export const dynamic = "force-dynamic";

export default async function ChamadosPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; prioridade?: string; q?: string; novo?: string }>;
}) {
  const params = await searchParams;

  const validStatus: TicketStatus | "todos" = TICKET_STATUSES.includes(
    params.status as TicketStatus
  )
    ? (params.status as TicketStatus)
    : "todos";

  const validPriority: TicketPriority | "todas" = TICKET_PRIORITIES.includes(
    params.prioridade as TicketPriority
  )
    ? (params.prioridade as TicketPriority)
    : "todas";

  const query = params.q?.trim() ?? "";

  const [tickets, profiles, equipment] = await Promise.all([
    listTickets({ status: validStatus, priority: validPriority, q: query }),
    listProfiles(),
    listEquipment(),
  ]);

  return (
    <TicketsWorkspace
      key={`${validStatus}|${validPriority}|${query}|${params.novo ?? ""}`}
      tickets={tickets}
      profiles={profiles}
      equipment={equipment}
      initialFilters={{ status: validStatus, priority: validPriority, q: query }}
      openModalOnMount={params.novo === "1"}
    />
  );
}
