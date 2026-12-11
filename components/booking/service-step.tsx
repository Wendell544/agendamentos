// components/booking/service-step.tsx
"use client";

/** Etapa 1: escolher o serviço. */
import { Check, Clock, ImageIcon, Search } from "lucide-react";
import Image from "next/image";
import { useMemo, useState } from "react";

import { Input } from "@/components/ui/input";
import { normalizeSearch } from "@/lib/catalog";
import { formatDuration } from "@/lib/format";
import { cn } from "@/lib/utils";

import type { BookingService } from "./types";

type ServiceStepProps = {
  services: BookingService[];
  selectedId: string | null;
  onSelect: (service: BookingService) => void;
};

export function ServiceStep({ services, selectedId, onSelect }: ServiceStepProps) {
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => {
    const terms = normalizeSearch(query).split(/\s+/).filter(Boolean);
    if (!terms.length) return services;
    return services.filter((service) => {
      const text = normalizeSearch(`${service.name} ${service.categoryName ?? ""}`);
      return terms.every((term) => text.includes(term));
    });
  }, [services, query]);

  return (
    <div className="flex flex-col gap-4">
      {services.length > 6 ? (
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar serviço..."
            aria-label="Buscar serviço"
            className="h-11 pl-9"
          />
        </div>
      ) : null}

      <ul className="grid gap-3 sm:grid-cols-2" role="list">
        {filtered.map((service) => {
          const selected = service.id === selectedId;
          return (
            <li key={service.id}>
              <button
                type="button"
                onClick={() => onSelect(service)}
                aria-pressed={selected}
                className={cn(
                  "flex h-full w-full items-center gap-4 rounded-xl border bg-card p-3 text-left text-card-foreground transition-colors hover:border-primary/50 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none",
                  selected && "border-primary ring-1 ring-primary",
                )}
              >
                <span className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-muted">
                  {service.imageUrl ? (
                    <Image src={service.imageUrl} alt="" fill sizes="64px" className="object-cover" />
                  ) : (
                    <span className="flex h-full items-center justify-center text-muted-foreground/60">
                      <ImageIcon className="size-6" aria-hidden="true" />
                    </span>
                  )}
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="font-semibold leading-snug">{service.name}</span>
                  <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Clock className="size-3.5" aria-hidden="true" />
                      {formatDuration(service.durationMinutes)}
                    </span>
                    <span className="font-medium text-foreground">{service.priceLabel}</span>
                    {service.originalPriceLabel ? (
                      <span className="line-through">{service.originalPriceLabel}</span>
                    ) : null}
                  </span>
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
      {filtered.length === 0 ? (
        <p className="py-6 text-center text-muted-foreground">Nenhum serviço encontrado com esse nome.</p>
      ) : null}
    </div>
  );
}
