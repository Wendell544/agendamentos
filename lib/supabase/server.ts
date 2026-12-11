// lib/supabase/server.ts
/**
 * Cliente do Supabase para o SERVIDOR com a sessão de quem está logado
 * (painel /admin). Lê e grava os cookies de login.
 * Usa a chave pública: as permissões vêm do usuário logado + RLS.
 */
import "server-only";

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

import { getPublicEnv } from "@/lib/env";
import type { Database } from "@/types/database";

export async function createClient() {
  const env = getPublicEnv();
  if (!env) {
    throw new Error(
      "O Supabase ainda não está configurado. Preencha as variáveis de ambiente (veja o README).",
    );
  }

  const cookieStore = await cookies();

  return createServerClient<Database>(env.supabaseUrl, env.supabaseAnonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // Chamado dentro de um Server Component (que não pode gravar
          // cookies). Tudo bem: o proxy.ts renova a sessão a cada acesso.
        }
      },
    },
  });
}
