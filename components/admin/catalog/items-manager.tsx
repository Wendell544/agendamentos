// components/admin/catalog/items-manager.tsx
"use client";

/**
 * Lista de itens do catálogo com busca e filtros. Sem filtros, dá para
 * arrastar e mudar a ordem em que aparecem no site.
 */
import {
  Copy,
  ExternalLink,
  ImageOff,
  MoreHorizontal,
  Package,
  Pencil,
  Search,
  Star,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import { deleteItem, duplicateItem, setItemFlag } from "@/app/admin/(painel)/catalogo/actions";
import { reorderRows } from "@/app/admin/(painel)/reorder-actions";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { MediaImage } from "@/components/admin/media/media-image";
import { SortableList } from "@/components/admin/sortable-list";
import { useAction } from "@/components/admin/use-action";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { normalizeSearch } from "@/lib/catalog";
import { describePrice, formatDuration } from "@/lib/format";
import type { MediaItem } from "@/lib/media";
import { cn } from "@/lib/utils";

export type ItemRow = {
  id: string;
  type: "service" | "product";
  name: string;
  slug: string;
  categoryId: string | null;
  categoryName: string | null;
  price: number | null;
  promoPrice: number | null;
  priceOnRequest: boolean;
  priceFrom: boolean;
  durationMinutes: number | null;
  isFeatured: boolean;
  isActive: boolean;
  cover: MediaItem | null;
};

type ItemsManagerProps = {
  initialRows: ItemRow[];
  categories: { id: string; name: string }[];
  /** A empresa tem serviços E produtos? (mostra o filtro de tipo) */
  showTypeFilter: boolean;
};

const ALL = "todos";

export function ItemsManager({ initialRows, categories, showTypeFilter }: ItemsManagerProps) {
  const router = useRouter();
  const [rows, setRows] = useState(initialRows);
  const [synced, setSynced] = useState(initialRows);
  if (synced !== initialRows) {
    setSynced(initialRows);
    setRows(initialRows);
  }

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(ALL);
  const [type, setType] = useState(ALL);
  const [status, setStatus] = useState(ALL);
  const [toDelete, setToDelete] = useState<ItemRow | null>(null);

  const refresh = () => router.refresh();
  const reorder = useAction(reorderRows, { silent: true, onSuccess: refresh });
  const flag = useAction(setItemFlag, { onSuccess: refresh });
  const duplicate = useAction(duplicateItem, {
    onSuccess: (data) => {
      if (data?.id) router.push(`/admin/catalogo/${data.id}`);
    },
  });
  const remove = useAction(deleteItem, { onSuccess: refresh });
  const busy = reorder.pending || flag.pending || duplicate.pending || remove.pending;

  const filtering = Boolean(query.trim()) || category !== ALL || type !== ALL || status !== ALL;
  const visible = useMemo(() => {
    const search = normalizeSearch(query);
    return rows.filter((row) => {
      if (search && !normalizeSearch(`${row.name} ${row.categoryName ?? ""}`).includes(search)) return false;
      if (category === "sem" && row.categoryId) return false;
      if (category !== ALL && category !== "sem" && row.categoryId !== category) return false;
      if (type !== ALL && row.type !== type) return false;
      if (status === "ativos" && !row.isActive) return false;
      if (status === "escondidos" && row.isActive) return false;
      if (status === "destaques" && !row.isFeatured) return false;
      return true;
    });
  }, [rows, query, category, type, status]);

  async function handleReorder(next: ItemRow[]) {
    const previous = rows;
    setRows(next);
    const result = await reorder.run(
      "items",
      next.map((row) => row.id),
    );
    if (!result.ok) setRows(previous);
  }

  async function handleFlag(row: ItemRow, key: "is_active" | "is_featured", value: boolean) {
    const previous = rows;
    setRows((current) =>
      current.map((item) =>
        item.id === row.id ? { ...item, ...(key === "is_active" ? { isActive: value } : { isFeatured: value }) } : item,
      ),
    );
    const result = await flag.run(row.id, key, value);
    if (!result.ok) setRows(previous);
  }

  function clearFilters() {
    setQuery("");
    setCategory(ALL);
    setType(ALL);
    setStatus(ALL);
  }

  if (rows.length === 0) {
    return (
      <Empty className="border border-dashed">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Package />
          </EmptyMedia>
          <EmptyTitle>Seu catálogo está vazio</EmptyTitle>
          <EmptyDescription>Cadastre seus serviços e produtos com foto, preço e descrição.</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button asChild>
            <Link href="/admin/catalogo/novo">Cadastrar o primeiro item</Link>
          </Button>
        </EmptyContent>
      </Empty>
    );
  }

  const renderRow = (row: ItemRow, handle: React.ReactNode) => {
    const price = describePrice({
      price: row.price,
      promo_price: row.promoPrice,
      price_on_request: row.priceOnRequest,
      price_from: row.priceFrom,
    });
    return (
      <div className={cn("flex items-center gap-2 rounded-lg border bg-card p-2 pr-3 sm:gap-3", !row.isActive && "bg-muted/40")}>
        {handle}
        <div className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-md bg-muted">
          {row.cover ? (
            <MediaImage src={row.cover.url} alt={row.cover.alt} className="size-full object-cover" />
          ) : (
            <ImageOff className="size-4 text-muted-foreground" aria-hidden="true" />
          )}
        </div>
        <div className={cn("min-w-0 flex-1", !row.isActive && "opacity-70")}>
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <Link href={`/admin/catalogo/${row.id}`} className="font-medium hover:underline">
              {row.name}
            </Link>
            {showTypeFilter ? (
              <Badge variant="secondary">{row.type === "service" ? "Serviço" : "Produto"}</Badge>
            ) : null}
            {!row.isActive ? <Badge variant="outline">Escondido</Badge> : null}
          </p>
          <p className="truncate text-sm text-muted-foreground">
            {[
              row.categoryName ?? "Sem categoria",
              price.current,
              row.type === "service" && row.durationMinutes ? formatDuration(row.durationMinutes) : null,
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
        </div>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => handleFlag(row, "is_featured", !row.isFeatured)}
          disabled={busy}
          aria-pressed={row.isFeatured}
          aria-label={row.isFeatured ? `Tirar “${row.name}” dos destaques` : `Marcar “${row.name}” como destaque`}
          title={row.isFeatured ? "Destaque (aparece na página inicial)" : "Marcar como destaque"}
        >
          <Star className={cn(row.isFeatured && "fill-amber-400 text-amber-500")} />
        </Button>
        <Switch
          checked={row.isActive}
          onCheckedChange={(checked) => handleFlag(row, "is_active", checked)}
          disabled={busy}
          aria-label={`Mostrar “${row.name}” no site`}
        />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon-sm" aria-label={`Mais opções de “${row.name}”`} disabled={busy}>
              <MoreHorizontal />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem asChild>
              <Link href={`/admin/catalogo/${row.id}`}>
                <Pencil />
                Editar
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => void duplicate.run(row.id)}>
              <Copy />
              Duplicar
            </DropdownMenuItem>
            {row.isActive ? (
              <DropdownMenuItem asChild>
                <a href={`/catalogo/${row.slug}`} target="_blank" rel="noreferrer">
                  <ExternalLink />
                  Ver no site
                </a>
              </DropdownMenuItem>
            ) : null}
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onSelect={() => setToDelete(row)}>
              <Trash2 />
              Excluir
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_repeat(3,minmax(0,11rem))]">
        <InputGroup>
          <InputGroupAddon>
            <Search />
          </InputGroupAddon>
          <InputGroupInput
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar pelo nome"
            aria-label="Buscar item pelo nome"
            type="search"
          />
        </InputGroup>
        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger aria-label="Filtrar por categoria" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Todas as categorias</SelectItem>
            <SelectItem value="sem">Sem categoria</SelectItem>
            {categories.map((option) => (
              <SelectItem key={option.id} value={option.id}>
                {option.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {showTypeFilter ? (
          <Select value={type} onValueChange={setType}>
            <SelectTrigger aria-label="Filtrar por tipo" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>Serviços e produtos</SelectItem>
              <SelectItem value="service">Só serviços</SelectItem>
              <SelectItem value="product">Só produtos</SelectItem>
            </SelectContent>
          </Select>
        ) : null}
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger aria-label="Filtrar por situação" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Todos</SelectItem>
            <SelectItem value="ativos">Aparecem no site</SelectItem>
            <SelectItem value="escondidos">Escondidos</SelectItem>
            <SelectItem value="destaques">Destaques</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
        <p role="status">
          {visible.length === rows.length
            ? `${rows.length} ${rows.length === 1 ? "item" : "itens"}`
            : `${visible.length} de ${rows.length} itens`}
        </p>
        {filtering ? (
          <Button variant="link" size="sm" onClick={clearFilters} className="h-auto p-0">
            Limpar filtros
          </Button>
        ) : (
          <p>Arraste pela alça para mudar a ordem no site.</p>
        )}
      </div>

      {visible.length === 0 ? (
        <p className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
          Nenhum item encontrado com esses filtros.
        </p>
      ) : filtering ? (
        <ul className="flex flex-col gap-2">
          {visible.map((row) => (
            <li key={row.id}>{renderRow(row, null)}</li>
          ))}
        </ul>
      ) : (
        <SortableList
          items={rows}
          onReorder={handleReorder}
          itemName="o item"
          disabled={busy}
          className="flex flex-col gap-2"
          renderItem={(row, handle) => renderRow(row, handle)}
        />
      )}

      <ConfirmDialog
        open={toDelete !== null}
        onOpenChange={(open) => (open ? null : setToDelete(null))}
        title={`Excluir “${toDelete?.name ?? ""}”?`}
        description="O item sai do site e do catálogo. Agendamentos antigos continuam na agenda. Se quiser só esconder, use a chave."
        confirmLabel="Excluir item"
        destructive
        onConfirm={() => {
          if (!toDelete) return;
          const row = toDelete;
          setToDelete(null);
          setRows((current) => current.filter((item) => item.id !== row.id));
          return remove.run(row.id).then((result) => {
            if (!result.ok) setRows(initialRows);
          });
        }}
      />
    </div>
  );
}
