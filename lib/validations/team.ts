// lib/validations/team.ts
/** Regras da Equipe (profissionais). */
import { z } from "zod";

import { optionalIdSchema, requiredText, text } from "./common";
import { checkWeek, weekShape } from "./hours";

export const professionalSchema = z
  .object({
    id: z.guid().nullable(),
    name: requiredText(80, "Informe o nome."),
    role: text(80),
    bio: text(1000),
    photoId: optionalIdSchema,
    isActive: z.boolean(),
    /** Serviços que a pessoa faz. Vazio = todos os serviços. */
    serviceIds: z.array(z.guid()).max(500),
    /** Usa horário próprio (senão, segue o horário geral). */
    customHours: z.boolean(),
    hours: weekShape,
  })
  .superRefine((value, ctx) => {
    if (value.customHours) checkWeek(value.hours, ctx, ["hours"]);
  });
export type ProfessionalValues = z.infer<typeof professionalSchema>;
