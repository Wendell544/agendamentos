// components/sections/cta-section.tsx
/** Seção "Chamada para ação": título curto e botões (ex.: Agendar agora). */
import type { LinkValue } from "@/lib/sections/types";

import { SectionButton } from "./section-button";
import { SectionShell } from "./section-shell";
import type { SectionComponentProps } from "./types";

export type CtaContent = {
  title: string;
  text: string;
  primaryButton: LinkValue;
  secondaryButton: LinkValue;
};

export function CtaSection({ id, content, style }: SectionComponentProps<CtaContent>) {
  const titleId = `secao-${id}-titulo`;

  return (
    <SectionShell sectionStyle={style} labelledBy={content.title ? titleId : undefined}>
      <div className="site-container flex max-w-3xl flex-col items-center gap-5 text-center">
        {content.title ? (
          <h2 id={titleId} className="text-3xl leading-tight font-semibold tracking-tight sm:text-4xl">
            {content.title}
          </h2>
        ) : null}
        {content.text ? (
          <p className="text-lg leading-relaxed whitespace-pre-line opacity-85">{content.text}</p>
        ) : null}
        <div className="mt-2 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
          <SectionButton link={content.primaryButton} size="xl" className="w-full sm:w-auto" />
          <SectionButton link={content.secondaryButton} size="xl" variant="outline" className="w-full sm:w-auto" />
        </div>
      </div>
    </SectionShell>
  );
}
