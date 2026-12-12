// components/admin/agenda/agenda-utils.ts
/** Funções de apoio da Agenda: posição na grade, cores e agrupamentos. */
import { dayInZone } from "@/lib/admin/dates";
import type { AgendaAppointment } from "@/lib/admin/agenda";
import type { AppointmentStatus } from "@/lib/booking/status";
import { formatInZone } from "@/lib/format";

export const DAY_MINUTES = 24 * 60;

/** Cor do cartão de cada situação na agenda. */
export const STATUS_CARD_CLASS: Record<AppointmentStatus, string> = {
  pendente: "border-l-warning bg-warning/10 hover:bg-warning/15",
  confirmado: "border-l-success bg-success/10 hover:bg-success/15",
  concluido: "border-l-primary bg-primary/5 hover:bg-primary/10",
  cancelado: "border-l-destructive bg-destructive/5 text-muted-foreground hover:bg-destructive/10",
  nao_compareceu: "border-l-muted-foreground bg-muted text-muted-foreground hover:bg-muted/80",
};

/** "09:30:00" → 570 (minutos desde a meia-noite). */
export function timeToMinutes(value: string | null | undefined): number | null {
  if (!value) return null;
  const [hours, minutes] = value.split(":").map(Number);
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return null;
  return hours * 60 + minutes;
}

/** 570 → "09:30" */
export function minutesToTime(value: number): string {
  const hours = Math.floor(value / 60);
  const minutes = value % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

/**
 * Minutos desde a meia-noite (no fuso da empresa) de uma data/hora,
 * presos ao dia indicado: antes do dia = 0, depois do dia = 1440.
 */
export function minutesInDay(iso: string, day: string, timezone: string): number {
  const localDay = dayInZone(iso, timezone);
  if (localDay < day) return 0;
  if (localDay > day) return DAY_MINUTES;
  return timeToMinutes(formatInZone(iso, timezone, "HH:mm")) ?? 0;
}

export type LaneInfo = { lane: number; lanes: number };

/**
 * Distribui itens que se sobrepõem lado a lado (como em um calendário).
 * Itens que se encostam formam um grupo; cada grupo divide a largura.
 */
export function layoutLanes(items: { id: string; start: number; end: number }[]): Map<string, LaneInfo> {
  const result = new Map<string, LaneInfo>();
  const sorted = [...items].sort((a, b) => a.start - b.start || b.end - a.end);

  let group: string[] = [];
  let laneEnds: number[] = [];
  let groupEnd = Number.NEGATIVE_INFINITY;

  const closeGroup = () => {
    for (const id of group) {
      const info = result.get(id);
      if (info) info.lanes = laneEnds.length;
    }
    group = [];
    laneEnds = [];
  };

  for (const item of sorted) {
    if (group.length > 0 && item.start >= groupEnd) {
      closeGroup();
      groupEnd = Number.NEGATIVE_INFINITY;
    }
    let lane = laneEnds.findIndex((end) => end <= item.start);
    if (lane === -1) {
      lane = laneEnds.length;
      laneEnds.push(item.end);
    } else {
      laneEnds[lane] = item.end;
    }
    result.set(item.id, { lane, lanes: 1 });
    group.push(item.id);
    groupEnd = Math.max(groupEnd, item.end);
  }
  closeGroup();
  return result;
}

/** Agrupa os agendamentos por dia (no fuso da empresa), mantendo a ordem. */
export function groupByDay(
  appointments: AgendaAppointment[],
  timezone: string,
): { day: string; items: AgendaAppointment[] }[] {
  const groups: { day: string; items: AgendaAppointment[] }[] = [];
  for (const appointment of appointments) {
    const day = dayInZone(appointment.startsAt, timezone);
    const last = groups[groups.length - 1];
    if (last && last.day === day) last.items.push(appointment);
    else groups.push({ day, items: [appointment] });
  }
  return groups;
}

/** Duração em minutos entre duas datas/horas. */
export function durationMinutes(startsAt: string, endsAt: string): number {
  return Math.max(0, Math.round((new Date(endsAt).getTime() - new Date(startsAt).getTime()) / 60_000));
}
