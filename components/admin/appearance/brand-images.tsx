// components/admin/appearance/brand-images.tsx
"use client";

/** Logo (fundo claro e escuro), ícone da aba e imagem de compartilhamento. */
import { MediaField } from "@/components/admin/media/media-field";
import { FieldGroup } from "@/components/ui/field";
import type { MediaItem } from "@/lib/media";

type BrandImagesProps = {
  logoLight: MediaItem | null;
  logoDark: MediaItem | null;
  favicon: MediaItem | null;
  shareImage: MediaItem | null;
  lightBackground: string;
  darkBackground: string;
  onChange: (patch: Partial<Record<"logoLight" | "logoDark" | "favicon" | "shareImage", MediaItem | null>>) => void;
};

export function BrandImages({
  logoLight,
  logoDark,
  favicon,
  shareImage,
  lightBackground,
  darkBackground,
  onChange,
}: BrandImagesProps) {
  return (
    <FieldGroup>
      <MediaField
        label="Logo para fundo claro"
        description="Aparece no cabeçalho. Prefira PNG ou SVG com fundo transparente. Sem logo, mostramos o nome da empresa."
        value={logoLight}
        onChange={(value) => onChange({ logoLight: value })}
        shape="contain"
        previewBackground={lightBackground}
      />
      <MediaField
        label="Logo para fundo escuro"
        description="Usada no rodapé e em fundos escuros (versão clara da logo)."
        value={logoDark}
        onChange={(value) => onChange({ logoDark: value })}
        shape="contain"
        previewBackground={darkBackground}
      />
      <MediaField
        label="Ícone da aba do navegador"
        description="Imagem quadrada, de pelo menos 512 × 512 px. Sem ícone, usamos a inicial da empresa."
        value={favicon}
        onChange={(value) => onChange({ favicon: value })}
      />
      <MediaField
        label="Imagem de compartilhamento"
        description="Aparece quando alguém envia o link do site no WhatsApp ou nas redes. Ideal: 1200 × 630 px."
        value={shareImage}
        onChange={(value) => onChange({ shareImage: value })}
        shape="wide"
      />
    </FieldGroup>
  );
}
