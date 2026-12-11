// components/admin/shell/admin-mobile-bar.tsx
"use client";

/** Barra do topo no celular, com o botão que abre o menu. */
import { ExternalLink, Menu } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

import { AdminSidebarContent, type AdminSidebarProps } from "./admin-sidebar-content";

export function AdminMobileBar(props: AdminSidebarProps) {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b bg-background px-3 lg:hidden">
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon" aria-label="Abrir o menu">
            <Menu />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-72 gap-0 p-0">
          <SheetHeader className="sr-only">
            <SheetTitle>Menu do painel</SheetTitle>
            <SheetDescription>Escolha a tela que deseja abrir.</SheetDescription>
          </SheetHeader>
          <AdminSidebarContent {...props} onNavigate={() => setOpen(false)} />
        </SheetContent>
      </Sheet>
      <p className="min-w-0 flex-1 truncate font-semibold">{props.businessName}</p>
      <Button asChild variant="outline" size="sm">
        <a href="/" target="_blank" rel="noopener noreferrer">
          <ExternalLink />
          Ver site
        </a>
      </Button>
    </header>
  );
}
