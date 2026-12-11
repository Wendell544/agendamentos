// lib/validations/settings.ts
/** Regras do formulário "Configurações". */
import { z } from "zod";

import type { SocialKey } from "@/lib/settings";

import {
  isHttpUrl,
  normalizeUrl,
  optionalEmailSchema,
  optionalPhoneSchema,
  optionalUrlSchema,
  requiredText,
  text,
} from "./common";

/** Quem digitar só "@suaempresa" ganha o endereço completo. */
const HANDLE_PREFIX: Partial<Record<SocialKey, string>> = {
  instagram: "https://instagram.com/",
  facebook: "https://facebook.com/",
  tiktok: "https://tiktok.com/@",
  youtube: "https://youtube.com/@",
  x: "https://x.com/",
  pinterest: "https://pinterest.com/",
  threads: "https://threads.net/@",
};

function socialUrl(network: SocialKey) {
  return z
    .string()
    .max(500, "Endereço muito longo.")
    .transform((value) => {
      const trimmed = value.trim();
      const prefix = HANDLE_PREFIX[network];
      if (prefix && /^@[\w.]+$/.test(trimmed)) return `${prefix}${trimmed.slice(1)}`;
      return normalizeUrl(trimmed);
    })
    .refine((value) => value === "" || isHttpUrl(value), "Endereço inválido. Cole o link do seu perfil.");
}

export const socialSchema = z.object({
  instagram: socialUrl("instagram"),
  facebook: socialUrl("facebook"),
  tiktok: socialUrl("tiktok"),
  youtube: socialUrl("youtube"),
  linkedin: socialUrl("linkedin"),
  x: socialUrl("x"),
  pinterest: socialUrl("pinterest"),
  threads: socialUrl("threads"),
} satisfies Record<SocialKey, unknown>);

export const settingsSchema = z.object({
  business_name: requiredText(100, "Informe o nome da empresa."),
  business_type: z.enum(["services", "products", "both"]),
  tagline: text(160, "Frase"),
  description: text(1000, "Descrição"),

  whatsapp: optionalPhoneSchema,
  phone: optionalPhoneSchema,
  email: optionalEmailSchema,
  address_line: text(200, "Endereço"),
  city: text(100, "Cidade"),
  state: text(50, "Estado"),
  postal_code: text(20, "CEP"),
  map_url: optionalUrlSchema,
  social: socialSchema,

  show_whatsapp_button: z.boolean(),
  whatsapp_message: text(500, "Mensagem"),

  timezone: z.string().trim().min(1, "Escolha o fuso horário.").max(64),
  booking_enabled: z.boolean(),
  use_professionals: z.boolean(),

  seo_title: text(70, "Título"),
  seo_description: text(300, "Descrição"),
});

export type SettingsValues = z.infer<typeof settingsSchema>;
