// lib/supabase/admin.ts
/**
 * Cliente do Supabase com a CHAVE SECRETA (service_role / secret key).
 *
 * ⚠️ Esta chave ignora todas as regras de segurança do banco.
 * - Só pode ser usada em código de SERVIDOR (Server Actions / Route Handlers).
 * - "server-only" faz o build falhar se alguém importar este arquivo
 *   num componente do navegador.
 * - A variável NÃO tem o prefixo NEXT_PUBLIC_, então nunca vai para o navegador.
 *
 * Usada apenas na tela "Usuários" (criar/convidar acessos ao painel).
 */
import "server-only";

import { createClient } from "@supabase/supabase-js";

import { getPublicEnv } from "@/lib/env";
import type { Database } from "@/types/database";

/** Retorna o cliente ou null se a chave secreta não foi configurada. */
export function createAdminClient() {
  const env = getPublicEnv();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!env || !serviceRoleKey) return null;

  return createClient<Database>(env.supabaseUrl, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
