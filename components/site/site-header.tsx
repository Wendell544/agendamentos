// components/site/site-header.tsx
/** Cabeçalho do site: logo, menu e botão principal (ex.: "Agendar horário"). */
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { getMediaMap, getMenu, getSettings, getTheme } from "@/lib/data/site";
import { pickMedia } from "@/lib/media";
import { isBookingOpen } from "@/lib/settings";
import { isDarkColor } from "@/lib/theme/colors";
import { whatsappLink } from "@/lib/whatsapp";

import { HeaderNav } from "./header-nav";
import { MobileNav } from "./mobile-nav";
import { SiteLogo, pickLogo } from "./site-logo";
import { SmartLink } from "./smart-link";
import { SocialLinks } from "./social-links";

export async function SiteHeader() {
  const [settings, theme, links] = await Promise.all([
    getSettings(),
    getTheme(),
    getMenu("header"),
  ]);
  const media = await getMediaMap([theme.logoLightId, theme.logoDarkId]);
  const logo = pickLogo(
    isDarkColor(theme.colors.header),
    pickMedia(media, theme.logoLightId),
    pickMedia(media, theme.logoDarkId),
  );

  // Botão principal: agenda (se houver) ou WhatsApp. Sem texto = sem botão.
  const ctaLabel = settings.page_texts.header_cta.trim();
  const ctaHref = isBookingOpen(settings)
    ? "/agendar"
    : (whatsappLink(settings.whatsapp, settings.whatsapp_message) ?? "/catalogo");
  const cta = ctaLabel ? { label: ctaLabel, href: ctaHref } : null;

  return (
    <header className="sticky top-0 z-40 border-b border-header-foreground/10 bg-header text-header-foreground">
      <div className="site-container flex h-(--header-height) items-center justify-between gap-4">
        <Link
          href="/"
          className="flex min-w-0 shrink items-center"
          aria-label={`${settings.business_name} — página inicial`}
        >
          <SiteLogo name={settings.business_name} logo={logo} priority />
        </Link>

        <div className="flex items-center gap-2">
          <HeaderNav links={links} />
          {cta ? (
            <Button asChild variant="theme" className="hidden sm:inline-flex">
              <SmartLink href={cta.href}>{cta.label}</SmartLink>
            </Button>
          ) : null}
          <MobileNav
            businessName={settings.business_name}
            links={links}
            cta={cta}
            footer={<SocialLinks social={settings.social} className="justify-center" />}
          />
        </div>
      </div>
    </header>
  );
}
