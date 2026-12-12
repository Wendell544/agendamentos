// lib/admin/team-form.ts
/** Dados comuns das telas "Novo profissional" e "Editar profissional". */
import "server-only";

import type { ServiceOption } from "@/components/admin/team/professional-form";
import type { BusinessHourRow } from "@/lib/hours";

import type { ServerSupabase } from "./session";

/** Serviços do catálogo e o horário geral (ponto de partida do horário próprio). */
export async function loadTeamFormData(supabase: ServerSupabase) {
  const [{ data: services }, { data: general }] = await Promise.all([
    supabase.from("items").select("id, name, duration_minutes, is_active").eq("type", "service").order("position"),
    supabase
      .from("business_hours")
      .select("weekday, open_time, close_time, break_start, break_end, is_closed")
      .is("professional_id", null),
  ]);

  const serviceOptions: ServiceOption[] = (services ?? []).map((service) => ({
    id: service.id,
    name: service.name,
    durationMinutes: service.duration_minutes,
    isActive: service.is_active,
  }));
  return { services: serviceOptions, generalHours: (general ?? []) as BusinessHourRow[] };
}
