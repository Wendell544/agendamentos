// lib/supabase/public.ts
/**
 * Cliente do Supabase para o SITE PÚBLICO (Server Components).
 *
 * - Não usa cookies nem login: é sempre o "visitante" (chave pública + RLS).
 * - As respostas ficam em cache com a etiqueta SITE_CACHE_TAG. Quando o dono
 *   salva algo no painel, chamamos updateTag(SITE_CACHE_TAG) e o site
 *   inteiro se atualiza na hora.
 * - Por segurança, o cache também expira sozinho a cada hora (caso algo
 *   seja alterado direto no Supabase).
 */
import "server-only";

import { createClient } from "@supabase/supabase-js";

import { getPublicEnv } from "@/lib/env";
import type { Database } from "@/types/database";

export const SITE_CACHE_TAG = "site";

const ONE_HOUR = 60 * 60;

export function createPublicClient() {
  const env = getPublicEnv();
  if (!env) return null;

  return createClient<Database>(env.supabaseUrl, env.supabaseAnonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
    global: {
      fetch: (input, init) =>
        fetch(input, {
          ...init,
          cache: "force-cache",
          next: { revalidate: ONE_HOUR, tags: [SITE_CACHE_TAG] },
        }),
    },
  });
}
