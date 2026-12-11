// components/sections/about-section.tsx
/** Seção "Sobre": texto, foto e um botão. */
import { ImageIcon } from "lucide-react";
import Image from "next/image";

import { pickMedia } from "@/lib/media";
import type { LinkValue } from "@/lib/sections/types";
import { cn } from "@/lib/utils";

import { SectionButton } from "./section-button";
import { Paragraphs } from "./section-heading";
import { SectionShell } from "./section-shell";
import type { SectionComponentProps } from "./types";

export type AboutContent = {
  eyebrow: string;
  title: string;
  text: string;
  image: string | null;
  imagePosition: "left" | "right";
  button: LinkValue;
};

export function AboutSection({ id, content, style, media }: SectionComponentProps<AboutContent>) {
  const image = pickMedia(media, content.image);
  const titleId = `secao-${id}-titulo`;

  return (
    <SectionShell sectionStyle={style} labelledBy={content.title ? titleId : undefined}>
      <div className="site-container grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div
          className={cn(
            "flex flex-col items-start gap-5",
            content.imagePosition === "left" && "lg:order-2",
          )}
        >
          {content.eyebrow ? (
            <p className="text-sm font-semibold tracking-[0.18em] text-primary uppercase">
              {content.eyebrow}
            </p>
          ) : null}
          {content.title ? (
            <h2 id={titleId} className="text-3xl leading-tight font-semibold tracking-tight sm:text-4xl">
              {content.title}
            </h2>
          ) : null}
          {content.text ? (
            <Paragraphs text={content.text} className="text-base leading-relaxed text-muted-foreground sm:text-lg" />
          ) : null}
          <SectionButton link={content.button} className="mt-2" />
        </div>

        <div className={cn(content.imagePosition === "left" && "lg:order-1")}>
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-muted sm:aspect-[5/4]">
            {image ? (
              <Image
                src={image.url}
                alt={image.alt}
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
            ) : (
              <div
                className="flex h-full items-center justify-center text-muted-foreground/50"
                style={{
                  background:
                    "linear-gradient(135deg, color-mix(in oklab, var(--primary) 14%, var(--background)), color-mix(in oklab, var(--highlight) 14%, var(--background)))",
                }}
              >
                <ImageIcon className="size-12" aria-hidden="true" />
              </div>
            )}
          </div>
        </div>
      </div>
    </SectionShell>
  );
}
