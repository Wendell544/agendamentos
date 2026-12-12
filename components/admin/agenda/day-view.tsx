// components/admin/agenda/day-view.tsx
"use client";

/**
 * Visão DIA: grade de horários (como uma agenda de papel), com uma coluna
 * por profissional. Mostra o horário fechado, as pausas e os bloqueios.
 */
import { useEffect, useRef, useSyncExternalStore } from "react";

import type { AgendaAppointment, AgendaBlock, AgendaDayHours, AgendaProfessional } from "@/lib/admin/agenda";
import { dayInZone } from "@/lib/admin/dates";
import { formatClock } from "@/lib/format";
import { cn } from "@/lib/utils";

import {
  DAY_MINUTES,
  STATUS_CARD_CLASS,
  layoutLanes,
  minutesInDay,
  minutesToTime,
  timeToMinutes,
} from "./agenda-utils";

/** Altura de cada minuto na grade (1 hora = 90px). */
const PX_PER_MINUTE = 1.5;
const MIN_CARD_HEIGHT = 22;
const HATCH = "repeating-linear-gradient(135deg, var(--muted) 0 6px, transparent 6px 12px)";

type Column = { key: string; professionalId: string | null; name: string; hours: AgendaDayHours | null };

type DayViewProps = {
  day: string;
  timezone: string;
  appointments: AgendaAppointment[];
  blocks: AgendaBlock[];
  hours: AgendaDayHours[];
  professionals: AgendaProfessional[];
  usesProfessionals: boolean;
  professionalFilter: string | null;
  onOpen: (appointment: AgendaAppointment) => void;
};

/* Minuto atual (só no navegador; no servidor é null para não dar diferença na tela). */
function subscribeMinute(callback: () => void) {
  const timer = window.setInterval(callback, 30_000);
  return () => window.clearInterval(timer);
}
const getMinute = () => Math.floor(Date.now() / 60_000);
const getServerMinute = () => null;

function buildColumns(
  props: Pick<DayViewProps, "appointments" | "hours" | "professionals" | "usesProfessionals" | "professionalFilter">,
): Column[] {
  const general = props.hours.find((row) => row.professionalId === null) ?? null;
  const hoursOf = (professionalId: string | null) =>
    (professionalId ? props.hours.find((row) => row.professionalId === professionalId) : null) ?? general;

  if (!props.usesProfessionals) {
    return [{ key: "agenda", professionalId: null, name: "Agenda", hours: general }];
  }
  if (props.professionalFilter) {
    const id = props.professionalFilter;
    const name =
      props.professionals.find((pro) => pro.id === id)?.name ??
      props.appointments.find((item) => item.professionalId === id)?.professionalName ??
      "Profissional";
    return [{ key: id, professionalId: id, name, hours: hoursOf(id) }];
  }

  const columns: Column[] = props.professionals
    .filter((pro) => pro.isActive)
    .map((pro) => ({ key: pro.id, professionalId: pro.id, name: pro.name, hours: hoursOf(pro.id) }));
  // Profissionais desativados que ainda têm horários neste dia.
  for (const item of props.appointments) {
    if (item.professionalId && !columns.some((column) => column.professionalId === item.professionalId)) {
      columns.push({
        key: item.professionalId,
        professionalId: item.professionalId,
        name: item.professionalName ?? "Profissional removido",
        hours: hoursOf(item.professionalId),
      });
    }
  }
  if (columns.length === 0 || props.appointments.some((item) => !item.professionalId)) {
    columns.push({ key: "sem", professionalId: null, name: columns.length ? "Sem profissional" : "Agenda", hours: general });
  }
  return columns;
}

/** Partes do dia em que a coluna não atende (antes de abrir, depois de fechar, pausa). */
function closedRanges(hours: AgendaDayHours | null, start: number, end: number) {
  if (!hours || hours.isClosed) return [{ from: start, to: end, label: "Fechado" }];
  const ranges: { from: number; to: number; label: string }[] = [];
  const open = timeToMinutes(hours.openTime) ?? start;
  const close = timeToMinutes(hours.closeTime) ?? end;
  if (open > start) ranges.push({ from: start, to: open, label: "" });
  if (close < end) ranges.push({ from: close, to: end, label: "" });
  const breakStart = timeToMinutes(hours.breakStart);
  const breakEnd = timeToMinutes(hours.breakEnd);
  if (breakStart !== null && breakEnd !== null && breakEnd > breakStart) {
    ranges.push({ from: breakStart, to: breakEnd, label: "Pausa" });
  }
  return ranges;
}

