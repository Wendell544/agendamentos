// app/admin/(painel)/catalogo/actions.ts
"use server";

/** Catálogo: categorias e itens (serviços e produtos). */
import { failure, fromZodError, success, type ActionResult } from "@/lib/admin/action";
import { friendlyDbError } from "@/lib/admin/errors";
import { revalidateSite } from "@/lib/admin/revalidate";
import { authorize, type ServerSupabase } from "@/lib/admin/session";
import { isSlugTaken, uniqueSlug } from "@/lib/admin/slug";
import { hasProducts, hasServices, normalizeSettings } from "@/lib/settings";
import {
  categorySchema,
  itemSchema,
  type CategoryValues,
  type ItemValues,
} from "@/lib/validations/catalog";

/* ------------------------------- Categorias ------------------------------- */

export async function saveCategory(values: CategoryValues): Promise<ActionResult<{ id: string }>> {
  const auth = await authorize();
  if ("error" in auth) return failure(auth.error);

  const parsed = categorySchema.safeParse(values);
  if (!parsed.success) return fromZodError(parsed.error);
  const { id, name, description, imageId, isActive } = parsed.data;
  const { supabase } = auth;

  let slug = parsed.data.slug;
  if (slug) {
    if (await isSlugTaken(supabase, "categories", slug, id)) {
      return failure("Esse endereço já é usado por outra categoria.", { slug: "Escolha outro endereço." });
    }
  } else {
    slug = await uniqueSlug(supabase, "categories", name, id);
  }

  const row = { name, slug, description, image_id: imageId, is_active: isActive };

  if (id) {
    const { error } = await supabase.from("categories").update(row).eq("id", id);
    if (error) return failure(friendlyDbError(error));
    revalidateSite();
    return success("Categoria salva!", { id });
  }

  const { data: last } = await supabase
    .from("categories")
    .select("position")
    .order("position", { ascending: false })
    .limit(1)
    .maybeSingle();
  const { data, error } = await supabase
    .from("categories")
    .insert({ ...row, position: (last?.position ?? -1) + 1 })
    .select("id")
    .single();
  if (error) return failure(friendlyDbError(error));
  revalidateSite();
  return success("Categoria criada!", { id: data.id });
}

export async function setCategoryActive(id: string, isActive: boolean): Promise<ActionResult> {
  const auth = await authorize();
  if ("error" in auth) return failure(auth.error);
  const { error } = await auth.supabase.from("categories").update({ is_active: isActive }).eq("id", id);
  if (error) return failure(friendlyDbError(error));
  revalidateSite();
  return success(isActive ? "Categoria ativada." : "Categoria desativada: não aparece mais no site.");
}

export async function deleteCategory(id: string): Promise<ActionResult> {
  const auth = await authorize();
  if ("error" in auth) return failure(auth.error);
  const { error } = await auth.supabase.from("categories").delete().eq("id", id);
  if (error) return failure(friendlyDbError(error, "Não foi possível excluir a categoria."));
  revalidateSite();
  return success("Categoria excluída. Os itens dela ficaram sem categoria.");
}

/* ---------------------------------- Itens --------------------------------- */

/** Grava as fotos do item na ordem escolhida. */
async function syncItemImages(supabase: ServerSupabase, itemId: string, imageIds: string[]) {
  const unique = [...new Set(imageIds)];
  const { data: current, error: readError } = await supabase
    .from("item_images")
    .select("id, media_id")
    .eq("item_id", itemId);
  if (readError) return readError;

  const removed = (current ?? []).filter((row) => !unique.includes(row.media_id)).map((row) => row.id);
  if (removed.length > 0) {
    const { error } = await supabase.from("item_images").delete().in("id", removed);
    if (error) return error;
  }
  if (unique.length > 0) {
    const rows = unique.map((mediaId, position) => ({ item_id: itemId, media_id: mediaId, position }));
    const { error } = await supabase.from("item_images").upsert(rows, { onConflict: "item_id,media_id" });
    if (error) return error;
  }
  return null;
}

