// app/admin/(painel)/catalogo/novo/page.tsx
/** Novo item do catálogo. */
import type { Metadata } from "next";

import { ItemForm } from "@/components/admin/catalog/item-form";
import { AdminPageHeader } from "@/components/admin/page-header";
import { allowedItemTypes } from "@/lib/admin/catalog-form";
import { getAdminSettings } from "@/lib/admin/data";
import { requireAdminPage } from "@/lib/admin/session";
import { getSiteUrl } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { firstParam } from "@/lib/utils";

export const metadata: Metadata = { title: "Novo item" };

export default async function NewItemPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdminPage();
  const [params, settings, supabase] = await Promise.all([searchParams, getAdminSettings(), createClient()]);
  const { data: categories } = await supabase.from("categories").select("id, name").order("position");

  const types = allowedItemTypes(settings);
  const askedType = firstParam(params.tipo);
  const type = types.find((option) => option === askedType) ?? types[0] ?? "service";

  return (
    <>
      <AdminPageHeader
        title={types.length === 1 ? (type === "service" ? "Novo serviço" : "Novo produto") : "Novo item"}
        description="Preencha as informações e clique em Criar. Você pode mudar tudo depois."
        backHref="/admin/catalogo"
        backLabel="Catálogo"
      />
      <ItemForm
        initial={{
          id: null,
          type,
          name: "",
          slug: "",
          categoryId: null,
          description: "",
          price: null,
          promoPrice: null,
          priceOnRequest: false,
          priceFrom: false,
          durationMinutes: type === "service" ? 30 : null,
          isFeatured: false,
          isActive: true,
          imageIds: [],
        }}
        initialImages={[]}
        categories={categories ?? []}
        allowedTypes={types}
        siteUrl={getSiteUrl()}
        usesProfessionals={settings.use_professionals}
      />
    </>
  );
}
