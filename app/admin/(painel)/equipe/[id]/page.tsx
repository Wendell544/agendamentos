// app/admin/(painel)/equipe/[id]/page.tsx
/** Editar um profissional. */
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { AdminPageHeader } from "@/components/admin/page-header";
import { ProfessionalForm } from "@/components/admin/team/professional-form";
import { getAdminSettings } from "@/lib/admin/data";
import { requireAdminPage } from "@/lib/admin/session";
import { loadTeamFormData } from "@/lib/admin/team-form";
import type { BusinessHourRow } from "@/lib/hours";
import { toWeekForm } from "@/lib/hours-form";
import { toMediaItem } from "@/lib/media";
import { hasServices } from "@/lib/settings";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Editar profissional" };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function EditProfessionalPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();

  await requireAdminPage();
  const supabase = await createClient();

  const [{ data: pro }, { data: links }, { data: ownHours }, formData, settings] = await Promise.all([
    supabase
      .from("professionals")
      .select("id, name, role, bio, photo_id, is_active, updated_at, photo:media(id, path, url, alt, name, width, height)")
      .eq("id", id)
      .maybeSingle(),
    supabase.from("professional_items").select("item_id").eq("professional_id", id),
    supabase
      .from("business_hours")
      .select("weekday, open_time, close_time, break_start, break_end, is_closed, updated_at")
      .eq("professional_id", id),
    loadTeamFormData(supabase),
    getAdminSettings(),
  ]);
  if (!pro) notFound();

  const customHours = (ownHours ?? []).length > 0;
  // Dias sem linha própria seguem o horário geral.
  const hourRows: BusinessHourRow[] = customHours
    ? [
        ...(ownHours ?? []),
        ...formData.generalHours.filter((general) => !(ownHours ?? []).some((own) => own.weekday === general.weekday)),
      ]
    : formData.generalHours;
  const version = [pro.updated_at, ...(ownHours ?? []).map((row) => row.updated_at), (links ?? []).length].join("|");

  return (
    <>
      <AdminPageHeader title={pro.name} description="Dados, serviços e horário." backHref="/admin/equipe" backLabel="Equipe" />
      <ProfessionalForm
        key={version}
        initial={{
          id: pro.id,
          name: pro.name,
          role: pro.role,
          bio: pro.bio,
          photoId: pro.photo_id,
          isActive: pro.is_active,
          serviceIds: (links ?? []).map((link) => link.item_id),
          customHours,
          hours: toWeekForm(hourRows),
        }}
        initialPhoto={pro.photo ? toMediaItem(pro.photo) : null}
        services={formData.services}
        hasServices={hasServices(settings)}
      />
    </>
  );
}
