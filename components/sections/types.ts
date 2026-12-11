// components/sections/types.ts
/** Propriedades que todo componente de seção recebe. */
import type { MediaMap } from "@/lib/media";
import type { SectionContent, SectionStyle } from "@/lib/sections/types";

export type SectionComponentProps<C extends SectionContent> = {
  /** id da seção no banco */
  id: string;
  content: C;
  style: SectionStyle;
  /** Fotos usadas pela seção, já buscadas (id → foto) */
  media: MediaMap;
};
