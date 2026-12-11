// components/sections/hero-section.tsx
/** Seção "Banner principal": título grande, foto(s) de fundo e botões. */
import { pickMedia, type MediaItem } from "@/lib/media";
import type { LinkValue } from "@/lib/sections/types";
import { cn } from "@/lib/utils";

import { HeroCarousel } from "./hero-carousel";
import { SectionButton } from "./section-button";
import { SectionShell } from "./section-shell";
import type { SectionComponentProps } from "./types";

export type HeroContent = {
  eyebrow: string;
  title: string;
  subtitle: string;
  images: string[];
  primaryButton: LinkValue;
  secondaryButton: LinkValue;
  height: "medium" | "large" | "full";
  align: "left" | "center";
  overlay: number;
};

const HEIGHTS: Record<HeroContent["height"], string> = {
  medium: "min-h-[26rem] sm:min-h-[30rem]",
  large: "min-h-[32rem] sm:min-h-[38rem] lg:min-h-[42rem]",
  full: "min-h-[calc(100svh-var(--header-height))]",
};

export function HeroSection({ id, content, style, media }: SectionComponentProps<HeroContent>) {
  const images = content.images
    .map((mediaId) => pickMedia(media, mediaId))
    .filter((image): image is MediaItem => image !== null);
  const hasImages = images.length > 0;
  const centered = content.align === "center";
  const titleId = `secao-${id}-titulo`;

  return (
    <SectionShell
      sectionStyle={style}
      labelledBy={content.title ? titleId : undefined}
      noPadding
      className={cn("relative isolate flex items-center overflow-hidden", HEIGHTS[content.height])}
    >
      {hasImages ? (
        <>
          <HeroCarousel images={images} />
          <div
            className="absolute inset-0 z-10 bg-black"
            style={{ opacity: content.overlay / 100 }}
            aria-hidden="true"
          />
        </>
      ) : (
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10"
          style={{
            background:
              "radial-gradient(60rem 30rem at 85% 0%, color-mix(in oklab, var(--highlight) 16%, transparent), transparent 70%), radial-gradient(50rem 30rem at 0% 100%, color-mix(in oklab, var(--primary) 12%, transparent), transparent 70%)",
          }}
        />
      )}

      <div
        className={cn(
          "site-container relative z-20 py-20 sm:py-24",
          hasImages && "text-white",
        )}
      >
        <div
          className={cn(
            "flex max-w-3xl flex-col gap-5",
            centered ? "mx-auto items-center text-center" : "items-start text-left",
          )}
        >
          {content.eyebrow ? (
            <p
              className={cn(
                "text-sm font-semibold tracking-[0.2em] uppercase",
                hasImages ? "text-white/85" : "text-primary",
              )}
            >
              {content.eyebrow}
            </p>
          ) : null}
          {content.title ? (
            <h1
              id={titleId}
              className="text-4xl leading-[1.1] font-semibold tracking-tight whitespace-pre-line sm:text-5xl lg:text-6xl"
            >
              {content.title}
            </h1>
          ) : null}
          {content.subtitle ? (
            <p
              className={cn(
                "max-w-2xl text-lg leading-relaxed whitespace-pre-line sm:text-xl",
                hasImages ? "text-white/85" : "text-muted-foreground",
              )}
            >
              {content.subtitle}
            </p>
          ) : null}
          <div
            className={cn(
              "mt-3 flex w-full flex-col gap-3 sm:w-auto sm:flex-row",
              centered && "justify-center",
            )}
          >
            <SectionButton link={content.primaryButton} size="xl" className="w-full sm:w-auto" />
            <SectionButton
              link={content.secondaryButton}
              size="xl"
              variant={hasImages ? "outline-light" : "outline"}
              className="w-full sm:w-auto"
            />
          </div>
        </div>
      </div>
    </SectionShell>
  );
}
