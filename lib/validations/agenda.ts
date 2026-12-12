// lib/validations/agenda.ts
/** Regras das ações da Agenda (painel). */
import { z } from "zod";

import { phoneSchema } from "./booking";

const DAY = /^\d{4}-\d{2}-\d{2}$/;

export const slotQuerySchema = z.object({
  itemId: z.guid("Escolha o serviço."),
  professionalId: z.guid().nullable(),
  day: z.string().regex(DAY, "Escolha a data."),
  ignoreAppointmentId: z.guid().nullable(),
});
export type SlotQuery = z.infer<typeof slotQuerySchema>;

export const appointmentStatusSchema = z.enum(["pendente", "confirmado", "concluido", "cancelado", "nao_compareceu"]);

export const rescheduleSchema = z.object({
  id: z.guid(),
  startsAt: z.iso.datetime({ offset: true, error: "Escolha o novo horário." }),
  professionalId: z.guid().nullable(),
});
export type RescheduleValues = z.infer<typeof rescheduleSchema>;

export const manualAppointmentSchema = z.object({
  itemId: z.guid("Escolha o serviço."),
  professionalId: z.guid().nullable(),
  startsAt: z.iso.datetime({ offset: true, error: "Escolha o horário." }),
  customerName: z.string().trim().min(2, "Informe o nome do cliente.").max(100, "Nome muito longo."),
  customerPhone: phoneSchema,
  customerEmail: z
    .string()
    .trim()
    .max(150, "E-mail muito longo.")
    .refine((value) => value === "" || z.email().safeParse(value).success, "E-mail inválido."),
  notes: z.string().trim().max(500, "Use no máximo 500 caracteres."),
  status: z.enum(["pendente", "confirmado"]),
});
export type ManualAppointmentValues = z.infer<typeof manualAppointmentSchema>;

export const adminNotesSchema = z.object({
  id: z.guid(),
  notes: z.string().trim().max(2000, "Use no máximo 2000 caracteres."),
});
