// lib/theme/normalize.ts
/**
 * Converte as linhas do banco (theme / theme_presets) para o formato usado
 * no código, completando o que estiver faltando com os valores padrão.
 */
import type { Json, Tables } from "@/types/database";

import { normalizeHex } from "./colors";
import { DEFAULT_THEME } from "./defaults";
import { findFont } from "./font-list";
import {
  THEME_COLOR_KEYS,
  type SiteTheme,
  type ThemeColors,
  type ThemePreset,
} from "./types";

export function normalizeColors(
  value: Json | undefined,
  fallback: ThemeColors = DEFAULT_THEME.colors,
): ThemeColors {
  const source =
    value && typeof value === "object" && !Array.isArray(value) ? value : {};
  const colors = { ...fallback };
  for (const key of THEME_COLOR_KEYS) {
    const color = normalizeHex(source[key]);
    if (color) colors[key] = color;
  }
  return colors;
}

function fontOrDefault(key: string | null | undefined, fallback: string) {
  return findFont(key) ? (key as string) : fallback;
}

export function normalizeTheme(row: Tables<"theme"> | null): SiteTheme {
  if (!row) return DEFAULT_THEME;
  return {
    preset: row.preset,
    colors: normalizeColors(row.colors),
    fontHeading: fontOrDefault(row.font_heading, DEFAULT_THEME.fontHeading),
    fontBody: fontOrDefault(row.font_body, DEFAULT_THEME.fontBody),
    radius: row.radius,
    buttonStyle: row.button_style,
    mode: row.mode,
    logoLightId: row.logo_light_id,
    logoDarkId: row.logo_dark_id,
    faviconId: row.favicon_id,
  };
}

export function normalizePreset(row: Tables<"theme_presets">): ThemePreset {
  return {
    key: row.key,
    name: row.name,
    description: row.description,
    colors: normalizeColors(row.colors),
    fontHeading: fontOrDefault(row.font_heading, DEFAULT_THEME.fontHeading),
    fontBody: fontOrDefault(row.font_body, DEFAULT_THEME.fontBody),
    radius: row.radius,
    buttonStyle: row.button_style,
    mode: row.mode,
  };
}
