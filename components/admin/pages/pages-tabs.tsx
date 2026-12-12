// components/admin/pages/pages-tabs.tsx
/** Abas de "Páginas e seções": seções, menu, rodapé e textos. */
import { FileText, LayoutList, Menu, PanelBottom } from "lucide-react";

import { LinkTabs } from "@/components/admin/link-tabs";

const TABS = [
  { href: "/admin/paginas", label: "Página inicial", icon: <LayoutList aria-hidden="true" /> },
  { href: "/admin/paginas/menu", label: "Menu", icon: <Menu aria-hidden="true" /> },
  { href: "/admin/paginas/rodape", label: "Rodapé", icon: <PanelBottom aria-hidden="true" /> },
  { href: "/admin/paginas/textos", label: "Textos das páginas", icon: <FileText aria-hidden="true" /> },
] as const;

export type PagesTab = (typeof TABS)[number]["href"];

export function PagesTabs({ current }: { current: PagesTab }) {
  return <LinkTabs tabs={[...TABS]} current={current} label="Partes do site" />;
}
