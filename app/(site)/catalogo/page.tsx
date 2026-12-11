// app/(site)/catalogo/page.tsx
/** CATÁLOGO: todos os serviços e produtos, com busca, filtros e ordenação. */
import { SearchX } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { CatalogFilters } from "@/components/catalog/catalog-filters";
import { ItemCard } from "@/components/catalog/item-card";
import { PageHeader } from "@/components/site/page-header";
import { Button } from "@/components/ui/button";
import { applyCatalogFilters, hasActiveFilters, parseCatalogParams } from "@/lib/catalog";
import { getCatalogItems, getCategories } from "@/lib/data/catalog";
import { getSettings } from "@/lib/data/site";
import { truncate } from "@/lib/metadata";

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  return {
    title: settings.page_texts.catalog_title,
    description: truncate(settings.page_texts.catalog_subtitle || settings.seo_description),
    alternates: { canonical: "/catalogo" },
  };
}

export default async function CatalogPage({ searchParams }: PageProps) {
  const [params, settings, items, categories] = await Promise.all([
    searchParams,
    getSettings(),
    getCatalogItems(),
    getCategories(),
  ]);

  const filters = parseCatalogParams(params);
  const results = applyCatalogFilters(items, filters);
  const usedCategories = categories.filter((category) =>
    items.some((item) => item.category?.slug === category.slug),
  );
  const showTypeFilter =
    settings.business_type === "both" &&
    items.some((item) => item.type === "service") &&
    items.some((item) => item.type === "product");

  return (
    <>
      <PageHeader title={settings.page_texts.catalog_title} subtitle={settings.page_texts.catalog_subtitle} />

      <div className="site-container flex flex-col gap-8 py-8 sm:py-10">
        <CatalogFilters
          filters={filters}
          categories={usedCategories.map(({ slug, name }) => ({ slug, name }))}
          showTypeFilter={showTypeFilter}
        />

        <p className="text-sm text-muted-foreground" aria-live="polite">
          {results.length === 1 ? "1 item encontrado" : `${results.length} itens encontrados`}
        </p>

        {results.length > 0 ? (
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((item, index) => (
              <li key={item.id}>
                <ItemCard item={item} priority={index < 3} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed px-6 py-16 text-center">
            <SearchX className="size-10 text-muted-foreground" aria-hidden="true" />
            <div>
              <p className="text-lg font-semibold">Nenhum item encontrado</p>
              <p className="text-muted-foreground">
                {hasActiveFilters(filters)
                  ? "Tente buscar por outro nome ou remova alguns filtros."
                  : "O catálogo ainda está sendo preparado. Volte em breve!"}
              </p>
            </div>
            {hasActiveFilters(filters) ? (
              <Button asChild variant="outline">
                <Link href="/catalogo">Ver todos os itens</Link>
              </Button>
            ) : null}
          </div>
        )}
      </div>
    </>
  );
}
