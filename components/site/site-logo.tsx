// components/site/site-logo.tsx
/** Logo da empresa (imagem) ou, se não houver, o nome escrito. */
import Image from "next/image";

import type { MediaItem } from "@/lib/media";
import { cn } from "@/lib/utils";

type SiteLogoProps = {
  name: string;
  logo: MediaItem | null;
  className?: string;
  /** Carrega a imagem com prioridade (logo do topo). */
  priority?: boolean;
};

export function SiteLogo({ name, logo, className, priority }: SiteLogoProps) {
  if (logo) {
    const width = logo.width ?? 320;
    const height = logo.height ?? 96;
    return (
      <Image
        src={logo.url}
        alt={logo.alt || name}
        width={width}
        height={height}
        priority={priority}
        sizes="240px"
        className={cn("h-9 w-auto max-w-[11rem] object-contain sm:h-10 sm:max-w-[14rem]", className)}
      />
    );
  }

  return (
    <span
      className={cn(
        "font-heading text-xl leading-tight font-semibold tracking-tight sm:text-2xl",
        className,
      )}
    >
      {name}
    </span>
  );
}

/**
 * Escolhe qual logo usar conforme o fundo:
 * fundo escuro → "logo para fundo escuro"; fundo claro → "logo para fundo claro".
 * Se só uma foi enviada, usa a que existir.
 */
export function pickLogo(
  darkBackground: boolean,
  logoForLight: MediaItem | null,
  logoForDark: MediaItem | null,
): MediaItem | null {
  return darkBackground
    ? (logoForDark ?? logoForLight)
    : (logoForLight ?? logoForDark);
}
