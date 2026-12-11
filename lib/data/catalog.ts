// lib/data/catalog.ts
/** Consultas do catálogo (categorias e itens) para o site público. */
import "server-only";

import { cache } from "react";

import { toMediaItem, type MediaItem } from "@/lib/media";
import { createPublicClient } from "@/lib/supabase/public";
import type { Tables } from "@/types/database";

export type CatalogCategory = {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: MediaItem | null;
};

export type CatalogItem = Pick<
  Tables<"items">,
  | "id"
  | "type"
  | "name"
  | "slug"
  | "description"
  | "price"
  | "promo_price"
  | "price_on_request"
  | "price_from"
  | "duration_minutes"
  | "is_featured"
  | "position"
  | "category_id"
> & {
  category: { id: string; name: string; slug: string } | null;
  images: MediaItem[];
};

const MEDIA_COLUMNS = "id, path, url, alt, name, width, height";

export const getCategories = cache(async (): Promise<CatalogCategory[]> => {
  const supabase = createPublicClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("categories")
    .select(`id, name, slug, description, image:media(${MEDIA_COLUMNS})`)
    .eq("is_active", true)
    .order("position");

  if (error) {
    console.error("[site] Erro ao carregar categorias:", error.message);
    return [];
  }
  return data.map((category) => ({
    id: category.id,
    name: category.name,
    slug: category.slug,
    description: category.description,
    image: category.image ? toMediaItem(category.image) : null,
  }));
});

/** Todos os itens ativos (com categoria e fotos), na ordem definida no painel. */
export const getCatalogItems = cache(async (): Promise<CatalogItem[]> => {
  const supabase = createPublicClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("items")
    .select(
      `id, type, name, slug, description, price, promo_price, price_on_request, price_from,
       duration_minutes, is_featured, position, category_id,
       category:categories(id, name, slug),
       item_images(position, media(${MEDIA_COLUMNS}))`,
    )
    .eq("is_active", true)
    .order("position");

  if (error) {
    console.error("[site] Erro ao carregar o catálogo:", error.message);
    return [];
  }

  return (
    data
      // Itens de uma categoria desativada também ficam escondidos.
      .filter((item) => item.category_id === null || item.category !== null)
      .map(({ item_images, ...item }) => ({
        ...item,
        images: [...item_images]
          .sort((a, b) => a.position - b.position)
          .map((image) => toMediaItem(image.media)),
      }))
  );
});

export async function getFeaturedItems(limit: number): Promise<CatalogItem[]> {
  const items = await getCatalogItems();
  return items.filter((item) => item.is_featured).slice(0, limit);
}

export async function getItemBySlug(slug: string): Promise<CatalogItem | null> {
  const items = await getCatalogItems();
  return items.find((item) => item.slug === slug) ?? null;
}

/** Serviços que podem ser agendados (com duração). */
export async function getBookableServices(): Promise<CatalogItem[]> {
  const items = await getCatalogItems();
  return items.filter((item) => item.type === "service" && item.duration_minutes);
}
