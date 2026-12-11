// components/sections/star-rating.tsx
/** Estrelas de avaliação (1 a 5), na cor de destaque do tema. */
import { Star } from "lucide-react";

import { cn } from "@/lib/utils";

export function StarRating({ rating, className }: { rating: number; className?: string }) {
  const value = Math.max(0, Math.min(5, Math.round(rating)));
  return (
    <div className={cn("flex items-center gap-0.5", className)} role="img" aria-label={`Nota ${value} de 5`}>
      {Array.from({ length: 5 }, (_, index) => (
        <Star
          key={index}
          aria-hidden="true"
          className={cn(
            "size-4",
            index < value ? "fill-highlight text-highlight" : "fill-transparent text-muted-foreground/40",
          )}
        />
      ))}
    </div>
  );
}
