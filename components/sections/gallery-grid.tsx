// components/sections/gallery-grid.tsx
"use client";

/** Grade de fotos com ampliação ao tocar (setas para passar as fotos). */
import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import type { MediaItem } from "@/lib/media";

export function GalleryGrid({ images }: { images: MediaItem[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const total = images.length;
  const current = openIndex === null ? null : images[openIndex];

  const go = (step: number) =>
    setOpenIndex((index) => (index === null ? null : (index + step + total) % total));

  return (
    <>
      <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
        {images.map((image, index) => (
          <li key={image.id}>
            <button
              type="button"
              onClick={() => setOpenIndex(index)}
              className="group relative block aspect-square w-full overflow-hidden rounded-lg bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
              aria-label={`Ampliar foto${image.alt ? `: ${image.alt}` : ` ${index + 1}`}`}
            >
              <Image
                src={image.url}
                alt={image.alt}
                fill
                sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </button>
          </li>
        ))}
      </ul>

      <Dialog open={current !== null} onOpenChange={(open) => !open && setOpenIndex(null)}>
        <DialogContent
          className="max-w-[calc(100vw-1rem)] border-none bg-black/95 p-2 text-white sm:max-w-5xl sm:p-4"
          onKeyDown={(event) => {
            if (event.key === "ArrowRight") go(1);
            if (event.key === "ArrowLeft") go(-1);
          }}
        >
          <DialogTitle className="sr-only">
            Foto {openIndex !== null ? openIndex + 1 : ""} de {total}
          </DialogTitle>
          <DialogDescription className="sr-only">{current?.alt || "Foto da galeria"}</DialogDescription>
          {current ? (
            <div className="relative aspect-[4/3] w-full">
              <Image
                src={current.url}
                alt={current.alt}
                fill
                sizes="(min-width: 1024px) 64rem, 100vw"
                className="object-contain"
              />
            </div>
          ) : null}
          {total > 1 ? (
            <div className="flex items-center justify-between gap-2">
              <Button variant="ghost" size="icon" onClick={() => go(-1)} aria-label="Foto anterior" className="text-white hover:bg-white/15 hover:text-white">
                <ChevronLeft className="size-6" />
              </Button>
              <span className="text-sm text-white/80">
                {openIndex !== null ? openIndex + 1 : 0} / {total}
              </span>
              <Button variant="ghost" size="icon" onClick={() => go(1)} aria-label="Próxima foto" className="text-white hover:bg-white/15 hover:text-white">
                <ChevronRight className="size-6" />
              </Button>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
}
