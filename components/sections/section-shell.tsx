// components/sections/section-shell.tsx
/**
 * "Moldura" de toda seção: aplica a cor de fundo, o espaçamento e a âncora
 * escolhidos no painel (aba Estilo da seção).
 */
import type { CSSProperties, ReactNode } from "react";

import { getTheme } from "@/lib/data/site";
import type { SectionStyle } from "@/lib/sections/types";
import { contrastRatio, readableTextColor } from "@/lib/theme/colors";
import { cn } from "@/lib/utils";

const SPACING: Record<SectionStyle["spacing"], string> = {
  compact: "py-10 sm:py-12",
  normal: "py-16 sm:py-20",
  spacious: "py-24 sm:py-32",
};

/** Cores para uma seção com "Outra cor" de fundo, sempre legíveis. */
async function customSurfaceStyle(color: string): Promise<CSSProperties> {
  const theme = await getTheme();
  const text = readableTextColor(color, [theme.colors.foreground, theme.colors.background]);
  const style: Record<string, string> = {
    "--background": color,
    "--foreground": text,
  };
  if (contrastRatio(theme.colors.primary, color) < 3) {
    style["--primary"] = text;
    style["--primary-foreground"] = color;
  }
  if (contrastRatio(theme.colors.button, color) < 3) {
    style["--button"] = text;
    style["--button-foreground"] = color;
  }
  return style as CSSProperties;
}

type SectionShellProps = {
  sectionStyle: SectionStyle;
  children: ReactNode;
  className?: string;
  /** id do título, para leitores de tela */
  labelledBy?: string;
  /** Desliga o espaçamento padrão (ex.: banner principal) */
  noPadding?: boolean;
};

export async function SectionShell({
  sectionStyle,
  children,
  className,
  labelledBy,
  noPadding,
}: SectionShellProps) {
  const { background } = sectionStyle;
  const surface =
    background === "primary" || background === "secondary" || background === "dark"
      ? background
      : background === "custom"
        ? "custom"
        : undefined;
  const inlineStyle =
    background === "custom" ? await customSurfaceStyle(sectionStyle.customColor) : undefined;

  return (
    <section
      id={sectionStyle.anchor || undefined}
      data-surface={surface}
      style={inlineStyle}
      aria-labelledby={labelledBy}
      className={cn(
        background === "muted" && "bg-muted",
        !noPadding && SPACING[sectionStyle.spacing],
        className,
      )}
    >
      {children}
    </section>
  );
}
