// lib/sections/content.ts
/**
 * Limpeza do conteúdo das seções: garante que cada campo tenha o tipo
 * certo (o JSON do banco pode estar incompleto ou ter sido editado à mão).
 * Usado no site e no painel.
 */
import { normalizeHex } from "@/lib/theme/colors";

import {
  SECTION_BACKGROUNDS,
  SECTION_SPACINGS,
  type LinkValue,
  type ListItemField,
  type SectionContent,
  type SectionField,
  type SectionStyle,
} from "./types";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function normalizeLink(value: unknown, fallback: unknown): LinkValue {
  const base = isRecord(fallback) ? fallback : {};
  const source = isRecord(value) ? value : base;
  return {
    label: typeof source.label === "string" ? source.label : "",
    href: typeof source.href === "string" ? source.href : "",
  };
}

function normalizeField(
  field: SectionField | ListItemField,
  value: unknown,
  fallback: unknown,
): unknown {
  switch (field.type) {
    case "text":
    case "textarea":
      return typeof value === "string" ? value : typeof fallback === "string" ? fallback : "";
    case "link":
      return normalizeLink(value, fallback);
    case "image":
      return typeof value === "string" && value ? value : null;
    case "images": {
      const list = Array.isArray(value) ? value : [];
      const ids = list.filter((id): id is string => typeof id === "string" && id.length > 0);
      return field.max ? ids.slice(0, field.max) : ids;
    }
    case "select": {
      const allowed = field.options.map((option) => option.value);
      if (typeof value === "string" && allowed.includes(value)) return value;
      return typeof fallback === "string" && allowed.includes(fallback) ? fallback : allowed[0];
    }
    case "number": {
      const base = typeof fallback === "number" ? fallback : (field.min ?? 0);
      let number = typeof value === "number" && Number.isFinite(value) ? value : base;
      if (field.min !== undefined) number = Math.max(field.min, number);
      if (field.max !== undefined) number = Math.min(field.max, number);
      return number;
    }
    case "boolean":
      return typeof value === "boolean" ? value : fallback === true;
    case "list": {
      const list = Array.isArray(value) ? value : Array.isArray(fallback) ? fallback : [];
      const items = list.filter(isRecord).map((item) => {
        const result: Record<string, unknown> = {};
        for (const sub of field.fields) {
          result[sub.name] = normalizeField(sub, item[sub.name], undefined);
        }
        return result;
      });
      return field.max ? items.slice(0, field.max) : items;
    }
  }
}

/** Devolve o conteúdo com todos os campos no formato certo. */
export function normalizeContent<T extends SectionContent>(
  fields: SectionField[],
  defaults: T,
  raw: unknown,
): T {
  const source = isRecord(raw) ? raw : {};
  const result: SectionContent = {};
  for (const field of fields) {
    const value = field.name in source ? source[field.name] : defaults[field.name];
    result[field.name] = normalizeField(field, value, defaults[field.name]);
  }
  return result as T;
}

export const DEFAULT_SECTION_STYLE: SectionStyle = {
  background: "default",
  customColor: "#f5f5f4",
  spacing: "normal",
  anchor: "",
};

/** Âncora só com letras minúsculas, números e hífen. */
export function slugifyAnchor(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

export function normalizeStyle(raw: unknown, defaults: SectionStyle = DEFAULT_SECTION_STYLE): SectionStyle {
  const source = isRecord(raw) ? raw : {};
  const backgrounds = SECTION_BACKGROUNDS.map((option) => option.value) as string[];
  const spacings = SECTION_SPACINGS.map((option) => option.value) as string[];
  return {
    background:
      typeof source.background === "string" && backgrounds.includes(source.background)
        ? (source.background as SectionStyle["background"])
        : defaults.background,
    customColor: normalizeHex(source.customColor) ?? defaults.customColor,
    spacing:
      typeof source.spacing === "string" && spacings.includes(source.spacing)
        ? (source.spacing as SectionStyle["spacing"])
        : defaults.spacing,
    anchor: typeof source.anchor === "string" ? slugifyAnchor(source.anchor) : defaults.anchor,
  };
}

/** Todos os ids de fotos usados no conteúdo (para buscar de uma vez só). */
export function collectMediaIds(fields: SectionField[], content: SectionContent): string[] {
  const ids: string[] = [];
  for (const field of fields) {
    const value = content[field.name];
    if (field.type === "image" && typeof value === "string") ids.push(value);
    if (field.type === "images" && Array.isArray(value)) {
      ids.push(...value.filter((id): id is string => typeof id === "string"));
    }
    if (field.type === "list" && Array.isArray(value)) {
      const imageFields = field.fields.filter((sub) => sub.type === "image");
      for (const item of value) {
        if (!isRecord(item)) continue;
        for (const sub of imageFields) {
          const id = item[sub.name];
          if (typeof id === "string" && id) ids.push(id);
        }
      }
    }
  }
  return ids;
}
