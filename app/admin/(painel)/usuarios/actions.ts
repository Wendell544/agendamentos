// app/admin/(painel)/usuarios/actions.ts
"use server";

/**
 * Usuários do painel (só o DONO).
 *
 * A chave secreta (SUPABASE_SERVICE_ROLE_KEY) é usada SOMENTE aqui, no
 * servidor, para criar a conta de login, convidar, trocar a senha ou
 * apagar a conta. A permissão de acesso (tabela "admins") é gravada com a
 * sessão do dono, protegida pelo RLS.
 */
import { revalidatePath } from "next/cache";

import { failure, fromZodError, success, type ActionResult } from "@/lib/admin/action";
import { friendlyAuthError, friendlyDbError } from "@/lib/admin/errors";
import { currentOrigin } from "@/lib/admin/origin";
import { authorize, type ServerSupabase } from "@/lib/admin/session";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  adminRoleSchema,
  newAdminSchema,
  setPasswordSchema,
  type NewAdminValues,
  type SetPasswordValues,
} from "@/lib/validations/users";

const NO_SECRET_KEY =
  "Para isso, configure a chave secreta do Supabase (SUPABASE_SERVICE_ROLE_KEY) na Vercel e faça um novo deploy. Veja o README.";

type AdminClient = NonNullable<ReturnType<typeof createAdminClient>>;

/** Procura a conta de login pelo e-mail (as contas do Supabase deste site são poucas). */
async function findUserIdByEmail(admin: AdminClient, email: string): Promise<string | null> {
  const target = email.toLowerCase();
  for (let page = 1; page <= 20; page += 1) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 200 });
    if (error) throw error;
    const found = data.users.find((user) => user.email?.toLowerCase() === target);
    if (found) return found.id;
    if (data.users.length < 200) return null;
  }
  return null;
}

function loadAdmin(supabase: ServerSupabase, adminId: string) {
  return supabase.from("admins").select("id, user_id, email, role").eq("id", adminId).maybeSingle();
}

export async function addAdminUser(values: NewAdminValues): Promise<ActionResult> {
  const auth = await authorize("owner");
  if ("error" in auth) return failure(auth.error);

  const parsed = newAdminSchema.safeParse(values);
  if (!parsed.success) return fromZodError(parsed.error);
  const { email, role, mode, password } = parsed.data;

  const admin = createAdminClient();
  if (!admin) return failure(NO_SECRET_KEY);

  let userId: string | null;
  try {
    userId = await findUserIdByEmail(admin, email);
  } catch (error) {
    return failure(friendlyAuthError(error as { message?: string }, "Não foi possível consultar as contas. Confira a chave secreta."));
  }

  let message: string;
  if (userId) {
    message = "Acesso liberado! Essa pessoa já tinha conta: ela entra com a senha que já usa (ou em “Esqueci minha senha”).";
  } else if (mode === "convite") {
    const { data, error } = await admin.auth.admin.inviteUserByEmail(email, {
      redirectTo: `${await currentOrigin()}/admin/redefinir-senha`,
    });
    if (error || !data.user) return failure(friendlyAuthError(error, "Não foi possível enviar o convite."));
    userId = data.user.id;
    message = "Convite enviado! A pessoa recebe um e-mail para criar a senha (confira o spam).";
  } else {
    const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
    if (error || !data.user) return failure(friendlyAuthError(error, "Não foi possível criar a conta."));
    userId = data.user.id;
    message = "Acesso criado! Passe o e-mail e a senha para a pessoa (ela pode trocar a senha depois).";
  }

  const { data: existing } = await auth.supabase.from("admins").select("id").eq("user_id", userId).maybeSingle();
  if (existing) return failure("Essa pessoa já tem acesso ao painel.");

  const { error } = await auth.supabase.from("admins").insert({ user_id: userId, role });
  if (error) return failure(friendlyDbError(error));

  revalidatePath("/admin/usuarios");
  return success(message);
}

