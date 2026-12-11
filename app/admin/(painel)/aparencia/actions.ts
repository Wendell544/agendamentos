// app/admin/(painel)/aparencia/actions.ts
"use server";

/** Aparência do site (somente o DONO). */
import { failure, fromZodError, success, type ActionResult } from "@/lib/admin/action";
import { friendlyDbError } from "@/lib/admin/errors";
import { revalidateSite } from "@/lib/admin/revalidate";
import { authorize } from "@/lib/admin/session";
import { themeSchema, type ThemeValues } from "@/lib/validations/theme";

export async function saveTheme(values: ThemeValues): Promise<ActionResult> {
  const auth = await authorize("owner");
  if ("error" in auth) return failure(auth.error);

  const parsed = themeSchema.safeParse(values);
  if (!parsed.success) return fromZodError(parsed.error);
  const theme = parsed.data;
  const { supabase } = auth;

  const { data, error } = await supabase
    .from("theme")
    .update({
      preset: theme.preset,
      colors: theme.colors,
      font_heading: theme.fontHeading,
      font_body: theme.fontBody,
      radius: theme.radius,
      button_style: theme.buttonStyle,
      mode: theme.mode,
      logo_light_id: theme.logoLightId,
      logo_dark_id: theme.logoDarkId,
      favicon_id: theme.faviconId,
    })
    .eq("singleton", true)
    .select("id");

  if (error) return failure(friendlyDbError(error));
  if (!data || data.length === 0) {
    return failure("Não encontramos o tema no banco. Rode o arquivo supabase/schema.sql novamente.");
  }

  // A imagem de compartilhamento fica nas configurações (SEO).
  const { error: settingsError } = await supabase
    .from("settings")
    .update({ seo_image_id: theme.shareImageId })
    .eq("singleton", true);
  if (settingsError) return failure(friendlyDbError(settingsError));

  revalidateSite();
  return success("Aparência salva! O site já está com o novo visual.");
}

export async function undoThemeChange(): Promise<ActionResult> {
  const auth = await authorize("owner");
  if ("error" in auth) return failure(auth.error);

  const { data, error } = await auth.supabase.rpc("undo_theme_change");
  if (error) return failure(friendlyDbError(error, "Não foi possível desfazer."));
  if (data !== true) return failure("Não há alterações anteriores para desfazer.");

  revalidateSite();
  return success("Pronto! A aparência voltou a ser como antes da última alteração.");
}
