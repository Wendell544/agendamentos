// components/booking/date-step.tsx
"use client";

/**
 * Etapa 3: escolher a data. Só os dias com algum horário livre ficam
 * clicáveis (o banco calcula, considerando folgas, feriados e agenda cheia).
 */
import { addDays, endOfMonth, format, isAfter, isBefore, parseISO, startOfMonth } from "date-fns";
import { CalendarX } from "lucide-react";
import { useEffect, useState } from "react";
import { ptBR } from "react-day-picker/locale";

import { Calendar } from "@/components/ui/calendar";
import { Spinner } from "@/components/ui/spinner";
import { createClient } from "@/lib/supabase/client";

type DateStepProps = {
  serviceId: string;
  professionalId: string | null;
  /** Hoje no fuso da empresa (aaaa-mm-dd) */
  today: string;
  maxDaysAhead: number;
  selected: string | null;
  onSelect: (date: string) => void;
};

type DatesResult = { key: string; days: Set<string>; error: string | null };

export function DateStep({ serviceId, professionalId, today, maxDaysAhead, selected, onSelect }: DateStepProps) {
  const firstDay = parseISO(today);
  const lastDay = addDays(firstDay, maxDaysAhead);
  const [month, setMonth] = useState<Date>(selected ? parseISO(selected) : firstDay);
  const [result, setResult] = useState<DatesResult | null>(null);

  // Intervalo do mês visível, sem passar de hoje e do limite de dias.
  const from = format(isBefore(startOfMonth(month), firstDay) ? firstDay : startOfMonth(month), "yyyy-MM-dd");
  const to = format(isAfter(endOfMonth(month), lastDay) ? lastDay : endOfMonth(month), "yyyy-MM-dd");
  const requestKey = `${serviceId}|${professionalId ?? ""}|${from}|${to}`;

  useEffect(() => {
    let cancelled = false;
    createClient()
      .rpc("get_available_dates", {
        p_item_id: serviceId,
        p_professional_id: professionalId,
        p_from: from,
        p_to: to,
      })
      .then(({ data, error }) => {
        if (cancelled) return;
        setResult({
          key: requestKey,
          days: new Set((data ?? []).map((row) => row.day)),
          error: error ? "Não foi possível carregar as datas. Verifique sua internet e tente de novo." : null,
        });
      });
    return () => {
      cancelled = true;
    };
  }, [serviceId, professionalId, from, to, requestKey]);

  const current = result?.key === requestKey ? result : null;
  const loading = current === null;

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative rounded-xl border bg-card p-2 sm:p-4">
        <Calendar
          mode="single"
          locale={ptBR}
          month={month}
          onMonthChange={setMonth}
          startMonth={startOfMonth(firstDay)}
          endMonth={endOfMonth(lastDay)}
          selected={selected ? parseISO(selected) : undefined}
          onSelect={(date) => {
            if (date) onSelect(format(date, "yyyy-MM-dd"));
          }}
          disabled={(date) => !current || !current.days.has(format(date, "yyyy-MM-dd"))}
          showOutsideDays={false}
          className="bg-transparent p-0 [--cell-size:--spacing(10)] sm:[--cell-size:--spacing(11)]"
        />
        {loading ? (
          <div className="absolute inset-0 flex items-center justify-center rounded-xl bg-card/60" aria-live="polite">
            <Spinner className="size-6" />
            <span className="sr-only">Carregando datas disponíveis</span>
          </div>
        ) : null}
      </div>

      {current?.error ? <p className="text-sm text-destructive">{current.error}</p> : null}
      {current && !current.error && current.days.size === 0 ? (
        <p className="flex items-center gap-2 text-center text-sm text-muted-foreground">
          <CalendarX className="size-4 shrink-0" aria-hidden="true" />
          Nenhum dia livre neste mês. Tente o próximo mês.
        </p>
      ) : null}
    </div>
  );
}
