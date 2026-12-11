// lib/admin/revalidate.ts
/**
 * Chamado depois de cada alteração salva no painel: limpa o cache do site
 * para a mudança aparecer na hora para os visitantes.
 * Só pode ser usado dentro de Server Actions.
 */
import "server-only";

import { revalidatePath, updateTag } from "next/cache";

import { SITE_CACHE_TAG } from "@/lib/supabase/public";

export function revalidateSite() {
  updateTag(SITE_CACHE_TAG);
  revalidatePath("/", "layout");
}
