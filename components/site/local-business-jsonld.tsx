// components/site/local-business-jsonld.tsx
/**
 * Dados estruturados (JSON-LD) da empresa para o Google:
 * nome, endereço, telefone, horários e redes sociais.
 */
import { getBusinessHours, getMediaMap, getSettings, getTheme } from "@/lib/data/site";
import { getSiteUrl } from "@/lib/env";
import { formatTime } from "@/lib/format";
import { pickMedia } from "@/lib/media";
import { SOCIAL_NETWORKS, mapsLink } from "@/lib/settings";
import { toWhatsappNumber } from "@/lib/whatsapp";

const SCHEMA_DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export async function LocalBusinessJsonLd() {
  const [settings, theme, hours] = await Promise.all([getSettings(), getTheme(), getBusinessHours()]);
  const media = await getMediaMap([settings.seo_image_id, theme.logoLightId, theme.logoDarkId]);
  const image = pickMedia(media, settings.seo_image_id);
  const logo = pickMedia(media, theme.logoLightId) ?? pickMedia(media, theme.logoDarkId);

  const phone = settings.phone || settings.whatsapp;
  const phoneDigits = toWhatsappNumber(phone);

  const openingHours = hours.flatMap((row) => {
    if (row.is_closed || !row.open_time || !row.close_time) return [];
    const ranges =
      row.break_start && row.break_end
        ? [
            [row.open_time, row.break_start],
            [row.break_end, row.close_time],
          ]
        : [[row.open_time, row.close_time]];
    return ranges.map(([opens, closes]) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: SCHEMA_DAYS[row.weekday],
      opens: formatTime(opens),
      closes: formatTime(closes),
    }));
  });

  const sameAs = SOCIAL_NETWORKS.map((network) => settings.social[network.key]?.trim()).filter(
    (url): url is string => Boolean(url),
  );

  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: settings.business_name,
    url: getSiteUrl(),
  };
  const description = settings.description || settings.tagline;
  if (description) data.description = description;
  if (phoneDigits.length >= 10) data.telephone = `+${phoneDigits}`;
  if (settings.email) data.email = settings.email;
  if (image ?? logo) data.image = (image ?? logo)?.url;
  if (logo) data.logo = logo.url;
  if (settings.address_line || settings.city) {
    data.address = {
      "@type": "PostalAddress",
      streetAddress: settings.address_line || undefined,
      addressLocality: settings.city || undefined,
      addressRegion: settings.state || undefined,
      postalCode: settings.postal_code || undefined,
      addressCountry: "BR",
    };
  }
  const map = mapsLink(settings);
  if (map) data.hasMap = map;
  if (openingHours.length) data.openingHoursSpecification = openingHours;
  if (sameAs.length) data.sameAs = sameAs;

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
