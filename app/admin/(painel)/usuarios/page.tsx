// app/admin/(painel)/usuarios/page.tsx
/** USUÁRIOS (só o dono): quem pode entrar no painel e com qual papel. */
import { KeyRound } from "lucide-react";
import type { Metadata } from "next";

import { AdminPageHeader } from "@/components/admin/page-header";
import { UsersManager, type AdminUserRow } from "@/components/admin/users/users-manager";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { getAdminSettings } from "@/lib/admin/data";
import { requireOwnerPage } from "@/lib/admin/session";
import { formatInZone } from "@/lib/format";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Usuários" };

type AccountInfo = { lastSignInAt: string | null; invitedAt: string | null; confirmed: boolean };

/** Último acesso de cada conta (só com a chave secreta; roda apenas no servidor). */
async function loadAccounts(): Promise<Map<string, AccountInfo> | null> {
  const admin = createAdminClient();
  if (!admin) return null;
  const accounts = new Map<string, AccountInfo>();
  const { data, error } = await admin.auth.admin.listUsers({ page: 1, perPage: 200 });
  if (error) return accounts;
  for (const user of data.users) {
    accounts.set(user.id, {
      lastSignInAt: user.last_sign_in_at ?? null,
      invitedAt: user.invited_at ?? null,
      confirmed: Boolean(user.email_confirmed_at),
    });
  }
  return accounts;
}

export default async function UsersPage() {
  const session = await requireOwnerPage();
  const [supabase, settings, accounts] = await Promise.all([createClient(), getAdminSettings(), loadAccounts()]);
  const { data: admins } = await supabase
    .from("admins")
    .select("id, user_id, email, role, created_at")
    .order("created_at");

  const rows: AdminUserRow[] = (admins ?? []).map((admin) => {
    const account = accounts?.get(admin.user_id);
    let status: string | null = null;
    let pendingInvite = false;
    if (account) {
      if (account.lastSignInAt) {
        status = `Último acesso em ${formatInZone(account.lastSignInAt, settings.timezone, "dd/MM/yyyy 'às' HH:mm")}`;
      } else if (account.invitedAt && !account.confirmed) {
        pendingInvite = true;
        status = "Ainda não aceitou o convite. Se precisar, envie o link para criar a senha de novo.";
      } else {
        status = "Ainda não entrou no painel.";
      }
    }
    return {
      id: admin.id,
      email: admin.email,
      role: admin.role,
      isSelf: admin.user_id === session.userId,
      status,
      pendingInvite,
    };
  });

  return (
    <>
      <AdminPageHeader
        title="Usuários"
        description="Quem pode entrar no painel. Dê acesso a funcionários como Editor: eles cuidam do dia a dia sem mexer no que é só do dono."
      />
      {accounts === null ? (
        <Alert className="mb-6">
          <KeyRound />
          <AlertTitle>Falta a chave secreta para adicionar pessoas</AlertTitle>
          <AlertDescription>
            Você já pode mudar papéis e remover acessos. Para adicionar pessoas, trocar senhas e apagar contas,
            configure a variável <code>SUPABASE_SERVICE_ROLE_KEY</code> na Vercel (ela fica só no servidor) e faça um
            novo deploy. O passo a passo está no README.
          </AlertDescription>
        </Alert>
      ) : null}
      <UsersManager initialRows={rows} canManageAccounts={accounts !== null} />
    </>
  );
}
