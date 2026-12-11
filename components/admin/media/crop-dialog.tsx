// components/admin/media/crop-dialog.tsx
"use client";

/** Recortar uma foto da biblioteca (com prévia, zoom e formatos prontos). */
import { Crop, ZoomIn } from "lucide-react";
import { useState } from "react";
import Cropper, { type Area, type Point } from "react-easy-crop";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Slider } from "@/components/ui/slider";
import { Spinner } from "@/components/ui/spinner";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cropImage } from "@/lib/image-crop";
import type { MediaItem, MediaRecord } from "@/lib/media";
import { replaceImageFile, UploadError } from "@/lib/media-upload";

type CropDialogProps = {
  media: MediaItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCropped: (record: MediaRecord) => void;
};

const ASPECTS = [
  { value: "original", label: "Original" },
  { value: "1", label: "Quadrado" },
  { value: "1.3333", label: "4:3" },
  { value: "1.7778", label: "16:9" },
  { value: "0.75", label: "Retrato" },
];

/** Fotos SVG e GIF não podem ser recortadas aqui. */
export function canCrop(media: { url: string } | null): boolean {
  if (!media) return false;
  return !/\.(svg|gif)(\?|$)/i.test(media.url);
}

export function CropDialog({ media, open, onOpenChange, onCropped }: CropDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Recortar foto</DialogTitle>
          <DialogDescription>
            Arraste a foto para posicionar e use o zoom. A foto recortada substitui a original em todos os lugares do site.
          </DialogDescription>
        </DialogHeader>
        {media ? <CropBody media={media} onDone={onCropped} onClose={() => onOpenChange(false)} /> : null}
      </DialogContent>
    </Dialog>
  );
}

function CropBody({ media, onDone, onClose }: { media: MediaItem; onDone: (record: MediaRecord) => void; onClose: () => void }) {
  const originalAspect = media.width && media.height ? media.width / media.height : 4 / 3;
  const [aspectKey, setAspectKey] = useState("original");
  const [crop, setCrop] = useState<Point>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [area, setArea] = useState<Area | null>(null);
  const [saving, setSaving] = useState(false);

  const aspect = aspectKey === "original" ? originalAspect : Number(aspectKey);

  async function save() {
    if (!area) return;
    setSaving(true);
    try {
      const blob = await cropImage(media.url, area, /\.png(\?|$)/i.test(media.url));
      const record = await replaceImageFile(media.id, blob);
      toast.success("Foto recortada e salva!");
      onDone(record);
      onClose();
    } catch (error) {
      toast.error(
        error instanceof UploadError || error instanceof Error
          ? error.message
          : "Não foi possível recortar a foto. Tente novamente.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <div className="relative h-72 overflow-hidden rounded-md bg-muted sm:h-96">
        <Cropper
          image={media.url}
          crop={crop}
          zoom={zoom}
          aspect={aspect}
          onCropChange={setCrop}
          onZoomChange={setZoom}
          onCropComplete={(_, pixels) => setArea(pixels)}
          showGrid
        />
      </div>
      <div className="flex flex-col gap-4">
        <ToggleGroup
          type="single"
          variant="outline"
          size="sm"
          value={aspectKey}
          onValueChange={(value) => value && setAspectKey(value)}
          className="flex-wrap"
          aria-label="Formato do recorte"
        >
          {ASPECTS.map((option) => (
            <ToggleGroupItem key={option.value} value={option.value}>
              {option.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <label className="flex items-center gap-3 text-sm">
          <ZoomIn className="size-4 text-muted-foreground" aria-hidden="true" />
          <span className="sr-only">Zoom</span>
          <Slider
            value={[zoom]}
            min={1}
            max={3}
            step={0.05}
            onValueChange={([value]) => setZoom(value)}
            aria-label="Zoom"
          />
        </label>
      </div>
      <DialogFooter className="gap-2">
        <Button type="button" variant="outline" onClick={onClose} disabled={saving}>
          Cancelar
        </Button>
        <Button type="button" onClick={() => void save()} disabled={saving || !area}>
          {saving ? <Spinner /> : <Crop />}
          {saving ? "Salvando..." : "Salvar recorte"}
        </Button>
      </DialogFooter>
    </>
  );
}
