// components/site/mobile-nav.tsx
"use client";

/** Menu do celular: botão "☰" que abre uma gaveta lateral. */
import { Menu } from "lucide-react";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import type { MenuLink } from "@/lib/data/site";
import { cn } from "@/lib/utils";

import { isActiveLink } from "./header-nav";
import { SmartLink } from "./smart-link";

type MobileNavProps = {
  businessName: string;
  links: MenuLink[];
  cta: { label: string; href: string } | null;
  /** Ícones das redes sociais (opcional) */
  footer?: ReactNode;
};

export function MobileNav({ businessName, links, cta, footer }: MobileNavProps) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="text-header-foreground hover:bg-header-foreground/10 hover:text-header-foreground lg:hidden"
          aria-label="Abrir menu"
        >
          <Menu className="size-6" />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-[85vw] max-w-sm gap-0 p-0">
        <SheetHeader className="border-b p-5">
          <SheetTitle className="font-heading text-lg">{businessName}</SheetTitle>
          <SheetDescription className="sr-only">Menu de navegação do site</SheetDescription>
        </SheetHeader>
        <nav aria-label="Menu" className="flex-1 overflow-y-auto p-3">
          <ul className="flex flex-col gap-1">
            {links.map((link) => {
              const active = isActiveLink(pathname, link.href);
              return (
                <li key={link.id}>
                  <SmartLink
                    href={link.href}
                    newTab={link.openInNewTab}
                    onClick={() => setOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex min-h-12 items-center rounded-md px-4 text-base font-medium transition-colors hover:bg-muted",
                      active && "bg-muted",
                    )}
                  >
                    {link.label}
                  </SmartLink>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="flex flex-col gap-4 border-t p-5">
          {cta ? (
            <Button asChild variant="theme" size="xl" className="w-full">
              <SmartLink href={cta.href} onClick={() => setOpen(false)}>
                {cta.label}
              </SmartLink>
            </Button>
          ) : null}
          {footer}
        </div>
      </SheetContent>
    </Sheet>
  );
}
