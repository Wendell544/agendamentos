// lib/theme/font-list.ts
/**
 * Lista das fontes do Google que o dono pode escolher no painel.
 * (Só informações: o carregamento real fica em lib/theme/fonts.ts.)
 *
 * Para adicionar uma fonte: inclua aqui E em lib/theme/fonts.ts.
 */

export type FontCategory = "sans" | "serif" | "display" | "script";

export type FontOption = {
  /** Identificador salvo no banco (theme.font_heading / theme.font_body) */
  key: string;
  /** Nome exibido no painel */
  label: string;
  category: FontCategory;
  /** Variável CSS criada pelo next/font */
  cssVariable: string;
};

export const FONT_CATEGORY_LABELS: Record<FontCategory, string> = {
  sans: "Modernas (sem serifa)",
  serif: "Clássicas (com serifa)",
  display: "Para títulos marcantes",
  script: "Manuscritas",
};

export const FONT_OPTIONS: FontOption[] = [
  { key: "inter", label: "Inter", category: "sans", cssVariable: "--font-inter" },
  { key: "poppins", label: "Poppins", category: "sans", cssVariable: "--font-poppins" },
  { key: "montserrat", label: "Montserrat", category: "sans", cssVariable: "--font-montserrat" },
  { key: "nunito", label: "Nunito", category: "sans", cssVariable: "--font-nunito" },
  { key: "lato", label: "Lato", category: "sans", cssVariable: "--font-lato" },
  { key: "open-sans", label: "Open Sans", category: "sans", cssVariable: "--font-open-sans" },
  { key: "raleway", label: "Raleway", category: "sans", cssVariable: "--font-raleway" },
  { key: "dm-sans", label: "DM Sans", category: "sans", cssVariable: "--font-dm-sans" },
  { key: "outfit", label: "Outfit", category: "sans", cssVariable: "--font-outfit" },
  { key: "plus-jakarta-sans", label: "Plus Jakarta Sans", category: "sans", cssVariable: "--font-plus-jakarta-sans" },
  { key: "playfair-display", label: "Playfair Display", category: "serif", cssVariable: "--font-playfair-display" },
  { key: "lora", label: "Lora", category: "serif", cssVariable: "--font-lora" },
  { key: "merriweather", label: "Merriweather", category: "serif", cssVariable: "--font-merriweather" },
  { key: "cormorant-garamond", label: "Cormorant Garamond", category: "serif", cssVariable: "--font-cormorant-garamond" },
  { key: "dm-serif-display", label: "DM Serif Display", category: "display", cssVariable: "--font-dm-serif-display" },
  { key: "oswald", label: "Oswald", category: "display", cssVariable: "--font-oswald" },
  { key: "bebas-neue", label: "Bebas Neue", category: "display", cssVariable: "--font-bebas-neue" },
  { key: "dancing-script", label: "Dancing Script", category: "script", cssVariable: "--font-dancing-script" },
];

const FALLBACK_STACKS: Record<FontCategory, string> = {
  sans: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif',
  serif: 'ui-serif, Georgia, Cambria, "Times New Roman", serif',
  display: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif',
  script: "cursive",
};

export function findFont(key: string | null | undefined): FontOption | undefined {
  return FONT_OPTIONS.find((font) => font.key === key);
}

/** Valor de font-family para usar no CSS (com fontes reserva). */
export function fontFamilyValue(key: string | null | undefined): string {
  const font = findFont(key) ?? FONT_OPTIONS[0];
  return `var(${font.cssVariable}), ${FALLBACK_STACKS[font.category]}`;
}
