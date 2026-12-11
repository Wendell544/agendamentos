// lib/env.ts
/**
 * Leitura das variáveis de ambiente PÚBLICAS (podem ir para o navegador).
 *
 * A chave secreta (SUPABASE_SERVICE_ROLE_KEY) NÃO é lida aqui: ela só
 * existe em lib/supabase/admin.ts, que é exclusivo do servidor.
 *
 * Importante: o Next.js só coloca no navegador as variáveis escritas por
 * extenso (process.env.NEXT_PUBLIC_...), por isso não usamos atalhos.
 */

export type PublicEnv = {
  supabaseUrl: string;
  supabaseAnonKey: string;
};

/** Endereço e chave pública do Supabase, ou null se ainda não configurados. */
export function getPublicEnv(): PublicEnv | null {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (!supabaseUrl || !supabaseAnonKey) return null;

  return {
    supabaseUrl: supabaseUrl.replace(/\/+$/, ""),
    supabaseAnonKey,
  };
}

/** true quando o .env.local (ou a Vercel) já tem os dados do Supabase. */
export function isSupabaseConfigured(): boolean {
  return getPublicEnv() !== null;
}

/**
 * Endereço público do site (usado no SEO, sitemap e links de e-mail).
 * Ordem: NEXT_PUBLIC_SITE_URL → domínio de produção da Vercel → localhost.
 */
export function getSiteUrl(): string {
  const fromEnv = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (fromEnv) return fromEnv.replace(/\/+$/, "");

  const vercelUrl =
    process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL;
  if (vercelUrl) return `https://${vercelUrl}`;

  return "http://localhost:3000";
}
