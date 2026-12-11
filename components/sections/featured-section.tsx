// components/sections/featured-section.tsx
/** Seção "Itens em destaque": itens marcados como destaque no catálogo. */
import { ItemCard } from "@/components/catalog/item-card";
import { getFeaturedItems } from "@/lib/data/catalog";
import type { LinkValue } from "@/lib/sections/types";

import { SectionButton } from "./section-button";
import { SectionHeading } from "./section-heading";
import { SectionShell } from "./section-shell";
import type { SectionComponentProps } from "./types";

export type FeaturedContent = {
  eyebrow: string;
  title: string;
  subtitle: string;
  limit: number;
  button: LinkValue;
};

export async function FeaturedSection({ id, content, style }: SectionComponentProps<FeaturedContent>) {
  const items = await getFeaturedItems(content.limit);
  if (items.length === 0) return null;
  const titleId = `secao-${id}-titulo`;

  return (
    <SectionShell sectionStyle={style} labelledBy={content.title ? titleId : undefined}>
      <div className="site-container">
        <SectionHeading id={titleId} eyebrow={content.eyebrow} title={content.title} subtitle={content.subtitle} />
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <li key={item.id}>
              <ItemCard item={item} />
            </li>
          ))}
        </ul>
        <div className="mt-10 flex justify-center">
          <SectionButton link={content.button} variant="outline" />
        </div>
      </div>
    </SectionShell>
  );
}
