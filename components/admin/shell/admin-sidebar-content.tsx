// components/admin/shell/admin-sidebar-content.tsx
"use client";

/** Conteúdo do menu lateral (o mesmo no computador e no celular). */
import { ExternalLink, LogOut, UserRound } from "lucide-react";
import Link from "next/link";

import { signOut } from "@/app/admin/(acesso)/actions";
import { ROLE_LABELS, type AdminRole } from "@/lib/admin/session-types";
import type { BusinessType } from "@/lib/settings";

import { AdminNav } from "./admin-nav";

export type AdminSidebarProps = {
  role: AdminRole;
  email: string;
  businessName: string;
  businessType: BusinessType;
};

const linkClass =
  "flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground";

export function AdminSidebarContent({
  role,
  email,
  businessName,
  businessType,
  onNavigate,
}: AdminSidebarProps & { onNavigate?: () => void }) {
  const initial = businessName.trim().charAt(0).toUpperCase() || "P";

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 shrink-0 items-center gap-3 border-b px-5">
        <span
          className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary text-sm font-semibold text-primary-foreground"
          aria-hidden="true"
        >
          {initial}
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{businessName}</p>
          <p className="text-xs text-muted-foreground">Painel administrativo</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4">
        <AdminNav role={role} businessType={businessType} onNavigate={onNavigate} />
      </div>

      <div className="shrink-0 space-y-0.5 border-t p-3">
        <a href="/" target="_blank" rel="noopener noreferrer" className={linkClass}>
          <ExternalLink className="size-4" aria-hidden="true" />
          Ver o site
          <span className="sr-only">(abre em nova aba)</span>
        </a>
        <Link href="/admin/conta" onClick={onNavigate} className={linkClass}>
          <UserRound className="size-4" aria-hidden="true" />
          Minha conta
          <span className="ml-auto rounded bg-muted px-1.5 py-0.5 text-[0.7rem] font-medium text-muted-foreground">
            {ROLE_LABELS[role].label}
          </span>
        </Link>
        <form action={signOut}>
          <button type="submit" className={linkClass}>
            <LogOut className="size-4" aria-hidden="true" />
            Sair
          </button>
        </form>
        {email ? <p className="truncate px-3 pt-2 text-xs text-muted-foreground">{email}</p> : null}
      </div>
    </div>
  );
}
