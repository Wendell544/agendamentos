// components/admin/content/content-list.tsx
"use client";

/**
 * Lista reaproveitada por Depoimentos e Perguntas frequentes:
 * arrastar para ordenar, mostrar/esconder, editar e excluir.
 */
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { deleteContent, setContentActive } from "@/app/admin/(painel)/depoimentos/actions";
import { reorderRows } from "@/app/admin/(painel)/reorder-actions";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { SortableList } from "@/components/admin/sortable-list";
import { useAction } from "@/components/admin/use-action";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

type ContentListProps<T extends { id: string; isActive: boolean }> = {
  table: "testimonials" | "faqs";
  initialRows: T[];
  /** Nome curto do item (ex.: "o depoimento de Ana"). */
  describe: (row: T) => string;
  renderRow: (row: T) => React.ReactNode;
  onEdit: (row: T | null) => void;
  addLabel: string;
  itemName: string;
  empty: { icon: React.ReactNode; title: string; description: string };
};

export function ContentList<T extends { id: string; isActive: boolean }>({
  table,
  initialRows,
  describe,
  renderRow,
  onEdit,
  addLabel,
  itemName,
  empty,
}: ContentListProps<T>) {
  const router = useRouter();
  const [rows, setRows] = useState(initialRows);
  const [synced, setSynced] = useState(initialRows);
  if (synced !== initialRows) {
    setSynced(initialRows);
    setRows(initialRows);
  }
  const [toDelete, setToDelete] = useState<T | null>(null);

  const refresh = () => router.refresh();
  const reorder = useAction(reorderRows, { silent: true, onSuccess: refresh });
  const toggle = useAction(setContentActive, { onSuccess: refresh });
  const remove = useAction(deleteContent, { onSuccess: refresh });
  const busy = reorder.pending || toggle.pending || remove.pending;

  async function handleReorder(next: T[]) {
    const previous = rows;
    setRows(next);
    const result = await reorder.run(
      table,
      next.map((row) => row.id),
    );
    if (!result.ok) setRows(previous);
  }

  async function handleToggle(row: T, isActive: boolean) {
    const previous = rows;
    setRows((current) => current.map((item) => (item.id === row.id ? { ...item, isActive } : item)));
    const result = await toggle.run(table, row.id, isActive);
    if (!result.ok) setRows(previous);
  }

  const activeCount = rows.filter((row) => row.isActive).length;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground" role="status">
          {rows.length === 0 ? "" : `${rows.length} no total · ${activeCount} no site`}
        </p>
        <Button onClick={() => onEdit(null)}>
          <Plus />
          {addLabel}
        </Button>
      </div>

      {rows.length === 0 ? (
        <Empty className="border border-dashed">
          <EmptyHeader>
            <EmptyMedia variant="icon">{empty.icon}</EmptyMedia>
            <EmptyTitle>{empty.title}</EmptyTitle>
            <EmptyDescription>{empty.description}</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button onClick={() => onEdit(null)}>
              <Plus />
              {addLabel}
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <SortableList
          items={rows}
          onReorder={handleReorder}
          itemName={itemName}
          disabled={busy}
          className="flex flex-col gap-2"
          renderItem={(row, handle) => (
            <div className={cn("flex items-start gap-2 rounded-lg border bg-card p-2 pr-3 sm:gap-3", !row.isActive && "bg-muted/40")}>
              {handle}
              <div className={cn("min-w-0 flex-1 py-1", !row.isActive && "opacity-70")}>{renderRow(row)}</div>
              <div className="flex items-center gap-1 py-1">
                <Switch
                  checked={row.isActive}
                  onCheckedChange={(checked) => handleToggle(row, checked)}
                  disabled={busy}
                  aria-label={`Mostrar ${describe(row)} no site`}
                  className="mr-1"
                />
                <Button variant="ghost" size="icon-sm" onClick={() => onEdit(row)} aria-label={`Editar ${describe(row)}`}>
                  <Pencil />
                </Button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => setToDelete(row)}
                  disabled={busy}
                  aria-label={`Excluir ${describe(row)}`}
                  className="text-destructive hover:text-destructive"
                >
                  <Trash2 />
                </Button>
              </div>
            </div>
          )}
        />
      )}

      {rows.length > 1 ? (
        <p className="text-sm text-muted-foreground">Arraste pela alça para mudar a ordem no site.</p>
      ) : null}

      <ConfirmDialog
        open={toDelete !== null}
        onOpenChange={(open) => (open ? null : setToDelete(null))}
        title={toDelete ? `Excluir ${describe(toDelete)}?` : "Excluir?"}
        description="Esta ação não pode ser desfeita. Para só esconder, use a chave."
        confirmLabel="Excluir"
        destructive
        onConfirm={() => {
          if (!toDelete) return;
          const row = toDelete;
          setToDelete(null);
          setRows((current) => current.filter((item) => item.id !== row.id));
          return remove.run(table, row.id).then((result) => {
            if (!result.ok) setRows(initialRows);
          });
        }}
      />
    </div>
  );
}
