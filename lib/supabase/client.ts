// lib/supabase/client.ts
/**
 * Cliente do Supabase para o NAVEGADOR (componentes com "use client").
 * Usa somente a chave pública (anon). Tudo o que ele pode fazer é
 * controlado pelas regras de segurança (RLS) do banco.
 */
import { createBrowserClient } from "@supabase/ssr";

import type { Database } from "@/types/database";

export function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error(
      "O Supabase ainda não está configurado. Preencha o arquivo .env.local (veja o README).",
    );
  }

  // No navegador o @supabase/ssr reaproveita sempre o mesmo cliente.
  return createBrowserClient<Database>(url, anonKey);
}
