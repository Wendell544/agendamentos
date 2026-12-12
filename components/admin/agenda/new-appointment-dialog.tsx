// components/admin/agenda/new-appointment-dialog.tsx
"use client";

/** Novo agendamento feito pelo painel (cliente que ligou, chegou na hora, etc.). */
import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarPlus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";

import { createManualAppointment } from "@/app/admin/(painel)/agenda/actions";
import { TextField, TextareaField } from "@/components/admin/form-fields";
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
import { Field, FieldError, FieldGroup, FieldLabel, FieldSeparator } from "@/components/ui/field";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import type { AgendaService } from "@/lib/admin/agenda";
import { capitalize, formatClock, formatDuration, formatInZone } from "@/lib/format";
import { manualAppointmentSchema, type ManualAppointmentValues } from "@/lib/validations/agenda";

import { SlotPicker, type PickedSlot } from "./slot-picker";

type NewAppointmentDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  services: AgendaService[];
  professionalsForItem: (itemId: string | null) => { id: string; name: string }[];
  usesProfessionals: boolean;
  timezone: string;
  initialDay: string;
  initialProfessionalId: string | null;
  onCreated: (result: { id: string; day: string }) => void;
};

export function NewAppointmentDialog({ open, onOpenChange, ...props }: NewAppointmentDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Novo agendamento</DialogTitle>
          <DialogDescription>
            Para clientes que agendaram por telefone, WhatsApp ou chegaram na hora.
          </DialogDescription>
        </DialogHeader>
        {open ? <NewAppointmentForm {...props} onCancel={() => onOpenChange(false)} /> : null}
      </DialogContent>
    </Dialog>
  );
}

function NewAppointmentForm({
  services,
  professionalsForItem,
  usesProfessionals,
  timezone,
  initialDay,
  initialProfessionalId,
  onCreated,
  onCancel,
}: Omit<NewAppointmentDialogProps, "open" | "onOpenChange"> & { onCancel: () => void }) {
  const firstService = services[0]?.id ?? "";
  const form = useForm<ManualAppointmentValues>({
    resolver: zodResolver(manualAppointmentSchema),
    defaultValues: {
      itemId: firstService,
      professionalId: null,
      startsAt: "",
      customerName: "",
      customerPhone: "",
      customerEmail: "",
      notes: "",
      status: "confirmado",
    },
  });
  const { control } = form;
  const itemId = useWatch({ control, name: "itemId" });
  const eligible = professionalsForItem(itemId || null);

  const [day, setDay] = useState(initialDay);
  const [pickerPro, setPickerPro] = useState<string | null>(
    initialProfessionalId && professionalsForItem(firstService || null).some((pro) => pro.id === initialProfessionalId)
      ? initialProfessionalId
      : null,
  );
  const [picked, setPicked] = useState<PickedSlot | null>(null);

  const { pending, run } = useAction(createManualAppointment, { form, onSuccess: (data) => data && onCreated(data) });

  const pick = (value: PickedSlot | null) => {
    setPicked(value);
    form.setValue("startsAt", value?.startsAt ?? "", { shouldValidate: form.formState.isSubmitted });
    form.setValue("professionalId", usesProfessionals ? (value?.professionalId ?? null) : null, {
      shouldValidate: form.formState.isSubmitted,
    });
  };

  if (services.length === 0) {
    return (
      <div className="flex flex-col gap-4">
        <p className="text-sm text-muted-foreground">
          Ainda não há serviços ativos no catálogo. Cadastre pelo menos um serviço (com duração) para agendar.
        </p>
        <DialogFooter>
          <Button variant="outline" onClick={onCancel}>
            Fechar
          </Button>
          <Button asChild>
            <Link href="/admin/catalogo/novo?tipo=service">Cadastrar serviço</Link>
          </Button>
        </DialogFooter>
      </div>
    );
  }

  const pickedPro = picked?.professionalId ? eligible.find((pro) => pro.id === picked.professionalId)?.name : null;

  return (
    <form noValidate onSubmit={form.handleSubmit((values) => run(values))} className="flex flex-col gap-6">
      <FieldGroup>
        <Controller
          control={control}
          name="itemId"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid || undefined}>
              <FieldLabel htmlFor="novo-servico">Serviço</FieldLabel>
              <Select
                value={field.value}
                onValueChange={(value) => {
                  field.onChange(value);
                  pick(null);
                  if (pickerPro && !professionalsForItem(value).some((pro) => pro.id === pickerPro)) {
                    setPickerPro(null);
                  }
                }}
              >
                <SelectTrigger id="novo-servico" className="w-full" aria-invalid={fieldState.invalid || undefined}>
                  <SelectValue placeholder="Escolha o serviço" />
                </SelectTrigger>
                <SelectContent>
                  {services.map((service) => (
                    <SelectItem key={service.id} value={service.id}>
                      {service.name} · {formatDuration(service.durationMinutes)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />

        <div className="flex flex-col gap-2">
          <SlotPicker
            itemId={itemId || null}
            professionalId={pickerPro}
            onProfessionalChange={setPickerPro}
            professionals={eligible}
            usesProfessionals={usesProfessionals}
            day={day}
            onDayChange={setDay}
            timezone={timezone}
            value={picked}
            onChange={pick}
          />
          <FieldError errors={[form.formState.errors.startsAt ?? form.formState.errors.professionalId]} />
          {picked ? (
            <p className="rounded-lg bg-muted px-3 py-2 text-sm">
              Horário escolhido:{" "}
              <strong>
                {capitalize(formatInZone(picked.startsAt, timezone, "EEEE, dd/MM"))} às{" "}
                {formatClock(picked.startsAt, timezone)}
              </strong>
              {usesProfessionals && pickedPro ? ` com ${pickedPro}` : ""}
            </p>
          ) : null}
        </div>

        <FieldSeparator>Cliente</FieldSeparator>

        <div className="grid gap-4 sm:grid-cols-2">
          <TextField control={control} name="customerName" label="Nome" maxLength={100} autoComplete="off" />
          <TextField
            control={control}
            name="customerPhone"
            label="WhatsApp"
            type="tel"
            inputMode="tel"
            placeholder="(11) 99999-8888"
            autoComplete="off"
          />
        </div>
        <TextField
          control={control}
          name="customerEmail"
          label="E-mail"
          optional
          type="email"
          maxLength={150}
          autoComplete="off"
        />
        <TextareaField control={control} name="notes" label="Observação" optional maxLength={500} rows={2} />

        <Controller
          control={control}
          name="status"
          render={({ field }) => (
            <Field>
              <FieldLabel>Situação</FieldLabel>
              <RadioGroup value={field.value} onValueChange={field.onChange} className="flex flex-wrap gap-4">
                <label className="flex items-center gap-2 text-sm">
                  <RadioGroupItem value="confirmado" />
                  Confirmado
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <RadioGroupItem value="pendente" />
                  Pendente (confirmar depois)
                </label>
              </RadioGroup>
            </Field>
          )}
        />
      </FieldGroup>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel} disabled={pending}>
          Cancelar
        </Button>
        <Button type="submit" disabled={pending}>
          {pending ? <Spinner /> : <CalendarPlus />}
          {pending ? "Agendando..." : "Agendar"}
        </Button>
      </DialogFooter>
    </form>
  );
}
