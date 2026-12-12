// app/admin/(acesso)/actions.ts
"use server";

/**
 * Ações de acesso ao painel: entrar, sair e pedir link de nova senha.
 * Rodam no servidor; os cookies de login são gravados aqui.
 */
import { redirect } from "next/navigation";

import { failure, fromZodError, success, type ActionResult } from "@/lib/admin/action";
import { friendlyAuthError } from "@/lib/admin/errors";
import { currentOrigin } from "@/lib/admin/origin";
import { safeAdminRedirect } from "@/lib/admin/redirect";
import { isSupabaseConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import {
  forgotPasswordSchema,
  loginSchema,
  type ForgotPasswordValues,
  type LoginValues,
} from "@/lib/validations/auth";

const NOT_CONFIGURED = "O Supabase ainda não está configurado. Veja o passo a passo no README.";

export async function signIn(
  values: LoginValues,
  redirectTo?: string,
): Promise<ActionResult<{ redirectTo: string }>> {
  if (!isSupabaseConfigured()) return failure(NOT_CONFIGURED);

  const parsed = loginSchema.safeParse(values);
  if (!parsed.success) return fromZodError(parsed.error);

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return failure(friendlyAuthError(error, "Não foi possível entrar. Tente novamente."));

  // Só quem está na tabela "admins" entra no painel.
  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (isAdmin !== true) {
    await supabase.auth.signOut({ scope: "local" });
    return failure(
      "Este usuário não tem acesso ao painel. Peça ao dono do site para liberar o seu acesso.",
    );
  }

  return success(undefined, { redirectTo: safeAdminRedirect(redirectTo) });
}

export async function signOut() {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    await supabase.auth.signOut({ scope: "local" });
  }
  redirect("/admin/login?saiu=1");
}

export async function requestPasswordReset(values: ForgotPasswordValues): Promise<ActionResult> {
  if (!isSupabaseConfigured()) return failure(NOT_CONFIGURED);

  const parsed = forgotPasswordSchema.safeParse(values);
  if (!parsed.success) return fromZodError(parsed.error);

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${await currentOrigin()}/admin/redefinir-senha`,
  });

  // Por segurança, não contamos se o e-mail existe ou não.
  if (error && (error.status === 429 || error.code?.startsWith("over_"))) {
    return failure(friendlyAuthError(error));
  }
  return success(
    "Se este e-mail tiver acesso ao painel, você vai receber um link para criar uma nova senha. Confira também a caixa de spam.",
  );
}
