// app/admin/(painel)/fotos/actions.ts
"use server";

/**
 * Biblioteca de fotos.
 * O arquivo é enviado pelo navegador direto para o Storage (protegido pelo
 * RLS: só admin envia). Aqui registramos a foto no banco e cuidamos de
 * texto alternativo e exclusão.
 */
import { failure, fromZodError, success, type ActionResult } from "@/lib/admin/action";
import { friendlyDbError } from "@/lib/admin/errors";
import { revalidateSite } from "@/lib/admin/revalidate";
import { authorize } from "@/lib/admin/session";
import { MEDIA_BUCKET, MEDIA_RECORD_COLUMNS, mediaPublicUrl, toMediaRecord, type MediaRecord } from "@/lib/media";
import {
  mediaAltSchema,
  newMediaSchema,
  replaceMediaSchema,
  type MediaAltValues,
  type NewMediaValues,
  type ReplaceMediaValues,
} from "@/lib/validations/media";

export async function createMediaRecord(values: NewMediaValues): Promise<ActionResult<MediaRecord>> {
  const auth = await authorize();
  if ("error" in auth) return failure(auth.error);

  const parsed = newMediaSchema.safeParse(values);
  if (!parsed.success) return fromZodError(parsed.error);
  const media = parsed.data;

  const { data, error } = await auth.supabase
    .from("media")
    .insert({
      path: media.path,
      url: mediaPublicUrl(media.path),
      name: media.name,
      alt: media.alt,
      width: media.width,
      height: media.height,
      size: media.size,
      mime_type: media.mimeType,
    })
    .select(MEDIA_RECORD_COLUMNS)
    .single();

  if (error) return failure(friendlyDbError(error, "Não foi possível registrar a foto."));
  return success(undefined, toMediaRecord(data));
}

export async function updateMediaAlt(values: MediaAltValues): Promise<ActionResult> {
  const auth = await authorize();
  if ("error" in auth) return failure(auth.error);

  const parsed = mediaAltSchema.safeParse(values);
  if (!parsed.success) return fromZodError(parsed.error);

  const { error } = await auth.supabase
    .from("media")
    .update({ alt: parsed.data.alt })
    .eq("id", parsed.data.id);

  if (error) return failure(friendlyDbError(error));
  revalidateSite();
  return success("Descrição da foto salva.");
}

/** Exclui fotos (arquivo + registro). */
export async function deleteMedia(ids: string[]): Promise<ActionResult<{ deleted: number }>> {
  const auth = await authorize();
  if ("error" in auth) return failure(auth.error);

  const validIds = ids.filter((id) => /^[0-9a-f-]{36}$/i.test(id)).slice(0, 500);
  if (validIds.length === 0) return failure("Nenhuma foto selecionada.");

  const { supabase } = auth;
  const { data: rows, error: readError } = await supabase.from("media").select("id, path").in("id", validIds);
  if (readError) return failure(friendlyDbError(readError));
  if (!rows || rows.length === 0) return failure("As fotos já tinham sido excluídas.");

  const { error: storageError } = await supabase.storage.from(MEDIA_BUCKET).remove(rows.map((row) => row.path));
  if (storageError) {
    return failure("Não foi possível apagar os arquivos das fotos. Tente novamente.");
  }

  const { error } = await supabase.from("media").delete().in("id", rows.map((row) => row.id));
  if (error) return failure(friendlyDbError(error, "Não foi possível excluir as fotos."));

  revalidateSite();
  const deleted = rows.length;
  return success(deleted === 1 ? "Foto excluída." : `${deleted} fotos excluídas.`, { deleted });
}

/** Onde cada foto está sendo usada (para avisar antes de excluir). */
export async function getMediaUsage(): Promise<ActionResult<Record<string, string[]>>> {
  const auth = await authorize();
  if ("error" in auth) return failure(auth.error);

  const { data, error } = await auth.supabase.rpc("get_media_usage");
  if (error) return failure(friendlyDbError(error, "Não foi possível conferir o uso das fotos."));

  const usage: Record<string, string[]> = {};
  for (const row of data ?? []) usage[row.media_id] = row.places ?? [];
  return success(undefined, usage);
}

/** Exclui de uma vez todas as fotos que não estão em uso em lugar nenhum. */
export async function deleteUnusedMedia(): Promise<ActionResult<{ deleted: number }>> {
  const usage = await getMediaUsage();
  if (!usage.ok) return usage;

  const unused = Object.entries(usage.data ?? {})
    .filter(([, places]) => places.length === 0)
    .map(([id]) => id);

  if (unused.length === 0) return success("Nenhuma foto sem uso. Está tudo organizado!", { deleted: 0 });
  return deleteMedia(unused);
}

/**
 * Troca o arquivo de uma foto (usado ao recortar). O id continua o mesmo,
 * então a foto recortada aparece em todos os lugares onde já era usada.
 */
export async function replaceMediaFile(values: ReplaceMediaValues): Promise<ActionResult<MediaRecord>> {
  const auth = await authorize();
  if ("error" in auth) return failure(auth.error);

  const parsed = replaceMediaSchema.safeParse(values);
  if (!parsed.success) return fromZodError(parsed.error);
  const media = parsed.data;
  const { supabase } = auth;

  const { data: current, error: readError } = await supabase
    .from("media")
    .select("path")
    .eq("id", media.id)
    .maybeSingle();
  if (readError) return failure(friendlyDbError(readError));
  if (!current) return failure("Esta foto não existe mais na biblioteca.");

  const { data, error } = await supabase
    .from("media")
    .update({
      path: media.path,
      url: mediaPublicUrl(media.path),
      width: media.width,
      height: media.height,
      size: media.size,
      mime_type: media.mimeType,
    })
    .eq("id", media.id)
    .select(MEDIA_RECORD_COLUMNS)
    .single();
  if (error) return failure(friendlyDbError(error, "Não foi possível salvar a foto recortada."));

  // O arquivo antigo não é mais usado.
  if (current.path !== media.path) {
    await supabase.storage.from(MEDIA_BUCKET).remove([current.path]);
  }

  revalidateSite();
  return success("Foto recortada e salva!", toMediaRecord(data));
}
