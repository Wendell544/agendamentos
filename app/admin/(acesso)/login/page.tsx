// app/admin/(acesso)/login/page.tsx
/** Tela de entrada do painel. */
import { CircleAlert, CircleCheck } from "lucide-react";
import type { Metadata } from "next";

import { LoginForm } from "@/components/admin/auth/login-form";
import { SetupNotice } from "@/components/admin/setup-notice";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { isSupabaseConfigured } from "@/lib/env";
import { firstParam } from "@/lib/utils";

export const metadata: Metadata = { title: "Entrar" };

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const MESSAGES: Record<string, { text: string; tone: "erro" | "ok" }> = {
  "sem-acesso": {
    text: "Este usuário não tem acesso ao painel. Entre com outra conta ou peça acesso ao dono do site.",
    tone: "erro",
  },
  "sessao-expirada": { text: "Sua sessão expirou. Entre novamente.", tone: "erro" },
};

export default async function LoginPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const error = MESSAGES[firstParam(params.erro) ?? ""];
  const loggedOut = firstParam(params.saiu) === "1";
  const redirectTo = firstParam(params.voltar);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">Entrar no painel</CardTitle>
        <CardDescription>Use o e-mail e a senha cadastrados para você.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        {error ? (
          <Alert variant="destructive">
            <CircleAlert />
            <AlertDescription>{error.text}</AlertDescription>
          </Alert>
        ) : null}
        {loggedOut && !error ? (
          <Alert>
            <CircleCheck />
            <AlertDescription>Você saiu do painel com segurança.</AlertDescription>
          </Alert>
        ) : null}
        {isSupabaseConfigured() ? <LoginForm redirectTo={redirectTo} /> : <SetupNotice />}
      </CardContent>
    </Card>
  );
}
