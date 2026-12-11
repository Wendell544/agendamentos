// components/admin/auth/forgot-password-form.tsx
"use client";

/** Pede o link para criar uma nova senha. */
import { zodResolver } from "@hookform/resolvers/zod";
import { MailCheck, Send } from "lucide-react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";

import { requestPasswordReset } from "@/app/admin/(acesso)/actions";
import { useAction } from "@/components/admin/use-action";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { forgotPasswordSchema, type ForgotPasswordValues } from "@/lib/validations/auth";

export function ForgotPasswordForm() {
  const [sentMessage, setSentMessage] = useState<string | null>(null);
  const form = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });
  const { pending, run } = useAction(requestPasswordReset, { form, silent: true });

  if (sentMessage) {
    return (
      <Alert>
        <MailCheck />
        <AlertTitle>Pronto! Confira seu e-mail.</AlertTitle>
        <AlertDescription>{sentMessage}</AlertDescription>
      </Alert>
    );
  }

  return (
    <form
      noValidate
      onSubmit={form.handleSubmit(async (values) => {
        const result = await run(values);
        if (result.ok) setSentMessage(result.message ?? "Enviamos o link para o seu e-mail.");
      })}
      className="flex flex-col gap-6"
    >
      <Controller
        name="email"
        control={form.control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor="email">E-mail de acesso</FieldLabel>
            <Input
              {...field}
              id="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              autoFocus
              aria-invalid={fieldState.invalid}
            />
            <FieldError errors={[fieldState.error]} />
          </Field>
        )}
      />
      <Button type="submit" size="lg" disabled={pending} className="w-full">
        {pending ? <Spinner /> : <Send />}
        {pending ? "Enviando..." : "Enviar link"}
      </Button>
    </form>
  );
}
