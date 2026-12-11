// lib/theme/defaults.ts
/**
 * Valores PADRÃO do tema. Só são usados quando o banco está vazio
 * (as cores reais vêm da tabela "theme", editada em Aparência).
 * Os temas prontos abaixo são os mesmos do supabase/schema.sql.
 */
import type { ThemeColorKey, ThemeColors, ThemePreset, SiteTheme } from "./types";

export const DEFAULT_PRESETS: ThemePreset[] = [
  {
    key: "elegante",
    name: "Elegante",
    description: "Tons neutros, títulos com serifa e acabamento sofisticado.",
    colors: {
      primary: "#1f1a14",
      secondary: "#efe7da",
      highlight: "#a8834a",
      background: "#fbf8f3",
      foreground: "#1f1a14",
      header: "#fbf8f3",
      footer: "#1f1a14",
      button: "#1f1a14",
    },
    fontHeading: "playfair-display",
    fontBody: "inter",
    radius: "none",
    buttonStyle: "outline",
    mode: "light",
  },
  {
    key: "moderno",
    name: "Moderno",
    description: "Visual limpo, azul confiável e fontes geométricas.",
    colors: {
      primary: "#2563eb",
      secondary: "#e8eefc",
      highlight: "#f59e0b",
      background: "#ffffff",
      foreground: "#0f172a",
      header: "#ffffff",
      footer: "#0f172a",
      button: "#2563eb",
    },
    fontHeading: "montserrat",
    fontBody: "inter",
    radius: "soft",
    buttonStyle: "solid",
    mode: "light",
  },
  {
    key: "vibrante",
    name: "Vibrante",
    description: "Fundo escuro com roxo e rosa: chama atenção.",
    colors: {
      primary: "#a855f7",
      secondary: "#2a1a4a",
      highlight: "#f472b6",
      background: "#120b24",
      foreground: "#f6f2ff",
      header: "#120b24",
      footer: "#0b0617",
      button: "#ec4899",
    },
    fontHeading: "poppins",
    fontBody: "poppins",
    radius: "round",
    buttonStyle: "solid",
    mode: "dark",
  },
  {
    key: "natural",
    name: "Natural",
    description: "Verdes e terrosos, cantos arredondados e clima acolhedor.",
    colors: {
      primary: "#3d6b4f",
      secondary: "#e3e9d9",
      highlight: "#c2763a",
      background: "#f6f4ec",
      foreground: "#26302a",
      header: "#f6f4ec",
      footer: "#26302a",
      button: "#3d6b4f",
    },
    fontHeading: "lora",
    fontBody: "nunito",
    radius: "round",
    buttonStyle: "solid",
    mode: "light",
  },
];

const ELEGANTE = DEFAULT_PRESETS[0];

export const DEFAULT_THEME: SiteTheme = {
  preset: ELEGANTE.key,
  colors: ELEGANTE.colors,
  fontHeading: ELEGANTE.fontHeading,
  fontBody: ELEGANTE.fontBody,
  radius: ELEGANTE.radius,
  buttonStyle: ELEGANTE.buttonStyle,
  mode: ELEGANTE.mode,
  logoLightId: null,
  logoDarkId: null,
  faviconId: null,
};

/** Nomes das cores no painel (linguagem simples). */
export const THEME_COLOR_LABELS: Record<
  ThemeColorKey,
  { label: string; help: string }
> = {
  primary: { label: "Cor principal", help: "Títulos de destaque, links e detalhes." },
  secondary: { label: "Cor secundária", help: "Fundos de seções e selos." },
  highlight: { label: "Cor de destaque", help: "Estrelas, números e chamadas." },
  background: { label: "Fundo do site", help: "Cor de fundo das páginas." },
  foreground: { label: "Texto", help: "Cor dos textos." },
  header: { label: "Fundo do cabeçalho", help: "Barra do topo, com o menu." },
  footer: { label: "Fundo do rodapé", help: "Parte de baixo do site." },
  button: { label: "Botões", help: "Botões como “Agendar”." },
};

/** Paletas prontas para aplicar com um clique em Aparência. */
export const COLOR_PALETTES: { name: string; colors: ThemeColors }[] = [
  {
    name: "Areia",
    colors: { primary: "#1f1a14", secondary: "#efe7da", highlight: "#a8834a", background: "#fbf8f3", foreground: "#1f1a14", header: "#fbf8f3", footer: "#1f1a14", button: "#1f1a14" },
  },
  {
    name: "Oceano",
    colors: { primary: "#2563eb", secondary: "#e8eefc", highlight: "#f59e0b", background: "#ffffff", foreground: "#0f172a", header: "#ffffff", footer: "#0f172a", button: "#2563eb" },
  },
  {
    name: "Floresta",
    colors: { primary: "#3d6b4f", secondary: "#e3e9d9", highlight: "#c2763a", background: "#f6f4ec", foreground: "#26302a", header: "#f6f4ec", footer: "#26302a", button: "#3d6b4f" },
  },
  {
    name: "Rosé",
    colors: { primary: "#9d3c5b", secondary: "#f8e6ec", highlight: "#d4a373", background: "#fffafb", foreground: "#3a1f29", header: "#fffafb", footer: "#3a1f29", button: "#9d3c5b" },
  },
  {
    name: "Terracota",
    colors: { primary: "#b4532a", secondary: "#f6e3d6", highlight: "#2f5d62", background: "#fdf8f4", foreground: "#2d1e16", header: "#fdf8f4", footer: "#2d1e16", button: "#b4532a" },
  },
  {
    name: "Lavanda",
    colors: { primary: "#6d4fc2", secondary: "#ece8fb", highlight: "#e3a008", background: "#fcfbff", foreground: "#1f1937", header: "#fcfbff", footer: "#1f1937", button: "#6d4fc2" },
  },
  {
    name: "Noite",
    colors: { primary: "#a855f7", secondary: "#2a1a4a", highlight: "#f472b6", background: "#120b24", foreground: "#f6f2ff", header: "#120b24", footer: "#0b0617", button: "#ec4899" },
  },
  {
    name: "Grafite",
    colors: { primary: "#d4af37", secondary: "#26262b", highlight: "#d4af37", background: "#121214", foreground: "#f4f4f5", header: "#121214", footer: "#0a0a0b", button: "#d4af37" },
  },
];

/** Cores neutras usadas ao trocar entre modo claro e escuro. */
export const MODE_BASE_COLORS: Record<
  "light" | "dark",
  Pick<ThemeColors, "background" | "foreground" | "header" | "footer" | "secondary">
> = {
  light: { background: "#ffffff", foreground: "#1c1917", header: "#ffffff", footer: "#1c1917", secondary: "#f1efec" },
  dark: { background: "#111113", foreground: "#f4f4f5", header: "#111113", footer: "#09090b", secondary: "#232328" },
};
