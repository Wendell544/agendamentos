// lib/theme/colors.ts
/** Funções de cor: validação, contraste e escolha do texto legível. */

const HEX_PATTERN = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i;

/** Aceita "#abc", "abc", "#aabbcc"... e devolve "#aabbcc" (ou null). */
export function normalizeHex(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const match = value.trim().match(HEX_PATTERN);
  if (!match) return null;
  let hex = match[1].toLowerCase();
  if (hex.length === 3) {
    hex = hex
      .split("")
      .map((char) => char + char)
      .join("");
  }
  return `#${hex}`;
}

export function isValidHex(value: unknown): value is string {
  return normalizeHex(value) !== null;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = (normalizeHex(hex) ?? "#000000").slice(1);
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

/** Luminosidade relativa (0 = preto, 1 = branco), padrão WCAG. */
export function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((channel) => {
    const value = channel / 255;
    return value <= 0.03928
      ? value / 12.92
      : Math.pow((value + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Contraste entre duas cores (1 a 21). 4.5 ou mais = boa leitura. */
export function contrastRatio(a: string, b: string): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  const [light, dark] = la > lb ? [la, lb] : [lb, la];
  return (light + 0.05) / (dark + 0.05);
}

/** true se a cor é escura (texto branco fica melhor em cima dela). */
export function isDarkColor(hex: string): boolean {
  return contrastRatio(hex, "#ffffff") > contrastRatio(hex, "#000000");
}

/**
 * Escolhe a cor de texto mais legível em cima de "background".
 * Prefere as cores do próprio tema; se nenhuma tiver contraste suficiente,
 * usa branco ou quase-preto.
 */
export function readableTextColor(
  background: string,
  preferred: string[] = [],
): string {
  const candidates = preferred
    .map((color) => normalizeHex(color))
    .filter((color): color is string => color !== null);

  let best = candidates[0] ?? "#ffffff";
  let bestRatio = candidates.length ? contrastRatio(background, best) : 0;

  for (const color of candidates.slice(1)) {
    const ratio = contrastRatio(background, color);
    if (ratio > bestRatio) {
      best = color;
      bestRatio = ratio;
    }
  }

  if (bestRatio >= 4.5) return best;

  for (const color of ["#ffffff", "#111111"]) {
    const ratio = contrastRatio(background, color);
    if (ratio > bestRatio) {
      best = color;
      bestRatio = ratio;
    }
  }
  return best;
}
