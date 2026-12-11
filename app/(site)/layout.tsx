// app/(site)/layout.tsx
/**
 * Layout do SITE PÚBLICO.
 * - Aplica o tema do banco (cores, fontes, cantos, modo escuro) no <html>.
 * - Monta cabeçalho, rodapé e botão do WhatsApp.
 * - Gera título, descrição, imagem de compartilhamento e ícone (SEO).
 */
import type { Metadata, Viewport } from "next";

import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { ThemePreviewListener } from "@/components/site/theme-preview-listener";
import { WhatsappFloat } from "@/components/site/whatsapp-float";
import { Toaster } from "@/components/ui/sonner";
import { getMediaMap, getSettings, getTheme } from "@/lib/data/site";
import { getSiteUrl } from "@/lib/env";
import { pickMedia } from "@/lib/media";
import { defaultIconDataUrl, truncate } from "@/lib/metadata";
import { themeToStyle } from "@/lib/theme/css";
import { fontVariablesClassName } from "@/lib/theme/fonts";
import { cn } from "@/lib/utils";

import "../globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const [settings, theme] = await Promise.all([getSettings(), getTheme()]);
  const media = await getMediaMap([settings.seo_image_id, theme.faviconId]);
  const shareImage = pickMedia(media, settings.seo_image_id);
  const favicon = pickMedia(media, theme.faviconId);

  const title = settings.seo_title || settings.business_name;
  const description = truncate(
    settings.seo_description || settings.tagline || settings.description,
  );
  const iconUrl = favicon?.url ?? defaultIconDataUrl(settings.business_name, theme.colors.primary);

  return {
    metadataBase: new URL(getSiteUrl()),
    title: { default: title, template: `%s | ${settings.business_name}` },
    description,
    applicationName: settings.business_name,
    openGraph: {
      type: "website",
      locale: "pt_BR",
      siteName: settings.business_name,
      title,
      description,
      images: shareImage
        ? [
            {
              url: shareImage.url,
              width: shareImage.width ?? undefined,
              height: shareImage.height ?? undefined,
              alt: shareImage.alt || settings.business_name,
            },
          ]
        : undefined,
    },
    twitter: {
      card: shareImage ? "summary_large_image" : "summary",
      title,
      description,
      images: shareImage ? [shareImage.url] : undefined,
    },
    icons: { icon: iconUrl, apple: favicon?.url },
    formatDetection: { telephone: false },
  };
}

export async function generateViewport(): Promise<Viewport> {
  const theme = await getTheme();
  return {
    themeColor: theme.colors.header,
    colorScheme: theme.mode === "dark" ? "dark" : "light",
  };
}

export default async function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const theme = await getTheme();

  return (
    <html
      lang="pt-BR"
      className={cn(fontVariablesClassName, theme.mode === "dark" && "dark")}
      style={themeToStyle(theme)}
      data-button-style={theme.buttonStyle}
      data-scroll-behavior="smooth"
    >
      <body data-site="" className="flex min-h-dvh flex-col">
        <a
          href="#conteudo"
          className="sr-only z-50 rounded-md bg-background px-4 py-2 text-foreground shadow focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Pular para o conteúdo
        </a>
        <SiteHeader />
        <main id="conteudo" className="flex flex-1 flex-col">
          {children}
        </main>
        <SiteFooter />
        <WhatsappFloat />
        <Toaster position="top-center" theme={theme.mode} richColors />
        <ThemePreviewListener />
      </body>
    </html>
  );
}
