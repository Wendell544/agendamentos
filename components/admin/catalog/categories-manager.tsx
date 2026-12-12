// components/admin/catalog/categories-manager.tsx
"use client";

/** Lista de categorias: arrastar para ordenar, ativar, editar e excluir. */
import { ImageOff, Pencil, Plus, Tags, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { deleteCategory, setCategoryActive } from "@/app/admin/(painel)/catalogo/actions";
import { reorderRows } from "@/app/admin/(painel)/reorder-actions";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { MediaImage } from "@/components/admin/media/media-image";
import { SortableList } from "@/components/admin/sortable-list";
import { useAction } from "@/components/admin/use-action";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

import { CategoryDialog, type CategoryDraft } from "./category-dialog";

export type CategoryRow = CategoryDraft & { id: string; itemCount: number };

export function CategoriesManager({ initialRows }: { initialRows: CategoryRow[] }) {
  const router = useRouter();
  const [rows, setRows] = useState(initialRows);
  const [synced, setSynced] = useState(initialRows);
  if (synced !== initialRows) {
    setSynced(initialRows);
    setRows(initialRows);
  }
  const [editing, setEditing] = useState<CategoryRow | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [toDelete, setToDelete] = useState<CategoryRow | null>(null);

  const refresh = () => router.refresh();
  const reorder = useAction(reorderRows, { silent: true, onSuccess: refresh });
  const toggle = useAction(setCategoryActive, { onSuccess: refresh });
  const remove = useAction(deleteCategory, { onSuccess: refresh });
  const busy = reorder.pending || toggle.pending || remove.pending;

  async function handleReorder(next: CategoryRow[]) {
    const previous = rows;
    setRows(next);
    const result = await reorder.run(
      "categories",
      next.map((row) => row.id),
    );
    if (!result.ok) setRows(previous);
  }

  async function handleToggle(row: CategoryRow, isActive: boolean) {
    const previous = rows;
    setRows((current) => current.map((item) => (item.id === row.id ? { ...item, isActive } : item)));
    const result = await toggle.run(row.id, isActive);
    if (!result.ok) setRows(previous);
  }

  function openEditor(row: CategoryRow | null) {
    setEditing(row);
    setDialogOpen(true);
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <Button onClick={() => openEditor(null)}>
          <Plus />
          Nova categoria
        </Button>
      </div>

      {rows.length === 0 ? (
        <Empty className="border border-dashed">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Tags />
            </EmptyMedia>
            <EmptyTitle>Nenhuma categoria ainda</EmptyTitle>
            <EmptyDescription>
              Categorias são opcionais, mas ajudam o cliente a encontrar o que procura.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button onClick={() => openEditor(null)}>
              <Plus />
              Criar a primeira categoria
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <SortableList
          items={rows}
          onReorder={handleReorder}
          itemName="a categoria"
          disabled={busy}
          className="flex flex-col gap-2"
          renderItem={(row, handle) => (
            <div className={cn("flex items-center gap-3 rounded-lg border bg-card p-2 pr-3", !row.isActive && "bg-muted/40")}>
              {handle}
              <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-md bg-muted">
                {row.image ? (
                  <MediaImage src={row.image.url} alt={row.image.alt} className="size-full object-cover" />
                ) : (
                  <ImageOff className="size-4 text-muted-foreground" aria-hidden="true" />
                )}
              </div>
              <div className={cn("min-w-0 flex-1", !row.isActive && "opacity-70")}>
                <p className="flex flex-wrap items-center gap-2 font-medium">
                  {row.name}
                  {!row.isActive ? <Badge variant="outline">Escondida</Badge> : null}
                </p>
                <p className="text-sm text-muted-foreground">
                  {row.itemCount === 0 ? "Nenhum item" : row.itemCount === 1 ? "1 item" : `${row.itemCount} itens`}
                </p>
              </div>
              <Switch
                checked={row.isActive}
                onCheckedChange={(checked) => handleToggle(row, checked)}
                disabled={busy}
                aria-label={`Mostrar a categoria “${row.name}” no site`}
              />
              <Button variant="ghost" size="icon-sm" onClick={() => openEditor(row)} aria-label={`Editar “${row.name}”`}>
                <Pencil />
              </Button>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => setToDelete(row)}
                disabled={busy}
                aria-label={`Excluir “${row.name}”`}
                className="text-destructive hover:text-destructive"
              >
                <Trash2 />
              </Button>
            </div>
          )}
        />
      )}

      <CategoryDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        category={editing}
        onSaved={refresh}
      />

      <ConfirmDialog
        open={toDelete !== null}
        onOpenChange={(open) => (open ? null : setToDelete(null))}
        title={`Excluir a categoria “${toDelete?.name ?? ""}”?`}
        description={
          toDelete && toDelete.itemCount > 0
            ? `Os ${toDelete.itemCount} itens desta categoria não serão apagados: eles só ficam sem categoria.`
            : "A categoria será apagada."
        }
        confirmLabel="Excluir categoria"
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
