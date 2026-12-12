// lib/validations/users.ts
/** Regras da tela Usuários (quem pode entrar no painel). */
import { z } from "zod";

import { emailSchema, passwordSchema } from "./auth";

export const adminRoleSchema = z.enum(["owner", "editor"], { error: "Escolha o papel." });

export const newAdminSchema = z
  .object({
    email: emailSchema,
    role: adminRoleSchema,
    /** convite = a pessoa recebe um e-mail e cria a senha; senha = você define a senha agora. */
    mode: z.enum(["convite", "senha"]),
    password: z.string(),
  })
  .superRefine((values, ctx) => {
    if (values.mode !== "senha") return;
    const result = passwordSchema.safeParse(values.password);
    if (!result.success) {
      ctx.addIssue({ code: "custom", path: ["password"], message: result.error.issues[0]?.message ?? "Senha inválida." });
    }
  });
export type NewAdminValues = z.infer<typeof newAdminSchema>;

export const setPasswordSchema = z.object({
  adminId: z.guid(),
  password: passwordSchema,
});
export type SetPasswordValues = z.infer<typeof setPasswordSchema>;
