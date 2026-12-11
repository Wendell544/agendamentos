// app/admin/(painel)/conta/actions.ts
"use server";

/** Troca a senha de quem está logado. */
import { failure, fromZodError, success, type ActionResult } from "@/lib/admin/action";
import { friendlyAuthError } from "@/lib/admin/errors";
import { authorize } from "@/lib/admin/session";
import { newPasswordSchema, type NewPasswordValues } from "@/lib/validations/auth";

export async function changeOwnPassword(values: NewPasswordValues): Promise<ActionResult> {
  const auth = await authorize();
  if ("error" in auth) return failure(auth.error);

  const parsed = newPasswordSchema.safeParse(values);
  if (!parsed.success) return fromZodError(parsed.error);

  const { error } = await auth.supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return failure(friendlyAuthError(error, "Não foi possível trocar a senha. Tente novamente."));

  return success("Senha alterada! Use a nova senha no próximo acesso.");
}
