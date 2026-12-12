// app/(site)/page.tsx
/**
 * PÁGINA INICIAL
 * Montada com as seções ativas cadastradas em "Páginas e seções" no painel,
 * na ordem escolhida pelo dono. Se o banco não estiver disponível, usa um
 * modelo padrão.
 */
import type { Metadata } from "next";

import { RenderSections } from "@/components/sections/render-sections";
import { LocalBusinessJsonLd } from "@/components/site/local-business-jsonld";
import { getPageSections } from "@/lib/data/sections";
import { fallbackHomeSections } from "@/lib/sections/fallback";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const sections = await getPageSections("home");

  return (
    <>
      <RenderSections sections={sections ?? fallbackHomeSections()} />
      <LocalBusinessJsonLd />
    </>
  );
}
