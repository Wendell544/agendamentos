// components/admin/agenda/list-view.tsx
"use client";

/** Visão LISTA: agendamentos agrupados por dia (também usada no histórico de um cliente). */
import { CalendarSearch } from "lucide-react";

import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import type { AgendaAppointment } from "@/lib/admin/agenda";
import { startOfDayInZone } from "@/lib/admin/dates";
import { capitalize, formatLongDate, formatInZone } from "@/lib/format";
import { cn } from "@/lib/utils";

import { groupByDay } from "./agenda-utils";
import { AppointmentRow } from "./appointment-card";

type ListViewProps = {
  appointments: AgendaAppointment[];
  today: string;
  timezone: string;
  showProfessional: boolean;
  contactTemplate: string;
  emptyTitle: string;
  emptyText: string;
  truncated: boolean;
  onOpen: (appointment: AgendaAppointment) => void;
};

export function ListView({
  appointments,
  today,
  timezone,
  showProfessional,
  contactTemplate,
  emptyTitle,
  emptyText,
  truncated,
  onOpen,
}: ListViewProps) {
  if (appointments.length === 0) {
    return (
      <Empty className="border border-dashed">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <CalendarSearch />
          </EmptyMedia>
          <EmptyTitle>{emptyTitle}</EmptyTitle>
          <EmptyDescription>{emptyText}</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  const groups = groupByDay(appointments, timezone);

  return (
    <div className="flex flex-col gap-6">
      {groups.map((group) => {
        const date = startOfDayInZone(group.day, timezone);
        return (
          <section key={group.day} aria-label={formatLongDate(date, timezone)}>
            <h2 className="mb-2 flex items-baseline gap-2 text-sm font-semibold">
              <span className={cn(group.day === today && "text-primary")}>
                {group.day === today ? "Hoje · " : ""}
                {capitalize(formatLongDate(date, timezone))}
              </span>
              <span className="font-normal text-muted-foreground tabular-nums">
                {formatInZone(date, timezone, "yyyy")} · {group.items.length}{" "}
                {group.items.length === 1 ? "agendamento" : "agendamentos"}
              </span>
            </h2>
            <ul className="flex flex-col gap-1.5">
              {group.items.map((item) => (
                <AppointmentRow
                  key={item.id}
                  appointment={item}
                  timezone={timezone}
                  showProfessional={showProfessional}
                  contactTemplate={contactTemplate}
                  onOpen={onOpen}
                />
              ))}
            </ul>
          </section>
        );
      })}
      {truncated ? (
        <p className="text-center text-sm text-muted-foreground">
          Mostrando só os primeiros {appointments.length} agendamentos. Use os filtros ou escolha outra data para ver o resto.
        </p>
      ) : null}
    </div>
  );
}
