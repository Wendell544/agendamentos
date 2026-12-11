// lib/admin/dates.ts
/**
 * Datas no fuso horário da EMPRESA (não do servidor nem do navegador).
 * Os dias são tratados como texto "aaaa-mm-dd" para evitar confusão.
 */
import { addDays, format, isValid, parseISO, startOfWeek } from "date-fns";
import { formatInTimeZone, fromZonedTime } from "date-fns-tz";

/** Hoje ("2026-12-11") no fuso da empresa. */
export function todayInZone(timezone: string, now: Date = new Date()): string {
  return formatInTimeZone(now, timezone, "yyyy-MM-dd");
}

/** Dia de uma data/hora no fuso da empresa. */
export function dayInZone(date: Date | string, timezone: string): string {
  return formatInTimeZone(date, timezone, "yyyy-MM-dd");
}

/** Meia-noite do dia, no fuso da empresa, como data/hora real. */
export function startOfDayInZone(day: string, timezone: string): Date {
  return fromZonedTime(`${day}T00:00:00`, timezone);
}

/** Data/hora real de um dia + horário ("14:30") no fuso da empresa. */
export function zonedDateTime(day: string, time: string, timezone: string): Date {
  return fromZonedTime(`${day}T${time.slice(0, 5)}:00`, timezone);
}

export function addDaysToDay(day: string, amount: number): string {
  return format(addDays(parseISO(day), amount), "yyyy-MM-dd");
}

/** Intervalo [início, fim) de um ou mais dias. */
export function dayRange(day: string, timezone: string, days = 1): { start: Date; end: Date } {
  return {
    start: startOfDayInZone(day, timezone),
    end: startOfDayInZone(addDaysToDay(day, days), timezone),
  };
}

/** Segunda-feira da semana do dia. */
export function weekStartDay(day: string): string {
  return format(startOfWeek(parseISO(day), { weekStartsOn: 1 }), "yyyy-MM-dd");
}

/** Dia da semana (0 = domingo ... 6 = sábado). */
export function weekdayOf(day: string): number {
  return parseISO(day).getDay();
}

export function isValidDay(value: unknown): value is string {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && isValid(parseISO(value));
}
