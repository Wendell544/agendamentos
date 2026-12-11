// components/sections/render-sections.tsx
/** Desenha uma lista de seções usando o registro (lib/sections/registry.tsx). */
import { Fragment } from "react";

import { getMediaMap } from "@/lib/data/site";
import { collectMediaIds, normalizeContent } from "@/lib/sections/content";
import { getSectionDefinition } from "@/lib/sections/registry";
import type { SectionRecord } from "@/lib/sections/types";

export async function RenderSections({ sections }: { sections: SectionRecord[] }) {
  const prepared = sections.flatMap((section) => {
    const definition = getSectionDefinition(section.type);
    if (!definition) return [];
    const content = normalizeContent(definition.fields, definition.defaultContent, section.content);
    return [{ section, definition, content }];
  });

  // Busca todas as fotos de todas as seções de uma vez só.
  const media = await getMediaMap(
    prepared.flatMap(({ definition, content }) => collectMediaIds(definition.fields, content)),
  );

  return prepared.map(({ section, definition, content }) => (
    <Fragment key={section.id}>
      {definition.render({ id: section.id, content, style: section.style, media })}
    </Fragment>
  ));
}
