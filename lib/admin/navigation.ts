// lib/admin/navigation.ts
/** Menu do painel. Para adicionar uma tela nova, inclua um item aqui. */
import {
  CalendarDays,
  Clock,
  Contact,
  House,
  Images,
  LayoutTemplate,
  MessageSquareQuote,
  Palette,
  Settings,
  Tags,
  UserCog,
  Users,
  type LucideIcon,
} from "lucide-react";

import type { BusinessType } from "@/lib/settings";

import type { AdminRole } from "./session-types";

export type AdminNavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Só o dono vê (editor não acessa). */
  ownerOnly?: boolean;
  /** Só aparece quando a empresa trabalha com serviços (agenda). */
  needsServices?: boolean;
};

export const ADMIN_NAV: AdminNavItem[] = [
  { href: "/admin", label: "Início", icon: House },
  { href: "/admin/agenda", label: "Agenda", icon: CalendarDays, needsServices: true },
  { href: "/admin/aparencia", label: "Aparência", icon: Palette, ownerOnly: true },
  { href: "/admin/paginas", label: "Páginas e seções", icon: LayoutTemplate },
  { href: "/admin/fotos", label: "Fotos", icon: Images },
  { href: "/admin/catalogo", label: "Catálogo", icon: Tags },
  { href: "/admin/equipe", label: "Equipe", icon: Users },
  { href: "/admin/horarios", label: "Horários", icon: Clock, needsServices: true },
  { href: "/admin/depoimentos", label: "Depoimentos e perguntas", icon: MessageSquareQuote },
  { href: "/admin/clientes", label: "Clientes", icon: Contact, needsServices: true },
  { href: "/admin/configuracoes", label: "Configurações", icon: Settings },
  { href: "/admin/usuarios", label: "Usuários", icon: UserCog, ownerOnly: true },
];

/** Itens que a pessoa pode ver, conforme o papel e o tipo de negócio. */
export function visibleNav(role: AdminRole, businessType: BusinessType): AdminNavItem[] {
  return ADMIN_NAV.filter((item) => {
    if (item.ownerOnly && role !== "owner") return false;
    if (item.needsServices && businessType === "products") return false;
    return true;
  });
}

/** O item do menu corresponde à página aberta? */
export function isNavActive(pathname: string, href: string): boolean {
  if (href === "/admin") return pathname === "/admin";
  return pathname === href || pathname.startsWith(`${href}/`);
}
