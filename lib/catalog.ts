// lib/catalog.ts
/** Busca, filtros e ordenação do catálogo (lidos do endereço da página). */
import { effectivePrice, type PriceInfo } from "./format";

export const SORT_OPTIONS = [
  { value: "padrao", label: "Relevância" },
  { value: "menor-preco", label: "Menor preço" },
  { value: "maior-preco", label: "Maior preço" },
  { value: "nome", label: "Nome (A-Z)" },
] as const;

export type SortOption = (typeof SORT_OPTIONS)[number]["value"];

export type CatalogFilters = {
  q: string;
  categoria: string;
  tipo: "" | "service" | "product";
  min: number | null;
  max: number | null;
  ordem: SortOption;
};

type SearchParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value)?.trim() ?? "";
}

function parseMoney(value: string): number | null {
  if (!value) return null;
  const number = Number(value.replace(/\./g, "").replace(",", "."));
  return Number.isFinite(number) && number >= 0 ? number : null;
}

export function parseCatalogParams(params: SearchParams): CatalogFilters {
  const tipo = first(params.tipo);
  const ordem = first(params.ordem);
  return {
    q: first(params.q).slice(0, 80),
    categoria: first(params.categoria),
    tipo: tipo === "service" || tipo === "product" ? tipo : "",
    min: parseMoney(first(params.min)),
    max: parseMoney(first(params.max)),
    ordem: SORT_OPTIONS.some((option) => option.value === ordem) ? (ordem as SortOption) : "padrao",
  };
}

export function hasActiveFilters(filters: CatalogFilters): boolean {
  return Boolean(
    filters.q || filters.categoria || filters.tipo || filters.min !== null || filters.max !== null,
  );
}

/** Texto sem acentos e em minúsculas (para a busca achar "acai" e "açaí"). */
export function normalizeSearch(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

type FilterableItem = PriceInfo & {
  name: string;
  description: string;
  type: "service" | "product";
  position: number;
  category: { slug: string } | null;
};

export function applyCatalogFilters<T extends FilterableItem>(items: T[], filters: CatalogFilters): T[] {
  const terms = normalizeSearch(filters.q).split(/\s+/).filter(Boolean);

  const filtered = items.filter((item) => {
    if (filters.categoria && item.category?.slug !== filters.categoria) return false;
    if (filters.tipo && item.type !== filters.tipo) return false;
    if (terms.length) {
      const haystack = normalizeSearch(`${item.name} ${item.description}`);
      if (!terms.every((term) => haystack.includes(term))) return false;
    }
    if (filters.min !== null || filters.max !== null) {
      const price = effectivePrice(item);
      if (price === null) return false;
      if (filters.min !== null && price < filters.min) return false;
      if (filters.max !== null && price > filters.max) return false;
    }
    return true;
  });

  const byPrice = (direction: 1 | -1) => (a: T, b: T) => {
    const pa = effectivePrice(a);
    const pb = effectivePrice(b);
    // Itens "sob consulta" ficam sempre no fim.
    if (pa === null && pb === null) return a.position - b.position;
    if (pa === null) return 1;
    if (pb === null) return -1;
    return (pa - pb) * direction;
  };

  switch (filters.ordem) {
    case "menor-preco":
      return [...filtered].sort(byPrice(1));
    case "maior-preco":
      return [...filtered].sort(byPrice(-1));
    case "nome":
      return [...filtered].sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
    default:
      return filtered;
  }
}
