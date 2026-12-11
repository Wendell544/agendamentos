// components/sections/stats-section.tsx
/** Seção "Números e diferenciais": valores grandes com uma legenda. */
import { SectionHeading } from "./section-heading";
import { SectionShell } from "./section-shell";
import type { SectionComponentProps } from "./types";

export type StatsContent = {
  title: string;
  subtitle: string;
  items: { value: string; label: string }[];
};

export function StatsSection({ id, content, style }: SectionComponentProps<StatsContent>) {
  const items = content.items.filter((item) => item.value || item.label);
  if (items.length === 0) return null;
  const titleId = `secao-${id}-titulo`;

  return (
    <SectionShell sectionStyle={style} labelledBy={content.title ? titleId : undefined}>
      <div className="site-container">
        <SectionHeading id={titleId} title={content.title} subtitle={content.subtitle} />
        <dl className="grid grid-cols-2 gap-x-6 gap-y-10 text-center lg:grid-cols-4">
          {items.map((item, index) => (
            <div key={index} className="flex flex-col-reverse items-center gap-2">
              <dt className="text-sm leading-snug text-muted-foreground sm:text-base">{item.label}</dt>
              <dd className="font-heading text-4xl font-semibold tracking-tight text-highlight sm:text-5xl">
                {item.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </SectionShell>
  );
}
