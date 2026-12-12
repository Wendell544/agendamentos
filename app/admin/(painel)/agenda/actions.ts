// app/admin/(painel)/agenda/actions.ts
"use server";

/** Agenda: horários livres, mudar situação, remarcar, anotar e agendar manualmente. */
import { failure, fromZodError, success, type ActionResult } from "@/lib/admin/action";
import { friendlyDbError } from "@/lib/admin/errors";
import { revalidateSite } from "@/lib/admin/revalidate";
import { authorize } from "@/lib/admin/session";
import type { AppointmentStatus } from "@/lib/booking/status";
import {
  adminNotesSchema,
  appointmentStatusSchema,
  manualAppointmentSchema,
  rescheduleSchema,
  slotQuerySchema,
  type ManualAppointmentValues,
  type RescheduleValues,
  type SlotQuery,
} from "@/lib/validations/agenda";

export type AdminSlot = { startsAt: string; endsAt: string; professionalId: string | null };

const OVERLAP_MESSAGE =
  "Esse horário já está ocupado (por outro agendamento ou pelo intervalo entre atendimentos). Escolha outro horário.";

/** Horários livres para remarcar ou agendar pelo painel (ignora antecedência e limite de dias). */
export async function loadAdminSlots(query: SlotQuery): Promise<ActionResult<AdminSlot[]>> {
  const auth = await authorize();
  if ("error" in auth) return failure(auth.error);

  const parsed = slotQuerySchema.safeParse(query);
  if (!parsed.success) return fromZodError(parsed.error);
  const { itemId, professionalId, day, ignoreAppointmentId } = parsed.data;

  const { data, error } = await auth.supabase.rpc("admin_get_available_slots", {
    p_item_id: itemId,
    p_professional_id: professionalId ?? undefined,
    p_date: day,
    p_ignore_appointment_id: ignoreAppointmentId ?? undefined,
  });
  if (error) return failure(friendlyDbError(error, "Não foi possível carregar os horários."));

  return success(
    undefined,
    (data ?? []).map((slot) => ({
      startsAt: slot.slot_start,
      endsAt: slot.slot_end,
      professionalId: slot.professional_id,
    })),
  );
}

const STATUS_MESSAGES: Record<AppointmentStatus, string> = {
  pendente: "Agendamento voltou para pendente.",
  confirmado: "Agendamento confirmado!",
  concluido: "Atendimento marcado como concluído.",
  cancelado: "Agendamento cancelado. O horário ficou livre.",
  nao_compareceu: "Marcado como “não compareceu”.",
};

export async function updateAppointmentStatus(id: string, status: AppointmentStatus): Promise<ActionResult> {
  const auth = await authorize();
  if ("error" in auth) return failure(auth.error);

  const parsedStatus = appointmentStatusSchema.safeParse(status);
  if (!parsedStatus.success) return failure("Situação inválida.");

  const { data, error } = await auth.supabase
    .from("appointments")
    .update({ status: parsedStatus.data })
    .eq("id", id)
    .select("id")
    .maybeSingle();
  if (error) {
    return failure(error.code === "23P01" ? "O horário deste agendamento já foi ocupado por outro. Remarque para outro horário." : friendlyDbError(error));
  }
  if (!data) return failure("Agendamento não encontrado. Atualize a página.");

  revalidateSite();
  return success(STATUS_MESSAGES[parsedStatus.data]);
}

