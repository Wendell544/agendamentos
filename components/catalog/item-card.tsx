// components/catalog/item-card.tsx
/** Cartão de um item do catálogo (serviço ou produto). */
import { Clock, ImageIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import type { CatalogItem } from "@/lib/data/catalog";
import { describePrice, formatDuration } from "@/lib/format";
import { cn } from "@/lib/utils";

import { PriceTag } from "./price-tag";

type ItemCardProps = {
  item: CatalogItem;
  /** Prioridade de carregamento da foto (primeiros cartões da tela) */
  priority?: boolean;
  className?: string;
};

export function ItemCard({ item, priority, className }: ItemCardProps) {
  const image = item.images[0];
  const price = describePrice(item);

  return (
    <Link
      href={`/catalogo/${item.slug}`}
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-xl border bg-card text-card-foreground shadow-xs transition-shadow hover:shadow-md focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none",
        className,
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        {image ? (
          <Image
            src={image.url}
            alt={image.alt || item.name}
            fill
            priority={priority}
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-muted-foreground/60">
            <ImageIcon className="size-10" aria-hidden="true" />
          </div>
        )}
        {price.isPromo ? (
          <Badge className="absolute top-3 left-3 bg-highlight text-highlight-foreground">
            Promoção
          </Badge>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5">
        {item.category ? (
          <p className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
            {item.category.name}
          </p>
        ) : null}
        <h3 className="text-lg leading-snug font-semibold">{item.name}</h3>
        {item.description ? (
          <p className="line-clamp-2 text-sm text-muted-foreground">{item.description}</p>
        ) : null}
        <div className="mt-auto flex items-end justify-between gap-3 pt-3">
          <PriceTag item={item} />
          {item.type === "service" && item.duration_minutes ? (
            <span className="flex shrink-0 items-center gap-1 text-sm text-muted-foreground">
              <Clock className="size-4" aria-hidden="true" />
              {formatDuration(item.duration_minutes)}
            </span>
          ) : null}
        </div>
      </div>
    </Link>
  );
}
