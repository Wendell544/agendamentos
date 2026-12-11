// components/booking/professional-step.tsx
"use client";

/** Etapa 2: escolher o profissional (ou "qualquer disponível"). */
import { Check, Users } from "lucide-react";
import Image from "next/image";

import { cn } from "@/lib/utils";

import type { BookingProfessional } from "./types";

type ProfessionalStepProps = {
  professionals: BookingProfessional[];
  /** null = qualquer profissional */
  selectedId: string | null | undefined;
  onSelect: (professionalId: string | null) => void;
};

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export function ProfessionalStep({ professionals, selectedId, onSelect }: ProfessionalStepProps) {
  const options: { id: string | null; name: string; role: string; photoUrl: string | null }[] = [
    { id: null, name: "Qualquer profissional", role: "O primeiro disponível no horário escolhido", photoUrl: null },
    ...professionals,
  ];

  return (
    <ul className="grid gap-3 sm:grid-cols-2" role="list">
      {options.map((option) => {
        const selected = selectedId === option.id;
        return (
          <li key={option.id ?? "qualquer"}>
            <button
              type="button"
              onClick={() => onSelect(option.id)}
              aria-pressed={selected}
              className={cn(
                "flex h-full w-full items-center gap-4 rounded-xl border bg-card p-4 text-left text-card-foreground transition-colors hover:border-primary/50 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none",
                selected && "border-primary ring-1 ring-primary",
              )}
            >
              <span className="relative flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-secondary font-semibold text-secondary-foreground">
                {option.id === null ? (
                  <Users className="size-6" aria-hidden="true" />
                ) : option.photoUrl ? (
                  <Image src={option.photoUrl} alt="" fill sizes="56px" className="object-cover" />
                ) : (
                  <span aria-hidden="true">{initials(option.name)}</span>
                )}
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="font-semibold">{option.name}</span>
                {option.role ? <span className="text-sm text-muted-foreground">{option.role}</span> : null}
              </span>
              {selected ? (
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <Check className="size-4" aria-hidden="true" />
                </span>
              ) : null}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
