// components/admin/appointment-status-badge.tsx
/** Etiqueta colorida com a situação do agendamento. */
import { Badge } from "@/components/ui/badge";
import { APPOINTMENT_STATUS, type AppointmentStatus } from "@/lib/booking/status";
import { cn } from "@/lib/utils";

export function AppointmentStatusBadge({ status, className }: { status: AppointmentStatus; className?: string }) {
  const info = APPOINTMENT_STATUS[status];
  return <Badge className={cn(info.className, className)}>{info.short}</Badge>;
}
