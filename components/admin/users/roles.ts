// components/admin/users/roles.ts
/** Nomes e explicações dos papéis do painel. */
import type { AdminRole } from "@/lib/admin/session-types";

export const ROLE_INFO: Record<AdminRole, { label: string; help: string }> = {
  owner: {
    label: "Dono",
    help: "Pode tudo: aparência, usuários, tipo do negócio, fuso horário e regras principais.",
  },
  editor: {
    label: "Editor",
    help: "Cuida do dia a dia: agenda, catálogo, fotos, páginas, textos e horários. Não mexe em aparência nem em usuários.",
  },
};
