// components/admin/agenda/appointment-card.tsx
"use client";

/** Cartão de um agendamento (visões Semana e Lista). Clique abre os detalhes. */
import { MessageCircle } from "lucide-react";

import { AppointmentStatusBadge } from "@/components/admin/appointment-status-badge";
import { Button } from "@/components/ui/button";
import type { AgendaAppointment } from "@/lib/admin/agenda";
import { customerContactLink } from "@/lib/booking/messages";
import { formatClock } from "@/lib/format";
import { cn } from "@/lib/utils";

import { STATUS_CARD_CLASS } from "./agenda-utils";

type AppointmentCardProps = {
  appointment: AgendaAppointment;
  timezone: string;
  showProfessional: boolean;
  onOpen: (appointment: AgendaAppointment) => void;
};

/** Versão compacta, usada nas colunas da semana. */
export function AppointmentChip({ appointment, timezone, showProfessional, onOpen }: AppointmentCardProps) {
  return (
    <button
      type="button"
      onClick={() => onOpen(appointment)}
      className={cn(
        "w-full rounded-md border-l-4 px-2 py-1.5 text-left text-xs transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
        STATUS_CARD_CLASS[appointment.status],
      )}
    >
      <span className="block font-semibold tabular-nums">
        {formatClock(appointment.startsAt, timezone)}–{formatClock(appointment.endsAt, timezone)}
      </span>
      <span className={cn("block truncate font-medium", appointment.status === "cancelado" && "line-through")}>
        {appointment.customerName}
      </span>
      <span className="block truncate text-muted-foreground">
        {appointment.itemName}
        {showProfessional && appointment.professionalName ? ` · ${appointment.professionalName}` : ""}
      </span>
    </button>
  );
}

type AppointmentRowProps = AppointmentCardProps & { contactTemplate: string };

/** Versão em linha, usada na Lista. */
export function AppointmentRow({ appointment, timezone, showProfessional, onOpen, contactTemplate }: AppointmentRowProps) {
  const whatsapp = customerContactLink({
    template: contactTemplate,
    customerName: appointment.customerName,
    customerPhone: appointment.customerPhone,
    itemName: appointment.itemName,
    startsAt: appointment.startsAt,
    timezone,
  });

  return (
    <li className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => onOpen(appointment)}
        className={cn(
          "flex min-w-0 flex-1 items-center gap-4 rounded-md border-l-4 px-3 py-2.5 text-left transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
          STATUS_CARD_CLASS[appointment.status],
        )}
      >
        <span className="w-24 shrink-0 text-sm font-semibold tabular-nums">
          {formatClock(appointment.startsAt, timezone)}–{formatClock(appointment.endsAt, timezone)}
        </span>
        <span className="min-w-0 flex-1">
          <span className={cn("block truncate font-medium", appointment.status === "cancelado" && "line-through")}>
            {appointment.customerName}
          </span>
          <span className="block truncate text-sm text-muted-foreground">
            {appointment.itemName}
            {showProfessional && appointment.professionalName ? ` · ${appointment.professionalName}` : ""}
          </span>
        </span>
        <AppointmentStatusBadge status={appointment.status} className="hidden sm:inline-flex" />
      </button>
      {whatsapp ? (
        <Button asChild variant="ghost" size="icon" className="shrink-0 text-[#128c7e]">
          <a
            href={whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Chamar ${appointment.customerName} no WhatsApp`}
          >
            <MessageCircle />
          </a>
        </Button>
      ) : null}
    </li>
  );
}
