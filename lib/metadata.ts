// lib/metadata.ts
/** Apoio ao SEO: ícone padrão e textos de compartilhamento. */
import { readableTextColor } from "./theme/colors";

function escapeXml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

/**
 * Ícone da aba do navegador usado enquanto o dono não envia um favicon:
 * a primeira letra do nome da empresa sobre a cor principal do tema.
 */
export function defaultIconDataUrl(businessName: string, color: string): string {
  const letter = escapeXml((businessName.trim().charAt(0) || "S").toUpperCase());
  const text = readableTextColor(color, ["#ffffff", "#111111"]);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${color}"/><text x="32" y="44" font-family="Arial, Helvetica, sans-serif" font-size="36" font-weight="700" text-anchor="middle" fill="${text}">${letter}</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

/** Corta um texto para caber na descrição do Google (~160 letras). */
export function truncate(text: string, max = 160): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1).trimEnd()}…`;
}
