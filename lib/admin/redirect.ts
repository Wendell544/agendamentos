// lib/admin/redirect.ts
/**
 * Depois do login, a pessoa volta para a tela que tentou abrir.
 * Por segurança, só aceitamos endereços do próprio painel (/admin...),
 * nunca um site externo.
 */
export function safeAdminRedirect(value: unknown, fallback = "/admin"): string {
  if (typeof value !== "string") return fallback;
  const path = value.trim();
  if (!path.startsWith("/admin")) return fallback;
  if (path.startsWith("//") || path.includes("\\") || /[\r\n]/.test(path)) return fallback;
  if (path.startsWith("/admin/login")) return fallback;
  return path;
}
