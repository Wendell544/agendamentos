// components/admin/hours/blocked-periods.tsx
"use client";

/** Folgas, feriados, férias e bloqueios de horário. */
import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarOff, Plus, Save, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";

import { deleteBlockedPeriod, saveBlockedPeriod } from "@/app/admin/(painel)/horarios/actions";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { TextField } from "@/components/admin/form-fields";
import { useAction } from "@/components/admin/use-action";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { blockedPeriodSchema, type BlockedPeriodValues } from "@/lib/validations/hours";

export type BlockedRow = {
  id: string;
  /** Texto pronto da data (ex.: "25/12/2026" ou "24/12 a 26/12/2026, 12:00 às 14:00"). */
  when: string;
  who: string;
  reason: string;
  isGeneral: boolean;
  isPast: boolean;
};

type BlockedPeriodsProps = {
  rows: BlockedRow[];
  professionals: { id: string; name: string }[];
  today: string;
};

const EVERYONE = "todos";

export function BlockedPeriods({ rows, professionals, today }: BlockedPeriodsProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [toDelete, setToDelete] = useState<BlockedRow | null>(null);
  const remove = useAction(deleteBlockedPeriod, { onSuccess: () => router.refresh() });

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-xl text-sm text-muted-foreground">
          Feriados, folgas, férias ou um horário ocupado. Nesses períodos o site não oferece horários para agendar.
        </p>
        <Button onClick={() => setOpen(true)}>
          <Plus />
          Novo bloqueio
        </Button>
      </div>

      {rows.length === 0 ? (
        <Empty className="border border-dashed">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <CalendarOff />
            </EmptyMedia>
            <EmptyTitle>Nenhum bloqueio marcado</EmptyTitle>
            <EmptyDescription>Bloqueie feriados e folgas com antecedência para ninguém agendar nesses dias.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button onClick={() => setOpen(true)}>
              <Plus />
              Bloquear um dia ou horário
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <ul className="flex flex-col divide-y rounded-lg border">
          {rows.map((row) => (
            <li key={row.id} className="flex items-start gap-3 p-3 sm:items-center">
              <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-md bg-muted sm:mt-0">
                <CalendarOff className="size-4 text-muted-foreground" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2 font-medium">
                  {row.when}
                  {row.isPast ? <Badge variant="outline">Já passou</Badge> : null}
                </p>
                <p className="text-sm text-muted-foreground">
                  {row.who}
                  {row.reason ? ` · ${row.reason}` : ""}
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon-sm"
                className="text-destructive hover:text-destructive"
                onClick={() => setToDelete(row)}
                disabled={remove.pending}
                aria-label={`Remover o bloqueio de ${row.when}`}
              >
                <Trash2 />
              </Button>
            </li>
          ))}
        </ul>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Novo bloqueio</DialogTitle>
            <DialogDescription>Escolha o período em que não haverá atendimento.</DialogDescription>
          </DialogHeader>
          {open ? (
            <BlockForm
              professionals={professionals}
              today={today}
              onDone={() => {
                setOpen(false);
                router.refresh();
              }}
              onCancel={() => setOpen(false)}
            />
          ) : null}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={toDelete !== null}
        onOpenChange={(value) => (value ? null : setToDelete(null))}
        title="Remover este bloqueio?"
        description={toDelete ? `${toDelete.when} · ${toDelete.who}. Os horários voltam a ficar livres para agendar.` : ""}
        confirmLabel="Remover"
        destructive
        onConfirm={() => {
          if (!toDelete) return;
          const id = toDelete.id;
          setToDelete(null);
          return remove.run(id);
        }}
      />
    </div>
  );
}

function BlockForm({
  professionals,
  today,
  onDone,
  onCancel,
}: {
  professionals: { id: string; name: string }[];
  today: string;
  onDone: () => void;
  onCancel: () => void;
}) {
  const form = useForm<BlockedPeriodValues>({
    resolver: zodResolver(blockedPeriodSchema),
    defaultValues: {
      professionalId: null,
      allDay: true,
      startDate: today,
      endDate: today,
      startTime: "12:00",
      endTime: "13:00",
      reason: "",
    },
  });
  const { control } = form;
  const allDay = useWatch({ control, name: "allDay" });
  const { pending, run } = useAction(saveBlockedPeriod, { form, onSuccess: onDone });

  const onSubmit = form.handleSubmit((values) =>
    run(values.allDay ? values : { ...values, endDate: values.startDate }),
  );

  const dateInput = (name: "startDate" | "endDate", label: string) => (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid || undefined}>
          <FieldLabel htmlFor={`bloqueio-${name}`}>{label}</FieldLabel>
          <Input
            id={`bloqueio-${name}`}
            type="date"
            value={field.value}
            onChange={(event) => {
              field.onChange(event.target.value);
              if (name === "startDate" && form.getValues("endDate") < event.target.value) {
                form.setValue("endDate", event.target.value);
              }
            }}
            min={name === "endDate" ? form.getValues("startDate") : undefined}
            aria-invalid={fieldState.invalid || undefined}
          />
          <FieldError errors={[fieldState.error]} />
        </Field>
      )}
    />
  );

  const timeInput = (name: "startTime" | "endTime", label: string) => (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid || undefined}>
          <FieldLabel htmlFor={`bloqueio-${name}`}>{label}</FieldLabel>
          <Input
            id={`bloqueio-${name}`}
            type="time"
            step={300}
            value={field.value}
            onChange={(event) => field.onChange(event.target.value)}
            aria-invalid={fieldState.invalid || undefined}
          />
          <FieldError errors={[fieldState.error]} />
        </Field>
      )}
    />
  );

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-6">
      <FieldGroup>
        {professionals.length > 0 ? (
          <Controller
            control={control}
            name="professionalId"
            render={({ field }) => (
              <Field>
                <FieldLabel htmlFor="bloqueio-quem">Vale para</FieldLabel>
                <Select
                  value={field.value ?? EVERYONE}
                  onValueChange={(value) => field.onChange(value === EVERYONE ? null : value)}
                >
                  <SelectTrigger id="bloqueio-quem" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={EVERYONE}>Toda a empresa</SelectItem>
                    {professionals.map((pro) => (
                      <SelectItem key={pro.id} value={pro.id}>
                        Só {pro.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            )}
          />
        ) : null}

        <Controller
          control={control}
          name="allDay"
          render={({ field }) => (
            <Field>
              <FieldLabel>Período</FieldLabel>
              <RadioGroup
                value={field.value ? "dia" : "horas"}
                onValueChange={(value) => field.onChange(value === "dia")}
                className="flex flex-wrap gap-4"
              >
                <label className="flex items-center gap-2 text-sm">
                  <RadioGroupItem value="dia" />
                  Dia inteiro (um ou mais dias)
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <RadioGroupItem value="horas" />
                  Só algumas horas
                </label>
              </RadioGroup>
            </Field>
          )}
        />

        {allDay ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {dateInput("startDate", "De")}
            {dateInput("endDate", "Até (inclusive)")}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-3">
            {dateInput("startDate", "Dia")}
            {timeInput("startTime", "Das")}
            {timeInput("endTime", "Até")}
          </div>
        )}

        <TextField
          control={control}
          name="reason"
          label="Motivo"
          optional
          maxLength={120}
          placeholder="Ex.: Feriado, Férias, Consulta médica"
          description="Só aparece aqui no painel."
        />
      </FieldGroup>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel} disabled={pending}>
          Cancelar
        </Button>
        <Button type="submit" disabled={pending}>
          {pending ? <Spinner /> : <Save />}
          {pending ? "Salvando..." : "Salvar bloqueio"}
        </Button>
      </DialogFooter>
    </form>
  );
}
