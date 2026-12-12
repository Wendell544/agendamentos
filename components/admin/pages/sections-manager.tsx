// components/admin/pages/sections-manager.tsx
"use client";

/**
 * Lista das seções da página inicial: arrastar para mudar a ordem,
 * mostrar/esconder, editar, duplicar, excluir e adicionar.
 */
import { Copy, ExternalLink, EyeOff, MoreHorizontal, Pencil, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { reorderRows } from "@/app/admin/(painel)/reorder-actions";
import {
  addSection,
  deleteSection,
  duplicateSection,
  setSectionActive,
} from "@/app/admin/(painel)/paginas/actions";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { SortableList } from "@/components/admin/sortable-list";
import { useAction } from "@/components/admin/use-action";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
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
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

import { AddSectionDialog, type SectionTypeOption } from "./add-section-dialog";

export type SectionRow = {
  id: string;
  type: string;
  label: string;
  summary: string;
  isActive: boolean;
  /** O tipo ainda existe no registro? */
  known: boolean;
  anchor: string;
  icon: React.ReactNode;
};

type SectionsManagerProps = {
  initialRows: SectionRow[];
  types: SectionTypeOption[];
};

export function SectionsManager({ initialRows, types }: SectionsManagerProps) {
  const router = useRouter();
  const [rows, setRows] = useState(initialRows);
  const [synced, setSynced] = useState(initialRows);
  if (synced !== initialRows) {
    setSynced(initialRows);
    setRows(initialRows);
  }

  const [dialogOpen, setDialogOpen] = useState(false);
  const [addingType, setAddingType] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<SectionRow | null>(null);

  const refresh = () => router.refresh();
  const reorder = useAction(reorderRows, { silent: true, onSuccess: refresh });
  const toggle = useAction(setSectionActive, { onSuccess: refresh });
  const duplicate = useAction(duplicateSection, { onSuccess: refresh });
  const remove = useAction(deleteSection, { onSuccess: refresh });
  const add = useAction(addSection, {
    onSuccess: (data) => {
      if (data?.id) router.push(`/admin/paginas/secao/${data.id}`);
    },
  });

  const busy = reorder.pending || toggle.pending || duplicate.pending || remove.pending;
  const activeCount = rows.filter((row) => row.isActive).length;

  async function handleReorder(next: SectionRow[]) {
    const previous = rows;
    setRows(next);
    const result = await reorder.run(
      "sections",
      next.map((row) => row.id),
    );
    if (!result.ok) setRows(previous);
  }

  async function handleToggle(row: SectionRow, isActive: boolean) {
    const previous = rows;
    setRows((current) => current.map((item) => (item.id === row.id ? { ...item, isActive } : item)));
    const result = await toggle.run(row.id, isActive);
    if (!result.ok) setRows(previous);
  }

  async function handleDelete(row: SectionRow) {
    const previous = rows;
    setRows((current) => current.filter((item) => item.id !== row.id));
    setToDelete(null);
    const result = await remove.run(row.id);
    if (!result.ok) setRows(previous);
  }

  async function handleAdd(type: string) {
    setAddingType(type);
    const result = await add.run(type);
    if (!result.ok) setAddingType(null);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground" role="status">
          {rows.length === 0
            ? "Nenhuma seção ainda."
            : `${rows.length} ${rows.length === 1 ? "seção" : "seções"} · ${activeCount} ${
                activeCount === 1 ? "aparece" : "aparecem"
              } no site`}
        </p>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" asChild>
            <a href="/" target="_blank" rel="noreferrer">
              <ExternalLink />
              Ver página inicial
            </a>
          </Button>
          <Button onClick={() => setDialogOpen(true)}>
            <Plus />
            Adicionar seção
          </Button>
        </div>
      </div>

      {rows.length > 0 && activeCount === 0 ? (
        <Alert>
          <EyeOff />
          <AlertTitle>Nenhuma seção está aparecendo</AlertTitle>
          <AlertDescription>
            A página inicial está vazia para os visitantes. Ligue a chave de pelo menos uma seção.
          </AlertDescription>
        </Alert>
      ) : null}

      {rows.length === 0 ? (
        <Empty className="border border-dashed">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Plus />
            </EmptyMedia>
            <EmptyTitle>A página inicial está vazia</EmptyTitle>
            <EmptyDescription>
              Adicione blocos como banner, sobre, depoimentos e contato para montar a sua página.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button onClick={() => setDialogOpen(true)}>
              <Plus />
              Adicionar a primeira seção
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <SortableList
          items={rows}
          onReorder={handleReorder}
          itemName="a seção"
          disabled={busy}
          className="space-y-2"
          renderItem={(row, handle, index) => (
            <div
              className={cn(
                "flex items-center gap-2 rounded-lg border bg-card p-2 pr-3 sm:gap-3",
                !row.isActive && "bg-muted/40",
              )}
            >
              {handle}
              <span
                className={cn(
                  "hidden size-10 shrink-0 items-center justify-center rounded-md bg-muted sm:flex",
                  !row.isActive && "opacity-50",
                )}
              >
                {row.icon}
              </span>
              <div className={cn("min-w-0 flex-1", !row.isActive && "opacity-70")}>
                <p className="flex flex-wrap items-center gap-2 font-medium">
                  <span className="text-xs tabular-nums text-muted-foreground">{index + 1}.</span>
                  {row.label}
                  {!row.known ? <Badge variant="destructive">Tipo desconhecido</Badge> : null}
                  {!row.isActive ? <Badge variant="outline">Escondida</Badge> : null}
                </p>
                <p className="truncate text-sm text-muted-foreground">
                  {row.summary || "Sem título"}
                  {row.anchor ? <span className="ml-2 text-xs">#{row.anchor}</span> : null}
                </p>
              </div>
              <Switch
                checked={row.isActive}
                onCheckedChange={(checked) => handleToggle(row, checked)}
                disabled={busy || !row.known}
                aria-label={`Mostrar “${row.label}” no site`}
              />
              {row.known ? (
                <Button variant="outline" size="sm" asChild className="hidden sm:inline-flex">
                  <Link href={`/admin/paginas/secao/${row.id}`}>
                    <Pencil />
                    Editar
                  </Link>
                </Button>
              ) : null}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon-sm" aria-label={`Mais opções de “${row.label}”`} disabled={busy}>
                    <MoreHorizontal />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {row.known ? (
                    <>
                      <DropdownMenuItem asChild>
                        <Link href={`/admin/paginas/secao/${row.id}`}>
                          <Pencil />
                          Editar
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem onSelect={() => void duplicate.run(row.id)}>
                        <Copy />
                        Duplicar
                      </DropdownMenuItem>
                    </>
                  ) : null}
                  {row.isActive && row.anchor ? (
                    <DropdownMenuItem asChild>
                      <a href={`/#${row.anchor}`} target="_blank" rel="noreferrer">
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
          )}
        />
      )}

      <p className="text-sm text-muted-foreground">
        Dica: arraste pela alça <span aria-hidden="true">⋮⋮</span> para mudar a ordem. A ordem é salva na hora.
      </p>

      <AddSectionDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        types={types}
        adding={addingType}
        onAdd={handleAdd}
      />

      <ConfirmDialog
        open={toDelete !== null}
        onOpenChange={(open) => (open ? null : setToDelete(null))}
        title={`Excluir a seção “${toDelete?.label ?? ""}”?`}
        description="Ela sai da página inicial e o conteúdo dela é apagado. As fotos continuam na biblioteca. Se quiser só esconder, use a chave em vez de excluir."
        confirmLabel="Excluir seção"
        destructive
        onConfirm={() => (toDelete ? handleDelete(toDelete) : undefined)}
      />
    </div>
  );
}
