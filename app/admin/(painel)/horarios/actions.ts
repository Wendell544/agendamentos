// app/admin/(painel)/horarios/actions.ts
"use server";

/** Horários: funcionamento, folgas/bloqueios e regras do agendamento. */
import { failure, fromZodError, success, type ActionResult } from "@/lib/admin/action";
import { addDaysToDay, zonedDateTime } from "@/lib/admin/dates";
import { friendlyDbError } from "@/lib/admin/errors";
import { revalidateSite } from "@/lib/admin/revalidate";
import { authorize } from "@/lib/admin/session";
import { toHourRows, type DayHours } from "@/lib/hours-form";
import { normalizeSettings } from "@/lib/settings";
import {
  blockedPeriodSchema,
  bookingRulesSchema,
  weekHoursSchema,
  type BlockedPeriodValues,
  type BookingRulesValues,
} from "@/lib/validations/hours";

export async function saveBusinessHours(days: DayHours[]): Promise<ActionResult> {
  const auth = await authorize();
  if ("error" in auth) return failure(auth.error);

  const parsed = weekHoursSchema.safeParse(days);
  if (!parsed.success) return failure(parsed.error.issues[0]?.message ?? "Confira os horários.");

  const { error } = await auth.supabase
    .from("business_hours")
    .upsert(toHourRows(parsed.data, null), { onConflict: "weekday,professional_id" });
  if (error) return failure(friendlyDbError(error));

  revalidateSite();
  return success("Horário de funcionamento salvo!");
}

export async function saveBookingRules(values: BookingRulesValues): Promise<ActionResult> {
  const auth = await authorize();
  if ("error" in auth) return failure(auth.error);

  const parsed = bookingRulesSchema.safeParse(values);
  if (!parsed.success) return fromZodError(parsed.error);

  const { error } = await auth.supabase.from("settings").update(parsed.data).eq("singleton", true);
  if (error) return failure(friendlyDbError(error));

  revalidateSite();
  return success("Regras do agendamento salvas!");
}

export async function saveBlockedPeriod(values: BlockedPeriodValues): Promise<ActionResult> {
  const auth = await authorize();
  if ("error" in auth) return failure(auth.error);

  const parsed = blockedPeriodSchema.safeParse(values);
  if (!parsed.success) return fromZodError(parsed.error);
  const data = parsed.data;
  const { supabase } = auth;

  const { data: settingsRow } = await supabase.from("settings").select("*").limit(1).maybeSingle();
  const { timezone } = normalizeSettings(settingsRow);

  const startsAt = data.allDay
    ? zonedDateTime(data.startDate, "00:00", timezone)
    : zonedDateTime(data.startDate, data.startTime, timezone);
  const endsAt = data.allDay
    ? zonedDateTime(addDaysToDay(data.endDate, 1), "00:00", timezone)
    : zonedDateTime(data.startDate, data.endTime, timezone);

  const { error } = await supabase.from("blocked_periods").insert({
    professional_id: data.professionalId,
    all_day: data.allDay,
    starts_at: startsAt.toISOString(),
    ends_at: endsAt.toISOString(),
    reason: data.reason,
  });
  if (error) return failure(friendlyDbError(error));

  // Avisa se já existem agendamentos nesse período (eles não são cancelados sozinhos).
  let query = supabase
    .from("appointments")
    .select("id", { count: "exact", head: true })
    .in("status", ["pendente", "confirmado"])
    .lt("starts_at", endsAt.toISOString())
    .gt("ends_at", startsAt.toISOString());
  if (data.professionalId) query = query.eq("professional_id", data.professionalId);
  const { count } = await query;

  revalidateSite();
  if (count && count > 0) {
    return success(
      `Bloqueio salvo. Atenção: já ${count === 1 ? "existe 1 agendamento" : `existem ${count} agendamentos`} nesse período. Remarque ou cancele na Agenda.`,
    );
  }
  return success("Bloqueio salvo! Esses horários não aparecem mais para agendar.");
}

export async function deleteBlockedPeriod(id: string): Promise<ActionResult> {
  const auth = await authorize();
  if ("error" in auth) return failure(auth.error);

  const { error } = await auth.supabase.from("blocked_periods").delete().eq("id", id);
  if (error) return failure(friendlyDbError(error));
  revalidateSite();
  return success("Bloqueio removido. Os horários voltaram a ficar livres.");
}