export async function rescheduleAppointment(values: RescheduleValues): Promise<ActionResult> {
  const auth = await authorize();
  if ("error" in auth) return failure(auth.error);

  const parsed = rescheduleSchema.safeParse(values);
  if (!parsed.success) return fromZodError(parsed.error);
  const { id, startsAt, professionalId } = parsed.data;
  const { supabase } = auth;

  const [{ data: current, error: readError }, { data: settings }] = await Promise.all([
    supabase.from("appointments").select("starts_at, ends_at, status, item_id").eq("id", id).maybeSingle(),
    supabase.from("settings").select("use_professionals").limit(1).maybeSingle(),
  ]);
  if (readError) return failure(friendlyDbError(readError));
  if (!current) return failure("Agendamento não encontrado. Atualize a página.");
  if (current.status !== "pendente" && current.status !== "confirmado") {
    return failure("Só é possível remarcar agendamentos pendentes ou confirmados.");
  }

  // Mantém a duração original do atendimento.
  const duration = new Date(current.ends_at).getTime() - new Date(current.starts_at).getTime();
  const start = new Date(startsAt);
  const end = new Date(start.getTime() + duration);

  const update: { starts_at: string; ends_at: string; professional_id?: string | null } = {
    starts_at: start.toISOString(),
    ends_at: end.toISOString(),
  };
  if (settings?.use_professionals && professionalId) update.professional_id = professionalId;

  const { error } = await supabase.from("appointments").update(update).eq("id", id);
  if (error) return failure(error.code === "23P01" ? OVERLAP_MESSAGE : friendlyDbError(error));

  revalidateSite();
  return success("Agendamento remarcado! Avise o cliente pelo WhatsApp.");
}

export async function saveAppointmentNotes(id: string, notes: string): Promise<ActionResult> {
  const auth = await authorize();
  if ("error" in auth) return failure(auth.error);

  const parsed = adminNotesSchema.safeParse({ id, notes });
  if (!parsed.success) return fromZodError(parsed.error);

  const { error } = await auth.supabase
    .from("appointments")
    .update({ admin_notes: parsed.data.notes })
    .eq("id", parsed.data.id);
  if (error) return failure(friendlyDbError(error));
  return success("Anotação salva.");
}

export async function createManualAppointment(
  values: ManualAppointmentValues,
): Promise<ActionResult<{ id: string; day: string }>> {
  const auth = await authorize();
  if ("error" in auth) return failure(auth.error);

  const parsed = manualAppointmentSchema.safeParse(values);
  if (!parsed.success) return fromZodError(parsed.error);
  const data = parsed.data;
  const { supabase } = auth;

  const [{ data: item }, { data: settings }] = await Promise.all([
    supabase.from("items").select("id, type, duration_minutes").eq("id", data.itemId).maybeSingle(),
    supabase.from("settings").select("use_professionals, timezone").limit(1).maybeSingle(),
  ]);
  if (!item || item.type !== "service" || !item.duration_minutes) {
    return failure("Serviço não encontrado. Atualize a página.", { itemId: "Escolha o serviço." });
  }
  if (settings?.use_professionals && !data.professionalId) {
    return failure("Escolha o profissional.", { professionalId: "Escolha o profissional." });
  }

  const start = new Date(data.startsAt);
  const end = new Date(start.getTime() + item.duration_minutes * 60_000);

  const { data: created, error } = await supabase
    .from("appointments")
    .insert({
      item_id: item.id,
      professional_id: settings?.use_professionals ? data.professionalId : null,
      customer_name: data.customerName,
      customer_phone: data.customerPhone,
      customer_email: data.customerEmail || null,
      notes: data.notes,
      starts_at: start.toISOString(),
      ends_at: end.toISOString(),
      status: data.status,
      created_by: "admin",
      // Preenchidos pelo banco (código, agenda, fim + intervalo, nome do serviço).
      code: "",
      schedule_key: "00000000-0000-0000-0000-000000000000",
      blocked_until: end.toISOString(),
    })
    .select("id, starts_at")
    .single();
  if (error) return failure(error.code === "23P01" ? OVERLAP_MESSAGE : friendlyDbError(error));

  revalidateSite();
  const timezone = settings?.timezone ?? "America/Sao_Paulo";
  const day = new Intl.DateTimeFormat("en-CA", { timeZone: timezone }).format(new Date(created.starts_at));
  return success("Agendamento criado!", { id: created.id, day });
}
