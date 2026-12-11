// lib/validations/media.ts
/** Regras das fotos da biblioteca. */
import { z } from "zod";

import { ACCEPTED_IMAGE_TYPES, MAX_UPLOAD_BYTES } from "@/lib/media";

export const newMediaSchema = z.object({
  path: z
    .string()
    .regex(/^[a-z0-9][a-z0-9/_.-]{3,200}$/, "Caminho de arquivo inválido.")
    .refine((path) => !path.includes(".."), "Caminho de arquivo inválido."),
  name: z.string().trim().max(200).default(""),
  alt: z.string().trim().max(300).default(""),
  width: z.number().int().positive().max(20000).nullable(),
  height: z.number().int().positive().max(20000).nullable(),
  size: z.number().int().positive().max(MAX_UPLOAD_BYTES),
  mimeType: z.enum(ACCEPTED_IMAGE_TYPES),
});
export type NewMediaValues = z.input<typeof newMediaSchema>;

export const mediaAltSchema = z.object({
  id: z.guid(),
  alt: z.string().trim().max(300, "Use no máximo 300 caracteres."),
});
export type MediaAltValues = z.infer<typeof mediaAltSchema>;
