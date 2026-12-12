// app/admin/(painel)/reorder-actions.ts
"use server";

/** Salva a nova ordem de uma lista depois de arrastar e soltar. */
import { failure, success, type ActionResult } from "@/lib/admin/action";
import { friendlyDbError } from "@/lib/admin/errors";
import { revalidateSite } from "@/lib/admin/revalidate";
import { authorize } from "@/lib/admin/session";

const REORDERABLE = [
  "sections",
  "menu_items",
  "categories",
  "items",
  "item_images",
  "professionals",
  "testimonials",
  "faqs",
] as const;

export type ReorderableTable = (typeof REORDERABLE)[number];

export async function reorderRows(table: ReorderableTable, ids: string[]): Promise<ActionResult> {
  const auth = await authorize();
  if ("error" in auth) return failure(auth.error);

  if (!REORDERABLE.includes(table)) return failure("Lista inválida.");
  const validIds = ids.filter((id) => /^[0-9a-f-]{36}$/i.test(id));
  if (validIds.length !== ids.length || validIds.length === 0) return failure("Ordem inválida.");

  const { error } = await auth.supabase.rpc("reorder_rows", { p_table: table, p_ids: validIds });
  if (error) return failure(friendlyDbError(error, "Não foi possível salvar a nova ordem."));

  revalidateSite();
  return success("Nova ordem salva.");
}
