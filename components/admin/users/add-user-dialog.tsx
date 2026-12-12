// components/admin/users/add-user-dialog.tsx
"use client";

/** Dar acesso ao painel para outra pessoa (por convite ou com senha). */
import { zodResolver } from "@hookform/resolvers/zod";
import { UserPlus } from "lucide-react";
import { Controller, useForm, useWatch } from "react-hook-form";

import { addAdminUser } from "@/app/admin/(painel)/usuarios/actions";
import { TextField } from "@/components/admin/form-fields";
import { PasswordInput } from "@/components/admin/password-input";
import { useAction } from "@/components/admin/use-action";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Spinner } from "@/components/ui/spinner";
import { newAdminSchema, type NewAdminValues } from "@/lib/validations/users";

import { ROLE_INFO } from "./roles";

type AddUserDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDone: () => void;
};

export function AddUserDialog({ open, onOpenChange, onDone }: AddUserDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Adicionar pessoa</DialogTitle>
          <DialogDescription>Ela vai entrar no painel com o próprio e-mail e senha.</DialogDescription>
        </DialogHeader>
        {open ? <AddUserForm onDone={onDone} onCancel={() => onOpenChange(false)} /> : null}
      </DialogContent>
    </Dialog>
  );
}

function AddUserForm({ onDone, onCancel }: { onDone: () => void; onCancel: () => void }) {
  const form = useForm<NewAdminValues>({
    resolver: zodResolver(newAdminSchema),
    defaultValues: { email: "", role: "editor", mode: "convite", password: "" },
  });
  const { control } = form;
  const mode = useWatch({ control, name: "mode" });
  const { pending, run } = useAction(addAdminUser, { form, onSuccess: onDone });

  return (
    <form noValidate onSubmit={form.handleSubmit((values) => run(values))} className="flex flex-col gap-6">
      <FieldGroup>
        <TextField
          control={control}
          name="email"
          label="E-mail"
          type="email"
          autoComplete="off"
          maxLength={150}
          placeholder="pessoa@email.com"
        />

        <Controller
          control={control}
          name="role"
          render={({ field }) => (
            <Field>
              <FieldLabel>Papel</FieldLabel>
              <RadioGroup value={field.value} onValueChange={field.onChange} className="gap-3">
                {(["editor", "owner"] as const).map((role) => (
                  <label key={role} className="flex cursor-pointer items-start gap-3 rounded-lg border p-3 has-[[data-state=checked]]:border-primary">
                    <RadioGroupItem value={role} className="mt-0.5" />
                    <span>
                      <span className="block text-sm font-medium">{ROLE_INFO[role].label}</span>
                      <span className="block text-sm text-muted-foreground">{ROLE_INFO[role].help}</span>
                    </span>
                  </label>
                ))}
              </RadioGroup>
            </Field>
          )}
        />

        <Controller
          control={control}
          name="mode"
          render={({ field }) => (
            <Field>
              <FieldLabel>Como a pessoa vai criar a senha?</FieldLabel>
              <RadioGroup value={field.value} onValueChange={field.onChange} className="gap-2">
                <label className="flex items-center gap-2 text-sm">
                  <RadioGroupItem value="convite" />
                  Enviar convite por e-mail (ela mesma cria a senha)
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <RadioGroupItem value="senha" />
                  Eu defino uma senha agora e passo para ela
                </label>
              </RadioGroup>
              {field.value === "convite" ? (
                <FieldDescription>
                  O e-mail é enviado pelo Supabase. Se não chegar, confira o spam ou use a outra opção.
                </FieldDescription>
              ) : null}
            </Field>
          )}
        />

        {mode === "senha" ? (
          <Controller
            control={control}
            name="password"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid || undefined}>
                <FieldLabel htmlFor="novo-usuario-senha">Senha</FieldLabel>
                <PasswordInput
                  id="novo-usuario-senha"
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  autoComplete="new-password"
                  maxLength={72}
                  aria-invalid={fieldState.invalid || undefined}
                />
                <FieldDescription>Pelo menos 8 caracteres. A pessoa pode trocar depois.</FieldDescription>
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
        ) : null}
      </FieldGroup>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel} disabled={pending}>
          Cancelar
        </Button>
        <Button type="submit" disabled={pending}>
          {pending ? <Spinner /> : <UserPlus />}
          {mode === "convite" ? "Enviar convite" : "Criar acesso"}
        </Button>
      </DialogFooter>
    </form>
  );
}
