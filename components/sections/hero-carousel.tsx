// components/sections/hero-carousel.tsx
"use client";

/**
 * Fotos de fundo do banner. Com mais de uma foto, vira um carrossel que
 * troca sozinho (pausa para quem pediu "reduzir movimento").
 */
import Image from "next/image";
import { useEffect, useState } from "react";

import type { MediaItem } from "@/lib/media";
import { cn } from "@/lib/utils";

const INTERVAL_MS = 6000;

export function HeroCarousel({ images }: { images: MediaItem[] }) {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const total = images.length;

  useEffect(() => {
    if (total < 2 || paused) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) return;
    const timer = window.setInterval(() => {
      setCurrent((index) => (index + 1) % total);
    }, INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [total, paused]);

  return (
    <div
      className="absolute inset-0"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {images.map((image, index) => (
        <Image
          key={image.id}
          src={image.url}
          alt={image.alt}
          fill
          priority={index === 0}
          sizes="100vw"
          aria-hidden={index !== current}
          className={cn(
            "object-cover transition-opacity duration-1000",
            index === current ? "opacity-100" : "opacity-0",
          )}
        />
      ))}

      {total > 1 ? (
        <div className="absolute inset-x-0 bottom-5 z-20 flex justify-center gap-2">
          {images.map((image, index) => (
            <button
              key={image.id}
              type="button"
              onClick={() => setCurrent(index)}
              aria-label={`Mostrar foto ${index + 1} de ${total}`}
              aria-current={index === current}
              className={cn(
                "h-2.5 rounded-full bg-white/60 transition-all hover:bg-white",
                index === current ? "w-7 bg-white" : "w-2.5",
              )}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}
