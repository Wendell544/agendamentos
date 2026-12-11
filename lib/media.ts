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
