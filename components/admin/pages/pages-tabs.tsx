// components/admin/pages/pages-tabs.tsx
/** Abas de "Páginas e seções": seções, menu, rodapé e textos. */
import { FileText, LayoutList, Menu, PanelBottom } from "lucide-react";
import Link from "next/link";

import { cn } from "@/lib/utils";

const TABS = [
  { href: "/admin/paginas", label: "Página inicial", icon: LayoutList },
  { href: "/admin/paginas/menu", label: "Menu", icon: Menu },
  { href: "/admin/paginas/rodape", label: "Rodapé", icon: PanelBottom },
  { href: "/admin/paginas/textos", label: "Textos das páginas", icon: FileText },
] as const;

export type PagesTab = (typeof TABS)[number]["href"];

export function PagesTabs({ current }: { current: PagesTab }) {
  return (
    <nav aria-label="Partes do site" className="-mx-4 mb-6 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      <ul className="inline-flex min-w-max gap-1 rounded-lg bg-muted p-1">
        {TABS.map((tab) => {
          const active = tab.href === current;
          const Icon = tab.icon;
          return (
            <li key={tab.href}>
              <Link
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex h-8 items-center gap-2 rounded-md px-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none",
                  active && "bg-background text-foreground shadow-sm",
                )}
              >
                <Icon className="size-4" aria-hidden="true" />
                {tab.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
