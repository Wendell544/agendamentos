// lib/admin/slug.ts
/** Gera endereços (slugs) únicos para itens e categorias. */
import "server-only";

import { slugify } from "@/lib/utils";

import type { ServerSupabase } from "./session";

/** Slugs já usados que começam com a base (menos o do próprio registro). */
async function takenSlugs(
  supabase: ServerSupabase,
  table: "items" | "categories",
  base: string,
  ignoreId?: string | null,
): Promise<Set<string>> {
  const { data } = await supabase.from(table).select("id, slug").like("slug", `${base}%`);
  return new Set((data ?? []).filter((row) => row.id !== ignoreId).map((row) => row.slug));
}

/** Slug livre a partir de um texto: "corte", "corte-2", "corte-3"... */
export async function uniqueSlug(
  supabase: ServerSupabase,
  table: "items" | "categories",
  text: string,
  ignoreId?: string | null,
): Promise<string> {
  const base = slugify(text) || (table === "items" ? "item" : "categoria");
  const taken = await takenSlugs(supabase, table, base, ignoreId);
  if (!taken.has(base)) return base;
  for (let number = 2; number < 1000; number += 1) {
    const candidate = `${base.slice(0, 74)}-${number}`;
    if (!taken.has(candidate)) return candidate;
  }
  return `${base.slice(0, 66)}-${Date.now()}`;
}

/** O slug escolhido já está em uso por outro registro? */
export async function isSlugTaken(
  supabase: ServerSupabase,
  table: "items" | "categories",
  slug: string,
  ignoreId?: string | null,
): Promise<boolean> {
  const { data } = await supabase.from(table).select("id").eq("slug", slug).limit(2);
  return (data ?? []).some((row) => row.id !== ignoreId);
}
