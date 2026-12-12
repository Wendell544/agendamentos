// lib/validations/content.ts
/** Regras de Depoimentos e Perguntas frequentes. */
import { z } from "zod";

import { optionalIdSchema, requiredText, text } from "./common";

export const testimonialSchema = z.object({
  id: z.guid().nullable(),
  name: requiredText(80, "Informe o nome do cliente."),
  subtitle: text(80),
  text: requiredText(1000, "Escreva o depoimento."),
  rating: z.number().int().min(1, "Escolha de 1 a 5 estrelas.").max(5, "Escolha de 1 a 5 estrelas."),
  photoId: optionalIdSchema,
  isActive: z.boolean(),
});
export type TestimonialValues = z.infer<typeof testimonialSchema>;

export const faqSchema = z.object({
  id: z.guid().nullable(),
  question: requiredText(200, "Escreva a pergunta."),
  answer: requiredText(2000, "Escreva a resposta."),
  isActive: z.boolean(),
});
export type FaqValues = z.infer<typeof faqSchema>;
