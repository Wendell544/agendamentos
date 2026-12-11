// app/sitemap.ts
/** sitemap.xml automático: páginas principais + todos os itens do catálogo. */
import type { MetadataRoute } from "next";

import { getSettings } from "@/lib/data/site";
import { getSiteUrl } from "@/lib/env";
import { isBookingOpen } from "@/lib/settings";
import { createPublicClient } from "@/lib/supabase/public";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const settings = await getSettings();

  const pages: MetadataRoute.Sitemap = [
    { url: `${siteUrl}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${siteUrl}/catalogo`, changeFrequency: "weekly", priority: 0.8 },
  ];
  if (isBookingOpen(settings)) {
    pages.push({ url: `${siteUrl}/agendar`, changeFrequency: "monthly", priority: 0.7 });
    pages.push({ url: `${siteUrl}/meu-agendamento`, changeFrequency: "yearly", priority: 0.3 });
  }

  const supabase = createPublicClient();
  if (!supabase) return pages;

  const { data, error } = await supabase
    .from("items")
    .select("slug, updated_at, category_id, category:categories(id)")
    .eq("is_active", true)
    .order("position");

  if (error) {
    console.error("[sitemap] Erro ao carregar itens:", error.message);
    return pages;
  }

  return [
    ...pages,
    ...data
      .filter((item) => item.category_id === null || item.category !== null)
      .map((item) => ({
        url: `${siteUrl}/catalogo/${item.slug}`,
        lastModified: new Date(item.updated_at),
        changeFrequency: "monthly" as const,
        priority: 0.6,
      })),
  ];
}
