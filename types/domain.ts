export const TICKET_STATUSES = [
  "aberto",
  "em_andamento",
  "aguardando",
  "resolvido",
  "fechado",
] as const;

export type TicketStatus = (typeof TICKET_STATUSES)[number];

export const TICKET_PRIORITIES = ["baixa", "media", "alta", "critica"] as const;
export type TicketPriority = (typeof TICKET_PRIORITIES)[number];

export const TICKET_CATEGORIES = [
  "infraestrutura",
  "software",
  "hardware",
  "acesso",
  "rede",
  "outros",
] as const;
export type TicketCategory = (typeof TICKET_CATEGORIES)[number];

export const EQUIPMENT_TYPES = [
  "notebook",
  "desktop",
  "monitor",
  "impressora",
  "rede",
  "periferico",
  "servidor",
  "outro",
] as const;
export type EquipmentType = (typeof EQUIPMENT_TYPES)[number];

export const EQUIPMENT_STATUSES = [
  "ativo",
  "em_manutencao",
  "estoque",
  "inativo",
  "descartado",
] as const;
export type EquipmentStatus = (typeof EQUIPMENT_STATUSES)[number];

export type UserRole = "admin" | "agent" | "requester" | "demo";

export const TICKET_STATUS_LABELS: Record<TicketStatus, string> = {
  aberto: "Aberto",
  em_andamento: "Em andamento",
  aguardando: "Aguardando",
  resolvido: "Resolvido",
  fechado: "Fechado",
};

export const TICKET_PRIORITY_LABELS: Record<TicketPriority, string> = {
  baixa: "Baixa",
  media: "Média",
  alta: "Alta",
  critica: "Crítica",
};

export const TICKET_CATEGORY_LABELS: Record<TicketCategory, string> = {
  infraestrutura: "Infraestrutura",
  software: "Software",
  hardware: "Hardware",
  acesso: "Acessos e Permissões",
  rede: "Rede e VPN",
  outros: "Outros",
};

export const EQUIPMENT_TYPE_LABELS: Record<EquipmentType, string> = {
  notebook: "Notebook",
  desktop: "Desktop",
  monitor: "Monitor",
  impressora: "Impressora",
  rede: "Equipamento de Rede",
  periferico: "Periférico",
  servidor: "Servidor",
  outro: "Outro",
};

export const EQUIPMENT_STATUS_LABELS: Record<EquipmentStatus, string> = {
  ativo: "Ativo",
  em_manutencao: "Em manutenção",
  estoque: "Em estoque",
  inativo: "Inativo",
  descartado: "Descartado",
};

export const ROLE_LABELS: Record<UserRole, string> = {
  admin: "Administrador",
  agent: "Analista de Suporte",
  requester: "Solicitante",
  demo: "Demonstração",
};

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  department: string;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export interface EquipmentItem {
  id: string;
  asset_tag: string;
  name: string;
  type: EquipmentType;
  brand: string;
  model: string;
  serial_number: string | null;
  assigned_user_id: string | null;
  assigned_user_name: string | null;
  department: string;
  status: EquipmentStatus;
  notes: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  assigned_profile?: Pick<Profile, "id" | "full_name" | "email" | "department"> | null;
}

export interface TicketSummary {
  id: string;
  ticket_number: number;
  code: string;
  title: string;
  description: string;
  category: TicketCategory;
  priority: TicketPriority;
  status: TicketStatus;
  requester_id: string;
  assignee_id: string | null;
  equipment_id: string | null;
  resolved_at: string | null;
  closed_at: string | null;
  created_at: string;
  updated_at: string;
  requester?: Pick<Profile, "id" | "full_name" | "email" | "department"> | null;
  assignee?: Pick<Profile, "id" | "full_name" | "email" | "department"> | null;
  equipment?: Pick<EquipmentItem, "id" | "asset_tag" | "name" | "department"> | null;
}

export interface TicketComment {
  id: string;
  ticket_id: string;
  author_id: string;
  body: string;
  created_at: string;
  author?: Pick<Profile, "id" | "full_name" | "email" | "role"> | null;
}

export interface TicketEvent {
  id: string;
  ticket_id: string;
  actor_id: string;
  event_type:
    | "created"
    | "status_changed"
    | "priority_changed"
    | "assignee_changed"
    | "updated"
    | "commented";
  old_value: string | null;
  new_value: string | null;
  details: string | null;
  created_at: string;
  actor?: Pick<Profile, "id" | "full_name" | "email"> | null;
}
