// lib/admin/session.ts
/**
 * Quem está usando o painel? (segunda trava de segurança, no servidor)
 *
 * - getAdminSession(): dados da pessoa logada, se ela estiver na tabela "admins".
 * - requireAdminPage() / requireOwnerPage(): usados nas páginas do painel.
 * - authorize(): usado nas Server Actions antes de salvar qualquer coisa.
 *
 * Tudo usa a chave pública + a sessão da pessoa: quem decide o que pode
 * ser feito é o RLS do banco. A chave secreta não é usada aqui.
 */
import "server-only";

import { redirect } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";

import { isSupabaseConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

import type { AdminRole } from "./session-types";

export type { AdminRole };

export type AdminSession = {
  userId: string;
  email: string;
  role: AdminRole;
};

export type ServerSupabase = Awaited<ReturnType<typeof createClient>>;

type SessionLookup =
  | { status: "ok"; session: AdminSession }
  | { status: "anonimo" }
  | { status: "sem-acesso" };

const lookupSession = cache(async (): Promise<SessionLookup> => {
  // O painel é sempre gerado na hora (nunca fica em cache).
  await connection();
  if (!isSupabaseConfigured()) return { status: "anonimo" };

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  const userId = typeof claims?.sub === "string" ? claims.sub : null;
  if (!userId) return { status: "anonimo" };

  const { data: admin, error } = await supabase
    .from("admins")
    .select("role, email")
    .eq("user_id", userId)
    .maybeSingle();

  if (error || !admin) return { status: "sem-acesso" };

  const claimEmail = typeof claims?.email === "string" ? claims.email : "";
  return {
    status: "ok",
    session: { userId, email: admin.email || claimEmail, role: admin.role },
  };
});

/** Dados de quem está logado no painel, ou null. */
export async function getAdminSession(): Promise<AdminSession | null> {
  const result = await lookupSession();
  return result.status === "ok" ? result.session : null;
}

/** Páginas do painel: sem login vai para a tela de entrada. */
export async function requireAdminPage(): Promise<AdminSession> {
  const result = await lookupSession();
  if (result.status === "anonimo") redirect("/admin/login");
  if (result.status === "sem-acesso") redirect("/admin/login?erro=sem-acesso");
  return result.session;
}

/** Páginas só do DONO (Aparência e Usuários). */
export async function requireOwnerPage(): Promise<AdminSession> {
  const session = await requireAdminPage();
  if (session.role !== "owner") redirect("/admin?aviso=somente-dono");
  return session;
}

/**
 * Server Actions: confere o acesso e devolve o cliente do Supabase.
 * Retorna { error } (em vez de redirecionar) para o formulário mostrar a mensagem.
 */
export async function authorize(
  level: "admin" | "owner" = "admin",
): Promise<{ supabase: ServerSupabase; session: AdminSession } | { error: string }> {
  if (!isSupabaseConfigured()) {
    return { error: "O Supabase ainda não está configurado (veja o README)." };
  }

  const result = await lookupSession();
  if (result.status !== "ok") {
    return { error: "Sua sessão expirou. Entre novamente no painel." };
  }
  if (level === "owner" && result.session.role !== "owner") {
    return { error: "Somente o dono pode fazer esta alteração." };
  }

  const supabase = await createClient();
  return { supabase, session: result.session };
}
