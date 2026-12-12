// app/admin/(painel)/paginas/page.tsx
/** PÁGINAS E SEÇÕES: monta a página inicial com blocos (seções). */
import { CircleHelp } from "lucide-react";
import type { Metadata } from "next";

import { AdminPageHeader } from "@/components/admin/page-header";
import { PagesTabs } from "@/components/admin/pages/pages-tabs";
import { SectionsManager, type SectionRow } from "@/components/admin/pages/sections-manager";
import { requireAdminPage } from "@/lib/admin/session";
import { normalizeStyle } from "@/lib/sections/content";
import { getSectionDefinition, getSectionTypes } from "@/lib/sections/registry";
import type { SectionContent } from "@/lib/sections/types";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Páginas e seções" };

/** Primeiro texto útil da seção, para reconhecer na lista. */
function summarize(content: SectionContent, fieldNames: string[]): string {
  const names = ["title", ...fieldNames.filter((name) => name !== "title"), "eyebrow"];
  for (const name of names) {
    const value = content[name];
    if (typeof value === "string" && value.trim()) {
      const text = value.replace(/\s+/g, " ").trim();
      return text.length > 120 ? `${text.slice(0, 117)}...` : text;
    }
  }
  return "";
}

export default async function PagesPage() {
  await requireAdminPage();
  const supabase = await createClient();

  const { data } = await supabase
    .from("sections")
    .select("id, type, is_active, content, style")
    .eq("page", "home")
    .order("position");

  const types = getSectionTypes();
  const rows: SectionRow[] = (data ?? []).map((section) => {
    const definition = getSectionDefinition(section.type);
    const content =
      section.content && typeof section.content === "object" && !Array.isArray(section.content)
        ? (section.content as SectionContent)
        : {};
    const typeInfo = types.find((option) => option.type === section.type);
    const textFields = (definition?.fields ?? [])
      .filter((field) => field.type === "text" || field.type === "textarea")
      .map((field) => field.name);
    return {
      id: section.id,
      type: section.type,
      label: definition?.label ?? `Seção “${section.type}”`,
      summary: summarize(content, textFields),
      isActive: section.is_active,
      known: Boolean(definition),
      anchor: normalizeStyle(section.style).anchor,
      icon: typeInfo?.icon ?? <CircleHelp className="size-5" aria-hidden="true" />,
    };
  });

  return (
    <>
      <AdminPageHeader
        title="Páginas e seções"
        description="Monte a página inicial com blocos. Arraste para mudar a ordem, use a chave para mostrar ou esconder e clique em Editar para mudar textos e fotos."
      />
      <PagesTabs current="/admin/paginas" />
      <SectionsManager
        initialRows={rows}
        types={types.map(({ type, label, description, icon }) => ({ type, label, description, icon }))}
      />
    </>
  );
}
