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
