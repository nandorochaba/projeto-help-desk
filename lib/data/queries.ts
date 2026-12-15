import { createClient } from "@/lib/supabase/server";
import { calculateDashboardMetrics, type DashboardMetrics } from "@/lib/metrics";
import type {
  EquipmentItem,
  EquipmentStatus,
  Profile,
  TicketComment,
  TicketEvent,
  TicketPriority,
  TicketStatus,
  TicketSummary,
} from "@/types/domain";

export async function getCurrentUserAndProfile(): Promise<{
  userId: string;
  profile: Profile | null;
} | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle<Profile>();

  return { userId: user.id, profile: profile ?? null };
}

export async function listProfiles(): Promise<Profile[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .order("full_name", { ascending: true });

  if (error) {
    throw new Error(`Falha ao listar usuários: ${error.message}`);
  }
  return (data ?? []) as Profile[];
}

export interface TicketListFilters {
  status?: TicketStatus | "todos";
  priority?: TicketPriority | "todas";
  q?: string;
}

export async function listTickets(filters: TicketListFilters = {}): Promise<TicketSummary[]> {
  const supabase = await createClient();
  let query = supabase
    .from("tickets")
    .select(
      `
      *,
      requester:profiles!tickets_requester_id_fkey(id, full_name, email, department),
      assignee:profiles!tickets_assignee_id_fkey(id, full_name, email, department),
      equipment:equipment!tickets_equipment_id_fkey(id, asset_tag, name, department)
    `
    )
    .order("created_at", { ascending: false });

  if (filters.status && filters.status !== "todos") {
    query = query.eq("status", filters.status);
  }
  if (filters.priority && filters.priority !== "todas") {
    query = query.eq("priority", filters.priority);
  }

  const trimmed = filters.q?.trim();
  if (trimmed) {
    const safe = trimmed.replace(/[,%()]/g, "");
    if (safe) {
      query = query.or(`title.ilike.%${safe}%,code.ilike.%${safe}%`);
    }
  }

  const { data, error } = await query;
  if (error) {
    throw new Error(`Falha ao listar chamados: ${error.message}`);
  }

  return (data ?? []) as unknown as TicketSummary[];
}

export async function getTicketDetail(ticketId: string): Promise<{
  ticket: TicketSummary;
  comments: TicketComment[];
  events: TicketEvent[];
} | null> {
  const supabase = await createClient();

  const { data: ticket, error: ticketError } = await supabase
    .from("tickets")
    .select(
      `
      *,
      requester:profiles!tickets_requester_id_fkey(id, full_name, email, department),
      assignee:profiles!tickets_assignee_id_fkey(id, full_name, email, department),
      equipment:equipment!tickets_equipment_id_fkey(id, asset_tag, name, department)
    `
    )
    .eq("id", ticketId)
    .maybeSingle();

  if (ticketError || !ticket) {
    return null;
  }

  const [{ data: comments }, { data: events }] = await Promise.all([
    supabase
      .from("ticket_comments")
      .select(
        `
        *,
        author:profiles!ticket_comments_author_id_fkey(id, full_name, email, role)
      `
      )
      .eq("ticket_id", ticketId)
      .order("created_at", { ascending: true }),
    supabase
      .from("ticket_events")
      .select(
        `
        *,
        actor:profiles!ticket_events_actor_id_fkey(id, full_name, email)
      `
      )
      .eq("ticket_id", ticketId)
      .order("created_at", { ascending: false }),
  ]);

  return {
    ticket: ticket as unknown as TicketSummary,
    comments: (comments ?? []) as unknown as TicketComment[],
    events: (events ?? []) as unknown as TicketEvent[],
  };
}

export interface EquipmentListFilters {
  status?: EquipmentStatus | "todos";
  department?: string;
  q?: string;
}

export async function listEquipment(
  filters: EquipmentListFilters = {}
): Promise<EquipmentItem[]> {
  const supabase = await createClient();
  let query = supabase
    .from("equipment")
    .select(
      `
      *,
      assigned_profile:profiles!equipment_assigned_user_id_fkey(id, full_name, email, department)
    `
    )
    .order("created_at", { ascending: false });

  if (filters.status && filters.status !== "todos") {
    query = query.eq("status", filters.status);
  }
  if (filters.department && filters.department !== "todos") {
    query = query.eq("department", filters.department);
  }

  const trimmed = filters.q?.trim();
  if (trimmed) {
    const safe = trimmed.replace(/[,%()]/g, "");
    if (safe) {
      query = query.or(
        `name.ilike.%${safe}%,asset_tag.ilike.%${safe}%,brand.ilike.%${safe}%,model.ilike.%${safe}%,serial_number.ilike.%${safe}%,assigned_user_name.ilike.%${safe}%,department.ilike.%${safe}%`
      );
    }
  }

  const { data, error } = await query;
  if (error) {
    throw new Error(`Falha ao listar inventário: ${error.message}`);
  }

  return (data ?? []) as unknown as EquipmentItem[];
}

export interface DashboardData {
  metrics: DashboardMetrics;
  recentTickets: TicketSummary[];
  equipmentSummary: {
    total: number;
    active: number;
    maintenance: number;
    stock: number;
  };
}

export async function getDashboardData(): Promise<DashboardData> {
  const supabase = await createClient();

  const [ticketsRes, recentRes, equipmentRes] = await Promise.all([
    supabase.from("tickets").select("status, priority, created_at, resolved_at"),
    supabase
      .from("tickets")
      .select(
        `
        *,
        requester:profiles!tickets_requester_id_fkey(id, full_name, email, department),
        assignee:profiles!tickets_assignee_id_fkey(id, full_name, email, department),
        equipment:equipment!tickets_equipment_id_fkey(id, asset_tag, name, department)
      `
      )
      .order("created_at", { ascending: false })
      .limit(6),
    supabase.from("equipment").select("status"),
  ]);

  if (ticketsRes.error) {
    throw new Error(`Falha ao carregar métricas de chamados: ${ticketsRes.error.message}`);
  }

  const metrics = calculateDashboardMetrics(
    (ticketsRes.data ?? []) as Array<{
      status: TicketStatus;
      priority: TicketPriority;
      created_at: string;
      resolved_at: string | null;
    }>
  );

  const equipmentRows = (equipmentRes.data ?? []) as Array<{ status: EquipmentStatus }>;
  const equipmentSummary = {
    total: equipmentRows.length,
    active: equipmentRows.filter((e) => e.status === "ativo").length,
    maintenance: equipmentRows.filter((e) => e.status === "em_manutencao").length,
    stock: equipmentRows.filter((e) => e.status === "estoque").length,
  };

  return {
    metrics,
    recentTickets: (recentRes.data ?? []) as unknown as TicketSummary[],
    equipmentSummary,
  };
}
