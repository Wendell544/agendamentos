// app/admin/(painel)/configuracoes/actions.ts
"use server";

/** Salva os dados da empresa (tabela "settings"). */
import { failure, fromZodError, success, type ActionResult } from "@/lib/admin/action";
import { friendlyDbError } from "@/lib/admin/errors";
import { revalidateSite } from "@/lib/admin/revalidate";
import { authorize } from "@/lib/admin/session";
import { settingsSchema, type SettingsValues } from "@/lib/validations/settings";
import type { TablesUpdate } from "@/types/database";

export async function saveSettings(values: SettingsValues): Promise<ActionResult> {
  const auth = await authorize();
  if ("error" in auth) return failure(auth.error);

  const parsed = settingsSchema.safeParse(values);
  if (!parsed.success) return fromZodError(parsed.error);

  const { supabase, session } = auth;
  const { business_type, timezone, booking_enabled, use_professionals, ...common } = parsed.data;

  const update: TablesUpdate<"settings"> = { ...common };
  // Tipo de negócio, fuso e agendamento online: só o dono muda
  // (o banco também confere isso).
  if (session.role === "owner") {
    Object.assign(update, { business_type, timezone, booking_enabled, use_professionals });
  }

  const { data, error } = await supabase
    .from("settings")
    .update(update)
    .eq("singleton", true)
    .select("id");

  if (error) return failure(friendlyDbError(error));
  if (!data || data.length === 0) {
    return failure("Não encontramos as configurações no banco. Rode o arquivo supabase/schema.sql novamente.");
  }

  revalidateSite();
  return success("Configurações salvas! O site já foi atualizado.");
}
