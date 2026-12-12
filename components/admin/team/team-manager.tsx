// components/admin/team/team-manager.tsx
"use client";

/** Lista da equipe: arrastar para ordenar, ativar e editar. */
import { Pencil, Plus, Users } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { setProfessionalActive } from "@/app/admin/(painel)/equipe/actions";
import { reorderRows } from "@/app/admin/(painel)/reorder-actions";
import { MediaImage } from "@/components/admin/media/media-image";
import { SortableList } from "@/components/admin/sortable-list";
import { useAction } from "@/components/admin/use-action";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Switch } from "@/components/ui/switch";
import type { MediaItem } from "@/lib/media";
import { cn } from "@/lib/utils";

export type ProfessionalRow = {
  id: string;
  name: string;
  role: string;
  photo: MediaItem | null;
  isActive: boolean;
  /** Quantos serviços faz (0 = todos). */
  serviceCount: number;
  customHours: boolean;
};

export function TeamManager({ initialRows, hasServices }: { initialRows: ProfessionalRow[]; hasServices: boolean }) {
  const router = useRouter();
  const [rows, setRows] = useState(initialRows);
  const [synced, setSynced] = useState(initialRows);
  if (synced !== initialRows) {
    setSynced(initialRows);
    setRows(initialRows);
  }

  const refresh = () => router.refresh();
  const reorder = useAction(reorderRows, { silent: true, onSuccess: refresh });
  const toggle = useAction(setProfessionalActive, { onSuccess: refresh });
  const busy = reorder.pending || toggle.pending;

  async function handleReorder(next: ProfessionalRow[]) {
    const previous = rows;
    setRows(next);
    const result = await reorder.run(
      "professionals",
      next.map((row) => row.id),
    );
    if (!result.ok) setRows(previous);
  }

  async function handleToggle(row: ProfessionalRow, isActive: boolean) {
    const previous = rows;
    setRows((current) => current.map((item) => (item.id === row.id ? { ...item, isActive } : item)));
    const result = await toggle.run(row.id, isActive);
    if (!result.ok) setRows(previous);
  }

  if (rows.length === 0) {
    return (
      <Empty className="border border-dashed">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Users />
          </EmptyMedia>
          <EmptyTitle>Nenhum profissional cadastrado</EmptyTitle>
          <EmptyDescription>
            Cadastre quem atende para os clientes escolherem com quem agendar e para mostrar a equipe no site.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button asChild>
            <Link href="/admin/equipe/novo">
              <Plus />
              Cadastrar profissional
            </Link>
          </Button>
        </EmptyContent>
      </Empty>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <SortableList
        items={rows}
        onReorder={handleReorder}
        itemName="o profissional"
        disabled={busy}
        className="flex flex-col gap-2"
        renderItem={(row, handle) => (
          <div className={cn("flex items-center gap-3 rounded-lg border bg-card p-2 pr-3", !row.isActive && "bg-muted/40")}>
            {handle}
            <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted text-sm font-semibold text-muted-foreground">
              {row.photo ? (
                <MediaImage src={row.photo.url} alt={row.photo.alt || row.name} className="size-full object-cover" />
              ) : (
                row.name.slice(0, 1).toUpperCase()
              )}
            </div>
            <div className={cn("min-w-0 flex-1", !row.isActive && "opacity-70")}>
              <p className="flex flex-wrap items-center gap-2 font-medium">
                <Link href={`/admin/equipe/${row.id}`} className="hover:underline">
                  {row.name}
                </Link>
                {!row.isActive ? <Badge variant="outline">Desativado</Badge> : null}
              </p>
              <p className="truncate text-sm text-muted-foreground">
                {[
                  row.role,
                  hasServices
                    ? row.serviceCount === 0
                      ? "Todos os serviços"
                      : `${row.serviceCount} ${row.serviceCount === 1 ? "serviço" : "serviços"}`
                    : null,
                  hasServices ? (row.customHours ? "Horário próprio" : "Horário geral") : null,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </div>
            <Switch
              checked={row.isActive}
              onCheckedChange={(checked) => handleToggle(row, checked)}
              disabled={busy}
              aria-label={`${row.name} ativo`}
            />
            <Button variant="outline" size="sm" asChild>
              <Link href={`/admin/equipe/${row.id}`}>
                <Pencil />
                <span className="hidden sm:inline">Editar</span>
              </Link>
            </Button>
          </div>
        )}
      />
      <p className="text-sm text-muted-foreground">Arraste pela alça para mudar a ordem em que aparecem no site.</p>
    </div>
  );
}
