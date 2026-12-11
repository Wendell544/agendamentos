// lib/sections/fallback.ts
/**
 * Página inicial PADRÃO, usada só quando o banco ainda não tem nenhuma
 * seção (ex.: Supabase não configurado). Monta as seções com o conteúdo
 * padrão do registro.
 */
import "server-only";

import { SECTION_REGISTRY, type SectionType } from "./registry";
import type { SectionRecord } from "./types";

const DEFAULT_HOME: SectionType[] = [
  "hero",
  "featured",
  "testimonials",
  "faq",
  "location",
  "contact",
];

export function fallbackHomeSections(): SectionRecord[] {
  return DEFAULT_HOME.map((type, position) => ({
    id: `padrao-${type}`,
    type,
    position,
    is_active: true,
    content: SECTION_REGISTRY[type].defaultContent,
    style: SECTION_REGISTRY[type].defaultStyle,
  }));
}
