"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import {
  changeTicketStatusSchema,
  createCommentSchema,
  createTicketSchema,
  updateTicketSchema,
} from "@/lib/validation/schemas";
import {
  TICKET_PRIORITY_LABELS,
  TICKET_STATUS_LABELS,
  type TicketPriority,
  type TicketStatus,
} from "@/types/domain";

export interface ActionResult<T = undefined> {
  ok: boolean;
  error?: string;
  message?: string;
  data?: T;
}

export async function createTicketAction(
  formData: FormData
): Promise<ActionResult<{ id: string; code: string }>> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, error: "Sessão expirada. Faça login novamente." };
  }

  const parsed = createTicketSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description"),
    category: formData.get("category"),
    priority: formData.get("priority"),
    assignee_id: formData.get("assignee_id") ?? "",
    equipment_id: formData.get("equipment_id") ?? "",
  });

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Dados do chamado inválidos.",
    };
  }

  const { data: created, error } = await supabase
    .from("tickets")
    .insert({
      title: parsed.data.title,
      description: parsed.data.description,
      category: parsed.data.category,
      priority: parsed.data.priority,
      status: "aberto",
      requester_id: user.id,
      assignee_id: parsed.data.assignee_id,
      equipment_id: parsed.data.equipment_id,
    })
    .select("id, code")
    .single();

  if (error || !created) {
    return { ok: false, error: `Erro ao abrir chamado: ${error?.message ?? "tente novamente."}` };
  }

  await supabase.from("ticket_events").insert({
    ticket_id: created.id,
    actor_id: user.id,
    event_type: "created",
    old_value: null,
    new_value: "aberto",
    details: `Chamado ${created.code} aberto com prioridade ${TICKET_PRIORITY_LABELS[parsed.data.priority]}.`,
  });

  revalidatePath("/dashboard");
  revalidatePath("/chamados");

  return {
    ok: true,
    message: `Chamado ${created.code} aberto com sucesso.`,
    data: created,
  };
}

export async function changeTicketStatusAction(
  ticketId: string,
  nextStatus: TicketStatus
): Promise<ActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, error: "Sessão expirada. Faça login novamente." };
  }

  const parsed = changeTicketStatusSchema.safeParse({ id: ticketId, status: nextStatus });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Status inválido." };
  }

  const { data: current, error: fetchError } = await supabase
    .from("tickets")
    .select("id, code, status")
    .eq("id", parsed.data.id)
    .single();

  if (fetchError || !current) {
    return { ok: false, error: "Chamado não encontrado." };
  }

  if (current.status === parsed.data.status) {
    return { ok: true, message: "Status mantido sem alterações." };
  }

  const { error: updateError } = await supabase
    .from("tickets")
    .update({ status: parsed.data.status })
    .eq("id", parsed.data.id);

  if (updateError) {
    return { ok: false, error: `Não foi possível atualizar o status: ${updateError.message}` };
  }

  await supabase.from("ticket_events").insert({
    ticket_id: parsed.data.id,
    actor_id: user.id,
    event_type: "status_changed",
    old_value: current.status,
    new_value: parsed.data.status,
    details: `Status alterado de ${TICKET_STATUS_LABELS[current.status as TicketStatus]} para ${TICKET_STATUS_LABELS[parsed.data.status]}.`,
  });

  revalidatePath("/dashboard");
  revalidatePath("/chamados");
  revalidatePath(`/chamados/${parsed.data.id}`);

  return {
    ok: true,
    message: `Status atualizado para ${TICKET_STATUS_LABELS[parsed.data.status]}.`,
  };
}

