// components/admin/hours/week-hours-editor.tsx
"use client";

/**
 * Horário da semana: aberto/fechado, abertura, fechamento e pausa
 * (almoço) de cada dia. Usado em Horários e na Equipe.
 */
import { CopyCheck } from "lucide-react";
import { useId } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { WEEKDAY_NAMES } from "@/lib/format";
import { dayHoursProblem, type DayHours } from "@/lib/hours-form";
import { cn } from "@/lib/utils";

type WeekHoursEditorProps = {
  value: DayHours[];
  onChange: (value: DayHours[]) => void;
  disabled?: boolean;
};

export function WeekHoursEditor({ value, onChange, disabled }: WeekHoursEditorProps) {
  function update(weekday: number, patch: Partial<DayHours>) {
    onChange(value.map((day) => (day.weekday === weekday ? { ...day, ...patch } : day)));
  }

  function copyToOthers(source: DayHours) {
    onChange(
      value.map((day) =>
        day.weekday === source.weekday || day.isClosed
          ? day
          : {
              ...day,
              openTime: source.openTime,
              closeTime: source.closeTime,
              hasBreak: source.hasBreak,
              breakStart: source.breakStart,
              breakEnd: source.breakEnd,
            },
      ),
    );
  }

  return (
    <ul className="flex flex-col divide-y rounded-lg border">
      {value.map((day) => (
        <DayRow
          key={day.weekday}
          day={day}
          disabled={disabled}
          onChange={(patch) => update(day.weekday, patch)}
          onCopy={() => copyToOthers(day)}
        />
      ))}
    </ul>
  );
}

function DayRow({
  day,
  disabled,
  onChange,
  onCopy,
}: {
  day: DayHours;
  disabled?: boolean;
  onChange: (patch: Partial<DayHours>) => void;
  onCopy: () => void;
}) {
  const id = useId();
  const name = WEEKDAY_NAMES[day.weekday];
  const problem = dayHoursProblem(day);

  return (
    <li className={cn("flex flex-col gap-3 p-3 sm:p-4", day.isClosed && "bg-muted/40")}>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <div className="flex w-40 items-center gap-3">
          <Switch
            id={`${id}-aberto`}
            checked={!day.isClosed}
            onCheckedChange={(open) => onChange({ isClosed: !open })}
            disabled={disabled}
          />
          <label htmlFor={`${id}-aberto`} className="text-sm font-medium">
            {name}
            <span className="block text-xs font-normal text-muted-foreground">{day.isClosed ? "Fechado" : "Aberto"}</span>
          </label>
        </div>

        {!day.isClosed ? (
          <>
            <div className="flex items-center gap-2">
              <Input
                type="time"
                step={300}
                value={day.openTime}
                onChange={(event) => onChange({ openTime: event.target.value })}
                aria-label={`${name}: abre às`}
                aria-invalid={Boolean(problem) || undefined}
                disabled={disabled}
                className="w-28"
              />
              <span className="text-sm text-muted-foreground">às</span>
              <Input
                type="time"
                step={300}
                value={day.closeTime}
                onChange={(event) => onChange({ closeTime: event.target.value })}
                aria-label={`${name}: fecha às`}
                aria-invalid={Boolean(problem) || undefined}
                disabled={disabled}
                className="w-28"
              />
            </div>
            <label className="flex items-center gap-2 text-sm">
              <Checkbox
                checked={day.hasBreak}
                onCheckedChange={(checked) => onChange({ hasBreak: checked === true })}
                disabled={disabled}
              />
              Pausa (almoço)
            </label>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onCopy}
              disabled={disabled}
              className="sm:ml-auto"
              title="Copiar este horário para os outros dias abertos"
            >
              <CopyCheck />
              <span className="sm:sr-only lg:not-sr-only">Copiar para os outros dias</span>
            </Button>
          </>
        ) : null}
      </div>

      {!day.isClosed && day.hasBreak ? (
        <div className="flex flex-wrap items-center gap-2 pl-0 sm:pl-44">
          <span className="text-sm text-muted-foreground">Pausa das</span>
          <Input
            type="time"
            step={300}
            value={day.breakStart}
            onChange={(event) => onChange({ breakStart: event.target.value })}
            aria-label={`${name}: pausa começa às`}
            disabled={disabled}
            className="w-28"
          />
          <span className="text-sm text-muted-foreground">às</span>
          <Input
            type="time"
            step={300}
            value={day.breakEnd}
            onChange={(event) => onChange({ breakEnd: event.target.value })}
            aria-label={`${name}: pausa termina às`}
            disabled={disabled}
            className="w-28"
          />
        </div>
      ) : null}

      {problem ? (
        <p className="text-sm text-destructive sm:pl-44" role="alert">
          {problem}
        </p>
      ) : null}
    </li>
  );
}
