// components/admin/agenda/slot-picker.tsx
"use client";

/**
 * Escolha de data e horário livre (para remarcar ou agendar pelo painel).
 * Também permite um "encaixe" em qualquer horário digitado.
 */
import { CalendarSearch, Clock } from "lucide-react";
import { useEffect, useState } from "react";

import { loadAdminSlots, type AdminSlot } from "@/app/admin/(painel)/agenda/actions";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { zonedDateTime } from "@/lib/admin/dates";
import { formatClock } from "@/lib/format";
import { cn } from "@/lib/utils";

export type PickedSlot = { startsAt: string; professionalId: string | null };

type SlotPickerProps = {
  itemId: string | null;
  professionalId: string | null;
  onProfessionalChange: (id: string | null) => void;
  professionals: { id: string; name: string }[];
  usesProfessionals: boolean;
  /** Mostra a opção "Qualquer profissional". */
  allowAnyProfessional?: boolean;
  day: string;
  onDayChange: (day: string) => void;
  timezone: string;
  ignoreAppointmentId?: string | null;
  value: PickedSlot | null;
  onChange: (value: PickedSlot | null) => void;
  /** Texto quando ainda não há serviço para calcular os horários. */
  noItemText?: string;
};

const ANY = "qualquer";

type Loaded = { key: string; slots: AdminSlot[]; error: string | null };

export function SlotPicker({
  itemId,
  professionalId,
  onProfessionalChange,
  professionals,
  usesProfessionals,
  allowAnyProfessional = true,
  day,
  onDayChange,
  timezone,
  ignoreAppointmentId = null,
  value,
  onChange,
  noItemText = "Escolha o serviço para ver os horários.",
}: SlotPickerProps) {
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [customTime, setCustomTime] = useState("");
  const key = `${itemId}|${professionalId}|${day}|${ignoreAppointmentId}`;
  const loading = Boolean(itemId) && loaded?.key !== key;

  useEffect(() => {
    if (!itemId || !day) return;
    let cancelled = false;
    loadAdminSlots({ itemId, professionalId, day, ignoreAppointmentId })
      .then((result) => {
        if (cancelled) return;
        setLoaded({
          key,
          slots: result.ok ? (result.data ?? []) : [],
          error: result.ok ? null : result.error,
        });
      })
      .catch(() => {
        if (!cancelled) setLoaded({ key, slots: [], error: "Não foi possível carregar os horários." });
      });
    return () => {
      cancelled = true;
    };
  }, [itemId, professionalId, day, ignoreAppointmentId, key]);

  // Com "qualquer profissional", cada horário aparece uma vez (o primeiro livre).
  const slots = (loaded?.key === key ? loaded.slots : []).filter(
    (slot, index, list) => list.findIndex((other) => other.startsAt === slot.startsAt) === index,
  );
  const proName = (id: string | null) => professionals.find((pro) => pro.id === id)?.name ?? "";
  const canUseCustom = Boolean(customTime) && (!usesProfessionals || Boolean(professionalId));

  return (
    <div className="flex flex-col gap-4">
      <div className={cn("grid gap-4", usesProfessionals && "sm:grid-cols-2")}>
        <Field>
          <FieldLabel htmlFor="horario-dia">Data</FieldLabel>
          <Input
            id="horario-dia"
            type="date"
            value={day}
            onChange={(event) => {
              if (event.target.value) {
                onDayChange(event.target.value);
                onChange(null);
              }
            }}
          />
        </Field>
        {usesProfessionals ? (
          <Field>
            <FieldLabel htmlFor="horario-profissional">Profissional</FieldLabel>
            <Select
              value={professionalId ?? ANY}
              onValueChange={(next) => {
                onProfessionalChange(next === ANY ? null : next);
                onChange(null);
              }}
            >
              <SelectTrigger id="horario-profissional" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {allowAnyProfessional ? <SelectItem value={ANY}>Qualquer profissional</SelectItem> : null}
                {professionals.map((pro) => (
                  <SelectItem key={pro.id} value={pro.id}>
                    {pro.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        ) : null}
      </div>

      <Field>
        <FieldLabel>Horários livres</FieldLabel>
        {!itemId ? (
          <p className="text-sm text-muted-foreground">{noItemText}</p>
        ) : loading ? (
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
            {Array.from({ length: 12 }, (_, index) => (
              <Skeleton key={index} className="h-9" />
            ))}
          </div>
        ) : loaded?.error ? (
          <p className="text-sm text-destructive">{loaded.error}</p>
        ) : slots.length === 0 ? (
          <p className="flex items-center gap-2 rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
            <CalendarSearch className="size-4" aria-hidden="true" />
            Nenhum horário livre neste dia. Tente outra data ou use um encaixe abaixo.
          </p>
        ) : (
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-6" role="group" aria-label="Horários livres">
            {slots.map((slot) => {
              const selected = value?.startsAt === slot.startsAt;
              return (
                <Button
                  key={slot.startsAt}
                  type="button"
                  size="sm"
                  variant={selected ? "default" : "outline"}
                  aria-pressed={selected}
                  title={usesProfessionals && !professionalId ? `Com ${proName(slot.professionalId)}` : undefined}
                  onClick={() => onChange({ startsAt: slot.startsAt, professionalId: slot.professionalId })}
                >
                  {formatClock(slot.startsAt, timezone)}
                </Button>
              );
            })}
          </div>
        )}
        {value && usesProfessionals && !professionalId ? (
          <FieldDescription>Com {proName(value.professionalId)}.</FieldDescription>
        ) : null}
      </Field>

      <Field>
        <FieldLabel htmlFor="horario-encaixe">Encaixe (outro horário)</FieldLabel>
        <div className="flex flex-wrap items-center gap-2">
          <Input
            id="horario-encaixe"
            type="time"
            step={300}
            value={customTime}
            onChange={(event) => setCustomTime(event.target.value)}
            className="w-32"
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={!canUseCustom}
            onClick={() =>
              onChange({ startsAt: zonedDateTime(day, customTime, timezone).toISOString(), professionalId })
            }
          >
            <Clock />
            Usar este horário
          </Button>
        </div>
        <FieldDescription>
          {usesProfessionals && !professionalId
            ? "Para encaixar, escolha antes o profissional."
            : "Use para horários fora da lista. O sistema não deixa marcar em cima de outro agendamento."}
        </FieldDescription>
      </Field>
    </div>
  );
}
