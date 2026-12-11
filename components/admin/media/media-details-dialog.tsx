// components/admin/media/media-details-dialog.tsx
"use client";

/** Detalhes de uma foto: descrição (texto alternativo), recorte, uso e exclusão. */
import { Copy, Crop, ExternalLink, Save, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { deleteMedia, updateMediaAlt } from "@/app/admin/(painel)/fotos/actions";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { useAction } from "@/components/admin/use-action";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { formatBytes, type MediaRecord } from "@/lib/media";

import { canCrop } from "./crop-dialog";
import { MediaImage } from "./media-image";

type MediaDetailsDialogProps = {
  media: MediaRecord | null;
  places: string[];
  onOpenChange: (open: boolean) => void;
  onCrop: (media: MediaRecord) => void;
  onChanged: () => void;
};

export function MediaDetailsDialog({ media, places, onOpenChange, onCrop, onChanged }: MediaDetailsDialogProps) {
  return (
    <Dialog open={media !== null} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[95dvh] overflow-y-auto sm:max-w-3xl">
        {media ? (
          <DetailsBody
            key={media.id + media.url}
            media={media}
            places={places}
            onClose={() => onOpenChange(false)}
            onCrop={onCrop}
            onChanged={onChanged}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

function DetailsBody({
  media,
  places,
  onClose,
  onCrop,
  onChanged,
}: {
  media: MediaRecord;
  places: string[];
  onClose: () => void;
  onCrop: (media: MediaRecord) => void;
  onChanged: () => void;
}) {
  const [alt, setAlt] = useState(media.alt);
  const saveAlt = useAction(updateMediaAlt, { onSuccess: onChanged });
  const remove = useAction(deleteMedia, {
    onSuccess: () => {
      onClose();
      onChanged();
    },
  });

  return (
    <>
      <DialogHeader>
        <DialogTitle className="truncate pr-8">{media.name || "Foto"}</DialogTitle>
        <DialogDescription>
          {media.width && media.height ? `${media.width} × ${media.height} px · ` : ""}
          {formatBytes(media.size)} · enviada em {new Date(media.createdAt).toLocaleDateString("pt-BR")}
        </DialogDescription>
      </DialogHeader>

      <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_16rem]">
        <div className="flex items-center justify-center overflow-hidden rounded-md border bg-muted">
          <MediaImage src={media.url} alt={media.alt} loading="eager" className="max-h-[50dvh] w-auto object-contain" />
        </div>

        <div className="flex flex-col gap-5">
          <Field>
            <FieldLabel htmlFor="descricao-foto">Descrição da foto</FieldLabel>
            <Textarea
              id="descricao-foto"
              value={alt}
              onChange={(event) => setAlt(event.target.value)}
              maxLength={300}
              rows={3}
              placeholder="Ex.: Cliente sorrindo após o corte de cabelo"
            />
            <FieldDescription>Ajuda pessoas com deficiência visual e o Google a entender a foto.</FieldDescription>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="self-start"
              disabled={saveAlt.pending || alt.trim() === media.alt}
              onClick={() => void saveAlt.run({ id: media.id, alt })}
            >
              {saveAlt.pending ? <Spinner /> : <Save />}
              Salvar descrição
            </Button>
          </Field>

          <div className="flex flex-col gap-2 text-sm">
            <p className="font-medium">Onde está sendo usada</p>
            {places.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {places.map((place) => (
                  <Badge key={place} variant="secondary">
                    {place}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground">Ainda não está em uso no site.</p>
            )}
          </div>
        </div>
      </div>

      <DialogFooter className="flex-wrap gap-2 sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {canCrop(media) ? (
            <Button type="button" variant="outline" onClick={() => onCrop(media)}>
              <Crop />
              Recortar
            </Button>
          ) : null}
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              void navigator.clipboard.writeText(media.url).then(
                () => toast.success("Link da foto copiado."),
                () => toast.error("Não foi possível copiar o link."),
              );
            }}
          >
            <Copy />
            Copiar link
          </Button>
          <Button asChild variant="ghost">
            <a href={media.url} target="_blank" rel="noopener noreferrer">
              <ExternalLink />
              Abrir
            </a>
          </Button>
        </div>
        <ConfirmDialog
          trigger={
            <Button type="button" variant="destructive" disabled={remove.pending}>
              {remove.pending ? <Spinner /> : <Trash2 />}
              Excluir
            </Button>
          }
          destructive
          title="Excluir esta foto?"
          description={
            places.length > 0
              ? `Atenção: esta foto está em uso em ${places.join(", ")}. Esses lugares ficarão sem foto.`
              : "A foto será apagada da biblioteca."
          }
          confirmLabel="Excluir foto"
          onConfirm={() => remove.run([media.id])}
        />
      </DialogFooter>
    </>
  );
}
