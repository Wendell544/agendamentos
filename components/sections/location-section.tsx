// components/sections/location-section.tsx
/** Seção "Mapa, endereço e horários". */
import { Clock, MapPin, Navigation } from "lucide-react";

import { Button } from "@/components/ui/button";
import { getBusinessHours, getSettings } from "@/lib/data/site";
import { summarizeHours } from "@/lib/hours";
import { formatAddress, mapsEmbedUrl, mapsLink } from "@/lib/settings";
import { cn } from "@/lib/utils";

import { SectionHeading } from "./section-heading";
import { SectionShell } from "./section-shell";
import type { SectionComponentProps } from "./types";

export type LocationContent = {
  title: string;
  subtitle: string;
  showMap: boolean;
  showAddress: boolean;
  showHours: boolean;
  directionsLabel: string;
};

export async function LocationSection({ id, content, style }: SectionComponentProps<LocationContent>) {
  const [settings, hours] = await Promise.all([getSettings(), getBusinessHours()]);
  const address = formatAddress(settings);
  const directions = mapsLink(settings);
  const embed = content.showMap ? mapsEmbedUrl(settings) : null;
  const hourLines = content.showHours ? summarizeHours(hours) : [];
  const showAddress = content.showAddress && Boolean(address);

  if (!embed && !showAddress && hourLines.length === 0) return null;
  const titleId = `secao-${id}-titulo`;

  return (
    <SectionShell sectionStyle={style} labelledBy={content.title ? titleId : undefined}>
      <div className="site-container">
        <SectionHeading id={titleId} title={content.title} subtitle={content.subtitle} />
        <div className={cn("grid gap-8", embed && "lg:grid-cols-5")}>
          <div
            className={cn(
              "flex flex-col gap-6 rounded-xl border bg-card p-6 text-card-foreground shadow-xs sm:p-8",
              embed ? "lg:col-span-2" : "mx-auto w-full max-w-xl",
            )}
          >
            {showAddress ? (
              <div className="flex gap-4">
                <MapPin className="mt-1 size-5 shrink-0 text-primary" aria-hidden="true" />
                <div>
                  <h3 className="font-sans text-base font-semibold">Endereço</h3>
                  <p className="mt-1 text-muted-foreground">{address}</p>
                </div>
              </div>
            ) : null}
            {hourLines.length > 0 ? (
              <div className="flex gap-4">
                <Clock className="mt-1 size-5 shrink-0 text-primary" aria-hidden="true" />
                <div className="flex-1">
                  <h3 className="font-sans text-base font-semibold">Horário de funcionamento</h3>
                  <ul className="mt-2 flex flex-col gap-1.5">
                    {hourLines.map((line) => (
                      <li key={line.days} className="flex flex-wrap justify-between gap-x-4 text-sm">
                        <span className="font-medium">{line.days}</span>
                        <span className={line.closed ? "text-muted-foreground" : undefined}>{line.hours}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : null}
            {directions && content.directionsLabel.trim() ? (
              <Button asChild variant="theme" size="lg" className="mt-auto w-full sm:w-fit">
                <a href={directions} target="_blank" rel="noopener noreferrer">
                  <Navigation aria-hidden="true" />
                  {content.directionsLabel}
                </a>
              </Button>
            ) : null}
          </div>

          {embed ? (
            <div className="min-h-80 overflow-hidden rounded-xl border bg-muted lg:col-span-3">
              <iframe
                src={embed}
                title={`Mapa: ${address || settings.business_name}`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
                className="h-full min-h-80 w-full border-0"
              />
            </div>
          ) : null}
        </div>
      </div>
    </SectionShell>
  );
}
