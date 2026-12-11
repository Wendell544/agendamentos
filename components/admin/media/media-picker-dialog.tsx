// components/admin/media/media-picker-dialog.tsx
"use client";

/** Janela para escolher fotos da biblioteca (ou enviar novas). */
import { Check, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Spinner } from "@/components/ui/spinner";
import { MEDIA_RECORD_COLUMNS, toMediaRecord, type MediaRecord } from "@/lib/media";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

import { MediaImage } from "./media-image";
import { MediaUploader } from "./media-uploader";

type MediaPickerDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (records: MediaRecord[]) => void;
  multiple?: boolean;
  title?: string;
};

type LibraryState = { status: "carregando" } | { status: "pronto"; items: MediaRecord[] } | { status: "erro" };

/** Carrega as fotos da biblioteca (mais recentes primeiro). */
export async function fetchMediaLibrary(): Promise<MediaRecord[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("media")
    .select(MEDIA_RECORD_COLUMNS)
    .order("created_at", { ascending: false })
    .limit(1000);
  if (error) throw error;
  return data.map(toMediaRecord);
}

export function MediaPickerDialog({ open, onOpenChange, onSelect, multiple = false, title }: MediaPickerDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[92dvh] flex-col gap-4 sm:max-w-4xl">
        <DialogHeader>
          <DialogTitle>{title ?? (multiple ? "Escolher fotos" : "Escolher foto")}</DialogTitle>
          <DialogDescription>
            Escolha da sua biblioteca ou envie {multiple ? "novas fotos" : "uma foto nova"}.
          </DialogDescription>
        </DialogHeader>
        {/* O conteúdo só existe enquanto a janela está aberta: recarrega a cada abertura. */}
        <PickerBody multiple={multiple} onSelect={onSelect} onClose={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}

function PickerBody({
  multiple,
  onSelect,
  onClose,
}: {
  multiple: boolean;
  onSelect: (records: MediaRecord[]) => void;
  onClose: () => void;
}) {
  const [library, setLibrary] = useState<LibraryState>({ status: "carregando" });
  const [selected, setSelected] = useState<string[]>([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    let active = true;
    fetchMediaLibrary()
      .then((items) => {
        if (active) setLibrary({ status: "pronto", items });
      })
      .catch(() => {
        if (active) setLibrary({ status: "erro" });
      });
    return () => {
      active = false;
    };
  }, []);

  async function reload() {
    setLibrary({ status: "carregando" });
    try {
      setLibrary({ status: "pronto", items: await fetchMediaLibrary() });
    } catch {
      setLibrary({ status: "erro" });
    }
  }

  const items = useMemo(() => (library.status === "pronto" ? library.items : []), [library]);
  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return items;
    return items.filter((item) => `${item.name} ${item.alt}`.toLowerCase().includes(term));
  }, [items, search]);

  function toggle(id: string) {
    setSelected((current) => {
      if (!multiple) return current[0] === id ? [] : [id];
      return current.includes(id) ? current.filter((value) => value !== id) : [...current, id];
    });
  }

  function confirm() {
    const byId = new Map(items.map((item) => [item.id, item]));
    const records = selected.map((id) => byId.get(id)).filter((item): item is MediaRecord => Boolean(item));
    if (records.length > 0) onSelect(records);
    onClose();
  }

  return (
    <>
      <MediaUploader
        compact
        multiple={multiple}
        onUploaded={(records) => {
          setLibrary((current) => ({
            status: "pronto",
            items: [...records, ...(current.status === "pronto" ? current.items : [])],
          }));
          setSelected((current) =>
            multiple ? [...current, ...records.map((record) => record.id)] : [records[0].id],
          );
        }}
      />

      <InputGroup>
        <InputGroupAddon>
          <Search />
        </InputGroupAddon>
        <InputGroupInput
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Buscar pelo nome ou descrição"
          aria-label="Buscar fotos"
        />
      </InputGroup>

      <div className="-mx-1 min-h-40 flex-1 overflow-y-auto px-1">
        {library.status === "carregando" ? (
          <div className="flex items-center justify-center gap-2 py-12 text-muted-foreground" role="status">
            <Spinner /> Carregando fotos...
          </div>
        ) : null}
        {library.status === "erro" ? (
          <div className="flex flex-col items-center gap-3 py-12 text-center text-sm text-muted-foreground">
            Não foi possível carregar as fotos.
            <Button variant="outline" size="sm" onClick={() => void reload()}>
              Tentar de novo
            </Button>
          </div>
        ) : null}
        {library.status === "pronto" && visible.length === 0 ? (
          <p className="py-12 text-center text-sm text-muted-foreground">
            {items.length === 0 ? "Sua biblioteca ainda está vazia. Envie a primeira foto acima." : "Nenhuma foto encontrada."}
          </p>
        ) : null}
        {library.status === "pronto" && visible.length > 0 ? (
          <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5">
            {visible.map((item) => {
              const order = selected.indexOf(item.id);
              const isSelected = order >= 0;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => toggle(item.id)}
                    onDoubleClick={() => {
                      if (!multiple) {
                        onSelect([item]);
                        onClose();
                      }
                    }}
                    aria-pressed={isSelected}
                    aria-label={item.alt || item.name || "Foto"}
                    className={cn(
                      "relative block aspect-square w-full overflow-hidden rounded-md border bg-muted outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
                      isSelected && "ring-2 ring-primary ring-offset-2 ring-offset-background",
                    )}
                  >
                    <MediaImage src={item.url} alt="" className="size-full object-cover" />
                    {isSelected ? (
                      <span className="absolute top-1.5 right-1.5 flex size-6 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                        {multiple ? order + 1 : <Check className="size-4" />}
                      </span>
                    ) : null}
                  </button>
                </li>
              );
            })}
          </ul>
        ) : null}
      </div>

      <DialogFooter className="gap-2">
        <Button variant="outline" onClick={onClose}>
          Cancelar
        </Button>
        <Button onClick={confirm} disabled={selected.length === 0}>
          {multiple && selected.length > 1 ? `Usar ${selected.length} fotos` : "Usar foto"}
        </Button>
      </DialogFooter>
    </>
  );
}
