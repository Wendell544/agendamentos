// lib/validations/booking.ts
/** Regras dos formulários de agendamento (as mesmas do banco de dados). */
import { z } from "zod";

import { onlyDigits } from "@/lib/whatsapp";

export const phoneSchema = z
  .string()
  .trim()
  .refine((value) => {
    const digits = onlyDigits(value);
    return digits.length >= 10 && digits.length <= 13;
  }, "Informe um WhatsApp válido, com DDD.");

export const customerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Informe seu nome.")
    .max(100, "O nome pode ter no máximo 100 letras."),
  phone: phoneSchema,
  email: z
    .string()
    .trim()
    .max(150, "E-mail muito longo.")
    .refine((value) => value === "" || z.email().safeParse(value).success, "E-mail inválido.")
    .optional(),
  notes: z.string().trim().max(500, "Use no máximo 500 letras.").optional(),
});

export type CustomerFormValues = z.infer<typeof customerSchema>;

export const lookupSchema = z.object({
  code: z
    .string()
    .trim()
    .min(4, "Digite o código do agendamento.")
    .max(12, "Código inválido."),
  phone: phoneSchema,
});

export type LookupFormValues = z.infer<typeof lookupSchema>;
