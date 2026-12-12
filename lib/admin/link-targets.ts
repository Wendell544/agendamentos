// lib/admin/link-targets.ts
/**
 * Destinos sugeridos ao editar links no painel: páginas do site e as
 * seções da página inicial que têm âncora (ex.: /#contato).
 */
import "server-only";

import { LINK_SUGGESTIONS, type LinkTarget } from "@/lib/links";
import { normalizeStyle } from "@/lib/sections/content";
import { getSectionDefinition } from "@/lib/sections/registry";
import { hasServices, type SiteSettings } from "@/lib/settings";

import type { ServerSupabase } from "./session";

export type SectionAnchor = {
  id: string;
  anchor: string;
  label: string;
  isActive: boolean;
};

/** Seções da página inicial que têm âncora. */
export async function loadSectionAnchors(supabase: ServerSupabase): Promise<SectionAnchor[]> {
  const { data } = await supabase
    .from("sections")
    .select("id, type, is_active, content, style")
    .eq("page", "home")
    .order("position");

  return (data ?? [])
    .map((row) => {
      const typeLabel = getSectionDefinition(row.type)?.label ?? row.type;
      const content = row.content && typeof row.content === "object" && !Array.isArray(row.content) ? row.content : {};
      const title = typeof content.title === "string" ? content.title.trim() : "";
      return {
        id: row.id,
        anchor: normalizeStyle(row.style).anchor,
        label: title && title !== typeLabel ? `${typeLabel}: ${title}` : typeLabel,
        isActive: row.is_active,
      };
    })
    .filter((section) => section.anchor);
}

/** Lista de destinos prontos (sem a seção que está sendo editada). */
export function buildLinkTargets(
  settings: Pick<SiteSettings, "business_type">,
  anchors: SectionAnchor[],
  excludeSectionId?: string,
): LinkTarget[] {
  const bookingPages = ["/agendar", "/meu-agendamento"];
  const pages: LinkTarget[] = LINK_SUGGESTIONS.filter(
    (suggestion) => hasServices(settings) || !bookingPages.includes(suggestion.href),
  ).map((suggestion) => ({ ...suggestion, group: "page" }));

  const sections: LinkTarget[] = anchors
    .filter((section) => section.isActive && section.id !== excludeSectionId)
    .map((section) => ({ label: section.label, href: `/#${section.anchor}`, group: "section" }));

  return [...pages, ...sections];
}
