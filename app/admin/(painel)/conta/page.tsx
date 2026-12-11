// app/admin/(painel)/conta/page.tsx
/** MINHA CONTA: dados de acesso e troca de senha. */
import { LogOut } from "lucide-react";
import type { Metadata } from "next";

import { signOut } from "@/app/admin/(acesso)/actions";
import { ChangePasswordForm } from "@/components/admin/account/change-password-form";
import { AdminPageHeader } from "@/components/admin/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requireAdminPage } from "@/lib/admin/session";
import { ROLE_LABELS } from "@/lib/admin/session-types";

export const metadata: Metadata = { title: "Minha conta" };

export default async function AccountPage() {
  const session = await requireAdminPage();
  const role = ROLE_LABELS[session.role];

  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <AdminPageHeader title="Minha conta" description="Seus dados de acesso ao painel." />

      <Card>
        <CardHeader>
          <CardTitle>Acesso</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-4 text-sm sm:grid-cols-[8rem_1fr]">
            <dt className="text-muted-foreground">E-mail</dt>
            <dd className="font-medium break-all">{session.email || "—"}</dd>
            <dt className="text-muted-foreground">Papel</dt>
            <dd>
              <span className="font-medium">{role.label}</span>
              <span className="block text-muted-foreground">{role.help}</span>
            </dd>
          </dl>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Trocar minha senha</CardTitle>
          <CardDescription>Depois de trocar, use a nova senha para entrar.</CardDescription>
        </CardHeader>
        <CardContent>
          <ChangePasswordForm />
        </CardContent>
      </Card>

      <form action={signOut}>
        <Button type="submit" variant="outline">
          <LogOut />
          Sair do painel
        </Button>
      </form>
    </div>
  );
}
