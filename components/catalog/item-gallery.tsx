// components/catalog/item-gallery.tsx
"use client";

/** Fotos do item: foto grande + miniaturas para trocar. */
import { ImageIcon } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

import type { MediaItem } from "@/lib/media";
import { cn } from "@/lib/utils";

export function ItemGallery({ images, name }: { images: MediaItem[]; name: string }) {
  const [current, setCurrent] = useState(0);
  const image = images[current];

  if (!image) {
    return (
      <div className="flex aspect-square items-center justify-center rounded-2xl bg-muted text-muted-foreground/60">
        <ImageIcon className="size-14" aria-hidden="true" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-square overflow-hidden rounded-2xl bg-muted">
        <Image
          key={image.id}
          src={image.url}
          alt={image.alt || name}
          fill
          priority
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="object-cover"
        />
      </div>
      {images.length > 1 ? (
        <ul className="no-scrollbar flex gap-2 overflow-x-auto" aria-label="Mais fotos">
          {images.map((thumb, index) => (
            <li key={thumb.id} className="shrink-0">
              <button
                type="button"
                onClick={() => setCurrent(index)}
                aria-label={`Ver foto ${index + 1}`}
                aria-current={index === current}
                className={cn(
                  "relative block size-20 overflow-hidden rounded-lg border-2 bg-muted transition-opacity sm:size-24",
                  index === current ? "border-primary" : "border-transparent opacity-70 hover:opacity-100",
                )}
              >
                <Image src={thumb.url} alt="" fill sizes="96px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
