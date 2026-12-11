// lib/admin/data.ts
/**
 * Leituras do PAINEL. Diferente do site, aqui não há cache: o dono
 * sempre vê os dados mais recentes (inclusive itens desativados).
 */
import "server-only";

import { cache } from "react";

import { normalizeSettings, type SiteSettings } from "@/lib/settings";
import { createClient } from "@/lib/supabase/server";
import { normalizeTheme } from "@/lib/theme/normalize";
import type { SiteTheme } from "@/lib/theme/types";

export const getAdminSettings = cache(async (): Promise<SiteSettings> => {
  const supabase = await createClient();
  const { data } = await supabase.from("settings").select("*").limit(1).maybeSingle();
  return normalizeSettings(data);
});

export const getAdminTheme = cache(async (): Promise<SiteTheme> => {
  const supabase = await createClient();
  const { data } = await supabase.from("theme").select("*").limit(1).maybeSingle();
  return normalizeTheme(data);
});
