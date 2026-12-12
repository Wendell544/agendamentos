// components/admin/link-tabs.tsx
/** Abas que são links (cada aba tem o seu endereço). */
import Link from "next/link";

import { cn } from "@/lib/utils";

export type LinkTab = { href: string; label: string; icon?: React.ReactNode };

export function LinkTabs({ tabs, current, label }: { tabs: LinkTab[]; current: string; label: string }) {
  return (
    <nav aria-label={label} className="-mx-4 mb-6 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      <ul className="inline-flex min-w-max gap-1 rounded-lg bg-muted p-1">
        {tabs.map((tab) => {
          const active = tab.href === current;
          return (
            <li key={tab.href}>
              <Link
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex h-8 items-center gap-2 rounded-md px-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none [&_svg]:size-4",
                  active && "bg-background text-foreground shadow-sm",
                )}
              >
                {tab.icon}
                {tab.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
