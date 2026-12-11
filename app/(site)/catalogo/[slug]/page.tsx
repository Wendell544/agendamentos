// app/(site)/catalogo/[slug]/page.tsx
/** PÁGINA DO ITEM: fotos, preço, duração, descrição e botão de ação. */
import { CalendarCheck, ChevronLeft, Clock } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { WhatsappIcon } from "@/components/icons/social";
import { ItemCard } from "@/components/catalog/item-card";
import { ItemGallery } from "@/components/catalog/item-gallery";
import { PriceTag } from "@/components/catalog/price-tag";
import { Paragraphs } from "@/components/sections/section-heading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getCatalogItems, getItemBySlug, type CatalogItem } from "@/lib/data/catalog";
import { getSettings } from "@/lib/data/site";
import { getSiteUrl } from "@/lib/env";
import { describePrice, effectivePrice, formatDuration } from "@/lib/format";
import { truncate } from "@/lib/metadata";
import { isBookingOpen, type SiteSettings } from "@/lib/settings";
import { fillTemplate, whatsappLink } from "@/lib/whatsapp";

type PageProps = { params: Promise<{ slug: string }> };

/** Gera as páginas dos itens já no build (as novas são geradas na hora). */
export async function generateStaticParams() {
  const items = await getCatalogItems();
  return items.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const item = await getItemBySlug(slug);
  if (!item) return {};
  const image = item.images[0];
  return {
    title: item.name,
    description: truncate(item.description || item.name),
    alternates: { canonical: `/catalogo/${item.slug}` },
    openGraph: {
      title: item.name,
      description: truncate(item.description || item.name),
      images: image
        ? [{ url: image.url, width: image.width ?? undefined, height: image.height ?? undefined, alt: image.alt || item.name }]
        : undefined,
    },
  };
}

function itemJsonLd(item: CatalogItem, settings: SiteSettings) {
  const url = `${getSiteUrl()}/catalogo/${item.slug}`;
  const price = effectivePrice(item);
  const offers =
    price !== null
      ? { "@type": "Offer", price: price.toFixed(2), priceCurrency: "BRL", url, availability: "https://schema.org/InStock" }
      : undefined;
  return {
    "@context": "https://schema.org",
    "@type": item.type === "product" ? "Product" : "Service",
    name: item.name,
    description: item.description || undefined,
    image: item.images.map((image) => image.url),
    url,
    ...(item.type === "product"
      ? { brand: { "@type": "Brand", name: settings.business_name } }
      : { provider: { "@type": "LocalBusiness", name: settings.business_name } }),
    offers,
  };
}

export default async function ItemPage({ params }: PageProps) {
  const { slug } = await params;
  const [item, settings, items] = await Promise.all([getItemBySlug(slug), getSettings(), getCatalogItems()]);
  if (!item) notFound();

  const canBook = item.type === "service" && Boolean(item.duration_minutes) && isBookingOpen(settings);
  const price = describePrice(item);
  const orderMessage = fillTemplate(settings.page_texts.product_whatsapp_message, {
    produto: item.name,
    preco: price.current,
    link: `${getSiteUrl()}/catalogo/${item.slug}`,
  });
  const orderLink = whatsappLink(settings.whatsapp, orderMessage);

  const related = items
    .filter((other) => other.id !== item.id && item.category && other.category?.id === item.category.id)
    .slice(0, 3);

  return (
    <>
      <div className="site-container py-6 sm:py-10">
        <Link
          href={item.category ? `/catalogo?categoria=${item.category.slug}` : "/catalogo"}
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
          {item.category ? item.category.name : settings.page_texts.catalog_title}
        </Link>

        <div className="mt-6 grid gap-8 lg:grid-cols-2 lg:gap-14">
          <ItemGallery images={item.images} name={item.name} />

          <div className="flex flex-col gap-5">
            <div className="flex flex-wrap gap-2">
              {item.category ? <Badge variant="secondary">{item.category.name}</Badge> : null}
              {price.isPromo ? (
                <Badge className="bg-highlight text-highlight-foreground">Promoção</Badge>
              ) : null}
            </div>
            <h1 className="text-3xl leading-tight font-semibold tracking-tight sm:text-4xl">{item.name}</h1>
            <PriceTag item={item} size="lg" />
            {item.type === "service" && item.duration_minutes ? (
              <p className="flex items-center gap-2 text-muted-foreground">
                <Clock className="size-5" aria-hidden="true" />
                Duração: {formatDuration(item.duration_minutes)}
              </p>
            ) : null}

            <div className="flex flex-col gap-3 sm:flex-row">
              {canBook ? (
                <Button asChild variant="theme" size="xl" className="w-full sm:w-auto">
                  <Link href={`/agendar?servico=${item.id}`}>
                    <CalendarCheck aria-hidden="true" />
                    Agendar
                  </Link>
                </Button>
              ) : null}
              {orderLink && !canBook ? (
                <Button asChild variant="theme" size="xl" className="w-full sm:w-auto">
                  <a href={orderLink} target="_blank" rel="noopener noreferrer">
                    <WhatsappIcon className="size-5" />
                    {item.type === "product" ? "Pedir no WhatsApp" : "Falar no WhatsApp"}
                  </a>
                </Button>
              ) : null}
              {orderLink && canBook ? (
                <Button asChild variant="outline" size="xl" className="w-full sm:w-auto">
                  <a href={orderLink} target="_blank" rel="noopener noreferrer">
                    <WhatsappIcon className="size-5" />
                    Tirar dúvidas
                  </a>
                </Button>
              ) : null}
            </div>

            {item.description ? (
              <div className="border-t pt-5">
                <h2 className="mb-3 font-sans text-base font-semibold">Descrição</h2>
                <Paragraphs text={item.description} className="leading-relaxed text-muted-foreground" />
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {related.length > 0 ? (
        <section aria-labelledby="relacionados" className="border-t bg-muted/60 py-14">
          <div className="site-container">
            <h2 id="relacionados" className="mb-8 text-2xl font-semibold">
              Veja também
            </h2>
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((other) => (
                <li key={other.id}>
                  <ItemCard item={other} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemJsonLd(item, settings)).replace(/</g, "\\u003c") }}
      />
    </>
  );
}
