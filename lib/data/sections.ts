// lib/data/sections.ts
/** Seções ativas de uma página (por enquanto, a página inicial "home"). */
import "server-only";

import { cache } from "react";

import { normalizeStyle } from "@/lib/sections/content";
import type { SectionContent, SectionRecord } from "@/lib/sections/types";
import { createPublicClient } from "@/lib/supabase/public";

export const getPageSections = cache(
  async (page: string): Promise<SectionRecord[]> => {
    const supabase = createPublicClient();
    if (!supabase) return [];

    const { data, error } = await supabase
      .from("sections")
      .select("id, type, position, is_active, content, style")
      .eq("page", page)
      .eq("is_active", true)
      .order("position");

    if (error) {
      console.error("[site] Erro ao carregar seções:", error.message);
      return [];
    }
    return data.map((section) => ({
      id: section.id,
      type: section.type,
      position: section.position,
      is_active: section.is_active,
      content:
        section.content && typeof section.content === "object" && !Array.isArray(section.content)
          ? (section.content as SectionContent)
          : {},
      style: normalizeStyle(section.style),
    }));
  },
);
