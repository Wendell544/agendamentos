// lib/hours-form.ts
/**
 * Horário semanal no formato dos formulários do painel (um item por dia)
 * e conversão para as linhas da tabela business_hours.
 */
import type { BusinessHourRow } from "./hours";

export type DayHours = {
  weekday: number;
  isClosed: boolean;
  openTime: string;
  closeTime: string;
  hasBreak: boolean;
  breakStart: string;
  breakEnd: string;
};

/** Ordem dos dias nos formulários: segunda a domingo. */
export const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0] as const;

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

/** "09:00:00" → "09:00" */
export function shortTime(value: string | null | undefined): string {
  return value ? value.slice(0, 5) : "";
}

/** Converte as linhas do banco para os 7 dias do formulário (seg → dom). */
export function toWeekForm(rows: BusinessHourRow[]): DayHours[] {
  const byDay = new Map(rows.map((row) => [row.weekday, row]));
  return WEEK_ORDER.map((weekday) => {
    const row = byDay.get(weekday);
    if (!row) {
      return {
        weekday,
        isClosed: weekday === 0,
        openTime: "09:00",
        closeTime: "18:00",
        hasBreak: false,
        breakStart: "12:00",
        breakEnd: "13:00",
      };
    }
    return {
      weekday,
      isClosed: row.is_closed,
      openTime: shortTime(row.open_time) || "09:00",
      closeTime: shortTime(row.close_time) || "18:00",
      hasBreak: Boolean(row.break_start && row.break_end),
      breakStart: shortTime(row.break_start) || "12:00",
      breakEnd: shortTime(row.break_end) || "13:00",
    };
  });
}

/** Problema no horário do dia (ou null se estiver certo). */
export function dayHoursProblem(day: DayHours): string | null {
  if (day.isClosed) return null;
  if (!TIME.test(day.openTime) || !TIME.test(day.closeTime)) return "Preencha a abertura e o fechamento.";
  if (day.openTime >= day.closeTime) return "O fechamento precisa ser depois da abertura.";
  if (day.hasBreak) {
    if (!TIME.test(day.breakStart) || !TIME.test(day.breakEnd)) return "Preencha o início e o fim da pausa.";
    if (day.breakStart >= day.breakEnd) return "O fim da pausa precisa ser depois do início.";
    if (day.breakStart <= day.openTime || day.breakEnd >= day.closeTime) {
      return "A pausa precisa ficar dentro do horário de funcionamento.";
    }
  }
  return null;
}

/** Linhas prontas para gravar em business_hours. */
export function toHourRows(days: DayHours[], professionalId: string | null) {
  return days.map((day) => ({
    weekday: day.weekday,
    professional_id: professionalId,
    is_closed: day.isClosed,
    open_time: day.isClosed ? null : day.openTime,
    close_time: day.isClosed ? null : day.closeTime,
    break_start: !day.isClosed && day.hasBreak ? day.breakStart : null,
    break_end: !day.isClosed && day.hasBreak ? day.breakEnd : null,
  }));
}
