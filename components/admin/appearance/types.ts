// components/admin/appearance/types.ts
/** Tema em edição na tela Aparência (ainda não salvo). */
import type { MediaItem } from "@/lib/media";
import type { ThemeConfig } from "@/lib/theme/types";
import type { ThemeValues } from "@/lib/validations/theme";

export type ThemeDraft = ThemeConfig & {
  preset: string;
  logoLight: MediaItem | null;
  logoDark: MediaItem | null;
  favicon: MediaItem | null;
  shareImage: MediaItem | null;
};

export function draftToValues(draft: ThemeDraft): ThemeValues {
  return {
    preset: draft.preset,
    colors: draft.colors,
    fontHeading: draft.fontHeading,
    fontBody: draft.fontBody,
    radius: draft.radius,
    buttonStyle: draft.buttonStyle,
    mode: draft.mode,
    logoLightId: draft.logoLight?.id ?? null,
    logoDarkId: draft.logoDark?.id ?? null,
    faviconId: draft.favicon?.id ?? null,
    shareImageId: draft.shareImage?.id ?? null,
  };
}

export function sameDraft(a: ThemeDraft, b: ThemeDraft): boolean {
  return JSON.stringify(draftToValues(a)) === JSON.stringify(draftToValues(b));
}
