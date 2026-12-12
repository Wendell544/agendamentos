// app/admin/(painel)/equipe/actions.ts
"use server";

/** Equipe: profissionais, serviços que cada um faz e horário próprio. */
import { failure, fromZodError, success, type ActionResult } from "@/lib/admin/action";
import { friendlyDbError } from "@/lib/admin/errors";
import { revalidateSite } from "@/lib/admin/revalidate";
import { authorize } from "@/lib/admin/session";
import { toHourRows } from "@/lib/hours-form";
import { professionalSchema, type ProfessionalValues } from "@/lib/validations/team";

export async function saveProfessional(values: ProfessionalValues): Promise<ActionResult<{ id: string }>> {
  const auth = await authorize();
  if ("error" in auth) return failure(auth.error);

  const parsed = professionalSchema.safeParse(values);
  if (!parsed.success) return fromZodError(parsed.error);
  const data = parsed.data;
  const { supabase } = auth;

  const row = {
    name: data.name,
    role: data.role,
    bio: data.bio,
    photo_id: data.photoId,
    is_active: data.isActive,
  };

  let id = data.id;
  if (id) {
    const { error } = await supabase.from("professionals").update(row).eq("id", id);
    if (error) return failure(friendlyDbError(error));
  } else {
    const { data: last } = await supabase
      .from("professionals")
      .select("position")
      .order("position", { ascending: false })
      .limit(1)
      .maybeSingle();
    const { data: created, error } = await supabase
      .from("professionals")
      .insert({ ...row, position: (last?.position ?? -1) + 1 })
      .select("id")
      .single();
    if (error) return failure(friendlyDbError(error));
    id = created.id;
  }

  // Serviços que a pessoa faz (nenhum marcado = faz todos).
  const wanted = [...new Set(data.serviceIds)];
  const { data: current, error: readError } = await supabase
    .from("professional_items")
    .select("id, item_id")
    .eq("professional_id", id);
  if (readError) return failure(friendlyDbError(readError));
  const removed = (current ?? []).filter((link) => !wanted.includes(link.item_id)).map((link) => link.id);
  const added = wanted.filter((itemId) => !(current ?? []).some((link) => link.item_id === itemId));
  if (removed.length > 0) {
    const { error } = await supabase.from("professional_items").delete().in("id", removed);
    if (error) return failure(friendlyDbError(error, "Os dados foram salvos, mas não os serviços."));
  }
  if (added.length > 0) {
    const { error } = await supabase
      .from("professional_items")
      .insert(added.map((itemId) => ({ professional_id: id, item_id: itemId })));
    if (error) return failure(friendlyDbError(error, "Os dados foram salvos, mas não os serviços."));
  }

  // Horário próprio (ou volta a seguir o horário geral).
  if (data.customHours) {
    const { error } = await supabase
      .from("business_hours")
      .upsert(toHourRows(data.hours, id), { onConflict: "weekday,professional_id" });
    if (error) return failure(friendlyDbError(error, "Os dados foram salvos, mas não o horário."));
  } else {
    const { error } = await supabase.from("business_hours").delete().eq("professional_id", id);
    if (error) return failure(friendlyDbError(error, "Os dados foram salvos, mas não o horário."));
  }

  revalidateSite();
  return success(data.id ? "Profissional salvo!" : "Profissional cadastrado!", { id });
}

export async function setProfessionalActive(id: string, isActive: boolean): Promise<ActionResult> {
  const auth = await authorize();
  if ("error" in auth) return failure(auth.error);
  const { error } = await auth.supabase.from("professionals").update({ is_active: isActive }).eq("id", id);
  if (error) return failure(friendlyDbError(error));
  revalidateSite();
  return success(
    isActive ? "Profissional ativado." : "Profissional desativado: some do site e não recebe novos agendamentos.",
  );
}

export async function deleteProfessional(id: string): Promise<ActionResult> {
  const auth = await authorize();
  if ("error" in auth) return failure(auth.error);
  const { error } = await auth.supabase.from("professionals").delete().eq("id", id);
  if (error) return failure(friendlyDbError(error, "Não foi possível excluir o profissional."));
  revalidateSite();
  return success("Profissional excluído.");
}
