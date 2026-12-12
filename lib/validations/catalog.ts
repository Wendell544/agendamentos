// lib/validations/catalog.ts
/** Regras do Catálogo: categorias e itens (serviços e produtos). */
import { z } from "zod";

import { SLUG_PATTERN } from "@/lib/utils";

import { optionalIdSchema, requiredText, text } from "./common";

const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .max(80, "Use no máximo 80 caracteres.")
  .refine((value) => value === "" || SLUG_PATTERN.test(value), "Use só letras minúsculas, números e hífen. Ex.: corte-masculino");

const money = (label: string) =>
  z
    .number({ error: `${label}: digite só números.` })
    .min(0, `${label} não pode ser negativo.`)
    .max(9_999_999, `${label} muito alto.`)
    .nullable();

export const categorySchema = z.object({
  id: z.guid().nullable(),
  name: requiredText(80, "Informe o nome da categoria."),
  slug: slugSchema,
  description: text(500),
  imageId: optionalIdSchema,
  isActive: z.boolean(),
});
export type CategoryValues = z.infer<typeof categorySchema>;

export const MAX_ITEM_IMAGES = 12;

export const itemSchema = z
  .object({
    id: z.guid().nullable(),
    type: z.enum(["service", "product"]),
    name: requiredText(120, "Informe o nome."),
    slug: slugSchema,
    categoryId: optionalIdSchema,
    description: text(3000),
    price: money("O preço"),
    promoPrice: money("O preço promocional"),
    priceOnRequest: z.boolean(),
    priceFrom: z.boolean(),
    durationMinutes: z
      .number({ error: "Duração: digite só números." })
      .int("Use minutos inteiros.")
      .min(5, "A duração mínima é 5 minutos.")
      .max(1440, "A duração máxima é 24 horas.")
      .nullable(),
    isFeatured: z.boolean(),
    isActive: z.boolean(),
    imageIds: z.array(z.guid()).max(MAX_ITEM_IMAGES, `Use no máximo ${MAX_ITEM_IMAGES} fotos.`),
  })
  .superRefine((value, ctx) => {
    if (value.type === "service" && value.durationMinutes === null) {
      ctx.addIssue({ code: "custom", path: ["durationMinutes"], message: "Informe quanto tempo o serviço dura." });
    }
    if (!value.priceOnRequest && value.price === null) {
      ctx.addIssue({
        code: "custom",
        path: ["price"],
        message: "Informe o preço ou marque “Preço sob consulta”.",
      });
    }
    if (!value.priceOnRequest && value.promoPrice !== null && value.price !== null && value.promoPrice >= value.price) {
      ctx.addIssue({
        code: "custom",
        path: ["promoPrice"],
        message: "O preço promocional precisa ser menor que o preço normal.",
      });
    }
  });
export type ItemValues = z.infer<typeof itemSchema>;
