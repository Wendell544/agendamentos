// lib/validations/theme.ts
/** Regras da tela "Aparência". */
import { z } from "zod";

import { findFont } from "@/lib/theme/font-list";
import type { ThemeColorKey } from "@/lib/theme/types";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/, "Cor inválida. Use o formato #RRGGBB.");
const fontKey = z.string().refine((key) => Boolean(findFont(key)), "Fonte inválida.");
const mediaId = z.guid().nullable();

export const themeColorsSchema = z.object({
  primary: hexColor,
  secondary: hexColor,
  highlight: hexColor,
  background: hexColor,
  foreground: hexColor,
  header: hexColor,
  footer: hexColor,
  button: hexColor,
} satisfies Record<ThemeColorKey, unknown>);

export const themeSchema = z.object({
  preset: z.string().trim().max(60),
  colors: themeColorsSchema,
  fontHeading: fontKey,
  fontBody: fontKey,
  radius: z.enum(["none", "soft", "round"]),
  buttonStyle: z.enum(["solid", "outline"]),
  mode: z.enum(["light", "dark"]),
  logoLightId: mediaId,
  logoDarkId: mediaId,
  faviconId: mediaId,
  shareImageId: mediaId,
});

export type ThemeValues = z.infer<typeof themeSchema>;
