// app/admin/(painel)/paginas/secao/[id]/page.tsx
/** Editar UMA seção da página inicial (textos, fotos, botões e aparência). */
import { TriangleAlert } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { AdminPageHeader } from "@/components/admin/page-header";
import { SectionEditor } from "@/components/admin/sections/section-editor";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { getAdminSettings, getAdminTheme } from "@/lib/admin/data";
import { buildLinkTargets, loadSectionAnchors } from "@/lib/admin/link-targets";
import { requireAdminPage } from "@/lib/admin/session";
import { toMediaItem } from "@/lib/media";
import { collectMediaIds, normalizeContent, normalizeStyle } from "@/lib/sections/content";
import { getSectionDefinition } from "@/lib/sections/registry";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Editar seção" };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function EditSectionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();

  await requireAdminPage();
  const supabase = await createClient();

  const [{ data: section }, settings, theme, anchors] = await Promise.all([
    supabase.from("sections").select("id, type, is_active, content, style, updated_at").eq("id", id).maybeSingle(),
    getAdminSettings(),
    getAdminTheme(),
    loadSectionAnchors(supabase),
  ]);
  if (!section) notFound();

  const definition = getSectionDefinition(section.type);
  if (!definition) {
    return (
      <>
        <AdminPageHeader title="Seção desconhecida" backHref="/admin/paginas" backLabel="Páginas e seções" />
        <Alert variant="destructive">
          <TriangleAlert />
          <AlertTitle>Este tipo de seção (“{section.type}”) não existe mais no sistema</AlertTitle>
          <AlertDescription>
            Ela não aparece no site. Volte para Páginas e seções e exclua esta seção pelo menu “…”.
          </AlertDescription>
        </Alert>
      </>
    );
  }

  const content = normalizeContent(definition.fields, definition.defaultContent, section.content);
  const style = normalizeStyle(section.style, definition.defaultStyle);

  const mediaIds = [...new Set(collectMediaIds(definition.fields, content))];
  const { data: mediaRows } = mediaIds.length
    ? await supabase.from("media").select("id, path, url, alt, name, width, height").in("id", mediaIds)
    : { data: [] };
  const media = Object.fromEntries((mediaRows ?? []).map((row) => [row.id, toMediaItem(row)]));

  return (
    <>
      <AdminPageHeader
        title={definition.label}
        description="Mude os textos, fotos e botões e clique em Salvar. O site é atualizado na hora."
        backHref="/admin/paginas"
        backLabel="Páginas e seções"
      />
      <SectionEditor
        key={section.updated_at}
        id={section.id}
        label={definition.label}
        description={definition.description}
        fields={definition.fields}
        dataSources={definition.dataSources}
        initialContent={content}
        initialStyle={style}
        initialActive={section.is_active}
        initialMedia={media}
        targets={buildLinkTargets(settings, anchors, section.id)}
        usedAnchors={anchors.filter((item) => item.id !== section.id).map((item) => item.anchor)}
        colors={theme.colors}
      />
    </>
  );
}
