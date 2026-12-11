// lib/data/site.ts
/**
 * Consultas do SITE PÚBLICO que servem para todas as páginas:
 * configurações, tema, menus, horários e fotos.
 *
 * - Usam o cliente público com cache (lib/supabase/public.ts).
 * - cache() do React evita repetir a mesma consulta numa mesma página.
 * - Se o Supabase não estiver configurado ou der erro, devolvem os
 *   valores padrão: o site nunca quebra.
 */
import "server-only";

import { cache } from "react";

import { toMediaItem, type MediaMap } from "@/lib/media";
import { normalizeSettings, DEFAULT_SETTINGS, type SiteSettings } from "@/lib/settings";
import { createPublicClient } from "@/lib/supabase/public";
import { DEFAULT_PRESETS, DEFAULT_THEME } from "@/lib/theme/defaults";
import { normalizePreset, normalizeTheme } from "@/lib/theme/normalize";
import type { SiteTheme, ThemePreset } from "@/lib/theme/types";
import type { BusinessHourRow } from "@/lib/hours";

export type MenuLink = {
  id: string;
  label: string;
  href: string;
  openInNewTab: boolean;
};

function logError(context: string, message: string) {
  console.error(`[site] Erro ao carregar ${context}: ${message}`);
}

export const getSettings = cache(async (): Promise<SiteSettings> => {
  const supabase = createPublicClient();
  if (!supabase) return DEFAULT_SETTINGS;

  const { data, error } = await supabase
    .from("settings")
    .select("*")
    .limit(1)
    .maybeSingle();

  if (error) {
    logError("configurações", error.message);
    return DEFAULT_SETTINGS;
  }
  return normalizeSettings(data);
});

export const getTheme = cache(async (): Promise<SiteTheme> => {
  const supabase = createPublicClient();
  if (!supabase) return DEFAULT_THEME;

  const { data, error } = await supabase
    .from("theme")
    .select("*")
    .limit(1)
    .maybeSingle();

  if (error) {
    logError("tema", error.message);
    return DEFAULT_THEME;
  }
  return normalizeTheme(data);
});

export const getThemePresets = cache(async (): Promise<ThemePreset[]> => {
  const supabase = createPublicClient();
  if (!supabase) return DEFAULT_PRESETS;

  const { data, error } = await supabase
    .from("theme_presets")
    .select("*")
    .order("position");

  if (error) {
    logError("temas prontos", error.message);
    return DEFAULT_PRESETS;
  }
  return data.length ? data.map(normalizePreset) : DEFAULT_PRESETS;
});

export const getMenu = cache(
  async (location: "header" | "footer"): Promise<MenuLink[]> => {
    const supabase = createPublicClient();
    if (!supabase) return [];

    const { data, error } = await supabase
      .from("menu_items")
      .select("id, label, href, open_in_new_tab")
      .eq("location", location)
      .eq("is_active", true)
      .order("position");

    if (error) {
      logError("menu", error.message);
      return [];
    }
    return data.map((item) => ({
      id: item.id,
      label: item.label,
      href: item.href,
      openInNewTab: item.open_in_new_tab,
    }));
  },
);

/** Horário geral da empresa (sem os horários próprios de profissionais). */
export const getBusinessHours = cache(async (): Promise<BusinessHourRow[]> => {
  const supabase = createPublicClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("business_hours")
    .select("weekday, open_time, close_time, break_start, break_end, is_closed")
    .is("professional_id", null)
    .order("weekday");

  if (error) {
    logError("horários", error.message);
    return [];
  }
  return data;
});

const getMediaByKey = cache(async (key: string): Promise<MediaMap> => {
  const ids = key.split(",").filter(Boolean);
  const supabase = createPublicClient();
  if (!supabase || ids.length === 0) return {};

  const { data, error } = await supabase
    .from("media")
    .select("id, path, url, alt, name, width, height")
    .in("id", ids);

  if (error) {
    logError("fotos", error.message);
    return {};
  }
  return Object.fromEntries(data.map((row) => [row.id, toMediaItem(row)]));
});

/** Busca várias fotos de uma vez. Ids vazios ou repetidos são ignorados. */
export function getMediaMap(
  ids: (string | null | undefined)[],
): Promise<MediaMap> {
  const unique = Array.from(
    new Set(ids.filter((id): id is string => typeof id === "string" && id.length > 0)),
  ).sort();
  return getMediaByKey(unique.join(","));
}
