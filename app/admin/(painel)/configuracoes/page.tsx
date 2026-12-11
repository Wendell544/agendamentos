// app/admin/(painel)/configuracoes/page.tsx
/** CONFIGURAÇÕES: dados da empresa, contato, redes sociais, fuso e SEO. */
import type { Metadata } from "next";

import { AdminPageHeader } from "@/components/admin/page-header";
import { SettingsForm } from "@/components/admin/settings/settings-form";
import { getAdminSettings } from "@/lib/admin/data";
import { requireAdminPage } from "@/lib/admin/session";
import type { SettingsValues } from "@/lib/validations/settings";

export const metadata: Metadata = { title: "Configurações" };

export default async function SettingsPage() {
  const [session, settings] = await Promise.all([requireAdminPage(), getAdminSettings()]);

  const defaultValues: SettingsValues = {
    business_name: settings.business_name,
    business_type: settings.business_type,
    tagline: settings.tagline,
    description: settings.description,
    whatsapp: settings.whatsapp,
    phone: settings.phone,
    email: settings.email,
    address_line: settings.address_line,
    city: settings.city,
    state: settings.state,
    postal_code: settings.postal_code,
    map_url: settings.map_url,
    social: settings.social,
    show_whatsapp_button: settings.show_whatsapp_button,
    whatsapp_message: settings.whatsapp_message,
    timezone: settings.timezone,
    booking_enabled: settings.booking_enabled,
    use_professionals: settings.use_professionals,
    seo_title: settings.seo_title,
    seo_description: settings.seo_description,
  };

  return (
    <>
      <AdminPageHeader
        title="Configurações"
        description="Dados da sua empresa. Tudo o que você salvar aqui aparece no site na hora."
      />
      <SettingsForm defaultValues={defaultValues} isOwner={session.role === "owner"} />
    </>
  );
}
