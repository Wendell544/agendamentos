// components/admin/media/media-field.tsx
"use client";

/** Campo de UMA foto (logo, foto de perfil, imagem de seção...). */
import { Crop, ImagePlus, RefreshCw, X } from "lucide-react";
import { useId, useState } from "react";

import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import type { MediaItem } from "@/lib/media";
import { cn } from "@/lib/utils";

import { CropDialog, canCrop } from "./crop-dialog";
import { MediaImage } from "./media-image";
import { MediaPickerDialog } from "./media-picker-dialog";

type MediaFieldProps = {
  label: React.ReactNode;
  description?: React.ReactNode;
  value: MediaItem | null;
  onChange: (value: MediaItem | null) => void;
  /** Formato da miniatura: quadrada, larga (16:9) ou livre (logos). */
  shape?: "square" | "wide" | "contain";
  /** Fundo da miniatura (para conferir logos claras/escuras). */
  previewBackground?: string;
  disabled?: boolean;
  className?: string;
};

export function MediaField({
  label,
  description,
  value,
  onChange,
  shape = "square",
  previewBackground,
  disabled,
  className,
}: MediaFieldProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [cropping, setCropping] = useState(false);

  return (
    <Field className={className}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <div className="flex flex-wrap items-center gap-4">
        <div
          className={cn(
            "flex shrink-0 items-center justify-center overflow-hidden rounded-md border bg-muted",
            shape === "square" && "size-24",
            shape === "wide" && "aspect-video w-40",
            shape === "contain" && "h-20 w-40 p-2",
          )}
          style={previewBackground ? { backgroundColor: previewBackground } : undefined}
        >
          {value ? (
            <MediaImage
              src={value.url}
              alt={value.alt}
              className={cn("size-full", shape === "contain" ? "object-contain" : "object-cover")}
            />
          ) : (
            <ImagePlus className="size-6 text-muted-foreground" aria-hidden="true" />
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button id={id} type="button" variant="outline" size="sm" disabled={disabled} onClick={() => setOpen(true)}>
            {value ? <RefreshCw /> : <ImagePlus />}
            {value ? "Trocar" : "Escolher foto"}
          </Button>
          {value && canCrop(value) ? (
            <Button type="button" variant="ghost" size="sm" disabled={disabled} onClick={() => setCropping(true)}>
              <Crop />
              Recortar
            </Button>
          ) : null}
          {value ? (
            <Button type="button" variant="ghost" size="sm" disabled={disabled} onClick={() => onChange(null)}>
              <X />
              Remover
            </Button>
          ) : null}
        </div>
      </div>
      {description ? <FieldDescription>{description}</FieldDescription> : null}
      <MediaPickerDialog
        open={open}
        onOpenChange={setOpen}
        onSelect={(records) => onChange(records[0] ?? null)}
      />
      <CropDialog media={value} open={cropping} onOpenChange={setCropping} onCropped={(record) => onChange(record)} />
    </Field>
  );
}
