// app/admin/(painel)/aparencia/page.tsx
/** APARÊNCIA: temas prontos, cores, fontes, formato, logos e prévia ao vivo (só o dono). */
import type { Metadata } from "next";

import { AppearanceEditor } from "@/components/admin/appearance/appearance-editor";
import type { ThemeDraft } from "@/components/admin/appearance/types";
import { AdminPageHeader } from "@/components/admin/page-header";
import { requireOwnerPage } from "@/lib/admin/session";
import { pickMedia, toMediaItem } from "@/lib/media";
import { hasProducts, hasServices, normalizeSettings } from "@/lib/settings";
import { createClient } from "@/lib/supabase/server";
import { DEFAULT_PRESETS } from "@/lib/theme/defaults";
import { normalizePreset, normalizeTheme } from "@/lib/theme/normalize";

export const metadata: Metadata = { title: "Aparência" };

export default async function AppearancePage() {
  await requireOwnerPage();
  const supabase = await createClient();

  const [themeResult, settingsResult, presetsResult, historyResult] = await Promise.all([
    supabase.from("theme").select("*").limit(1).maybeSingle(),
    supabase.from("settings").select("*").limit(1).maybeSingle(),
    supabase.from("theme_presets").select("*").order("position"),
    supabase.from("theme_history").select("id", { count: "exact", head: true }),
  ]);

  const theme = normalizeTheme(themeResult.data);
  const settings = normalizeSettings(settingsResult.data);
  const presets = presetsResult.data?.length ? presetsResult.data.map(normalizePreset) : DEFAULT_PRESETS;

  const mediaIds = [theme.logoLightId, theme.logoDarkId, theme.faviconId, settings.seo_image_id].filter(
    (id): id is string => Boolean(id),
  );
  const { data: mediaRows } = mediaIds.length
    ? await supabase.from("media").select("id, path, url, alt, name, width, height").in("id", mediaIds)
    : { data: [] };
  const media = Object.fromEntries((mediaRows ?? []).map((row) => [row.id, toMediaItem(row)]));

  const initial: ThemeDraft = {
    preset: theme.preset,
    colors: theme.colors,
    fontHeading: theme.fontHeading,
    fontBody: theme.fontBody,
    radius: theme.radius,
    buttonStyle: theme.buttonStyle,
    mode: theme.mode,
    logoLight: pickMedia(media, theme.logoLightId),
    logoDark: pickMedia(media, theme.logoDarkId),
    favicon: pickMedia(media, theme.faviconId),
    shareImage: pickMedia(media, settings.seo_image_id),
  };

  const previewPages = [
    { value: "/", label: "Página inicial" },
    ...(hasProducts(settings) || hasServices(settings) ? [{ value: "/catalogo", label: "Catálogo" }] : []),
    ...(hasServices(settings) ? [{ value: "/agendar", label: "Agendamento" }] : []),
  ];
  const version = `${themeResult.data?.updated_at ?? ""}|${settingsResult.data?.updated_at ?? ""}`;

  return (
    <>
      <AdminPageHeader
        title="Aparência"
        description="Escolha cores, fontes e a logo. Veja o resultado na prévia e clique em Salvar para publicar."
      />
      <AppearanceEditor
        key={version}
        initial={initial}
        presets={presets}
        canUndo={(historyResult.count ?? 0) > 0}
        previewPages={previewPages}
        version={version}
      />
    </>
  );
}
