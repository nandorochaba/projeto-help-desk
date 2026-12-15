"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createEquipmentSchema, updateEquipmentSchema } from "@/lib/validation/schemas";
import type { ActionResult } from "./tickets";

export async function createEquipmentAction(formData: FormData): Promise<ActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, error: "Sessão expirada. Faça login novamente." };
  }

  const parsed = createEquipmentSchema.safeParse({
    asset_tag: formData.get("asset_tag"),
    name: formData.get("name"),
    type: formData.get("type"),
    brand: formData.get("brand"),
    model: formData.get("model"),
    serial_number: formData.get("serial_number") ?? "",
    assigned_user_id: formData.get("assigned_user_id") ?? "",
    assigned_user_name: formData.get("assigned_user_name") ?? "",
    department: formData.get("department"),
    status: formData.get("status"),
    notes: formData.get("notes") ?? "",
  });

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Dados do equipamento inválidos.",
    };
  }

  let resolvedUserName = parsed.data.assigned_user_name;
  if (parsed.data.assigned_user_id && !resolvedUserName) {
    const { data: prof } = await supabase
      .from("profiles")
      .select("full_name")
      .eq("id", parsed.data.assigned_user_id)
      .maybeSingle();
    resolvedUserName = prof?.full_name ?? null;
  }

  const { error } = await supabase.from("equipment").insert({
    asset_tag: parsed.data.asset_tag,
    name: parsed.data.name,
    type: parsed.data.type,
    brand: parsed.data.brand,
    model: parsed.data.model,
    serial_number: parsed.data.serial_number,
    assigned_user_id: parsed.data.assigned_user_id,
    assigned_user_name: resolvedUserName,
    department: parsed.data.department,
    status: parsed.data.status,
    notes: parsed.data.notes,
    created_by: user.id,
  });

  if (error) {
    if (error.code === "23505") {
      return {
        ok: false,
        error: `Já existe um equipamento cadastrado com o patrimônio ${parsed.data.asset_tag}.`,
      };
    }
    return { ok: false, error: `Falha ao cadastrar equipamento: ${error.message}` };
  }

  revalidatePath("/inventario");
  revalidatePath("/dashboard");

  return { ok: true, message: `Equipamento ${parsed.data.asset_tag} cadastrado.` };
}

export async function updateEquipmentAction(formData: FormData): Promise<ActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, error: "Sessão expirada. Faça login novamente." };
  }

  const parsed = updateEquipmentSchema.safeParse({
    id: formData.get("id"),
    asset_tag: formData.get("asset_tag"),
    name: formData.get("name"),
    type: formData.get("type"),
    brand: formData.get("brand"),
    model: formData.get("model"),
    serial_number: formData.get("serial_number") ?? "",
    assigned_user_id: formData.get("assigned_user_id") ?? "",
    assigned_user_name: formData.get("assigned_user_name") ?? "",
    department: formData.get("department"),
    status: formData.get("status"),
    notes: formData.get("notes") ?? "",
  });

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Dados do equipamento inválidos.",
    };
  }

  let resolvedUserName = parsed.data.assigned_user_name;
  if (parsed.data.assigned_user_id && !resolvedUserName) {
    const { data: prof } = await supabase
      .from("profiles")
      .select("full_name")
      .eq("id", parsed.data.assigned_user_id)
      .maybeSingle();
    resolvedUserName = prof?.full_name ?? null;
  }

  const { error } = await supabase
    .from("equipment")
    .update({
      asset_tag: parsed.data.asset_tag,
      name: parsed.data.name,
      type: parsed.data.type,
      brand: parsed.data.brand,
      model: parsed.data.model,
      serial_number: parsed.data.serial_number,
      assigned_user_id: parsed.data.assigned_user_id,
      assigned_user_name: resolvedUserName,
      department: parsed.data.department,
      status: parsed.data.status,
      notes: parsed.data.notes,
    })
    .eq("id", parsed.data.id);

  if (error) {
    if (error.code === "23505") {
      return {
        ok: false,
        error: `Já existe outro equipamento com o patrimônio ${parsed.data.asset_tag}.`,
      };
    }
    return { ok: false, error: `Falha ao atualizar equipamento: ${error.message}` };
  }

  revalidatePath("/inventario");
  revalidatePath("/dashboard");

  return { ok: true, message: `Equipamento ${parsed.data.asset_tag} atualizado.` };
}
