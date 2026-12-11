// components/admin/media/media-library.tsx
"use client";

/** Tela "Fotos": enviar, buscar, ver detalhes, recortar e excluir. */
import { CheckSquare, Search, Trash2, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import { deleteMedia, deleteUnusedMedia } from "@/app/admin/(painel)/fotos/actions";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { useAction } from "@/components/admin/use-action";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { MediaRecord } from "@/lib/media";
import { cn } from "@/lib/utils";

import { CropDialog } from "./crop-dialog";
import { MediaDetailsDialog } from "./media-details-dialog";
import { MediaImage } from "./media-image";
import { MediaUploader } from "./media-uploader";

type MediaLibraryProps = {
  items: MediaRecord[];
  usage: Record<string, string[]>;
};

export function MediaLibrary({ items, usage }: MediaLibraryProps) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"todas" | "sem-uso">("todas");
  const [selecting, setSelecting] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [detailsId, setDetailsId] = useState<string | null>(null);
  const [cropping, setCropping] = useState<MediaRecord | null>(null);

  const refresh = () => router.refresh();
  const removeSelected = useAction(deleteMedia, {
    onSuccess: () => {
      setSelected([]);
      setSelecting(false);
      refresh();
    },
  });
  const removeUnused = useAction(deleteUnusedMedia, { onSuccess: refresh });

  const unusedCount = items.filter((item) => (usage[item.id] ?? []).length === 0).length;
  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    return items.filter((item) => {
      if (filter === "sem-uso" && (usage[item.id] ?? []).length > 0) return false;
      return !term || `${item.name} ${item.alt}`.toLowerCase().includes(term);
    });
  }, [items, usage, search, filter]);

  const details = items.find((item) => item.id === detailsId) ?? null;
  const validSelected = selected.filter((id) => items.some((item) => item.id === id));

  function toggleSelected(id: string) {
    setSelected((current) => (current.includes(id) ? current.filter((value) => value !== id) : [...current, id]));
  }

  return (
    <div className="flex flex-col gap-6">
      <MediaUploader onUploaded={refresh} />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <InputGroup className="sm:max-w-xs">
          <InputGroupAddon>
            <Search />
          </InputGroupAddon>
          <InputGroupInput
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar fotos"
            aria-label="Buscar fotos"
          />
        </InputGroup>
        <ToggleGroup
          type="single"
          variant="outline"
          size="sm"
          value={filter}
          onValueChange={(value) => value && setFilter(value as "todas" | "sem-uso")}
          aria-label="Filtrar fotos"
        >
          <ToggleGroupItem value="todas">Todas ({items.length})</ToggleGroupItem>
          <ToggleGroupItem value="sem-uso">Sem uso ({unusedCount})</ToggleGroupItem>
        </ToggleGroup>
        <div className="flex flex-wrap gap-2 sm:ml-auto">
          {selecting ? (
            <>
              <ConfirmDialog
                trigger={
                  <Button variant="destructive" size="sm" disabled={validSelected.length === 0 || removeSelected.pending}>
                    <Trash2 />
                    Excluir ({validSelected.length})
                  </Button>
                }
                destructive
                title={`Excluir ${validSelected.length} foto(s)?`}
                description="Os lugares do site que usam essas fotos ficarão sem foto."
                confirmLabel="Excluir"
                onConfirm={() => removeSelected.run(validSelected)}
              />
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSelecting(false);
                  setSelected([]);
                }}
              >
                <X />
                Cancelar
              </Button>
            </>
          ) : (
            <>
              <Button variant="outline" size="sm" onClick={() => setSelecting(true)} disabled={items.length === 0}>
                <CheckSquare />
                Selecionar
              </Button>
              <ConfirmDialog
                trigger={
                  <Button variant="outline" size="sm" disabled={unusedCount === 0 || removeUnused.pending}>
                    <Trash2 />
                    Excluir fotos sem uso
                  </Button>
                }
                destructive
                title={`Excluir ${unusedCount} foto(s) sem uso?`}
                description="São fotos que não aparecem em nenhum lugar do site. Isso libera espaço no Supabase."
                confirmLabel="Excluir"
                onConfirm={() => removeUnused.run()}
              />
            </>
          )}
        </div>
      </div>

      {visible.length === 0 ? (
        <Empty className="border bg-background">
          <EmptyHeader>
            <EmptyTitle>{items.length === 0 ? "Nenhuma foto ainda" : "Nenhuma foto encontrada"}</EmptyTitle>
            <EmptyDescription>
              {items.length === 0
                ? "Envie as primeiras fotos acima. Elas ficam guardadas aqui para usar em todo o site."
                : "Tente outra busca ou mude o filtro."}
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
          {visible.map((item) => {
            const inUse = (usage[item.id] ?? []).length > 0;
            const isSelected = validSelected.includes(item.id);
            return (
              <li key={item.id} className="group relative">
                <button
                  type="button"
                  onClick={() => (selecting ? toggleSelected(item.id) : setDetailsId(item.id))}
                  aria-pressed={selecting ? isSelected : undefined}
                  className={cn(
                    "block w-full overflow-hidden rounded-lg border bg-background text-left outline-none transition-shadow hover:shadow-md focus-visible:ring-[3px] focus-visible:ring-ring/50",
                    isSelected && "ring-2 ring-primary",
                  )}
                >
                  <span className="block aspect-square bg-muted">
                    <MediaImage src={item.url} alt={item.alt} className="size-full object-cover" />
                  </span>
                  <span className="flex items-center gap-2 px-2.5 py-2">
                    <span className="min-w-0 flex-1 truncate text-xs">{item.name || "Foto"}</span>
                    <span
                      className={cn(
                        "shrink-0 rounded px-1.5 py-0.5 text-[0.65rem] font-medium",
                        inUse ? "bg-success/15 text-success" : "bg-muted text-muted-foreground",
                      )}
                    >
                      {inUse ? "Em uso" : "Sem uso"}
                    </span>
                  </span>
                </button>
                {selecting ? (
                  <Checkbox
                    checked={isSelected}
                    onCheckedChange={() => toggleSelected(item.id)}
                    className="absolute top-2 left-2 size-5 bg-background"
                    aria-label={`Selecionar ${item.name || "foto"}`}
                  />
                ) : null}
              </li>
            );
          })}
        </ul>
      )}

      <MediaDetailsDialog
        media={details}
        places={details ? (usage[details.id] ?? []) : []}
        onOpenChange={(open) => {
          if (!open) setDetailsId(null);
        }}
        onCrop={(media) => {
          setDetailsId(null);
          setCropping(media);
        }}
        onChanged={refresh}
      />
      <CropDialog
        media={cropping}
        open={cropping !== null}
        onOpenChange={(open) => {
          if (!open) setCropping(null);
        }}
        onCropped={refresh}
      />
    </div>
  );
}
