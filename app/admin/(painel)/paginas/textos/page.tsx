// app/admin/(painel)/paginas/textos/page.tsx
/** TEXTOS DAS PÁGINAS: títulos e mensagens do catálogo, agendamento, 404... */
import type { Metadata } from "next";

import { AdminPageHeader } from "@/components/admin/page-header";
import { PageTextsForm } from "@/components/admin/pages/page-texts-form";
import { PagesTabs } from "@/components/admin/pages/pages-tabs";
import { getAdminSettings } from "@/lib/admin/data";
import { requireAdminPage } from "@/lib/admin/session";
import { hasProducts, hasServices } from "@/lib/settings";

export const metadata: Metadata = { title: "Textos das páginas" };

export default async function PageTextsPage() {
  const [, settings] = await Promise.all([requireAdminPage(), getAdminSettings()]);

  return (
    <>
      <AdminPageHeader
        title="Páginas e seções"
        description="Títulos e mensagens das outras páginas do site. Deixe um campo vazio para não mostrar aquele texto."
      />
      <PagesTabs current="/admin/paginas/textos" />
      <PageTextsForm
        key={JSON.stringify(settings.page_texts)}
        defaultValues={settings.page_texts}
        hasServices={hasServices(settings)}
        hasProducts={hasProducts(settings)}
      />
    </>
  );
}
