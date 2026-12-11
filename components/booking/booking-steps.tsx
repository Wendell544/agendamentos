// components/booking/booking-steps.tsx
"use client";

/** Barra de progresso do agendamento (Serviço → Profissional → Data...). */
import { Check } from "lucide-react";

import { cn } from "@/lib/utils";

export type StepKey = "servico" | "profissional" | "data" | "horario" | "dados";

export const STEP_LABELS: Record<StepKey, string> = {
  servico: "Serviço",
  profissional: "Profissional",
  data: "Data",
  horario: "Horário",
  dados: "Seus dados",
};

type BookingStepsProps = {
  steps: StepKey[];
  current: StepKey;
  /** Etapas já liberadas (dá para voltar clicando) */
  canOpen: (step: StepKey) => boolean;
  onOpen: (step: StepKey) => void;
};

export function BookingSteps({ steps, current, canOpen, onOpen }: BookingStepsProps) {
  const currentIndex = steps.indexOf(current);

  return (
    <nav aria-label="Etapas do agendamento">
      <p className="mb-3 text-sm text-muted-foreground sm:hidden">
        Etapa {currentIndex + 1} de {steps.length}: <strong className="text-foreground">{STEP_LABELS[current]}</strong>
      </p>
      <ol className="flex items-center gap-2">
        {steps.map((step, index) => {
          const done = index < currentIndex;
          const active = step === current;
          const clickable = !active && canOpen(step);
          return (
            <li key={step} className="flex flex-1 items-center gap-2">
              <button
                type="button"
                disabled={!clickable}
                onClick={() => onOpen(step)}
                aria-current={active ? "step" : undefined}
                className={cn(
                  "flex w-full flex-col items-center gap-1.5 text-xs font-medium sm:flex-row sm:text-sm",
                  clickable ? "cursor-pointer" : "cursor-default",
                )}
              >
                <span
                  className={cn(
                    "flex size-7 shrink-0 items-center justify-center rounded-full border text-xs transition-colors",
                    active && "border-primary bg-primary text-primary-foreground",
                    done && "border-primary bg-primary/10 text-primary",
                    !active && !done && "text-muted-foreground",
                  )}
                >
                  {done ? <Check className="size-4" aria-hidden="true" /> : index + 1}
                </span>
                <span className={cn("hidden sm:inline", active ? "text-foreground" : "text-muted-foreground")}>
                  {STEP_LABELS[step]}
                </span>
              </button>
              {index < steps.length - 1 ? (
                <span aria-hidden="true" className={cn("h-px flex-1", done ? "bg-primary" : "bg-border")} />
              ) : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
