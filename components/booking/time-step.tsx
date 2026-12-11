// components/booking/time-step.tsx
"use client";

/** Etapa 4: escolher o horário livre do dia escolhido. */
import { Clock } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatClock } from "@/lib/format";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

import type { BookingSlot } from "./types";

type TimeStepProps = {
  serviceId: string;
  professionalId: string | null;
  date: string;
  timezone: string;
  selected: BookingSlot | null;
  onSelect: (slot: BookingSlot) => void;
  onChangeDate: () => void;
  /** Muda para forçar recarregar (ex.: horário foi ocupado por outra pessoa) */
  refreshKey: number;
};

type SlotsResult = { key: string; slots: BookingSlot[]; error: string | null };

const PERIODS = [
  { label: "Manhã", test: (hour: number) => hour < 12 },
  { label: "Tarde", test: (hour: number) => hour >= 12 && hour < 18 },
  { label: "Noite", test: (hour: number) => hour >= 18 },
];

export function TimeStep({
  serviceId,
  professionalId,
  date,
  timezone,
  selected,
  onSelect,
  onChangeDate,
  refreshKey,
}: TimeStepProps) {
  const [result, setResult] = useState<SlotsResult | null>(null);
  const requestKey = `${serviceId}|${professionalId ?? ""}|${date}|${refreshKey}`;

  useEffect(() => {
    let cancelled = false;
    createClient()
      .rpc("get_available_slots", {
        p_item_id: serviceId,
        p_professional_id: professionalId,
        p_date: date,
      })
      .then(({ data, error }) => {
        if (cancelled) return;
        setResult({
          key: requestKey,
          slots: (data ?? []).map((slot) => ({ start: slot.slot_start, end: slot.slot_end })),
          error: error ? "Não foi possível carregar os horários. Tente de novo." : null,
        });
      });
    return () => {
      cancelled = true;
    };
  }, [serviceId, professionalId, date, requestKey]);

  const current = result?.key === requestKey ? result : null;

  if (!current) {
    return (
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4" aria-busy="true" aria-label="Carregando horários">
        {Array.from({ length: 8 }, (_, index) => (
          <Skeleton key={index} className="h-11 rounded-md" />
        ))}
      </div>
    );
  }

  if (current.error || current.slots.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed p-8 text-center">
        <Clock className="size-8 text-muted-foreground" aria-hidden="true" />
        <p className="text-muted-foreground">
          {current.error ?? "Os horários deste dia acabaram de ser preenchidos."}
        </p>
        <Button variant="outline" onClick={onChangeDate}>
          Escolher outra data
        </Button>
      </div>
    );
  }

  const groups = PERIODS.map((period) => ({
    label: period.label,
    slots: current.slots.filter((slot) => period.test(Number(formatClock(slot.start, timezone).slice(0, 2)))),
  })).filter((group) => group.slots.length > 0);

  return (
    <div className="flex flex-col gap-6">
      {groups.map((group) => (
        <fieldset key={group.label} className="flex flex-col gap-3">
          <legend className="mb-3 text-sm font-semibold text-muted-foreground">{group.label}</legend>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-5">
            {group.slots.map((slot) => {
              const active = selected?.start === slot.start;
              return (
                <button
                  key={slot.start}
                  type="button"
                  onClick={() => onSelect(slot)}
                  aria-pressed={active}
                  className={cn(
                    "h-11 rounded-md border bg-card text-base font-medium tabular-nums transition-colors hover:border-primary focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none",
                    active && "border-primary bg-primary text-primary-foreground hover:bg-primary",
                  )}
                >
                  {formatClock(slot.start, timezone)}
                </button>
              );
            })}
          </div>
        </fieldset>
      ))}
    </div>
  );
}
