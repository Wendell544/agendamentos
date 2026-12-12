// components/admin/media/media-gallery-field.tsx
"use client";

/** Campo de VÁRIAS fotos, com ordem por arrastar (galeria, fotos do item...). */
import { ImagePlus, X } from "lucide-react";
import { useState } from "react";

import { SortableList } from "@/components/admin/sortable-list";
import { Button } from "@/components/ui/button";
import { FieldDescription, FieldLegend, FieldSet } from "@/components/ui/field";
import type { MediaItem } from "@/lib/media";

import { MediaImage } from "./media-image";
import { MediaPickerDialog } from "./media-picker-dialog";

type MediaGalleryFieldProps = {
  label: string;
  description?: string;
  value: MediaItem[];
  onChange: (value: MediaItem[]) => void;
  max?: number;
  /** Texto do selo na primeira foto (ex.: "Capa"). */
  firstBadge?: string;
  disabled?: boolean;
};

export function MediaGalleryField({
  label,
  description,
  value,
  onChange,
  max = 24,
  firstBadge,
  disabled,
}: MediaGalleryFieldProps) {
  const [open, setOpen] = useState(false);
  const full = value.length >= max;

  return (
    <FieldSet>
      <FieldLegend variant="label">{label}</FieldLegend>
      <FieldDescription>
        {description ? `${description} ` : ""}
        {value.length} de {max} fotos.{value.length > 1 ? " Arraste para mudar a ordem." : ""}
      </FieldDescription>
      {value.length > 0 ? (
        <SortableList
          items={value}
          layout="grid"
          itemName="a foto"
          disabled={disabled}
          onReorder={onChange}
          className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4"
          renderItem={(item, handle, index) => (
            <div className="relative overflow-hidden rounded-lg border bg-muted">
              <div className="aspect-square">
                <MediaImage src={item.url} alt={item.alt} className="size-full object-cover" />
              </div>
              <div className="absolute inset-x-0 top-0 flex items-center justify-between p-1">
                <span className="rounded-md bg-background/90 shadow-sm">{handle}</span>
                <Button
                  type="button"
                  size="icon-sm"
                  variant="secondary"
                  className="bg-background/90 shadow-sm"
                  aria-label={`Tirar a foto ${index + 1}`}
                  disabled={disabled}
                  onClick={() => onChange(value.filter((media) => media.id !== item.id))}
                >
                  <X />
                </Button>
              </div>
              {firstBadge && index === 0 ? (
                <span className="absolute bottom-1 left-1 rounded bg-background/90 px-1.5 py-0.5 text-xs font-medium shadow-sm">
                  {firstBadge}
                </span>
              ) : null}
            </div>
          )}
        />
      ) : null}
      <div>
        <Button type="button" variant="outline" onClick={() => setOpen(true)} disabled={full || disabled}>
          <ImagePlus />
          {full ? "Limite de fotos atingido" : "Adicionar fotos"}
        </Button>
      </div>
      <MediaPickerDialog
        open={open}
        onOpenChange={setOpen}
        multiple
        onSelect={(records) => {
          const next = [...value];
          for (const record of records) {
            if (!next.some((media) => media.id === record.id) && next.length < max) next.push(record);
          }
          onChange(next);
        }}
      />
    </FieldSet>
  );
}
