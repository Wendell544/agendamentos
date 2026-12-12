// lib/links.ts
/** Links usados em menus e botões editáveis no painel. */
import type { SiteSettings } from "./settings";
import { whatsappLink } from "./whatsapp";

/** Valor especial: o botão abre o WhatsApp da empresa com a mensagem padrão. */
export const WHATSAPP_HREF = "whatsapp";

/** Sugestões de destino mostradas no painel ao editar um link. */
export const LINK_SUGGESTIONS = [
  { label: "Página inicial", href: "/" },
  { label: "Catálogo", href: "/catalogo" },
  { label: "Agendar horário", href: "/agendar" },
  { label: "Meu agendamento", href: "/meu-agendamento" },
  { label: "WhatsApp da empresa", href: WHATSAPP_HREF },
];

/** Endereço externo (outro site, e-mail ou telefone)? */
export function isExternalHref(href: string): boolean {
  return /^(https?:|mailto:|tel:|\/\/)/i.test(href);
}

/** Abre em outra aba? (só sites externos) */
export function opensInNewTab(href: string): boolean {
  return /^(https?:)?\/\//i.test(href);
}

/** Converte o valor salvo no banco no endereço final (ou null se vazio). */
export function resolveHref(
  href: string | null | undefined,
  settings: Pick<SiteSettings, "whatsapp" | "whatsapp_message">,
): string | null {
  const value = href?.trim();
  if (!value) return null;
  if (value === WHATSAPP_HREF) {
    return whatsappLink(settings.whatsapp, settings.whatsapp_message);
  }
  return value;
}

/** Destino sugerido no painel (páginas do site e seções da página inicial). */
export type LinkTarget = { label: string; href: string; group: "page" | "section" };

/** Explica em palavras para onde o link leva (aparece abaixo do campo no painel). */
export function describeHref(href: string, targets: LinkTarget[] = []): string {
  const value = href.trim();
  if (!value) return "";
  if (value === WHATSAPP_HREF) return "Abre uma conversa no WhatsApp da empresa.";
  const known = targets.find((target) => target.href === value);
  if (known) {
    return known.group === "section" ? `Rola até a seção “${known.label}”.` : `Abre a página “${known.label}”.`;
  }
  if (/^\/?#/.test(value)) return "Rola até uma seção da página inicial.";
  if (/^mailto:/i.test(value)) return "Abre o programa de e-mail do visitante.";
  if (/^tel:/i.test(value)) return "Liga para o número informado (no celular).";
  if (/^https?:\/\//i.test(value)) return "Abre outro site.";
  if (value.startsWith("/")) return "Abre uma página deste site.";
  return "";
}
