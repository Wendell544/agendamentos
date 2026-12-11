// lib/media.ts
/** Fotos da biblioteca (tabela "media", arquivos no bucket "media"). */
import { getPublicEnv } from "./env";

export const MEDIA_BUCKET = "media";

export type MediaItem = {
  id: string;
  url: string;
  alt: string;
  name: string;
  width: number | null;
  height: number | null;
};

type MediaRow = {
  id: string;
  path: string;
  url: string;
  alt: string;
  name: string;
  width: number | null;
  height: number | null;
};

/** Endereço público de um arquivo do bucket "media". */
export function mediaPublicUrl(path: string): string {
  const env = getPublicEnv();
  if (!env) return "";
  const encoded = path.split("/").map(encodeURIComponent).join("/");
  return `${env.supabaseUrl}/storage/v1/object/public/${MEDIA_BUCKET}/${encoded}`;
}

export function toMediaItem(row: MediaRow): MediaItem {
  return {
    id: row.id,
    url: row.path ? mediaPublicUrl(row.path) || row.url : row.url,
    alt: row.alt,
    name: row.name,
    width: row.width,
    height: row.height,
  };
}

export type MediaMap = Record<string, MediaItem>;

/** Busca segura num mapa de fotos (aceita id vazio ou inexistente). */
export function pickMedia(
  map: MediaMap,
  id: string | null | undefined,
): MediaItem | null {
  if (!id) return null;
  return map[id] ?? null;
}

/* ------------------------------- Painel ------------------------------- */

/** Foto como aparece na biblioteca do painel. */
export type MediaRecord = MediaItem & {
  path: string;
  size: number | null;
  mimeType: string | null;
  createdAt: string;
};

/** Colunas lidas na biblioteca do painel. */
export const MEDIA_RECORD_COLUMNS = "id, path, url, name, alt, width, height, size, mime_type, created_at";

export function toMediaRecord(row: MediaRow & { size: number | null; mime_type: string | null; created_at: string }): MediaRecord {
  return {
    ...toMediaItem(row),
    path: row.path,
    size: row.size,
    mimeType: row.mime_type,
    createdAt: row.created_at,
  };
}

/** Tipos de imagem aceitos (os mesmos do bucket no schema.sql). */
export const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/svg+xml"] as const;

/** Tamanho máximo de cada arquivo no Storage (5 MB). */
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

/** "1,2 MB" / "350 KB" */
export function formatBytes(bytes: number | null | undefined): string {
  if (!bytes) return "—";
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1).replace(".", ",")} MB`;
}
