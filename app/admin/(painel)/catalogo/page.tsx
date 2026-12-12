// app/admin/(painel)/catalogo/page.tsx
/** CATÁLOGO: lista de serviços e produtos. */
import { Plus, Tags } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { ItemsManager, type ItemRow } from "@/components/admin/catalog/items-manager";
import { AdminPageHeader } from "@/components/admin/page-header";
import { Button } from "@/components/ui/button";
import { getAdminSettings } from "@/lib/admin/data";
import { requireAdminPage } from "@/lib/admin/session";
import { toMediaItem } from "@/lib/media";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Catálogo" };

const MEDIA_COLUMNS = "id, path, url, alt, name, width, height";

export default async function CatalogPage() {
  await requireAdminPage();
  const supabase = await createClient();

  const [{ data: items }, { data: categories }, settings] = await Promise.all([
    supabase
      .from("items")
      .select(
        `id, type, name, slug, category_id, price, promo_price, price_on_request, price_from,
         duration_minutes, is_featured, is_active,
         category:categories(name),
         item_images(position, media(${MEDIA_COLUMNS}))`,
      )
      .order("position"),
    supabase.from("categories").select("id, name").order("position"),
    getAdminSettings(),
  ]);

  const rows: ItemRow[] = (items ?? []).map((item) => {
    const cover = [...item.item_images].sort((a, b) => a.position - b.position)[0]?.media;
    return {
      id: item.id,
      type: item.type,
      name: item.name,
      slug: item.slug,
      categoryId: item.category_id,
      categoryName: item.category?.name ?? null,
      price: item.price,
      promoPrice: item.promo_price,
      priceOnRequest: item.price_on_request,
      priceFrom: item.price_from,
      durationMinutes: item.duration_minutes,
      isFeatured: item.is_featured,
      isActive: item.is_active,
      cover: cover ? toMediaItem(cover) : null,
    };
  });

  const label =
    settings.business_type === "services"
      ? "seus serviços"
      : settings.business_type === "products"
        ? "seus produtos"
        : "seus serviços e produtos";

  return (
    <>
      <AdminPageHeader
        title="Catálogo"
        description={`Cadastre ${label} com fotos, preço e descrição. A estrela marca os destaques da página inicial.`}
        actions={
          <>
            <Button variant="outline" asChild>
              <Link href="/admin/catalogo/categorias">
                <Tags />
                Categorias
              </Link>
            </Button>
            <Button asChild>
              <Link href="/admin/catalogo/novo">
                <Plus />
                Novo item
              </Link>
            </Button>
          </>
        }
      />
      <ItemsManager
        initialRows={rows}
        categories={categories ?? []}
        showTypeFilter={settings.business_type === "both"}
      />
    </>
  );
}
