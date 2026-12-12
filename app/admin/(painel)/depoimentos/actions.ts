// app/admin/(painel)/depoimentos/actions.ts
"use server";

/** Depoimentos de clientes e perguntas frequentes. */
import { failure, fromZodError, success, type ActionResult } from "@/lib/admin/action";
import { friendlyDbError } from "@/lib/admin/errors";
import { revalidateSite } from "@/lib/admin/revalidate";
import { authorize, type ServerSupabase } from "@/lib/admin/session";
import { faqSchema, testimonialSchema, type FaqValues, type TestimonialValues } from "@/lib/validations/content";

type ContentTable = "testimonials" | "faqs";

async function nextPosition(supabase: ServerSupabase, table: ContentTable): Promise<number> {
  const { data } = await supabase
    .from(table)
    .select("position")
    .order("position", { ascending: false })
    .limit(1)
    .maybeSingle();
  return (data?.position ?? -1) + 1;
}

/* ------------------------------- Depoimentos ------------------------------ */

export async function saveTestimonial(values: TestimonialValues): Promise<ActionResult<{ id: string }>> {
  const auth = await authorize();
  if ("error" in auth) return failure(auth.error);

  const parsed = testimonialSchema.safeParse(values);
  if (!parsed.success) return fromZodError(parsed.error);
  const { id, name, subtitle, text, rating, photoId, isActive } = parsed.data;
  const { supabase } = auth;
  const row = { name, subtitle, text, rating, photo_id: photoId, is_active: isActive };

  if (id) {
    const { error } = await supabase.from("testimonials").update(row).eq("id", id);
    if (error) return failure(friendlyDbError(error));
    revalidateSite();
    return success("Depoimento salvo!", { id });
  }

  const { data, error } = await supabase
    .from("testimonials")
    .insert({ ...row, position: await nextPosition(supabase, "testimonials") })
    .select("id")
    .single();
  if (error) return failure(friendlyDbError(error));
  revalidateSite();
  return success("Depoimento adicionado!", { id: data.id });
}

/* ---------------------------------- FAQs --------------------------------- */

export async function saveFaq(values: FaqValues): Promise<ActionResult<{ id: string }>> {
  const auth = await authorize();
  if ("error" in auth) return failure(auth.error);

  const parsed = faqSchema.safeParse(values);
  if (!parsed.success) return fromZodError(parsed.error);
  const { id, question, answer, isActive } = parsed.data;
  const { supabase } = auth;
  const row = { question, answer, is_active: isActive };

  if (id) {
    const { error } = await supabase.from("faqs").update(row).eq("id", id);
    if (error) return failure(friendlyDbError(error));
    revalidateSite();
    return success("Pergunta salva!", { id });
  }

  const { data, error } = await supabase
    .from("faqs")
    .insert({ ...row, position: await nextPosition(supabase, "faqs") })
    .select("id")
    .single();
  if (error) return failure(friendlyDbError(error));
  revalidateSite();
  return success("Pergunta adicionada!", { id: data.id });
}

/* ------------------------------ Ativar/excluir ---------------------------- */

export async function setContentActive(table: ContentTable, id: string, isActive: boolean): Promise<ActionResult> {
  const auth = await authorize();
  if ("error" in auth) return failure(auth.error);
  if (table !== "testimonials" && table !== "faqs") return failure("Lista inválida.");

  const { error } = await auth.supabase.from(table).update({ is_active: isActive }).eq("id", id);
  if (error) return failure(friendlyDbError(error));
  revalidateSite();
  return success(isActive ? "Agora aparece no site." : "Escondido do site.");
}

export async function deleteContent(table: ContentTable, id: string): Promise<ActionResult> {
  const auth = await authorize();
  if ("error" in auth) return failure(auth.error);
  if (table !== "testimonials" && table !== "faqs") return failure("Lista inválida.");

  const { error } = await auth.supabase.from(table).delete().eq("id", id);
  if (error) return failure(friendlyDbError(error, "Não foi possível excluir."));
  revalidateSite();
  return success(table === "faqs" ? "Pergunta excluída." : "Depoimento excluído.");
}
