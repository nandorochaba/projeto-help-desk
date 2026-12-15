import { createClient } from "@/lib/supabase/server";
import {
  buildDailySparkline,
  calculateDashboardMetrics,
  calculatePeriodTrend,
  type DashboardMetrics,
  type DashboardPeriod,
} from "@/lib/metrics";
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

export interface ShellNotificationItem {
  id: string;
  ticket_id: string;
  ticket_code: string;
  ticket_title: string;
  details: string;
  actor_name: string;
  created_at: string;
}

export interface AppShellMeta {
  openAlertCount: number;
  lastUpdatedAt: string | null;
  notifications: ShellNotificationItem[];
}

export async function getAppShellMeta(): Promise<AppShellMeta> {
  const supabase = await createClient();

  const [openRes, latestTicketRes, eventsRes] = await Promise.all([
    supabase
      .from("tickets")
      .select("id", { count: "exact", head: true })
      .in("status", ["aberto", "em_andamento", "aguardando"]),
    supabase
      .from("tickets")
      .select("updated_at")
      .order("updated_at", { ascending: false })
      .limit(1)
      .maybeSingle<{ updated_at: string }>(),
    supabase
      .from("ticket_events")
      .select(
        `
        id,
        ticket_id,
        details,
        event_type,
        created_at,
        actor:profiles!ticket_events_actor_id_fkey(full_name),
        ticket:tickets!ticket_events_ticket_id_fkey(code, title)
      `
      )
      .order("created_at", { ascending: false })
      .limit(6),
  ]);

  const rawEvents = (eventsRes.data ?? []) as unknown as Array<{
    id: string;
    ticket_id: string;
    details: string | null;
    event_type: string;
    created_at: string;
    actor: { full_name: string } | null;
    ticket: { code: string; title: string } | null;
  }>;

  const notifications: ShellNotificationItem[] = rawEvents
    .filter((ev) => ev.ticket)
    .map((ev) => ({
      id: ev.id,
      ticket_id: ev.ticket_id,
      ticket_code: ev.ticket?.code ?? "HD",
      ticket_title: ev.ticket?.title ?? "Chamado",
      details: ev.details ?? ev.event_type,
      actor_name: ev.actor?.full_name ?? "Equipe",
      created_at: ev.created_at,
    }));

  return {
    openAlertCount: openRes.count ?? 0,
    lastUpdatedAt: latestTicketRes.data?.updated_at ?? null,
    notifications,
  };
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
    .order("updated_at", { ascending: false });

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
  period: DashboardPeriod;
  metrics: DashboardMetrics;
  trends: {
    total: number | null;
    resolved: number | null;
    mttr: number | null;
    active: number | null;
  };
  sparklines: {
    total: number[];
    resolved: number[];
    mttr: number[];
    active: number[];
  };
  recentTickets: TicketSummary[];
  equipmentSummary: {
    total: number;
    active: number;
    maintenance: number;
    stock: number;
  };
}

function periodToDays(period: DashboardPeriod): number | null {
  if (period === "7d") return 7;
  if (period === "30d") return 30;
  if (period === "90d") return 90;
  return null;
}

