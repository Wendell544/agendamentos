// lib/media-upload.ts
/**
 * Envio de fotos pelo painel (roda no NAVEGADOR).
 *
 * 1. Otimiza a foto no próprio aparelho: no máximo 1600 px, qualidade 80%,
 *    em WebP (ou JPEG/PNG se o navegador não gerar WebP).
 * 2. Envia direto para o Supabase Storage (o RLS só deixa admin enviar).
 * 3. Registra a foto na biblioteca (tabela "media").
 */
import imageCompression from "browser-image-compression";

import { createMediaRecord, replaceMediaFile } from "@/app/admin/(painel)/fotos/actions";
import { ACCEPTED_IMAGE_TYPES, MAX_UPLOAD_BYTES, MEDIA_BUCKET, type MediaRecord } from "@/lib/media";
import { createClient } from "@/lib/supabase/client";

type AcceptedType = (typeof ACCEPTED_IMAGE_TYPES)[number];

const MAX_ORIGINAL_BYTES = 30 * 1024 * 1024;
const COMPRESSIBLE: string[] = ["image/jpeg", "image/png", "image/webp"];
const EXTENSIONS: Record<AcceptedType, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/svg+xml": "svg",
};

/** Erro com mensagem pronta para mostrar ao usuário. */
export class UploadError extends Error {}

export function isAcceptedImage(file: Blob): boolean {
  return (ACCEPTED_IMAGE_TYPES as readonly string[]).includes(file.type);
}

function isAcceptedType(type: string): type is AcceptedType {
  return (ACCEPTED_IMAGE_TYPES as readonly string[]).includes(type);
}

function randomId(): string {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function readDimensions(blob: Blob): Promise<{ width: number | null; height: number | null }> {
  try {
    const bitmap = await createImageBitmap(blob);
    const size = { width: bitmap.width, height: bitmap.height };
    bitmap.close();
    return size;
  } catch {
    return { width: null, height: null };
  }
}

function compress(file: Blob, fileType: string): Promise<Blob> {
  return imageCompression(file as File, {
    maxWidthOrHeight: 1600,
    initialQuality: 0.8,
    maxSizeMB: 1.5,
    fileType,
    // Sem "web worker": não depende de baixar nada de outro site.
    useWebWorker: false,
  });
}

/** Deixa a foto leve para a internet. GIF e SVG são enviados como estão. */
export async function optimizeImage(file: Blob): Promise<{ blob: Blob; mimeType: AcceptedType }> {
  if (!isAcceptedImage(file)) {
    throw new UploadError("Formato não aceito. Envie fotos JPG, PNG, WebP, GIF ou SVG.");
  }
  if (file.size > MAX_ORIGINAL_BYTES) {
    throw new UploadError("Arquivo muito grande. O limite é 30 MB por foto.");
  }

  if (!COMPRESSIBLE.includes(file.type)) {
    if (file.size > MAX_UPLOAD_BYTES) throw new UploadError("GIF e SVG precisam ter até 5 MB.");
    return { blob: file, mimeType: file.type as AcceptedType };
  }

  let blob = await compress(file, "image/webp");
  if (blob.type !== "image/webp") {
    // Navegador sem WebP: JPEG para fotos, PNG para imagens com transparência.
    blob = await compress(file, file.type === "image/png" ? "image/png" : "image/jpeg");
  }
  const mimeType = isAcceptedType(blob.type) ? blob.type : "image/jpeg";
  return { blob, mimeType };
}

function storageErrorMessage(message: string): string {
  const text = message.toLowerCase();
  if (text.includes("row-level security") || text.includes("unauthorized") || text.includes("403")) {
    return "Sem permissão para enviar fotos. Entre novamente no painel.";
  }
  if (text.includes("size") || text.includes("too large")) return "Foto grande demais (máximo 5 MB).";
  if (text.includes("mime") || text.includes("type")) return "Formato de imagem não aceito.";
  if (text.includes("bucket")) return "O local das fotos (bucket \"media\") não foi criado. Rode o schema.sql de novo.";
  return "Não foi possível enviar a foto. Verifique a internet e tente de novo.";
}

function newPath(mimeType: AcceptedType): string {
  const now = new Date();
  const folder = `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, "0")}`;
  return `${folder}/${randomId()}.${EXTENSIONS[mimeType]}`;
}

/** Otimiza, envia e registra uma foto. Retorna a foto já na biblioteca. */
export async function uploadImage(file: Blob, options: { name?: string; alt?: string } = {}): Promise<MediaRecord> {
  const { blob, mimeType } = await optimizeImage(file);
  if (blob.size > MAX_UPLOAD_BYTES) {
    throw new UploadError("A foto ainda ficou maior que 5 MB. Tente uma foto menor.");
  }

  const { width, height } = await readDimensions(blob);
  const path = newPath(mimeType);
  const name = (options.name ?? (file instanceof File ? file.name : "foto")).slice(0, 200);

  const supabase = createClient();
  const { error } = await supabase.storage.from(MEDIA_BUCKET).upload(path, blob, {
    contentType: mimeType,
    cacheControl: "31536000",
    upsert: false,
  });
  if (error) throw new UploadError(storageErrorMessage(error.message));

  const result = await createMediaRecord({
    path,
    name,
    alt: options.alt ?? "",
    width,
    height,
    size: blob.size,
    mimeType,
  });

  if (!result.ok || !result.data) {
    await supabase.storage.from(MEDIA_BUCKET).remove([path]);
    throw new UploadError(result.ok ? "Não foi possível registrar a foto." : result.error);
  }
  return result.data;
}

/** Envia a versão recortada de uma foto e troca o arquivo, mantendo o mesmo id. */
export async function replaceImageFile(mediaId: string, blob: Blob): Promise<MediaRecord> {
  if (!isAcceptedType(blob.type)) throw new UploadError("Formato de imagem não aceito.");
  if (blob.size > MAX_UPLOAD_BYTES) throw new UploadError("A foto recortada ficou maior que 5 MB.");
  const mimeType = blob.type;
  const { width, height } = await readDimensions(blob);
  const path = newPath(mimeType);

  const supabase = createClient();
  const { error } = await supabase.storage.from(MEDIA_BUCKET).upload(path, blob, {
    contentType: mimeType,
    cacheControl: "31536000",
    upsert: false,
  });
  if (error) throw new UploadError(storageErrorMessage(error.message));

  const result = await replaceMediaFile({ id: mediaId, path, width, height, size: blob.size, mimeType });
  if (!result.ok || !result.data) {
    await supabase.storage.from(MEDIA_BUCKET).remove([path]);
    throw new UploadError(result.ok ? "Não foi possível salvar a foto recortada." : result.error);
  }
  return result.data;
}
