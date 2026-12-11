// lib/admin/action.ts
/**
 * Formato padrão da resposta das ações do painel (Server Actions).
 * O formulário mostra a mensagem de sucesso ou o erro em português.
 */
import type { z } from "zod";

export type ActionResult<T = undefined> =
  | { ok: true; message?: string; data?: T }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

export function success<T = undefined>(message?: string, data?: T): ActionResult<T> {
  return { ok: true, message, data };
}

export function failure(error: string, fieldErrors?: Record<string, string>): ActionResult<never> {
  return { ok: false, error, fieldErrors };
}

/** Transforma os erros do zod em { campo: "mensagem" } para o formulário. */
export function fromZodError(error: z.ZodError): ActionResult<never> {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".");
    if (key && !fieldErrors[key]) fieldErrors[key] = issue.message;
  }
  const first = error.issues[0]?.message ?? "Confira os campos destacados.";
  return failure(
    Object.keys(fieldErrors).length > 0 ? "Confira os campos destacados." : first,
    fieldErrors,
  );
}
