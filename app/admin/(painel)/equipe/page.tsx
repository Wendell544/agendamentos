// app/admin/(painel)/equipe/page.tsx
/** EQUIPE: profissionais que atendem. */
import { Info, Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { AdminPageHeader } from "@/components/admin/page-header";
import { TeamManager, type ProfessionalRow } from "@/components/admin/team/team-manager";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { getAdminSettings } from "@/lib/admin/data";
import { requireAdminPage } from "@/lib/admin/session";
import { toMediaItem } from "@/lib/media";
import { hasServices } from "@/lib/settings";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Equipe" };

export default async function TeamPage() {
  await requireAdminPage();
  const supabase = await createClient();

  const [{ data: professionals }, { data: links }, { data: hours }, settings] = await Promise.all([
    supabase
      .from("professionals")
      .select("id, name, role, is_active, photo:media(id, path, url, alt, name, width, height)")
      .order("position"),
    supabase.from("professional_items").select("professional_id"),
    supabase.from("business_hours").select("professional_id").not("professional_id", "is", null),
    getAdminSettings(),
  ]);

  const serviceCount = new Map<string, number>();
  for (const link of links ?? []) {
    serviceCount.set(link.professional_id, (serviceCount.get(link.professional_id) ?? 0) + 1);
  }
  const withHours = new Set((hours ?? []).map((row) => row.professional_id));

  const rows: ProfessionalRow[] = (professionals ?? []).map((pro) => ({
    id: pro.id,
    name: pro.name,
    role: pro.role,
    photo: pro.photo ? toMediaItem(pro.photo) : null,
    isActive: pro.is_active,
    serviceCount: serviceCount.get(pro.id) ?? 0,
    customHours: withHours.has(pro.id),
  }));
  const services = hasServices(settings);

  return (
    <>
      <AdminPageHeader
        title="Equipe"
        description="Quem atende na sua empresa. Aparecem na seção Equipe do site e na escolha do profissional ao agendar."
        actions={
          <Button asChild>
            <Link href="/admin/equipe/novo">
              <Plus />
              Novo profissional
            </Link>
          </Button>
        }
      />
      {services && !settings.use_professionals ? (
        <Alert className="mb-4">
          <Info />
          <AlertDescription>
            O agendamento está sem escolha de profissional (Configurações → Agendamento online). A equipe continua
            aparecendo na seção Equipe do site.
          </AlertDescription>
        </Alert>
      ) : null}
      <TeamManager initialRows={rows} hasServices={services} />
    </>
  );
}
