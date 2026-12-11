// components/admin/auth/reset-password-form.tsx
"use client";

/**
 * Criar nova senha (ou a primeira senha de quem foi convidado).
 *
 * A pessoa chega aqui pelo link do e-mail. O link pode vir em formatos
 * diferentes, conforme a configuração do Supabase:
 *  - ?token_hash=...&type=recovery  (modelo de e-mail recomendado no README)
 *  - ?code=...                      (mesmo navegador em que pediu o link)
 *  - #access_token=...              (convites enviados pelo painel)
 */
import { zodResolver } from "@hookform/resolvers/zod";
import type { EmailOtpType } from "@supabase/supabase-js";
import { CircleAlert, KeyRound } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import { PasswordInput } from "@/components/admin/password-input";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { friendlyAuthError } from "@/lib/admin/errors";
import { createClient } from "@/lib/supabase/client";
import { newPasswordSchema, type NewPasswordValues } from "@/lib/validations/auth";

type State =
  | { status: "verificando" }
  | { status: "pronto"; email: string }
  | { status: "erro"; message: string };

const OTP_TYPES: EmailOtpType[] = ["recovery", "invite", "signup", "magiclink", "email_change", "email"];

function linkError(code: string | null | undefined): string {
  if (code === "otp_expired") return "Este link expirou ou já foi usado. Peça um novo link abaixo.";
  return "Este link é inválido ou expirou. Peça um novo link abaixo.";
}

export function ResetPasswordForm() {
  const router = useRouter();
  const [state, setState] = useState<State>({ status: "verificando" });
  const [saving, setSaving] = useState(false);
  const form = useForm<NewPasswordValues>({
    resolver: zodResolver(newPasswordSchema),
    defaultValues: { password: "", confirm: "" },
  });

  useEffect(() => {
    let active = true;

    async function prepare() {
      const supabase = createClient();
      // Espera o Supabase ler o link (no formato ?code= ele faz a troca sozinho).
      const { data: initial } = await supabase.auth.getSession();

      const url = new URL(window.location.href);
      const query = url.searchParams;
      const hash = new URLSearchParams(url.hash.replace(/^#/, ""));
      const errorCode = hash.get("error_code") ?? query.get("error_code");
      const hasError = Boolean(errorCode || hash.get("error_description") || query.get("error_description"));

      let session = initial.session;
      let message: string | null = null;

      if (hasError) {
        session = null;
        message = linkError(errorCode);
      } else {
        const tokenHash = query.get("token_hash");
        const type = query.get("type") as EmailOtpType | null;
        const accessToken = hash.get("access_token");
        const refreshToken = hash.get("refresh_token");
        const code = query.get("code");

        if (tokenHash && type && OTP_TYPES.includes(type)) {
          const { data, error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
          session = data.session;
          if (error) message = linkError(error.code);
        } else if (accessToken && refreshToken) {
          const { data, error } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });
          session = data.session;
          if (error) message = linkError(error.code);
        } else if (code) {
          const { data, error } = await supabase.auth.exchangeCodeForSession(code);
          session = data.session;
          if (error) {
            message =
              "Abra o link no mesmo navegador e aparelho em que você pediu a nova senha, ou peça um novo link abaixo.";
          }
        }
      }

      // Tira códigos e tokens do endereço da página.
      if (url.search || url.hash) {
        window.history.replaceState(window.history.state, "", url.pathname);
      }
      if (!active) return;

      if (session) {
        setState({ status: "pronto", email: session.user.email ?? "" });
      } else {
        setState({
          status: "erro",
          message:
            message ??
            "Abra esta página pelo link que enviamos para o seu e-mail. Se ele expirou, peça um novo link abaixo.",
        });
      }
    }

    void prepare();
    return () => {
      active = false;
    };
  }, []);

  const onSubmit = form.handleSubmit(async ({ password }) => {
    setSaving(true);
    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({ password });
    setSaving(false);

    if (error) {
      toast.error(friendlyAuthError(error, "Não foi possível salvar a nova senha. Tente novamente."));
      return;
    }
    toast.success("Nova senha salva! Bem-vindo(a) ao painel.");
    router.replace("/admin");
    router.refresh();
  });

  if (state.status === "verificando") {
    return (
      <div className="flex items-center justify-center gap-2 py-8 text-muted-foreground" role="status">
        <Spinner /> Conferindo o link...
      </div>
    );
  }

  if (state.status === "erro") {
    return (
      <div className="flex flex-col gap-4">
        <Alert variant="destructive">
          <CircleAlert />
          <AlertTitle>Não foi possível abrir o link</AlertTitle>
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
        <Button asChild variant="outline" className="w-full">
          <Link href="/admin/esqueci-senha">Pedir um novo link</Link>
        </Button>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-6">
      {state.email ? (
        <p className="text-sm text-muted-foreground">
          Criando a senha de <strong className="text-foreground">{state.email}</strong>
        </p>
      ) : null}
      <FieldGroup>
        <Controller
          name="password"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="nova-senha">Nova senha</FieldLabel>
              <PasswordInput
                {...field}
                id="nova-senha"
                autoComplete="new-password"
                autoFocus
                aria-invalid={fieldState.invalid}
              />
              <FieldDescription>Pelo menos 8 caracteres. Misture letras e números.</FieldDescription>
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        <Controller
          name="confirm"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="confirmar-senha">Repita a nova senha</FieldLabel>
              <PasswordInput
                {...field}
                id="confirmar-senha"
                autoComplete="new-password"
                aria-invalid={fieldState.invalid}
              />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
      </FieldGroup>
      <Button type="submit" size="lg" disabled={saving} className="w-full">
        {saving ? <Spinner /> : <KeyRound />}
        {saving ? "Salvando..." : "Salvar nova senha"}
      </Button>
    </form>
  );
}
