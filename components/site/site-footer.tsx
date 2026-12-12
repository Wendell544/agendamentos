// components/site/site-footer.tsx
/** Rodapé: sobre, links, contato, redes sociais, horários e direitos. */
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";

import { WhatsappIcon } from "@/components/icons/social";
import {
  getBusinessHours,
  getMediaMap,
  getMenu,
  getSettings,
  getTheme,
} from "@/lib/data/site";
import { formatPhone, phoneHref } from "@/lib/format";
import { summarizeHours } from "@/lib/hours";
import { pickMedia } from "@/lib/media";
import { fillCopyright, formatAddress, mapsLink } from "@/lib/settings";
import { isDarkColor } from "@/lib/theme/colors";
import { whatsappLink } from "@/lib/whatsapp";

import { SiteLogo, pickLogo } from "./site-logo";
import { SmartLink } from "./smart-link";
import { SocialLinks, hasSocialLinks } from "./social-links";

function FooterTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="mb-4 font-sans text-sm font-semibold tracking-wider uppercase opacity-70">
      {children}
    </h2>
  );
}

export async function SiteFooter() {
  const [settings, theme, links, hours] = await Promise.all([
    getSettings(),
    getTheme(),
    getMenu("footer"),
    getBusinessHours(),
  ]);
  const media = await getMediaMap([theme.logoLightId, theme.logoDarkId]);
  const logo = pickLogo(
    isDarkColor(theme.colors.footer),
    pickMedia(media, theme.logoLightId),
    pickMedia(media, theme.logoDarkId),
  );

  const { footer } = settings;
  const address = formatAddress(settings);
  const addressLink = mapsLink(settings);
  const whatsapp = whatsappLink(settings.whatsapp, settings.whatsapp_message);
  const phoneLink = phoneHref(settings.phone);
  const hourLines = summarizeHours(hours);

  const showContact =
    footer.show_contact && Boolean(whatsapp || settings.phone || settings.email || address);
  const showSocial = footer.show_social && hasSocialLinks(settings.social);
  const showHours = footer.show_hours && hourLines.length > 0;

  return (
    <footer className="bg-footer text-footer-foreground">
      <div className="site-container grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex flex-col gap-4 lg:col-span-1">
          <Link href="/" className="w-fit" aria-label={`${settings.business_name} — página inicial`}>
            <SiteLogo name={settings.business_name} logo={logo} />
          </Link>
          {footer.about ? (
            <p className="max-w-xs text-sm leading-relaxed opacity-80">{footer.about}</p>
          ) : null}
          {showSocial ? <SocialLinks social={settings.social} /> : null}
        </div>

        {links.length > 0 ? (
          <nav aria-label="Links do rodapé">
            {footer.links_title ? <FooterTitle>{footer.links_title}</FooterTitle> : null}
            <ul className="flex flex-col gap-2.5 text-sm">
              {links.map((link) => (
                <li key={link.id}>
                  <SmartLink
                    href={link.href}
                    newTab={link.openInNewTab}
                    className="opacity-80 transition-opacity hover:opacity-100 hover:underline"
                  >
                    {link.label}
                  </SmartLink>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}

        {showContact ? (
          <div>
            {footer.contact_title ? <FooterTitle>{footer.contact_title}</FooterTitle> : null}
            <ul className="flex flex-col gap-3 text-sm">
              {whatsapp ? (
                <li>
                  <a
                    href={whatsapp}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-start gap-2.5 opacity-80 hover:opacity-100"
                  >
                    <WhatsappIcon className="mt-0.5 size-4 shrink-0" />
                    <span>{formatPhone(settings.whatsapp)}</span>
                  </a>
                </li>
              ) : null}
              {settings.phone && phoneLink ? (
                <li>
                  <a href={phoneLink} className="flex items-start gap-2.5 opacity-80 hover:opacity-100">
                    <Phone className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                    <span>{formatPhone(settings.phone)}</span>
                  </a>
                </li>
              ) : null}
              {settings.email ? (
                <li>
                  <a
                    href={`mailto:${settings.email}`}
                    className="flex items-start gap-2.5 break-all opacity-80 hover:opacity-100"
                  >
                    <Mail className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                    <span>{settings.email}</span>
                  </a>
                </li>
              ) : null}
              {address ? (
                <li>
                  {addressLink ? (
                    <a
                      href={addressLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-start gap-2.5 opacity-80 hover:opacity-100"
                    >
                      <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                      <span>{address}</span>
                    </a>
                  ) : (
                    <span className="flex items-start gap-2.5 opacity-80">
                      <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                      <span>{address}</span>
                    </span>
                  )}
                </li>
              ) : null}
            </ul>
          </div>
        ) : null}

        {showHours ? (
          <div>
            {footer.hours_title ? <FooterTitle>{footer.hours_title}</FooterTitle> : null}
            <ul className="flex flex-col gap-2 text-sm">
              {hourLines.map((line) => (
                <li key={line.days} className="flex items-start gap-2.5">
                  <Clock className="mt-0.5 size-4 shrink-0 opacity-80" aria-hidden="true" />
                  <span>
                    <span className="font-medium">{line.days}:</span>{" "}
                    <span className="opacity-80">{line.hours}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>

      <div className="border-t border-footer-foreground/15">
        <div className="site-container flex flex-col items-center justify-between gap-2 py-6 text-center text-xs opacity-70 sm:flex-row sm:text-left">
          <p>{fillCopyright(settings)}</p>
        </div>
      </div>
    </footer>
  );
}