export async function saveItem(values: ItemValues): Promise<ActionResult<{ id: string }>> {
  const auth = await authorize();
  if ("error" in auth) return failure(auth.error);

  const parsed = itemSchema.safeParse(values);
  if (!parsed.success) return fromZodError(parsed.error);
  const data = parsed.data;
  const { supabase } = auth;

  // O tipo precisa combinar com o que a empresa oferece (Configurações).
  // Itens antigos que já eram desse tipo continuam podendo ser editados.
  const [{ data: settingsRow }, { data: currentItem }] = await Promise.all([
    supabase.from("settings").select("*").limit(1).maybeSingle(),
    data.id
      ? supabase.from("items").select("type").eq("id", data.id).maybeSingle()
      : Promise.resolve({ data: null }),
  ]);
  if (data.id && !currentItem) return failure("Este item não existe mais. Atualize a página.");
  const settings = normalizeSettings(settingsRow);
  const keepsType = currentItem?.type === data.type;
  if (!keepsType && data.type === "service" && !hasServices(settings)) {
    return failure("Sua empresa está configurada só com produtos. Mude em Configurações para cadastrar serviços.");
  }
  if (!keepsType && data.type === "product" && !hasProducts(settings)) {
    return failure("Sua empresa está configurada só com serviços. Mude em Configurações para cadastrar produtos.");
  }

  let slug = data.slug;
  if (slug) {
    if (await isSlugTaken(supabase, "items", slug, data.id)) {
      return failure("Esse endereço já é usado por outro item.", { slug: "Escolha outro endereço." });
    }
  } else {
    slug = await uniqueSlug(supabase, "items", data.name, data.id);
  }

  const row = {
    type: data.type,
    name: data.name,
    slug,
    category_id: data.categoryId,
    description: data.description,
    price: data.priceOnRequest ? null : data.price,
    promo_price: data.priceOnRequest ? null : data.promoPrice,
    price_on_request: data.priceOnRequest,
    price_from: data.priceOnRequest ? false : data.priceFrom,
    duration_minutes: data.type === "service" ? data.durationMinutes : null,
    is_featured: data.isFeatured,
    is_active: data.isActive,
  };

  let itemId = data.id;
  if (itemId) {
    const { error } = await supabase.from("items").update(row).eq("id", itemId);
    if (error) return failure(friendlyDbError(error));
  } else {
    const { data: last } = await supabase
      .from("items")
      .select("position")
      .order("position", { ascending: false })
      .limit(1)
      .maybeSingle();
    const { data: created, error } = await supabase
      .from("items")
      .insert({ ...row, position: (last?.position ?? -1) + 1 })
      .select("id")
      .single();
    if (error) return failure(friendlyDbError(error));
    itemId = created.id;
  }

  const imageError = await syncItemImages(supabase, itemId, data.imageIds);
  if (imageError) {
    return failure(friendlyDbError(imageError, "O item foi salvo, mas não foi possível salvar as fotos."));
  }

  revalidateSite();
  return success(data.id ? "Item salvo! O site já foi atualizado." : "Item criado!", { id: itemId });
}

export async function setItemFlag(
  id: string,
  flag: "is_active" | "is_featured",
  value: boolean,
): Promise<ActionResult> {
  const auth = await authorize();
  if ("error" in auth) return failure(auth.error);
  if (flag !== "is_active" && flag !== "is_featured") return failure("Opção inválida.");

  const { error } = await auth.supabase
    .from("items")
    .update(flag === "is_active" ? { is_active: value } : { is_featured: value })
    .eq("id", id);
  if (error) return failure(friendlyDbError(error));
  revalidateSite();
  if (flag === "is_featured") return success(value ? "Marcado como destaque." : "Tirado dos destaques.");
  return success(value ? "Item ativado: já aparece no site." : "Item desativado: não aparece mais no site.");
}

export async function duplicateItem(id: string): Promise<ActionResult<{ id: string }>> {
  const auth = await authorize();
  if ("error" in auth) return failure(auth.error);
  const { supabase } = auth;

  const { data: original, error: readError } = await supabase
    .from("items")
    .select(
      "type, category_id, name, description, price, promo_price, price_on_request, price_from, duration_minutes, is_featured, position",
    )
    .eq("id", id)
    .maybeSingle();
  if (readError) return failure(friendlyDbError(readError));
  if (!original) return failure("Este item não existe mais. Atualize a página.");

  const name = `${original.name} (cópia)`.slice(0, 120);
  const slug = await uniqueSlug(supabase, "items", name);
  const { data: copy, error } = await supabase
    .from("items")
    .insert({ ...original, name, slug, is_active: false, is_featured: false })
    .select("id")
    .single();
  if (error) return failure(friendlyDbError(error, "Não foi possível duplicar o item."));

  // Copia as fotos e os profissionais ligados ao item.
  const [{ data: images }, { data: pros }] = await Promise.all([
    supabase.from("item_images").select("media_id, position").eq("item_id", id),
    supabase.from("professional_items").select("professional_id").eq("item_id", id),
  ]);
  if (images?.length) {
    await supabase.from("item_images").insert(images.map((image) => ({ ...image, item_id: copy.id })));
  }
  if (pros?.length) {
    await supabase
      .from("professional_items")
      .insert(pros.map((pro) => ({ professional_id: pro.professional_id, item_id: copy.id })));
  }

  // Coloca a cópia logo depois do original.
  const { data: all } = await supabase.from("items").select("id").order("position");
  const ids = (all ?? []).map((item) => item.id).filter((itemId) => itemId !== copy.id);
  ids.splice(ids.indexOf(id) + 1, 0, copy.id);
  await supabase.rpc("reorder_rows", { p_table: "items", p_ids: ids });

  revalidateSite();
  return success("Cópia criada (desativada). Revise e ative quando estiver pronta.", { id: copy.id });
}

export async function deleteItem(id: string): Promise<ActionResult> {
  const auth = await authorize();
  if ("error" in auth) return failure(auth.error);
  const { supabase } = auth;

  const { count } = await supabase
    .from("appointments")
    .select("id", { count: "exact", head: true })
    .eq("item_id", id)
    .in("status", ["pendente", "confirmado"])
    .gt("starts_at", new Date().toISOString());
  if (count && count > 0) {
    return failure(
      `Este serviço tem ${count} ${count === 1 ? "agendamento futuro" : "agendamentos futuros"}. Desative o item em vez de excluir, ou cancele esses agendamentos antes.`,
    );
  }

  const { error } = await supabase.from("items").delete().eq("id", id);
  if (error) return failure(friendlyDbError(error, "Não foi possível excluir o item."));
  revalidateSite();
  return success("Item excluído. As fotos continuam na biblioteca.");
}
