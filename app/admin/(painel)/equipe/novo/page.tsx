// app/admin/(painel)/equipe/novo/page.tsx
/** Novo profissional. */
import type { Metadata } from "next";

import { AdminPageHeader } from "@/components/admin/page-header";
import { ProfessionalForm } from "@/components/admin/team/professional-form";
import { getAdminSettings } from "@/lib/admin/data";
import { requireAdminPage } from "@/lib/admin/session";
import { loadTeamFormData } from "@/lib/admin/team-form";
import { toWeekForm } from "@/lib/hours-form";
import { hasServices } from "@/lib/settings";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Novo profissional" };

export default async function NewProfessionalPage() {
  await requireAdminPage();
  const supabase = await createClient();
  const [{ services, generalHours }, settings] = await Promise.all([loadTeamFormData(supabase), getAdminSettings()]);

  return (
    <>
      <AdminPageHeader
        title="Novo profissional"
        description="Preencha os dados e clique em Cadastrar."
        backHref="/admin/equipe"
        backLabel="Equipe"
      />
      <ProfessionalForm
        initial={{
          id: null,
          name: "",
          role: "",
          bio: "",
          photoId: null,
          isActive: true,
          serviceIds: [],
          customHours: false,
          hours: toWeekForm(generalHours),
        }}
        initialPhoto={null}
        services={services}
        hasServices={hasServices(settings)}
      />
    </>
  );
}
