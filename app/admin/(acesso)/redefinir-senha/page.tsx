// app/admin/(acesso)/redefinir-senha/page.tsx
/** Criar nova senha (link do e-mail de recuperação ou de convite). */
import type { Metadata } from "next";

import { ResetPasswordForm } from "@/components/admin/auth/reset-password-form";
import { SetupNotice } from "@/components/admin/setup-notice";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { isSupabaseConfigured } from "@/lib/env";

export const metadata: Metadata = { title: "Criar nova senha" };

export default function ResetPasswordPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">Criar nova senha</CardTitle>
        <CardDescription>Escolha uma senha que só você saiba.</CardDescription>
      </CardHeader>
      <CardContent>{isSupabaseConfigured() ? <ResetPasswordForm /> : <SetupNotice />}</CardContent>
    </Card>
  );
}
