// components/admin/shell/admin-nav.tsx
"use client";

/** Lista de telas do painel, destacando a tela aberta. */
import Link from "next/link";
import { usePathname } from "next/navigation";

import { isNavActive, visibleNav } from "@/lib/admin/navigation";
import type { AdminRole } from "@/lib/admin/session-types";
import type { BusinessType } from "@/lib/settings";
import { cn } from "@/lib/utils";

type AdminNavProps = {
  role: AdminRole;
  businessType: BusinessType;
  onNavigate?: () => void;
};

export function AdminNav({ role, businessType, onNavigate }: AdminNavProps) {
  const pathname = usePathname();
  const items = visibleNav(role, businessType);

  return (
    <nav aria-label="Menu do painel">
      <ul className="flex flex-col gap-0.5">
        {items.map((item) => {
          const active = isNavActive(pathname, item.href);
          const Icon = item.icon;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
                  active && "bg-muted text-foreground",
                )}
              >
                <Icon className="size-4 shrink-0" aria-hidden="true" />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
