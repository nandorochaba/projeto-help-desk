import { z } from "zod";
import {
  EQUIPMENT_STATUSES,
  EQUIPMENT_TYPES,
  TICKET_CATEGORIES,
  TICKET_PRIORITIES,
  TICKET_STATUSES,
} from "../../types/domain";

const optionalUuid = z
  .string()
  .trim()
  .optional()
  .transform((v) => (v && v.length > 0 ? v : null))
  .refine((v) => v === null || z.string().uuid().safeParse(v).success, {
    message: "Identificador inválido.",
  });

const optionalText = (maxLen: number) =>
  z
    .string()
    .trim()
    .max(maxLen, `Máximo de ${maxLen} caracteres.`)
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null));

export const loginSchema = z.object({
  email: z.string().trim().email("Informe um e-mail válido."),
  password: z.string().min(6, "A senha deve ter pelo menos 6 caracteres."),
});

export const registerSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(2, "Informe seu nome completo.")
    .max(100, "Nome muito longo."),
  department: z
    .string()
    .trim()
    .min(2, "Informe o setor.")
    .max(60, "Nome do setor muito longo."),
  email: z.string().trim().email("Informe um e-mail válido."),
  password: z
    .string()
    .min(8, "A senha deve ter pelo menos 8 caracteres.")
    .max(72, "Senha muito longa."),
});

export const createTicketSchema = z.object({
  title: z
    .string()
    .trim()
    .min(4, "O título deve ter pelo menos 4 caracteres.")
    .max(160, "O título deve ter no máximo 160 caracteres."),
  description: z
    .string()
    .trim()
    .min(10, "Descreva o problema com pelo menos 10 caracteres.")
    .max(4000, "A descrição deve ter no máximo 4000 caracteres."),
  category: z.enum(TICKET_CATEGORIES, { message: "Selecione uma categoria válida." }),
  priority: z.enum(TICKET_PRIORITIES, { message: "Selecione uma prioridade válida." }),
  assignee_id: optionalUuid,
  equipment_id: optionalUuid,
});

export const updateTicketSchema = z.object({
  id: z.string().uuid("Chamado inválido."),
  title: z
    .string()
    .trim()
    .min(4, "O título deve ter pelo menos 4 caracteres.")
    .max(160, "O título deve ter no máximo 160 caracteres."),
  description: z
    .string()
    .trim()
    .min(10, "Descreva o problema com pelo menos 10 caracteres.")
    .max(4000, "A descrição deve ter no máximo 4000 caracteres."),
  category: z.enum(TICKET_CATEGORIES),
  priority: z.enum(TICKET_PRIORITIES),
  status: z.enum(TICKET_STATUSES),
  assignee_id: optionalUuid,
  equipment_id: optionalUuid,
});

export const changeTicketStatusSchema = z.object({
  id: z.string().uuid("Chamado inválido."),
  status: z.enum(TICKET_STATUSES, { message: "Status inválido." }),
});

export const createCommentSchema = z.object({
  ticket_id: z.string().uuid("Chamado inválido."),
  body: z
    .string()
    .trim()
    .min(1, "Digite um comentário antes de enviar.")
    .max(2500, "O comentário deve ter no máximo 2500 caracteres."),
});

export const createEquipmentSchema = z.object({
  asset_tag: z
    .string()
    .trim()
    .min(3, "Informe o patrimônio (mínimo 3 caracteres).")
    .max(40, "Patrimônio deve ter no máximo 40 caracteres.")
    .transform((v) => v.toUpperCase()),
  name: z
    .string()
    .trim()
    .min(2, "Informe o nome do equipamento.")
    .max(120, "Nome muito longo."),
  type: z.enum(EQUIPMENT_TYPES, { message: "Tipo inválido." }),
  brand: z
    .string()
    .trim()
    .min(1, "Informe a marca.")
    .max(60, "Marca muito longa."),
  model: z
    .string()
    .trim()
    .min(1, "Informe o modelo.")
    .max(80, "Modelo muito longo."),
  serial_number: optionalText(80),
  assigned_user_id: optionalUuid,
  assigned_user_name: optionalText(100),
  department: z
    .string()
    .trim()
    .min(2, "Informe o setor.")
    .max(60, "Setor muito longo."),
  status: z.enum(EQUIPMENT_STATUSES, { message: "Status inválido." }),
  notes: optionalText(1000),
});

export const updateEquipmentSchema = createEquipmentSchema.extend({
  id: z.string().uuid("Equipamento inválido."),
});
