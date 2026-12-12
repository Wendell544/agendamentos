// components/booking/lookup-form.tsx
"use client";

/** /meu-agendamento: consultar e cancelar um agendamento com código + WhatsApp. */
import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarDays, Clock, Scissors, Search, User } from "lucide-react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import { WhatsappIcon } from "@/components/icons/social";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { customerErrorMessage } from "@/lib/booking/errors";
import { APPOINTMENT_STATUS, isAppointmentStatus } from "@/lib/booking/status";
import { capitalize, formatClock, formatLongDate, formatPrice } from "@/lib/format";
import { createClient } from "@/lib/supabase/client";
import { lookupSchema, type LookupFormValues } from "@/lib/validations/booking";
import { onlyDigits, whatsappLink } from "@/lib/whatsapp";

import { PhoneInput } from "./phone-input";

type Appointment = {
  code: string;
  status: string;
  starts_at: string;
  ends_at: string;
  item_name: string;
  price: number | null;
  professional_name: string | null;
  customer_name: string;
  can_cancel: boolean;
};

type LookupFormProps = {
  initialCode: string;
  timezone: string;
  whatsapp: string;
  showProfessional: boolean;
};

export function LookupForm({ initialCode, timezone, whatsapp, showProfessional }: LookupFormProps) {
  const [appointment, setAppointment] = useState<Appointment | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [credentials, setCredentials] = useState<LookupFormValues | null>(null);

  const form = useForm<LookupFormValues>({
    resolver: zodResolver(lookupSchema),
    defaultValues: { code: initialCode, phone: "" },
  });

  const search = async (values: LookupFormValues) => {
    setNotFound(false);
    const { data, error } = await createClient().rpc("get_appointment_by_code", {
      p_code: values.code.trim().toUpperCase(),
      p_phone: onlyDigits(values.phone),
    });
    if (error) {
      toast.error("Não foi possível consultar agora. Tente novamente.");
      return;
    }
    if (!data) {
      setAppointment(null);
      setNotFound(true);
      return;
    }
    setCredentials(values);
    setAppointment(data as Appointment);
  };

  const cancel = async () => {
    if (!credentials) return;
    setCancelling(true);
    const { data, error } = await createClient().rpc("cancel_appointment_by_code", {
      p_code: credentials.code.trim().toUpperCase(),
      p_phone: onlyDigits(credentials.phone),
    });
    setCancelling(false);
    if (error) {
      toast.error(customerErrorMessage(error, "Não foi possível cancelar agora. Verifique sua internet e tente de novo."));
      return;
    }
    setAppointment(data as Appointment);
    toast.success("Agendamento cancelado.");
  };

  const status = appointment && isAppointmentStatus(appointment.status) ? APPOINTMENT_STATUS[appointment.status] : null;
  const contact = whatsappLink(whatsapp, appointment ? `Olá! Sobre o meu agendamento ${appointment.code}...` : null);

  return (
    <div className="mx-auto grid max-w-4xl gap-8 lg:grid-cols-2">
      <form
        onSubmit={form.handleSubmit(search)}
        noValidate
        className="flex flex-col gap-6 rounded-xl border bg-card p-6 text-card-foreground"
      >
        <FieldGroup>
          <Controller
            name="code"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="codigo">Código do agendamento</FieldLabel>
                <Input
                  {...field}
                  id="codigo"
                  autoComplete="off"
                  autoCapitalize="characters"
                  placeholder="Ex.: 9KY4EQ"
                  onChange={(event) => field.onChange(event.target.value.toUpperCase())}
                  aria-invalid={fieldState.invalid}
                  className="h-11 font-mono tracking-widest uppercase"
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
                <FieldLabel htmlFor="telefone">WhatsApp usado no agendamento</FieldLabel>
                <PhoneInput
                  id="telefone"
                  name={field.name}
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  ref={field.ref}
                  aria-invalid={fieldState.invalid}
                  className="h-11"
                />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
        </FieldGroup>
        <Button type="submit" variant="theme" size="lg" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting ? <Spinner /> : <Search aria-hidden="true" />}
          Consultar
        </Button>
      </form>

      <div aria-live="polite">
        {notFound ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed p-8 text-center">
            <p className="font-semibold">Agendamento não encontrado</p>
            <p className="text-sm text-muted-foreground">
              Confira o código e o número de WhatsApp informados no agendamento.
            </p>
          </div>
        ) : null}

        {appointment && status ? (
          <div className="flex flex-col gap-5 rounded-xl border bg-card p-6 text-card-foreground">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs text-muted-foreground">Código</p>
                <p className="font-mono text-2xl font-semibold tracking-[0.2em]">{appointment.code}</p>
              </div>
              <Badge className={status.className}>{status.label}</Badge>
            </div>
            <dl className="flex flex-col gap-3 text-sm">
              <div className="flex items-center gap-3">
                <Scissors className="size-4 text-muted-foreground" aria-hidden="true" />
                <dt className="sr-only">Serviço</dt>
                <dd className="font-medium">
                  {appointment.item_name}
                  {appointment.price !== null ? (
                    <span className="font-normal text-muted-foreground"> · {formatPrice(appointment.price)}</span>
                  ) : null}
                </dd>
              </div>
              {showProfessional ? (
                <div className="flex items-center gap-3">
                  <User className="size-4 text-muted-foreground" aria-hidden="true" />
                  <dt className="sr-only">Profissional</dt>
                  <dd>{appointment.professional_name ?? "Qualquer profissional"}</dd>
                </div>
              ) : null}
              <div className="flex items-center gap-3">
                <CalendarDays className="size-4 text-muted-foreground" aria-hidden="true" />
                <dt className="sr-only">Data</dt>
                <dd>{capitalize(formatLongDate(appointment.starts_at, timezone))}</dd>
              </div>
              <div className="flex items-center gap-3">
                <Clock className="size-4 text-muted-foreground" aria-hidden="true" />
                <dt className="sr-only">Horário</dt>
                <dd>{formatClock(appointment.starts_at, timezone)}</dd>
              </div>
            </dl>

            <div className="flex flex-col gap-3 border-t pt-5">
              {appointment.can_cancel ? (
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="outline" className="border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive">
                      Cancelar agendamento
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Cancelar este agendamento?</AlertDialogTitle>
                      <AlertDialogDescription>
                        O horário de {formatClock(appointment.starts_at, timezone)} fica livre para outra pessoa.
                        Para marcar de novo, será preciso fazer um novo agendamento.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Voltar</AlertDialogCancel>
                      <AlertDialogAction onClick={cancel} disabled={cancelling} className="bg-destructive text-white hover:bg-destructive/90">
                        {cancelling ? <Spinner /> : null}
                        Sim, cancelar
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              ) : appointment.status === "pendente" || appointment.status === "confirmado" ? (
                <p className="text-sm text-muted-foreground">
                  O prazo para cancelar pelo site já passou. Fale com a gente pelo WhatsApp.
                </p>
              ) : null}
              {contact ? (
                <Button asChild variant="ghost">
                  <a href={contact} target="_blank" rel="noopener noreferrer">
                    <WhatsappIcon className="size-4" />
                    Falar com a empresa
                  </a>
                </Button>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
