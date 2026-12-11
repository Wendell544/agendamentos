// components/admin/dashboard/appointment-list.tsx
/** Lista simples de agendamentos (Início do painel). */
import { MessageCircle } from "lucide-react";
import Link from "next/link";

import { AppointmentStatusBadge } from "@/components/admin/appointment-status-badge";
import { Button } from "@/components/ui/button";
import { dayInZone } from "@/lib/admin/dates";
import type { AppointmentStatus } from "@/lib/booking/status";
import { customerContactLink } from "@/lib/booking/messages";
import { capitalize, formatClock, formatInZone } from "@/lib/format";

export type DashboardAppointment = {
  id: string;
  starts_at: string;
  status: AppointmentStatus;
  customer_name: string;
  customer_phone: string;
  item_name: string;
  professional: { name: string } | null;
};

type AppointmentListProps = {
  appointments: DashboardAppointment[];
  timezone: string;
  contactTemplate: string;
  showDate?: boolean;
  emptyText: string;
};

export function AppointmentList({ appointments, timezone, contactTemplate, showDate, emptyText }: AppointmentListProps) {
  if (appointments.length === 0) {
    return <p className="py-6 text-center text-sm text-muted-foreground">{emptyText}</p>;
  }

  return (
    <ul className="divide-y">
      {appointments.map((appointment) => {
        const whatsapp = customerContactLink({
          template: contactTemplate,
          customerName: appointment.customer_name,
          customerPhone: appointment.customer_phone,
          itemName: appointment.item_name,
          startsAt: appointment.starts_at,
          timezone,
        });
        const day = dayInZone(appointment.starts_at, timezone);

        return (
          <li key={appointment.id} className="flex items-center gap-3 py-3">
            <Link
              href={`/admin/agenda?dia=${day}&agendamento=${appointment.id}`}
              className="flex min-w-0 flex-1 items-center gap-4 rounded-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              <div className="w-14 shrink-0 text-center">
                {showDate ? (
                  <p className="text-xs text-muted-foreground">
                    {capitalize(formatInZone(appointment.starts_at, timezone, "EEE dd/MM"))}
                  </p>
                ) : null}
                <p className="font-semibold tabular-nums">{formatClock(appointment.starts_at, timezone)}</p>
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{appointment.customer_name}</p>
                <p className="truncate text-sm text-muted-foreground">
                  {appointment.item_name}
                  {appointment.professional ? ` · ${appointment.professional.name}` : ""}
                </p>
              </div>
              <AppointmentStatusBadge status={appointment.status} className="hidden sm:inline-flex" />
            </Link>
            {whatsapp ? (
              <Button asChild variant="ghost" size="icon" className="shrink-0 text-[#128c7e]">
                <a href={whatsapp} target="_blank" rel="noopener noreferrer" aria-label={`Chamar ${appointment.customer_name} no WhatsApp`}>
                  <MessageCircle />
                </a>
              </Button>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
