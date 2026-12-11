// components/booking/booking-summary.tsx
"use client";

/** Resumo do que já foi escolhido (fica ao lado no computador). */
import { CalendarDays, Clock, Scissors, User } from "lucide-react";
import type { ReactNode } from "react";

import { capitalize, formatClock, formatDuration, formatLongDate } from "@/lib/format";

import type { BookingService, BookingSlot } from "./types";

type BookingSummaryProps = {
  service: BookingService | null;
  professionalName: string | null;
  showProfessional: boolean;
  date: string | null;
  slot: BookingSlot | null;
  timezone: string;
};

function Row({ icon, label, value }: { icon: ReactNode; label: string; value: ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 text-muted-foreground">{icon}</span>
      <div className="min-w-0">
        <dt className="text-xs text-muted-foreground">{label}</dt>
        <dd className="font-medium">{value}</dd>
      </div>
    </div>
  );
}

export function BookingSummary({
  service,
  professionalName,
  showProfessional,
  date,
  slot,
  timezone,
}: BookingSummaryProps) {
  const empty = <span className="font-normal text-muted-foreground">—</span>;

  return (
    <aside aria-label="Resumo do agendamento" className="rounded-xl border bg-card p-5 text-card-foreground">
      <h2 className="mb-4 font-sans text-base font-semibold">Resumo</h2>
      <dl className="flex flex-col gap-4 text-sm">
        <Row
          icon={<Scissors className="size-4" aria-hidden="true" />}
          label="Serviço"
          value={
            service ? (
              <>
                {service.name}
                <span className="block text-xs font-normal text-muted-foreground">
                  {formatDuration(service.durationMinutes)} · {service.priceLabel}
                </span>
              </>
            ) : (
              empty
            )
          }
        />
        {showProfessional ? (
          <Row
            icon={<User className="size-4" aria-hidden="true" />}
            label="Profissional"
            value={professionalName ?? empty}
          />
        ) : null}
        <Row
          icon={<CalendarDays className="size-4" aria-hidden="true" />}
          label="Data"
          value={date ? capitalize(formatLongDate(`${date}T12:00:00Z`, "UTC")) : empty}
        />
        <Row
          icon={<Clock className="size-4" aria-hidden="true" />}
          label="Horário"
          value={slot ? formatClock(slot.start, timezone) : empty}
        />
      </dl>
    </aside>
  );
}
