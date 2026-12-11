// components/catalog/price-tag.tsx
/** Preço do item: atual, antigo riscado (promoção) ou "Sob consulta". */
import { describePrice, type PriceInfo } from "@/lib/format";
import { cn } from "@/lib/utils";

type PriceTagProps = {
  item: PriceInfo;
  size?: "sm" | "lg";
  className?: string;
};

export function PriceTag({ item, size = "sm", className }: PriceTagProps) {
  const price = describePrice(item);
  return (
    <p className={cn("flex flex-wrap items-baseline gap-x-2", className)}>
      <span
        className={cn(
          "font-semibold",
          size === "lg" ? "text-2xl sm:text-3xl" : "text-base",
          price.isPromo && "text-highlight",
        )}
      >
        {price.current}
      </span>
      {price.original ? (
        <span className={cn("text-muted-foreground line-through", size === "lg" ? "text-base" : "text-sm")}>
          <span className="sr-only">Preço anterior: </span>
          {price.original}
        </span>
      ) : null}
    </p>
  );
}
