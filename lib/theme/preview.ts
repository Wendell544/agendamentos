// lib/theme/preview.ts
/**
 * Prévia ao vivo da tela "Aparência".
 * O painel mostra o site dentro de um <iframe> e envia o tema em edição
 * por mensagem (postMessage). O site aplica as cores sem salvar nada.
 */
import { themeToCssVariables } from "./css";
import type { ThemeButtonStyle, ThemeConfig, ThemeMode } from "./types";

export const PREVIEW_THEME_MESSAGE = "previa-tema";
export const PREVIEW_READY_MESSAGE = "previa-pronta";

export type PreviewThemeMessage = {
  type: typeof PREVIEW_THEME_MESSAGE;
  variables: Record<string, string>;
  mode: ThemeMode;
  buttonStyle: ThemeButtonStyle;
};

export function buildPreviewMessage(theme: ThemeConfig): PreviewThemeMessage {
  return {
    type: PREVIEW_THEME_MESSAGE,
    variables: themeToCssVariables(theme),
    mode: theme.mode,
    buttonStyle: theme.buttonStyle,
  };
}

export function isPreviewThemeMessage(data: unknown): data is PreviewThemeMessage {
  if (!data || typeof data !== "object") return false;
  const message = data as Partial<PreviewThemeMessage>;
  return (
    message.type === PREVIEW_THEME_MESSAGE &&
    typeof message.variables === "object" &&
    message.variables !== null &&
    (message.mode === "light" || message.mode === "dark") &&
    (message.buttonStyle === "solid" || message.buttonStyle === "outline")
  );
}
