// lib/theme/css.ts
/**
 * Transforma o tema (do banco) em variáveis CSS para o <html> do site.
 * O app/globals.css liga essas variáveis às classes do Tailwind.
 * Também é usado na prévia ao vivo da tela Aparência.
 */
import type { CSSProperties } from "react";

import { readableTextColor } from "./colors";
import { fontFamilyValue } from "./font-list";
import type { ThemeConfig, ThemeRadius } from "./types";

const RADIUS: Record<ThemeRadius, string> = {
  none: "0rem",
  soft: "0.625rem",
  round: "1rem",
};

/** Botões: retos, levemente arredondados ou em formato de pílula. */
const BUTTON_RADIUS: Record<ThemeRadius, string> = {
  none: "0rem",
  soft: "0.5rem",
  round: "9999px",
};

export type ThemeCssVariables = Record<`--${string}`, string>;

export function themeToCssVariables(theme: ThemeConfig): ThemeCssVariables {
  const { colors } = theme;
  const textOptions = [colors.foreground, colors.background];

  return {
    "--brand-background": colors.background,
    "--brand-foreground": colors.foreground,
    "--brand-primary": colors.primary,
    "--brand-primary-foreground": readableTextColor(colors.primary, textOptions),
    "--brand-secondary": colors.secondary,
    "--brand-secondary-foreground": readableTextColor(colors.secondary, textOptions),
    "--brand-highlight": colors.highlight,
    "--brand-highlight-foreground": readableTextColor(colors.highlight, textOptions),
    "--brand-header": colors.header,
    "--brand-header-foreground": readableTextColor(colors.header, textOptions),
    "--brand-footer": colors.footer,
    "--brand-footer-foreground": readableTextColor(colors.footer, textOptions),
    "--brand-button": colors.button,
    "--brand-button-foreground": readableTextColor(colors.button, textOptions),
    "--radius": RADIUS[theme.radius] ?? RADIUS.soft,
    "--button-radius": BUTTON_RADIUS[theme.radius] ?? BUTTON_RADIUS.soft,
    "--theme-font-body": fontFamilyValue(theme.fontBody),
    "--theme-font-heading": fontFamilyValue(theme.fontHeading),
  };
}

/** Mesmo resultado, no formato aceito pelo atributo style do React. */
export function themeToStyle(theme: ThemeConfig): CSSProperties {
  return themeToCssVariables(theme) as CSSProperties;
}
