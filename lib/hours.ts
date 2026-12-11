// lib/hours.ts
/** Resumo do horário de funcionamento (ex.: "Seg a Sex · 09:00–18:00"). */
import { formatTime, WEEKDAY_SHORT } from "./format";

export type BusinessHourRow = {
  weekday: number;
  open_time: string | null;
  close_time: string | null;
  break_start: string | null;
  break_end: string | null;
  is_closed: boolean;
};

export type HoursLine = { days: string; hours: string; closed: boolean };

/** Ordem de exibição: segunda a domingo. */
const DISPLAY_ORDER = [1, 2, 3, 4, 5, 6, 0];

function describeDay(row: BusinessHourRow | undefined): string {
  if (!row || row.is_closed || !row.open_time || !row.close_time) return "Fechado";
  if (row.break_start && row.break_end) {
    return `${formatTime(row.open_time)}–${formatTime(row.break_start)} e ${formatTime(row.break_end)}–${formatTime(row.close_time)}`;
  }
  return `${formatTime(row.open_time)}–${formatTime(row.close_time)}`;
}

/** Junta dias seguidos com o mesmo horário: "Seg a Sex", "Sáb", "Dom". */
export function summarizeHours(rows: BusinessHourRow[]): HoursLine[] {
  if (rows.length === 0) return [];
  const byDay = new Map(rows.map((row) => [row.weekday, row]));
  const lines: HoursLine[] = [];

  let groupStart = DISPLAY_ORDER[0];
  let groupEnd = DISPLAY_ORDER[0];
  let current = describeDay(byDay.get(groupStart));

  const flush = () => {
    const days =
      groupStart === groupEnd
        ? WEEKDAY_SHORT[groupStart]
        : `${WEEKDAY_SHORT[groupStart]} a ${WEEKDAY_SHORT[groupEnd]}`;
    lines.push({ days, hours: current, closed: current === "Fechado" });
  };

  for (const weekday of DISPLAY_ORDER.slice(1)) {
    const description = describeDay(byDay.get(weekday));
    if (description === current) {
      groupEnd = weekday;
    } else {
      flush();
      groupStart = weekday;
      groupEnd = weekday;
      current = description;
    }
  }
  flush();
  return lines;
}
