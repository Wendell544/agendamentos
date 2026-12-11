// components/sections/team-section.tsx
/** Seção "Equipe": profissionais com foto, cargo, descrição e botão de agendar. */
import Image from "next/image";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { getProfessionals } from "@/lib/data/content";
import { getSettings } from "@/lib/data/site";
import { isBookingOpen } from "@/lib/settings";

import { initials } from "./person-avatar";
import { SectionHeading } from "./section-heading";
import { SectionShell } from "./section-shell";
import type { SectionComponentProps } from "./types";

export type TeamContent = {
  title: string;
  subtitle: string;
  showBookingButton: boolean;
  bookingButtonLabel: string;
};

export async function TeamSection({ id, content, style }: SectionComponentProps<TeamContent>) {
  const [professionals, settings] = await Promise.all([getProfessionals(), getSettings()]);
  if (professionals.length === 0) return null;

  const titleId = `secao-${id}-titulo`;
  const showButton =
    content.showBookingButton &&
    Boolean(content.bookingButtonLabel.trim()) &&
    isBookingOpen(settings) &&
    settings.use_professionals;

  return (
    <SectionShell sectionStyle={style} labelledBy={content.title ? titleId : undefined}>
      <div className="site-container">
        <SectionHeading id={titleId} title={content.title} subtitle={content.subtitle} />
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {professionals.map((professional) => (
            <li key={professional.id}>
              <article className="flex h-full flex-col overflow-hidden rounded-xl border bg-card text-card-foreground shadow-xs">
                <div className="relative aspect-[4/3] bg-secondary text-secondary-foreground">
                  {professional.photo ? (
                    <Image
                      src={professional.photo.url}
                      alt={professional.photo.alt || professional.name}
                      fill
                      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center font-heading text-5xl font-semibold opacity-80">
                      <span aria-hidden="true">{initials(professional.name)}</span>
                    </div>
                  )}
                </div>
                <div className="flex flex-1 flex-col gap-2 p-6">
                  <h3 className="text-xl font-semibold">{professional.name}</h3>
                  {professional.role ? (
                    <p className="text-sm font-medium text-primary">{professional.role}</p>
                  ) : null}
                  {professional.bio ? (
                    <p className="text-sm leading-relaxed text-muted-foreground">{professional.bio}</p>
                  ) : null}
                  {showButton ? (
                    <Button asChild variant="theme" className="mt-auto w-full sm:w-fit">
                      <Link href={`/agendar?profissional=${professional.id}`}>
                        {content.bookingButtonLabel}
                      </Link>
                    </Button>
                  ) : null}
                </div>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </SectionShell>
  );
}
