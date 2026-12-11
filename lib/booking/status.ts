// lib/booking/status.ts
/** Situações de um agendamento: nomes e cores usados no site e no painel. */
import type { Tables } from "@/types/database";

export type AppointmentStatus = Tables<"appointments">["status"];

export const APPOINTMENT_STATUS: Record<
  AppointmentStatus,
  { label: string; short: string; className: string }
> = {
  pendente: {
    label: "Aguardando confirmação",
    short: "Pendente",
    className: "border-transparent bg-warning/15 text-warning",
  },
  confirmado: {
    label: "Confirmado",
    short: "Confirmado",
    className: "border-transparent bg-success/15 text-success",
  },
  concluido: {
    label: "Concluído",
    short: "Concluído",
    className: "border-transparent bg-primary/10 text-primary",
  },
  cancelado: {
    label: "Cancelado",
    short: "Cancelado",
    className: "border-transparent bg-destructive/10 text-destructive",
  },
  nao_compareceu: {
    label: "Não compareceu",
    short: "Faltou",
    className: "border-transparent bg-muted text-muted-foreground",
  },
};

export const APPOINTMENT_STATUS_LIST = Object.keys(APPOINTMENT_STATUS) as AppointmentStatus[];

export function isAppointmentStatus(value: unknown): value is AppointmentStatus {
  return typeof value === "string" && value in APPOINTMENT_STATUS;
}
