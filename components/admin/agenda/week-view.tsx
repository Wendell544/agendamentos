// components/admin/agenda/week-view.tsx
"use client";

/** Visão SEMANA: os 7 dias lado a lado (no celular, um embaixo do outro). */
import { CalendarOff } from "lucide-react";
import Link from "next/link";

import type { AgendaAppointment, AgendaBlock } from "@/lib/admin/agenda";
import { addDaysToDay, dayInZone, startOfDayInZone } from "@/lib/admin/dates";
import { capitalize, formatClock, formatInZone } from "@/lib/format";
import { cn } from "@/lib/utils";

import { AppointmentChip } from "./appointment-card";

type WeekViewProps = {
  days: string[];
  today: string;
  timezone: string;
  appointments: AgendaAppointment[];
  blocks: AgendaBlock[];
  showProfessional: boolean;
  dayHref: (day: string) => string;
  onOpen: (appointment: AgendaAppointment) => void;
};

/** Bloqueios que tocam o dia, com o texto do horário. */
function blocksOfDay(blocks: AgendaBlock[], day: string, nextDay: string, timezone: string) {
  const start = startOfDayInZone(day, timezone).getTime();
  const end = startOfDayInZone(nextDay, timezone).getTime();
  return blocks
    .filter((block) => new Date(block.startsAt).getTime() < end && new Date(block.endsAt).getTime() > start)
    .map((block) => {
      const coversDay = new Date(block.startsAt).getTime() <= start && new Date(block.endsAt).getTime() >= end;
      const label = block.allDay || coversDay
        ? "Dia inteiro"
        : `${dayInZone(block.startsAt, timezone) === day ? formatClock(block.startsAt, timezone) : "00:00"}–${
            dayInZone(block.endsAt, timezone) === day ? formatClock(block.endsAt, timezone) : "24:00"
          }`;
      return { ...block, label };
    });
}

export function WeekView({ days, today, timezone, appointments, blocks, showProfessional, dayHref, onOpen }: WeekViewProps) {
  return (
    <div className="grid gap-3 lg:grid-cols-7 lg:gap-2">
      {days.map((day) => {
        const dayItems = appointments.filter((item) => dayInZone(item.startsAt, timezone) === day);
        const activeCount = dayItems.filter((item) => item.status !== "cancelado").length;
        const dayBlocks = blocksOfDay(blocks, day, addDaysToDay(day, 1), timezone);
        const isToday = day === today;
        const date = startOfDayInZone(day, timezone);

        return (
          <section
            key={day}
            aria-label={capitalize(formatInZone(date, timezone, "EEEE, d 'de' MMMM"))}
            className={cn("flex min-w-0 flex-col rounded-xl border bg-card lg:min-h-80", isToday && "border-primary ring-1 ring-primary")}
          >
            <Link
              href={dayHref(day)}
              className="flex items-center justify-between gap-2 border-b px-3 py-2 hover:bg-muted/50 lg:flex-col lg:items-start lg:gap-0"
              title="Abrir este dia"
            >
              <span className="text-sm font-medium">
                {capitalize(formatInZone(date, timezone, "EEE"))}{" "}
                <span className={cn("tabular-nums", isToday ? "text-primary" : "text-muted-foreground")}>
                  {formatInZone(date, timezone, "dd/MM")}
                </span>
              </span>
              <span className="text-xs text-muted-foreground">
                {activeCount === 0 ? "Livre" : `${activeCount} ${activeCount === 1 ? "horário" : "horários"}`}
              </span>
            </Link>
            <div className="flex flex-1 flex-col gap-1.5 p-2">
              {dayBlocks.map((block) => (
                <p
                  key={block.id}
                  className="flex items-center gap-1.5 rounded-md border border-dashed px-2 py-1 text-xs text-muted-foreground"
                  title={block.reason || undefined}
                >
                  <CalendarOff className="size-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">
                    {block.label}
                    {showProfessional && block.professionalName ? ` · ${block.professionalName}` : ""}
                    {block.reason ? ` · ${block.reason}` : ""}
                  </span>
                </p>
              ))}
              {dayItems.map((item) => (
                <AppointmentChip
                  key={item.id}
                  appointment={item}
                  timezone={timezone}
                  showProfessional={showProfessional}
                  onOpen={onOpen}
                />
              ))}
              {dayItems.length === 0 && dayBlocks.length === 0 ? (
                <p className="hidden py-4 text-center text-xs text-muted-foreground lg:block">Nenhum agendamento</p>
              ) : null}
            </div>
          </section>
        );
      })}
    </div>
  );
}
