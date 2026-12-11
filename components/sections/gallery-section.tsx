// components/sections/gallery-section.tsx
/** Seção "Galeria": grade de fotos escolhidas na biblioteca. */
import { pickMedia, type MediaItem } from "@/lib/media";

import { GalleryGrid } from "./gallery-grid";
import { SectionHeading } from "./section-heading";
import { SectionShell } from "./section-shell";
import type { SectionComponentProps } from "./types";

export type GalleryContent = {
  title: string;
  subtitle: string;
  images: string[];
};

export function GallerySection({ id, content, style, media }: SectionComponentProps<GalleryContent>) {
  const images = content.images
    .map((mediaId) => pickMedia(media, mediaId))
    .filter((image): image is MediaItem => image !== null);
  if (images.length === 0) return null;
  const titleId = `secao-${id}-titulo`;

  return (
    <SectionShell sectionStyle={style} labelledBy={content.title ? titleId : undefined}>
      <div className="site-container">
        <SectionHeading id={titleId} title={content.title} subtitle={content.subtitle} />
        <GalleryGrid images={images} />
      </div>
    </SectionShell>
  );
}
