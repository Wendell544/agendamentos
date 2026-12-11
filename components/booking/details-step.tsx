// components/booking/details-step.tsx
"use client";

/** Etapa 5: nome, WhatsApp, e-mail (opcional) e observações. */
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { customerSchema, type CustomerFormValues } from "@/lib/validations/booking";

import { PhoneInput } from "./phone-input";

type DetailsStepProps = {
  defaultValues: CustomerFormValues;
  submitting: boolean;
  onSubmit: (values: CustomerFormValues) => void;
};

export function DetailsStep({ defaultValues, submitting, onSubmit }: DetailsStepProps) {
  const form = useForm<CustomerFormValues>({
    resolver: zodResolver(customerSchema),
    defaultValues,
  });

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="flex flex-col gap-6">
      <FieldGroup>
        <Controller
          name="name"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="nome">Seu nome</FieldLabel>
              <Input
                {...field}
                id="nome"
                autoComplete="name"
                aria-invalid={fieldState.invalid}
                className="h-11"
              />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        <Controller
          name="phone"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="whatsapp">WhatsApp</FieldLabel>
              <PhoneInput
                id="whatsapp"
                name={field.name}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                ref={field.ref}
                aria-invalid={fieldState.invalid}
                className="h-11"
              />
              <FieldDescription>Usamos para confirmar e, se precisar, avisar sobre o horário.</FieldDescription>
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        <Controller
          name="email"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="email">
                E-mail <span className="font-normal text-muted-foreground">(opcional)</span>
              </FieldLabel>
              <Input
                {...field}
                value={field.value ?? ""}
                id="email"
                type="email"
                autoComplete="email"
                inputMode="email"
                aria-invalid={fieldState.invalid}
                className="h-11"
              />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        <Controller
          name="notes"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="observacoes">
                Observações <span className="font-normal text-muted-foreground">(opcional)</span>
              </FieldLabel>
              <Textarea
                {...field}
                value={field.value ?? ""}
                id="observacoes"
                rows={3}
                maxLength={500}
                placeholder="Alguma informação importante para o atendimento?"
                aria-invalid={fieldState.invalid}
              />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
      </FieldGroup>

      <Button type="submit" variant="theme" size="xl" disabled={submitting} className="w-full sm:w-auto sm:self-end">
        {submitting ? <Spinner /> : null}
        {submitting ? "Confirmando..." : "Confirmar agendamento"}
      </Button>
    </form>
  );
}
