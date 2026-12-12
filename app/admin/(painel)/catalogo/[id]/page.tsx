// app/admin/(painel)/catalogo/[id]/page.tsx
/** Editar um item do catálogo. */
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ItemForm } from "@/components/admin/catalog/item-form";
import { AdminPageHeader } from "@/components/admin/page-header";
import { allowedItemTypes } from "@/lib/admin/catalog-form";
import { getAdminSettings } from "@/lib/admin/data";
import { requireAdminPage } from "@/lib/admin/session";
import { getSiteUrl } from "@/lib/env";
import { toMediaItem } from "@/lib/media";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Editar item" };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function EditItemPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();

  await requireAdminPage();
  const supabase = await createClient();

  const [{ data: item }, { data: categories }, settings] = await Promise.all([
    supabase
      .from("items")
      .select(
        `id, type, name, slug, category_id, description, price, promo_price, price_on_request, price_from,
         duration_minutes, is_featured, is_active, updated_at,
         item_images(position, media(id, path, url, alt, name, width, height))`,
      )
      .eq("id", id)
      .maybeSingle(),
    supabase.from("categories").select("id, name").order("position"),
    getAdminSettings(),
  ]);
  if (!item) notFound();

  const images = [...item.item_images]
    .sort((a, b) => a.position - b.position)
    .map((image) => toMediaItem(image.media));

  // Itens antigos de um tipo que a empresa não oferece mais continuam editáveis.
  const types = allowedItemTypes(settings);
  if (!types.includes(item.type)) types.push(item.type);

  return (
    <>
      <AdminPageHeader
        title={item.name}
        description={item.type === "service" ? "Serviço do catálogo." : "Produto do catálogo."}
        backHref="/admin/catalogo"
        backLabel="Catálogo"
      />
      <ItemForm
        key={item.updated_at}
        initial={{
          id: item.id,
          type: item.type,
          name: item.name,
          slug: item.slug,
          categoryId: item.category_id,
          description: item.description,
          price: item.price,
          promoPrice: item.promo_price,
          priceOnRequest: item.price_on_request,
          priceFrom: item.price_from,
          durationMinutes: item.duration_minutes,
          isFeatured: item.is_featured,
          isActive: item.is_active,
          imageIds: images.map((image) => image.id),
        }}
        initialImages={images}
        categories={categories ?? []}
        allowedTypes={types}
        siteUrl={getSiteUrl()}
        usesProfessionals={settings.use_professionals}
      />
    </>
  );
}
