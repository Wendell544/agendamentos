// components/site/header-nav.tsx
"use client";

/** Links do menu no computador, com destaque na página atual. */
import { usePathname } from "next/navigation";

import type { MenuLink } from "@/lib/data/site";
import { cn } from "@/lib/utils";

import { SmartLink } from "./smart-link";

export function isActiveLink(pathname: string, href: string): boolean {
  if (href.includes("#")) return false;
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function HeaderNav({ links }: { links: MenuLink[] }) {
  const pathname = usePathname();

  if (links.length === 0) return null;

  return (
    <nav aria-label="Menu principal" className="hidden lg:block">
      <ul className="flex items-center gap-1">
        {links.map((link) => {
          const active = isActiveLink(pathname, link.href);
          return (
            <li key={link.id}>
              <SmartLink
                href={link.href}
                newTab={link.openInNewTab}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-header-foreground/10",
                  active ? "opacity-100" : "opacity-80 hover:opacity-100",
                )}
              >
                {link.label}
              </SmartLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