export async function changeAdminRole(adminId: string, role: string): Promise<ActionResult> {
  const auth = await authorize("owner");
  if ("error" in auth) return failure(auth.error);

  const parsedRole = adminRoleSchema.safeParse(role);
  if (!parsedRole.success) return failure("Papel inválido.");

  const { data: target } = await loadAdmin(auth.supabase, adminId);
  if (!target) return failure("Usuário não encontrado. Atualize a página.");
  if (target.user_id === auth.session.userId) {
    return failure("Você não pode mudar o seu próprio papel. Peça a outro dono.");
  }

  const { error } = await auth.supabase.from("admins").update({ role: parsedRole.data }).eq("id", adminId);
  if (error) return failure(friendlyDbError(error));

  revalidatePath("/admin/usuarios");
  return success(parsedRole.data === "owner" ? "Agora essa pessoa também é dona do site." : "Agora essa pessoa é editora.");
}

export async function removeAdmin(adminId: string, deleteAccount: boolean): Promise<ActionResult> {
  const auth = await authorize("owner");
  if ("error" in auth) return failure(auth.error);

  const { data: target } = await loadAdmin(auth.supabase, adminId);
  if (!target) return failure("Usuário não encontrado. Atualize a página.");
  if (target.user_id === auth.session.userId) {
    return failure("Você não pode remover o seu próprio acesso. Peça a outro dono.");
  }

  const { error } = await auth.supabase.from("admins").delete().eq("id", adminId);
  if (error) return failure(friendlyDbError(error));
  revalidatePath("/admin/usuarios");

  if (deleteAccount) {
    const admin = createAdminClient();
    if (!admin) return success(`Acesso removido. A conta de login não foi apagada: ${NO_SECRET_KEY}`);
    const { error: deleteError } = await admin.auth.admin.deleteUser(target.user_id);
    if (deleteError) {
      return success("Acesso removido, mas não foi possível apagar a conta de login. Apague em Authentication → Users no Supabase.");
    }
    return success("Acesso removido e conta de login apagada.");
  }
  return success("Acesso removido. A pessoa não entra mais no painel.");
}

/** Envia um e-mail com o link para a pessoa criar uma nova senha. */
export async function sendPasswordLink(adminId: string): Promise<ActionResult> {
  const auth = await authorize("owner");
  if ("error" in auth) return failure(auth.error);

  const { data: target } = await loadAdmin(auth.supabase, adminId);
  if (!target?.email) return failure("Usuário não encontrado. Atualize a página.");

  const admin = createAdminClient();
  const redirectTo = `${await currentOrigin()}/admin/redefinir-senha`;
  // Com a chave secreta, o link funciona em qualquer navegador; sem ela, usa o fluxo normal.
  const { error } = admin
    ? await admin.auth.resetPasswordForEmail(target.email, { redirectTo })
    : await auth.supabase.auth.resetPasswordForEmail(target.email, { redirectTo });
  if (error) return failure(friendlyAuthError(error, "Não foi possível enviar o e-mail."));
  return success(`Enviamos para ${target.email} um link para criar uma nova senha.`);
}

/** Define uma nova senha para outra pessoa (precisa da chave secreta). */
export async function setAdminPassword(values: SetPasswordValues): Promise<ActionResult> {
  const auth = await authorize("owner");
  if ("error" in auth) return failure(auth.error);

  const parsed = setPasswordSchema.safeParse(values);
  if (!parsed.success) return fromZodError(parsed.error);

  const admin = createAdminClient();
  if (!admin) return failure(NO_SECRET_KEY);

  const { data: target } = await loadAdmin(auth.supabase, parsed.data.adminId);
  if (!target) return failure("Usuário não encontrado. Atualize a página.");

  const { error } = await admin.auth.admin.updateUserById(target.user_id, {
    password: parsed.data.password,
    email_confirm: true,
  });
  if (error) return failure(friendlyAuthError(error, "Não foi possível trocar a senha."));
  return success("Senha alterada! Passe a nova senha para a pessoa.");
}
