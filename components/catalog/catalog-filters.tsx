// components/catalog/catalog-filters.tsx
"use client";

/**
 * Busca e filtros do catálogo. Tudo fica no endereço da página
 * (?q=...&categoria=...), então dá para compartilhar o link já filtrado.
 */
import { Search, SlidersHorizontal, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SORT_OPTIONS, type CatalogFilters as Filters } from "@/lib/catalog";
import { cn } from "@/lib/utils";

type CatalogFiltersProps = {
  filters: Filters;
  categories: { slug: string; name: string }[];
  /** Mostra o filtro Serviços/Produtos (negócios com os dois) */
  showTypeFilter: boolean;
};

export function CatalogFilters({ filters, categories, showTypeFilter }: CatalogFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [query, setQuery] = useState(filters.q);
  const [showMore, setShowMore] = useState(
    filters.min !== null || filters.max !== null || Boolean(filters.tipo),
  );
  const debounce = useRef<number | undefined>(undefined);

  const update = (changes: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(changes)) {
      if (value) params.set(key, value);
      else params.delete(key);
    }
    const queryString = params.toString();
    startTransition(() => {
      router.replace(queryString ? `${pathname}?${queryString}` : pathname, { scroll: false });
    });
  };

  // Busca enquanto digita (espera a pessoa parar de digitar por um instante).
  useEffect(() => () => window.clearTimeout(debounce.current), []);
  const onSearchChange = (value: string) => {
    setQuery(value);
    window.clearTimeout(debounce.current);
    debounce.current = window.setTimeout(() => update({ q: value.trim() || null }), 350);
  };

  const clearAll = () => {
    setQuery("");
    startTransition(() => router.replace(pathname, { scroll: false }));
  };

  const activeCount =
    (filters.q ? 1 : 0) +
    (filters.categoria ? 1 : 0) +
    (filters.tipo ? 1 : 0) +
    (filters.min !== null ? 1 : 0) +
    (filters.max !== null ? 1 : 0);

  return (
    <div className={cn("flex flex-col gap-4 transition-opacity", isPending && "opacity-70")}>
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            type="search"
            value={query}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Buscar pelo nome..."
            aria-label="Buscar no catálogo"
            className="h-11 pl-9"
          />
        </div>
        <div className="flex gap-3">
          <Select value={filters.ordem} onValueChange={(value) => update({ ordem: value === "padrao" ? null : value })}>
            <SelectTrigger className="h-11 min-w-44 flex-1 sm:flex-none" aria-label="Ordenar por">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SORT_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            type="button"
            variant="outline"
            className="h-11"
            onClick={() => setShowMore((value) => !value)}
            aria-expanded={showMore}
            aria-controls="filtros-extras"
          >
            <SlidersHorizontal aria-hidden="true" />
            Filtros
          </Button>
        </div>
      </div>

      {categories.length > 0 ? (
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label="Categorias">
          {[{ slug: "", name: "Todos" }, ...categories].map((category) => {
            const active = filters.categoria === category.slug;
            return (
              <button
                key={category.slug || "todos"}
                type="button"
                onClick={() => update({ categoria: category.slug || null })}
                aria-pressed={active}
                className={cn(
                  "shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors",
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "bg-background hover:bg-muted",
                )}
              >
                {category.name}
              </button>
            );
          })}
        </div>
      ) : null}

      {showMore ? (
        <div id="filtros-extras" className="grid gap-4 rounded-xl border bg-card p-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="preco-min">Preço mínimo (R$)</Label>
            <Input
              key={`min-${filters.min ?? ""}`}
              id="preco-min"
              inputMode="decimal"
              defaultValue={filters.min ?? ""}
              placeholder="0"
              onBlur={(event) => update({ min: event.target.value.trim() || null })}
              onKeyDown={(event) => {
                if (event.key === "Enter") update({ min: event.currentTarget.value.trim() || null });
              }}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="preco-max">Preço máximo (R$)</Label>
            <Input
              key={`max-${filters.max ?? ""}`}
              id="preco-max"
              inputMode="decimal"
              defaultValue={filters.max ?? ""}
              placeholder="Sem limite"
              onBlur={(event) => update({ max: event.target.value.trim() || null })}
              onKeyDown={(event) => {
                if (event.key === "Enter") update({ max: event.currentTarget.value.trim() || null });
              }}
            />
          </div>
          {showTypeFilter ? (
            <div className="flex flex-col gap-2">
              <Label htmlFor="tipo">Mostrar</Label>
              <Select value={filters.tipo || "todos"} onValueChange={(value) => update({ tipo: value === "todos" ? null : value })}>
                <SelectTrigger id="tipo" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Serviços e produtos</SelectItem>
                  <SelectItem value="service">Só serviços</SelectItem>
                  <SelectItem value="product">Só produtos</SelectItem>
                </SelectContent>
              </Select>
            </div>
          ) : null}
          <div className="flex items-end">
            <Button type="button" variant="ghost" onClick={clearAll} disabled={activeCount === 0} className="w-full">
              <X aria-hidden="true" />
              Limpar filtros
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
