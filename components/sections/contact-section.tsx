// components/sections/contact-section.tsx
/** Seção "Contato": WhatsApp, telefone, e-mail, endereço e redes sociais. */
import { Mail, MapPin, Phone, Share2 } from "lucide-react";
import type { ReactNode } from "react";

import { WhatsappIcon } from "@/components/icons/social";
import { SocialLinks, hasSocialLinks } from "@/components/site/social-links";
import { getSettings } from "@/lib/data/site";
import { formatPhone, phoneHref } from "@/lib/format";
import { formatAddress, mapsLink } from "@/lib/settings";
import { whatsappLink } from "@/lib/whatsapp";

import { SectionHeading } from "./section-heading";
import { SectionShell } from "./section-shell";
import type { SectionComponentProps } from "./types";

export type ContactContent = {
  title: string;
  subtitle: string;
  showWhatsapp: boolean;
  showPhone: boolean;
  showEmail: boolean;
  showAddress: boolean;
  showSocial: boolean;
};

type ContactCard = {
  key: string;
  icon: ReactNode;
  label: string;
  value: ReactNode;
  href?: string | null;
  external?: boolean;
};

export async function ContactSection({ id, content, style }: SectionComponentProps<ContactContent>) {
  const settings = await getSettings();
  const whatsapp = whatsappLink(settings.whatsapp, settings.whatsapp_message);
  const phone = phoneHref(settings.phone);
  const address = formatAddress(settings);

  const cards: ContactCard[] = [];
  if (content.showWhatsapp && whatsapp) {
    cards.push({
      key: "whatsapp",
      icon: <WhatsappIcon className="size-6" />,
      label: "WhatsApp",
      value: formatPhone(settings.whatsapp),
      href: whatsapp,
      external: true,
    });
  }
  if (content.showPhone && settings.phone && phone) {
    cards.push({
      key: "phone",
      icon: <Phone className="size-6" aria-hidden="true" />,
      label: "Telefone",
      value: formatPhone(settings.phone),
      href: phone,
    });
  }
  if (content.showEmail && settings.email) {
    cards.push({
      key: "email",
      icon: <Mail className="size-6" aria-hidden="true" />,
      label: "E-mail",
      value: <span className="break-all">{settings.email}</span>,
      href: `mailto:${settings.email}`,
    });
  }
  if (content.showAddress && address) {
    cards.push({
      key: "address",
      icon: <MapPin className="size-6" aria-hidden="true" />,
      label: "Endereço",
      value: address,
      href: mapsLink(settings),
      external: true,
    });
  }
  const showSocial = content.showSocial && hasSocialLinks(settings.social);
  if (cards.length === 0 && !showSocial) return null;

  const titleId = `secao-${id}-titulo`;

  return (
    <SectionShell sectionStyle={style} labelledBy={content.title ? titleId : undefined}>
      <div className="site-container">
        <SectionHeading id={titleId} title={content.title} subtitle={content.subtitle} />
        <ul className="mx-auto grid max-w-5xl gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((card) => {
            const inner = (
              <>
                <span className="flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  {card.icon}
                </span>
                <span className="flex flex-col">
                  <span className="text-sm text-muted-foreground">{card.label}</span>
                  <span className="font-semibold">{card.value}</span>
                </span>
              </>
            );
            const className =
              "flex h-full items-center gap-4 rounded-xl border bg-card p-5 text-card-foreground shadow-xs transition-shadow";
            return (
              <li key={card.key}>
                {card.href ? (
                  <a
                    href={card.href}
                    target={card.external ? "_blank" : undefined}
                    rel={card.external ? "noopener noreferrer" : undefined}
                    className={`${className} hover:shadow-md focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none`}
                  >
                    {inner}
                  </a>
                ) : (
                  <div className={className}>{inner}</div>
                )}
              </li>
            );
          })}
          {showSocial ? (
            <li>
              <div className="flex h-full items-center gap-4 rounded-xl border bg-card p-5 text-card-foreground shadow-xs">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <Share2 className="size-6" aria-hidden="true" />
                </span>
                <span className="flex flex-col gap-2">
                  <span className="text-sm text-muted-foreground">Redes sociais</span>
                  <SocialLinks social={settings.social} linkClassName="size-9" />
                </span>
              </div>
            </li>
          ) : null}
        </ul>
      </div>
    </SectionShell>
  );
}
