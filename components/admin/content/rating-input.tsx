// components/admin/content/rating-input.tsx
"use client";

/** Escolha de 1 a 5 estrelas (teclado: setas). */
import { Star } from "lucide-react";
import { useRef } from "react";

import { cn } from "@/lib/utils";

type RatingInputProps = {
  value: number;
  onChange: (value: number) => void;
  labelledBy?: string;
};

export function RatingInput({ value, onChange, labelledBy }: RatingInputProps) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  function move(next: number) {
    const clamped = Math.min(5, Math.max(1, next));
    onChange(clamped);
    refs.current[clamped - 1]?.focus();
  }

  return (
    <div role="radiogroup" aria-labelledby={labelledBy} className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          ref={(node) => {
            refs.current[star - 1] = node;
          }}
          type="button"
          role="radio"
          aria-checked={value === star}
          aria-label={`${star} ${star === 1 ? "estrela" : "estrelas"}`}
          tabIndex={value === star ? 0 : -1}
          onClick={() => onChange(star)}
          onKeyDown={(event) => {
            if (event.key === "ArrowRight" || event.key === "ArrowUp") {
              event.preventDefault();
              move(value + 1);
            }
            if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
              event.preventDefault();
              move(value - 1);
            }
          }}
          className="rounded-md p-1 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          <Star
            className={cn("size-7", star <= value ? "fill-amber-400 text-amber-500" : "text-muted-foreground/40")}
            aria-hidden="true"
          />
        </button>
      ))}
      <span className="ml-2 text-sm text-muted-foreground">{value} de 5</span>
    </div>
  );
}
