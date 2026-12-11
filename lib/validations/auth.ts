// lib/validations/auth.ts
/** Regras dos formulários de acesso ao painel. */
import { z } from "zod";

export const emailSchema = z
  .string()
  .trim()
  .min(1, "Informe o e-mail.")
  .max(150, "E-mail muito longo.")
  .refine((value) => z.email().safeParse(value).success, "E-mail inválido.");

export const passwordSchema = z
  .string()
  .min(8, "Use pelo menos 8 caracteres.")
  .max(72, "Use no máximo 72 caracteres.");

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Informe a senha."),
});
export type LoginValues = z.infer<typeof loginSchema>;

export const forgotPasswordSchema = z.object({
  email: emailSchema,
});
export type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;

export const newPasswordSchema = z
  .object({
    password: passwordSchema,
    confirm: z.string().min(1, "Repita a nova senha."),
  })
  .refine((values) => values.password === values.confirm, {
    path: ["confirm"],
    message: "As senhas não são iguais.",
  });
export type NewPasswordValues = z.infer<typeof newPasswordSchema>;
