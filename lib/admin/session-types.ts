// lib/admin/session-types.ts
/** Tipos do login do painel que também são usados no navegador. */
export type AdminRole = "owner" | "editor";

export const ROLE_LABELS: Record<AdminRole, { label: string; help: string }> = {
  owner: {
    label: "Dono",
    help: "Acesso total, inclusive aparência do site e usuários.",
  },
  editor: {
    label: "Editor",
    help: "Cuida da agenda e do conteúdo. Não mexe na aparência nem nos usuários.",
  },
};
