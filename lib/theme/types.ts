// lib/theme/types.ts
/** Tipos do tema visual do site (cores, fontes, cantos e botões). */

export const THEME_COLOR_KEYS = [
  "primary",
  "secondary",
  "highlight",
  "background",
  "foreground",
  "header",
  "footer",
  "button",
] as const;

export type ThemeColorKey = (typeof THEME_COLOR_KEYS)[number];

export type ThemeColors = Record<ThemeColorKey, string>;

/** none = cantos retos · soft = levemente arredondados · round = bem arredondados */
export type ThemeRadius = "none" | "soft" | "round";

/** solid = botão preenchido · outline = só com contorno */
export type ThemeButtonStyle = "solid" | "outline";

export type ThemeMode = "light" | "dark";

/** Tudo o que define a "cara" do site (o que um tema pronto guarda). */
export type ThemeConfig = {
  colors: ThemeColors;
  fontHeading: string;
  fontBody: string;
  radius: ThemeRadius;
  buttonStyle: ThemeButtonStyle;
  mode: ThemeMode;
};

/** Tema em uso no site: aparência + logos e ícone. */
export type SiteTheme = ThemeConfig & {
  preset: string;
  logoLightId: string | null;
  logoDarkId: string | null;
  faviconId: string | null;
};

/** Tema pronto (Elegante, Moderno...). */
export type ThemePreset = ThemeConfig & {
  key: string;
  name: string;
  description: string;
};
