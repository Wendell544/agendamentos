// lib/admin/catalog-form.ts
/** Dados comuns das telas "Novo item" e "Editar item". */
import "server-only";

import { hasProducts, hasServices, type SiteSettings } from "@/lib/settings";
import type { ItemValues } from "@/lib/validations/catalog";

/** Tipos de item que a empresa pode cadastrar (Configurações). */
export function allowedItemTypes(settings: Pick<SiteSettings, "business_type">): ItemValues["type"][] {
  const types: ItemValues["type"][] = [];
  if (hasServices(settings)) types.push("service");
  if (hasProducts(settings)) types.push("product");
  return types;
}