export async function updateTicketAction(formData: FormData): Promise<ActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, error: "Sessão expirada. Faça login novamente." };
  }

  const parsed = updateTicketSchema.safeParse({
    id: formData.get("id"),
    title: formData.get("title"),
    description: formData.get("description"),
    category: formData.get("category"),
    priority: formData.get("priority"),
    status: formData.get("status"),
    assignee_id: formData.get("assignee_id") ?? "",
    equipment_id: formData.get("equipment_id") ?? "",
  });

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Dados inválidos para edição.",
    };
  }

  const { data: current, error: fetchError } = await supabase
    .from("tickets")
    .select("id, title, description, category, priority, status, assignee_id, equipment_id")
    .eq("id", parsed.data.id)
    .single();

  if (fetchError || !current) {
    return { ok: false, error: "Chamado não encontrado." };
  }

  const { error: updateError } = await supabase
    .from("tickets")
    .update({
      title: parsed.data.title,
      description: parsed.data.description,
      category: parsed.data.category,
      priority: parsed.data.priority,
      status: parsed.data.status,
      assignee_id: parsed.data.assignee_id,
      equipment_id: parsed.data.equipment_id,
    })
    .eq("id", parsed.data.id);

  if (updateError) {
    return { ok: false, error: `Falha ao salvar alterações: ${updateError.message}` };
  }

  const eventsToInsert: Array<{
    ticket_id: string;
    actor_id: string;
    event_type: "status_changed" | "priority_changed" | "assignee_changed" | "updated";
    old_value: string | null;
    new_value: string | null;
    details: string;
  }> = [];

  if (current.status !== parsed.data.status) {
    eventsToInsert.push({
      ticket_id: parsed.data.id,
      actor_id: user.id,
      event_type: "status_changed",
      old_value: current.status,
      new_value: parsed.data.status,
      details: `Status alterado de ${TICKET_STATUS_LABELS[current.status as TicketStatus]} para ${TICKET_STATUS_LABELS[parsed.data.status]}.`,
    });
  }

  if (current.priority !== parsed.data.priority) {
    eventsToInsert.push({
      ticket_id: parsed.data.id,
      actor_id: user.id,
      event_type: "priority_changed",
      old_value: current.priority,
      new_value: parsed.data.priority,
      details: `Prioridade alterada de ${TICKET_PRIORITY_LABELS[current.priority as TicketPriority]} para ${TICKET_PRIORITY_LABELS[parsed.data.priority]}.`,
    });
  }

  if (current.assignee_id !== parsed.data.assignee_id) {
    eventsToInsert.push({
      ticket_id: parsed.data.id,
      actor_id: user.id,
      event_type: "assignee_changed",
      old_value: current.assignee_id,
      new_value: parsed.data.assignee_id,
      details: parsed.data.assignee_id
        ? "Responsável pelo chamado atualizado."
        : "Responsável removido do chamado.",
    });
  }

  if (
    current.title !== parsed.data.title ||
    current.description !== parsed.data.description ||
    current.category !== parsed.data.category ||
    current.equipment_id !== parsed.data.equipment_id
  ) {
    eventsToInsert.push({
      ticket_id: parsed.data.id,
      actor_id: user.id,
      event_type: "updated",
      old_value: null,
      new_value: null,
      details: "Informações do chamado atualizadas.",
    });
  }

  if (eventsToInsert.length > 0) {
    await supabase.from("ticket_events").insert(eventsToInsert);
  }

  revalidatePath("/dashboard");
  revalidatePath("/chamados");
  revalidatePath(`/chamados/${parsed.data.id}`);

  return { ok: true, message: "Alterações salvas com sucesso." };
}

export async function addTicketCommentAction(formData: FormData): Promise<ActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, error: "Sessão expirada. Faça login novamente." };
  }

  const parsed = createCommentSchema.safeParse({
    ticket_id: formData.get("ticket_id"),
    body: formData.get("body"),
  });

  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Comentário inválido." };
  }

  const { error } = await supabase.from("ticket_comments").insert({
    ticket_id: parsed.data.ticket_id,
    author_id: user.id,
    body: parsed.data.body,
  });

  if (error) {
    return { ok: false, error: `Falha ao registrar comentário: ${error.message}` };
  }

  await supabase.from("ticket_events").insert({
    ticket_id: parsed.data.ticket_id,
    actor_id: user.id,
    event_type: "commented",
    old_value: null,
    new_value: null,
    details: "Novo comentário registrado no chamado.",
  });

  revalidatePath(`/chamados/${parsed.data.ticket_id}`);

  return { ok: true, message: "Comentário adicionado." };
}
