// app/admin/(acesso)/esqueci-senha/page.tsx
/** Pedir o link para criar uma nova senha. */
import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { ForgotPasswordForm } from "@/components/admin/auth/forgot-password-form";
import { SetupNotice } from "@/components/admin/setup-notice";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { isSupabaseConfigured } from "@/lib/env";

export const metadata: Metadata = { title: "Esqueci minha senha" };

export default function ForgotPasswordPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">Esqueci minha senha</CardTitle>
        <CardDescription>
          Digite o seu e-mail de acesso. Vamos enviar um link para você criar uma nova senha.
        </CardDescription>
      </CardHeader>
      <CardContent>{isSupabaseConfigured() ? <ForgotPasswordForm /> : <SetupNotice />}</CardContent>
      <CardFooter>
        <Link
          href="/admin/login"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Voltar para o login
        </Link>
      </CardFooter>
    </Card>
  );
}
