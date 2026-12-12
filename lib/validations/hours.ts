// lib/validations/hours.ts
/** Regras do horário semanal (geral e de cada profissional). */
import { z } from "zod";

import { dayHoursProblem } from "@/lib/hours-form";

/** Um dia, sem conferir se os horários fazem sentido. */
export const dayHoursShape = z.object({
  weekday: z.number().int().min(0).max(6),
  isClosed: z.boolean(),
  openTime: z.string().max(5),
  closeTime: z.string().max(5),
  hasBreak: z.boolean(),
  breakStart: z.string().max(5),
  breakEnd: z.string().max(5),
});

/** Os 7 dias, sem conferir os horários (usado quando o horário é opcional). */
export const weekShape = z
  .array(dayHoursShape)
  .length(7, "Informe os 7 dias da semana.")
  .refine((days) => new Set(days.map((day) => day.weekday)).size === 7, "Dias da semana repetidos.");

/** Confere os horários de cada dia (abertura antes do fechamento, pausa dentro...). */
export function checkWeek(days: z.infer<typeof weekShape>, ctx: z.RefinementCtx, path: (string | number)[] = []) {
  days.forEach((day, index) => {
    const problem = dayHoursProblem(day);
    if (problem) ctx.addIssue({ code: "custom", path: [...path, index, "openTime"], message: problem });
  });
}

/** Os 7 dias, com os horários conferidos. */
export const weekHoursSchema = weekShape.superRefine((days, ctx) => checkWeek(days, ctx));

/* ------------------------- Regras do agendamento ------------------------- */

export const SLOT_INTERVALS = [10, 15, 20, 30, 45, 60] as const;

export const bookingRulesSchema = z.object({
  booking_auto_confirm: z.boolean(),
  booking_buffer_minutes: z.number().int().min(0, "Mínimo 0.").max(240, "Máximo 4 horas."),
  booking_min_notice_minutes: z.number().int().min(0, "Mínimo 0.").max(43200, "Máximo 30 dias."),
  booking_max_days_ahead: z
    .number({ error: "Digite um número de dias." })
    .int("Use um número inteiro.")
    .min(1, "Mínimo 1 dia.")
    .max(365, "Máximo 365 dias."),
  booking_slot_interval: z
    .number()
    .refine((value) => (SLOT_INTERVALS as readonly number[]).includes(value), "Intervalo inválido."),
  booking_cancel_notice_minutes: z.number().int().min(0, "Mínimo 0.").max(10080, "Máximo 7 dias."),
});
export type BookingRulesValues = z.infer<typeof bookingRulesSchema>;

/* --------------------------- Folgas e bloqueios -------------------------- */

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

export const blockedPeriodSchema = z
  .object({
    /** null = vale para a empresa toda */
    professionalId: z.guid().nullable(),
    allDay: z.boolean(),
    startDate: z.string().regex(DAY, "Escolha a data."),
    endDate: z.string().regex(DAY, "Escolha a data."),
    startTime: z.string(),
    endTime: z.string(),
    reason: z.string().trim().max(120, "Use no máximo 120 caracteres."),
  })
  .superRefine((value, ctx) => {
    if (value.allDay) {
      if (value.endDate < value.startDate) {
        ctx.addIssue({ code: "custom", path: ["endDate"], message: "A data final precisa ser igual ou depois da inicial." });
      }
      const days = (Date.parse(value.endDate) - Date.parse(value.startDate)) / 86_400_000;
      if (days > 366) {
        ctx.addIssue({ code: "custom", path: ["endDate"], message: "Use um período de até 1 ano." });
      }
      return;
    }
    if (!TIME.test(value.startTime)) {
      ctx.addIssue({ code: "custom", path: ["startTime"], message: "Informe o horário de início." });
    }
    if (!TIME.test(value.endTime)) {
      ctx.addIssue({ code: "custom", path: ["endTime"], message: "Informe o horário de fim." });
    }
    if (TIME.test(value.startTime) && TIME.test(value.endTime) && value.startTime >= value.endTime) {
      ctx.addIssue({ code: "custom", path: ["endTime"], message: "O fim precisa ser depois do início." });
    }
  });
export type BlockedPeriodValues = z.infer<typeof blockedPeriodSchema>;
