// app/admin/(painel)/paginas/rodape/page.tsx
/** RODAPÉ: apresentação, colunas e direitos autorais. */
import type { Metadata } from "next";

import { AdminPageHeader } from "@/components/admin/page-header";
import { FooterForm } from "@/components/admin/pages/footer-form";
import { PagesTabs } from "@/components/admin/pages/pages-tabs";
import { getAdminSettings } from "@/lib/admin/data";
import { requireAdminPage } from "@/lib/admin/session";

export const metadata: Metadata = { title: "Rodapé" };

export default async function FooterPage() {
  const [, settings] = await Promise.all([requireAdminPage(), getAdminSettings()]);

  return (
    <>
      <AdminPageHeader
        title="Páginas e seções"
        description="O rodapé aparece no fim de todas as páginas do site."
      />
      <PagesTabs current="/admin/paginas/rodape" />
      <FooterForm
        key={JSON.stringify(settings.footer)}
        defaultValues={settings.footer}
        businessName={settings.business_name}
      />
    </>
  );
}