export function DayView(props: DayViewProps) {
  const { day, timezone, appointments, blocks, onOpen } = props;
  const columns = buildColumns(props);
  const singleColumn = columns.length === 1;

  const toMinutes = (iso: string) => minutesInDay(iso, day, timezone);

  // Faixa de horas mostrada: do primeiro horário de abertura (ou agendamento) ao último.
  let gridStart = Number.POSITIVE_INFINITY;
  let gridEnd = Number.NEGATIVE_INFINITY;
  for (const column of columns) {
    if (column.hours && !column.hours.isClosed) {
      gridStart = Math.min(gridStart, timeToMinutes(column.hours.openTime) ?? gridStart);
      gridEnd = Math.max(gridEnd, timeToMinutes(column.hours.closeTime) ?? gridEnd);
    }
  }
  for (const item of appointments) {
    gridStart = Math.min(gridStart, toMinutes(item.startsAt));
    gridEnd = Math.max(gridEnd, toMinutes(item.endsAt));
  }
  if (!Number.isFinite(gridStart) || !Number.isFinite(gridEnd)) {
    gridStart = 8 * 60;
    gridEnd = 18 * 60;
  }
  gridStart = Math.max(0, Math.floor(gridStart / 60) * 60);
  gridEnd = Math.min(DAY_MINUTES, Math.max(gridStart + 60, Math.ceil(gridEnd / 60) * 60));
  const height = (gridEnd - gridStart) * PX_PER_MINUTE;
  const hourMarks: number[] = [];
  for (let minute = gridStart; minute < gridEnd; minute += 60) hourMarks.push(minute);

  const y = (minute: number) => (Math.min(Math.max(minute, gridStart), gridEnd) - gridStart) * PX_PER_MINUTE;

  const nowMinute = useSyncExternalStore(subscribeMinute, getMinute, getServerMinute);
  const nowDate = nowMinute === null ? null : new Date(nowMinute * 60_000);
  const nowLine =
    nowDate && dayInZone(nowDate, timezone) === day ? toMinutes(nowDate.toISOString()) : null;

  // Ao abrir um dia, rola até agora (hoje) ou até o primeiro agendamento.
  const scrollRef = useRef<HTMLDivElement>(null);
  const scrolledDay = useRef<string | null>(null);
  const firstStart = appointments.length > 0 ? Math.min(...appointments.map((item) => toMinutes(item.startsAt))) : null;
  useEffect(() => {
    const element = scrollRef.current;
    if (!element || scrolledDay.current === day) return;
    scrolledDay.current = day;
    const now = new Date();
    const target = dayInZone(now, timezone) === day ? minutesInDay(now.toISOString(), day, timezone) : (firstStart ?? gridStart);
    element.scrollTop = Math.max(0, (target - gridStart - 45) * PX_PER_MINUTE);
  }, [day, timezone, firstStart, gridStart]);

  const columnOf = (item: AgendaAppointment) => {
    if (singleColumn) return columns[0].key;
    return item.professionalId ?? "sem";
  };
  const blocksOf = (column: Column) =>
    blocks.filter((block) => block.professionalId === null || block.professionalId === column.professionalId);

  return (
    <div
      ref={scrollRef}
      className="relative max-h-[calc(100dvh-15rem)] min-h-[28rem] overflow-auto rounded-xl border bg-card"
    >
      <div
        className="grid"
        style={{ gridTemplateColumns: `3.5rem repeat(${columns.length}, minmax(11rem, 1fr))` }}
      >
        {/* Cabeçalho */}
        <div className="sticky top-0 left-0 z-30 border-b bg-card" />
        {columns.map((column) => {
          const count = appointments.filter(
            (item) => columnOf(item) === column.key && item.status !== "cancelado",
          ).length;
          return (
            <div key={column.key} className="sticky top-0 z-20 truncate border-b border-l bg-card px-3 py-2 text-sm font-medium">
              {column.name}
              <span className="ml-1.5 font-normal text-muted-foreground">
                · {count} {count === 1 ? "horário" : "horários"}
              </span>
            </div>
          );
        })}

        {/* Horas */}
        <div className="sticky left-0 z-10 bg-card" style={{ height }} aria-hidden="true">
          <div className="relative h-full">
            {hourMarks.map((minute) => (
              <span
                key={minute}
                className="absolute right-2 text-[11px] text-muted-foreground tabular-nums"
                style={{ top: y(minute) + 2 }}
              >
                {minutesToTime(minute)}
              </span>
            ))}
          </div>
        </div>

        {/* Colunas */}
        {columns.map((column) => {
          const items = appointments
            .filter((item) => columnOf(item) === column.key)
            .map((item) => {
              const start = toMinutes(item.startsAt);
              return { id: item.id, start, end: Math.max(start + 10, toMinutes(item.endsAt)), item };
            });
          const lanes = layoutLanes(items);

          return (
            <div key={column.key} className="relative border-l" style={{ height }}>
              {hourMarks.map((minute) => (
                <div key={minute} aria-hidden="true">
                  <div className="absolute inset-x-0 border-t" style={{ top: y(minute) }} />
                  <div className="absolute inset-x-0 border-t border-dashed border-border/50" style={{ top: y(minute + 30) }} />
                </div>
              ))}

              {closedRanges(column.hours, gridStart, gridEnd).map((range) =>
                range.to > range.from ? (
                  <div
                    key={`${range.from}-${range.to}`}
                    className="absolute inset-x-0 flex items-start justify-center bg-muted/40 pt-1 text-[11px] font-medium text-muted-foreground"
                    style={{ top: y(range.from), height: y(range.to) - y(range.from) }}
                  >
                    {range.label}
                  </div>
                ) : null,
              )}

              {blocksOf(column).map((block) => {
                const from = toMinutes(block.startsAt);
                const to = toMinutes(block.endsAt);
                if (y(to) - y(from) <= 0) return null;
                return (
                  <div
                    key={block.id}
                    className="absolute inset-x-1 overflow-hidden rounded-md border border-dashed px-2 py-1 text-[11px] text-muted-foreground"
                    style={{ top: y(from), height: y(to) - y(from), backgroundImage: HATCH }}
                    title={block.reason || "Bloqueado"}
                  >
                    <span className="rounded bg-card/90 px-1 font-medium">
                      Bloqueado{block.reason ? ` · ${block.reason}` : ""}
                    </span>
                  </div>
                );
              })}

              {items.map(({ id, start, end, item }) => {
                const lane = lanes.get(id) ?? { lane: 0, lanes: 1 };
                const width = 100 / lane.lanes;
                const top = y(start);
                const cardHeight = Math.max(y(end) - top, MIN_CARD_HEIGHT);
                // Cartões baixos mostram menos linhas.
                const lines = cardHeight < 36 ? 1 : cardHeight < 58 ? 2 : 3;
                const compact = lines === 1;
                return (
                  <div
                    key={id}
                    className="absolute z-[5] rounded-md bg-card p-px"
                    style={{ top, height: cardHeight, left: `calc(${lane.lane * width}% + 2px)`, width: `calc(${width}% - 4px)` }}
                  >
                    <button
                      type="button"
                      onClick={() => onOpen(item)}
                      className={cn(
                        "flex size-full flex-col overflow-hidden rounded-md border-l-4 px-2 text-left text-xs shadow-xs transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
                        compact ? "justify-center" : "py-1",
                        STATUS_CARD_CLASS[item.status],
                      )}
                    >
                      <span className={cn("truncate", item.status === "cancelado" && "line-through")}>
                        <span className="font-semibold tabular-nums">
                          {formatClock(item.startsAt, timezone)}
                          {compact ? "" : `–${formatClock(item.endsAt, timezone)}`}
                        </span>
                        {compact ? ` · ${item.customerName}` : null}
                      </span>
                      {compact ? null : (
                        <span className={cn("truncate font-medium", item.status === "cancelado" && "line-through")}>
                          {item.customerName}
                        </span>
                      )}
                      {lines === 3 ? (
                        <span className="truncate text-muted-foreground">
                          {item.itemName}
                          {singleColumn && props.usesProfessionals && item.professionalName && !props.professionalFilter
                            ? ` · ${item.professionalName}`
                            : ""}
                        </span>
                      ) : null}
                    </button>
                  </div>
                );
              })}

              {nowLine !== null && nowLine >= gridStart && nowLine <= gridEnd ? (
                <div className="pointer-events-none absolute inset-x-0 z-[6] border-t-2 border-destructive" style={{ top: y(nowLine) }}>
                  <span className="absolute -top-1 -left-1 size-2 rounded-full bg-destructive" />
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}