export async function getDashboardData(
  period: DashboardPeriod = "30d"
): Promise<DashboardData> {
  const supabase = await createClient();
  const days = periodToDays(period);
  const now = new Date();
  const currentCutoff = days ? new Date(now.getTime() - days * 86_400_000) : null;
  const previousCutoff = days ? new Date(now.getTime() - days * 2 * 86_400_000) : null;

  const [ticketsRes, recentRes, equipmentRes] = await Promise.all([
    supabase
      .from("tickets")
      .select("status, priority, created_at, resolved_at")
      .order("created_at", { ascending: false }),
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
      .order("updated_at", { ascending: false })
      .limit(8),
    supabase.from("equipment").select("status"),
  ]);

  if (ticketsRes.error) {
    throw new Error(`Falha ao carregar métricas de chamados: ${ticketsRes.error.message}`);
  }

  const allTickets = (ticketsRes.data ?? []) as Array<{
    status: TicketStatus;
    priority: TicketPriority;
    created_at: string;
    resolved_at: string | null;
  }>;

  const currentTickets = currentCutoff
    ? allTickets.filter((t) => Date.parse(t.created_at) >= currentCutoff.getTime())
    : allTickets;

  const previousTickets =
    currentCutoff && previousCutoff
      ? allTickets.filter((t) => {
          const ms = Date.parse(t.created_at);
          return ms >= previousCutoff.getTime() && ms < currentCutoff.getTime();
        })
      : [];

  const metrics = calculateDashboardMetrics(currentTickets);
  const prevMetrics =
    previousTickets.length > 0 ? calculateDashboardMetrics(previousTickets) : null;

  const trends = {
    total: prevMetrics ? calculatePeriodTrend(metrics.totalTickets, prevMetrics.totalTickets) : null,
    resolved: prevMetrics
      ? calculatePeriodTrend(metrics.resolvedCount, prevMetrics.resolvedCount)
      : null,
    mttr: prevMetrics
      ? calculatePeriodTrend(metrics.averageResolutionHours, prevMetrics.averageResolutionHours)
      : null,
    active: prevMetrics
      ? calculatePeriodTrend(metrics.activeTickets, prevMetrics.activeTickets)
      : null,
  };

  const sparkWindow = days ?? 30;
  const sparklines = {
    total: buildDailySparkline(
      currentTickets.map((t) => t.created_at),
      sparkWindow,
      now
    ),
    resolved: buildDailySparkline(
      currentTickets
        .filter((t) => t.status === "resolvido" || t.status === "fechado")
        .map((t) => t.resolved_at ?? t.created_at),
      sparkWindow,
      now
    ),
    mttr: buildDailySparkline(
      currentTickets.filter((t) => Boolean(t.resolved_at)).map((t) => t.resolved_at),
      sparkWindow,
      now
    ),
    active: buildDailySparkline(
      currentTickets
        .filter((t) => t.status === "aberto" || t.status === "em_andamento" || t.status === "aguardando")
        .map((t) => t.created_at),
      sparkWindow,
      now
    ),
  };

  const equipmentRows = (equipmentRes.data ?? []) as Array<{ status: EquipmentStatus }>;
  const equipmentSummary = {
    total: equipmentRows.length,
    active: equipmentRows.filter((e) => e.status === "ativo").length,
    maintenance: equipmentRows.filter((e) => e.status === "em_manutencao").length,
    stock: equipmentRows.filter((e) => e.status === "estoque").length,
  };

  const filteredRecent = currentCutoff
    ? ((recentRes.data ?? []) as unknown as TicketSummary[]).filter(
        (t) => Date.parse(t.created_at) >= currentCutoff.getTime()
      )
    : ((recentRes.data ?? []) as unknown as TicketSummary[]);

  return {
    period,
    metrics,
    trends,
    sparklines,
    recentTickets: filteredRecent.slice(0, 6),
    equipmentSummary,
  };
}

export interface GlobalSearchResults {
  tickets: Array<{
    id: string;
    code: string;
    title: string;
    status: TicketStatus;
    priority: TicketPriority;
  }>;
  equipment: Array<{
    id: string;
    asset_tag: string;
    name: string;
    department: string;
    status: EquipmentStatus;
  }>;
  profiles: Array<{
    id: string;
    full_name: string;
    email: string;
    department: string;
  }>;
}

export async function runGlobalSearch(rawQuery: string): Promise<GlobalSearchResults> {
  const safe = rawQuery.trim().replace(/[,%()]/g, "");
  if (safe.length < 2) {
    return { tickets: [], equipment: [], profiles: [] };
  }

  const supabase = await createClient();
  const [ticketsRes, equipmentRes, profilesRes] = await Promise.all([
    supabase
      .from("tickets")
      .select("id, code, title, status, priority")
      .or(`code.ilike.%${safe}%,title.ilike.%${safe}%`)
      .order("updated_at", { ascending: false })
      .limit(5),
    supabase
      .from("equipment")
      .select("id, asset_tag, name, department, status")
      .or(
        `asset_tag.ilike.%${safe}%,name.ilike.%${safe}%,brand.ilike.%${safe}%,model.ilike.%${safe}%,department.ilike.%${safe}%`
      )
      .order("updated_at", { ascending: false })
      .limit(4),
    supabase
      .from("profiles")
      .select("id, full_name, email, department")
      .or(`full_name.ilike.%${safe}%,email.ilike.%${safe}%,department.ilike.%${safe}%`)
      .order("full_name", { ascending: true })
      .limit(4),
  ]);

  return {
    tickets: (ticketsRes.data ?? []) as GlobalSearchResults["tickets"],
    equipment: (equipmentRes.data ?? []) as GlobalSearchResults["equipment"],
    profiles: (profilesRes.data ?? []) as GlobalSearchResults["profiles"],
  };
}
