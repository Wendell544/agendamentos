// components/admin/media/media-uploader.tsx
"use client";

/** Área para enviar fotos: arrastar e soltar ou escolher no aparelho. */
import { CircleAlert, CircleCheck, ImagePlus, Upload } from "lucide-react";
import { useId, useRef, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { ACCEPTED_IMAGE_TYPES, type MediaRecord } from "@/lib/media";
import { UploadError, uploadImage } from "@/lib/media-upload";
import { cn } from "@/lib/utils";

type QueueItem = {
  key: string;
  name: string;
  status: "enviando" | "ok" | "erro";
  error?: string;
};

type MediaUploaderProps = {
  multiple?: boolean;
  compact?: boolean;
  onUploaded: (records: MediaRecord[]) => void;
  className?: string;
};

export function MediaUploader({ multiple = true, compact = false, onUploaded, className }: MediaUploaderProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const busy = queue.some((item) => item.status === "enviando");

  function updateItem(key: string, patch: Partial<QueueItem>) {
    setQueue((items) => items.map((item) => (item.key === key ? { ...item, ...patch } : item)));
  }

  async function handleFiles(fileList: FileList | File[]) {
    const files = Array.from(fileList).slice(0, multiple ? 30 : 1);
    if (files.length === 0) return;

    const entries = files.map((file, index) => ({
      file,
      item: { key: `${Date.now()}-${index}-${file.name}`, name: file.name, status: "enviando" as const },
    }));
    setQueue((items) => [...items.filter((item) => item.status === "enviando"), ...entries.map((entry) => entry.item)]);

    const uploaded: MediaRecord[] = [];
    // Uma de cada vez: mais leve para o celular.
    for (const { file, item } of entries) {
      try {
        const record = await uploadImage(file);
        uploaded.push(record);
        updateItem(item.key, { status: "ok" });
      } catch (error) {
        const message =
          error instanceof UploadError ? error.message : "Não foi possível enviar esta foto. Tente de novo.";
        updateItem(item.key, { status: "erro", error: message });
      }
    }

    if (uploaded.length > 0) {
      onUploaded(uploaded);
      toast.success(uploaded.length === 1 ? "Foto enviada!" : `${uploaded.length} fotos enviadas!`);
      setQueue((items) => items.filter((item) => item.status !== "ok"));
    }
  }

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <div
        onDragOver={(event) => {
          event.preventDefault();
          if (!dragging) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          if (!busy) void handleFiles(event.dataTransfer.files);
        }}
        className={cn(
          "flex flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed bg-background text-center transition-colors",
          compact ? "px-4 py-4 sm:flex-row sm:text-left" : "px-6 py-10",
          dragging && "border-primary bg-primary/5",
        )}
      >
        {compact ? (
          <ImagePlus className="size-6 shrink-0 text-muted-foreground" aria-hidden="true" />
        ) : (
          <span className="flex size-12 items-center justify-center rounded-full bg-muted">
            <Upload className="size-5 text-muted-foreground" aria-hidden="true" />
          </span>
        )}
        <div className={cn("text-sm", compact && "sm:flex-1")}>
          <p className="font-medium">
            {multiple ? "Arraste as fotos para cá" : "Arraste a foto para cá"}
            <span className="font-normal text-muted-foreground"> ou escolha no aparelho</span>
          </p>
          <p className="text-muted-foreground">
            JPG, PNG, WebP, GIF ou SVG. As fotos são otimizadas automaticamente.
          </p>
        </div>
        <Button type="button" variant="outline" disabled={busy} onClick={() => inputRef.current?.click()}>
          {busy ? <Spinner /> : <ImagePlus />}
          {busy ? "Enviando..." : multiple ? "Escolher fotos" : "Escolher foto"}
        </Button>
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept={ACCEPTED_IMAGE_TYPES.join(",")}
          multiple={multiple}
          className="sr-only"
          tabIndex={-1}
          aria-label="Escolher fotos"
          onChange={(event) => {
            const files = event.target.files;
            if (files) void handleFiles(files);
            event.target.value = "";
          }}
        />
      </div>

      {queue.length > 0 ? (
        <ul className="flex flex-col gap-1.5 text-sm" aria-live="polite">
          {queue.map((item) => (
            <li key={item.key} className="flex items-start gap-2">
              {item.status === "enviando" ? <Spinner className="mt-0.5" /> : null}
              {item.status === "ok" ? <CircleCheck className="mt-0.5 size-4 text-success" aria-hidden="true" /> : null}
              {item.status === "erro" ? <CircleAlert className="mt-0.5 size-4 text-destructive" aria-hidden="true" /> : null}
              <span className="min-w-0 flex-1">
                <span className="block truncate">{item.name}</span>
                {item.error ? <span className="block text-destructive">{item.error}</span> : null}
              </span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
