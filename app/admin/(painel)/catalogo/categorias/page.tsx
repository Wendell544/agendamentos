// app/admin/(painel)/catalogo/categorias/page.tsx
/** CATEGORIAS do catálogo. */
import type { Metadata } from "next";

import { CategoriesManager, type CategoryRow } from "@/components/admin/catalog/categories-manager";
import { AdminPageHeader } from "@/components/admin/page-header";
import { requireAdminPage } from "@/lib/admin/session";
import { toMediaItem } from "@/lib/media";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Categorias" };

export default async function CategoriesPage() {
  await requireAdminPage();
  const supabase = await createClient();

  const [{ data: categories }, { data: items }] = await Promise.all([
    supabase
      .from("categories")
      .select("id, name, slug, description, image_id, is_active, image:media(id, path, url, alt, name, width, height)")
      .order("position"),
    supabase.from("items").select("category_id"),
  ]);

  const counts = new Map<string, number>();
  for (const item of items ?? []) {
    if (item.category_id) counts.set(item.category_id, (counts.get(item.category_id) ?? 0) + 1);
  }

  const rows: CategoryRow[] = (categories ?? []).map((category) => ({
    id: category.id,
    name: category.name,
    slug: category.slug,
    description: category.description,
    imageId: category.image_id,
    isActive: category.is_active,
    image: category.image ? toMediaItem(category.image) : null,
    itemCount: counts.get(category.id) ?? 0,
  }));

  return (
    <>
      <AdminPageHeader
        title="Categorias"
        description="Agrupe seus serviços e produtos. Arraste para mudar a ordem em que aparecem no site."
        backHref="/admin/catalogo"
        backLabel="Catálogo"
      />
      <CategoriesManager initialRows={rows} />
    </>
  );
}
