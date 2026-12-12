// lib/validations/pages.ts
/** Regras de Páginas e seções, menu, rodapé e textos. */
import { z } from "zod";

import type { SectionContent, SectionField } from "@/lib/sections/types";
import { PAGE_TEXT_FIELDS, type PageTextKey } from "@/lib/settings";

import { text } from "./common";

export const sectionSaveSchema = z.object({
  id: z.guid(),
  isActive: z.boolean(),
  content: z.record(z.string(), z.unknown()),
  style: z.record(z.string(), z.unknown()),
});
export type SectionSaveValues = z.infer<typeof sectionSaveSchema>;

/** Destino de um link: página do site, âncora, site externo, e-mail, telefone ou "whatsapp". */
export const hrefSchema = z
  .string()
  .trim()
  .min(1, "Informe o destino do link.")
  .max(500, "Endereço muito longo.")
  .refine(
    (value) =>
      value === "whatsapp" ||
      /^\/(?!\/)/.test(value) ||
      /^#[\w-]+$/.test(value) ||
      /^https?:\/\/[^\s]+\.[^\s]+/i.test(value) ||
      /^mailto:[^\s@]+@[^\s@]+$/i.test(value) ||
      /^tel:\+?[\d\s()-]{8,}$/i.test(value),
    "Destino inválido. Use uma página (/catalogo), uma seção (/#contato), um site (https://...) ou “whatsapp”.",
  );

/**
 * Confere os botões de uma seção. Botão sem texto fica escondido no site,
 * então o destino só é obrigatório quando há texto.
 * Devolve a mensagem do primeiro problema ou null se estiver tudo certo.
 */
export function findInvalidSectionLink(fields: SectionField[], content: SectionContent): string | null {
  const check = (label: string, value: unknown): string | null => {
    if (!value || typeof value !== "object") return null;
    const link = value as { label?: unknown; href?: unknown };
    const text = typeof link.label === "string" ? link.label.trim() : "";
    const href = typeof link.href === "string" ? link.href.trim() : "";
    if (!text && !href) return null;
    if (text && !href) return `Informe o destino do botão “${label}”.`;
    if (href && !hrefSchema.safeParse(href).success) return `O destino do botão “${label}” é inválido.`;
    return null;
  };

  for (const field of fields) {
    const value = content[field.name];
    if (field.type === "link") {
      const problem = check(field.label, value);
      if (problem) return problem;
    }
    if (field.type === "list" && Array.isArray(value)) {
      for (const [index, item] of value.entries()) {
        if (!item || typeof item !== "object") continue;
        for (const sub of field.fields) {
          if (sub.type !== "link") continue;
          const problem = check(`${sub.label} (${field.itemLabel} ${index + 1})`, (item as SectionContent)[sub.name]);
          if (problem) return problem;
        }
      }
    }
  }
  return null;
}

export const menuItemSchema = z.object({
  id: z.guid().nullable(),
  label: z.string().trim().min(1, "Informe o texto do link.").max(40, "Use no máximo 40 caracteres."),
  href: hrefSchema,
  openInNewTab: z.boolean(),
  isActive: z.boolean(),
});
export type MenuItemValues = z.infer<typeof menuItemSchema>;

export const menuSchema = z.object({
  location: z.enum(["header", "footer"]),
  items: z.array(menuItemSchema).max(20, "Use no máximo 20 links."),
});
export type MenuValues = z.infer<typeof menuSchema>;

export const footerSchema = z.object({
  about: text(400, "Texto"),
  show_contact: z.boolean(),
  show_social: z.boolean(),
  show_hours: z.boolean(),
  copyright: text(200, "Texto"),
  links_title: text(40, "Título"),
  contact_title: text(40, "Título"),
  hours_title: text(40, "Título"),
});
export type FooterValues = z.infer<typeof footerSchema>;

export const pageTextsSchema = z.object(
  Object.fromEntries(PAGE_TEXT_FIELDS.map((field) => [field.key, text(field.multiline ? 1000 : 160)])) as Record<
    PageTextKey,
    ReturnType<typeof text>
  >,
);
export type PageTextsValues = z.infer<typeof pageTextsSchema>;
