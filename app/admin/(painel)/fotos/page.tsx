// app/admin/(painel)/fotos/page.tsx
/** FOTOS: biblioteca com todas as imagens do site. */
import type { Metadata } from "next";

import { MediaLibrary } from "@/components/admin/media/media-library";
import { AdminPageHeader } from "@/components/admin/page-header";
import { requireAdminPage } from "@/lib/admin/session";
import { MEDIA_RECORD_COLUMNS, toMediaRecord } from "@/lib/media";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Fotos" };

export default async function PhotosPage() {
  await requireAdminPage();
  const supabase = await createClient();

  const [mediaResult, usageResult] = await Promise.all([
    supabase.from("media").select(MEDIA_RECORD_COLUMNS).order("created_at", { ascending: false }),
    supabase.rpc("get_media_usage"),
  ]);

  const items = (mediaResult.data ?? []).map(toMediaRecord);
  const usage = Object.fromEntries((usageResult.data ?? []).map((row) => [row.media_id, row.places ?? []]));

  return (
    <>
      <AdminPageHeader
        title="Fotos"
        description="Todas as fotos do site ficam aqui. Envie uma vez e use em qualquer lugar: catálogo, equipe, seções e logo."
      />
      <MediaLibrary items={items} usage={usage} />
    </>
  );
}
