// components/admin/account/change-password-form.tsx
"use client";

/** Formulário "Trocar minha senha". */
import { zodResolver } from "@hookform/resolvers/zod";
import { KeyRound } from "lucide-react";
import { Controller, useForm } from "react-hook-form";

import { changeOwnPassword } from "@/app/admin/(painel)/conta/actions";
import { PasswordInput } from "@/components/admin/password-input";
import { useAction } from "@/components/admin/use-action";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { newPasswordSchema, type NewPasswordValues } from "@/lib/validations/auth";

export function ChangePasswordForm() {
  const form = useForm<NewPasswordValues>({
    resolver: zodResolver(newPasswordSchema),
    defaultValues: { password: "", confirm: "" },
  });
  const { pending, run } = useAction(changeOwnPassword, { form });

  const onSubmit = form.handleSubmit(async (values) => {
    const result = await run(values);
    if (result.ok) form.reset({ password: "", confirm: "" });
  });

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-6">
      <FieldGroup>
        <Controller
          name="password"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="nova-senha">Nova senha</FieldLabel>
              <PasswordInput {...field} id="nova-senha" autoComplete="new-password" aria-invalid={fieldState.invalid} />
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
              <PasswordInput {...field} id="confirmar-senha" autoComplete="new-password" aria-invalid={fieldState.invalid} />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
      </FieldGroup>
      <Button type="submit" disabled={pending} className="self-start">
        {pending ? <Spinner /> : <KeyRound />}
        {pending ? "Salvando..." : "Trocar senha"}
      </Button>
    </form>
  );
}
