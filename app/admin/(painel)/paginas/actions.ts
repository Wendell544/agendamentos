// app/admin/(painel)/paginas/actions.ts
"use server";

/** Páginas e seções, menu, rodapé e textos das páginas. */
import { failure, fromZodError, success, type ActionResult } from "@/lib/admin/action";
import { friendlyDbError } from "@/lib/admin/errors";
import { revalidateSite } from "@/lib/admin/revalidate";
import { authorize } from "@/lib/admin/session";
import { normalizeContent, normalizeStyle } from "@/lib/sections/content";
import { getSectionDefinition } from "@/lib/sections/registry";
import {
  findInvalidSectionLink,
  footerSchema,
  menuSchema,
  pageTextsSchema,
  sectionSaveSchema,
  type FooterValues,
  type MenuValues,
  type PageTextsValues,
  type SectionSaveValues,
} from "@/lib/validations/pages";
import type { Json } from "@/types/database";

const PAGE = "home";
const MAX_TEXT = 5000;

/** Corta textos gigantes (proteção contra dados estranhos). */
function clampStrings(value: unknown): unknown {
  if (typeof value === "string") return value.slice(0, MAX_TEXT);
  if (Array.isArray(value)) return value.slice(0, 100).map(clampStrings);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, clampStrings(item)]));
  }
  return value;
}

/* -------------------------------- Seções -------------------------------- */

export async function addSection(type: string): Promise<ActionResult<{ id: string }>> {
  const auth = await authorize();
  if ("error" in auth) return failure(auth.error);

  const definition = getSectionDefinition(type);
  if (!definition) return failure("Tipo de seção inválido.");
  const { supabase } = auth;

  const { data: last } = await supabase
    .from("sections")
    .select("position")
    .eq("page", PAGE)
    .order("position", { ascending: false })
    .limit(1)
    .maybeSingle();

  const { data, error } = await supabase
    .from("sections")
    .insert({
      page: PAGE,
      type,
      position: (last?.position ?? -1) + 1,
      is_active: true,
      content: definition.defaultContent as Json,
      style: definition.defaultStyle as Json,
    })
    .select("id")
    .single();

  if (error) return failure(friendlyDbError(error, "Não foi possível adicionar a seção."));
  revalidateSite();
  return success("Seção adicionada no fim da página. Agora personalize o conteúdo.", { id: data.id });
}

export async function saveSection(values: SectionSaveValues): Promise<ActionResult> {
  const auth = await authorize();
  if ("error" in auth) return failure(auth.error);

  const parsed = sectionSaveSchema.safeParse(values);
  if (!parsed.success) return fromZodError(parsed.error);
  const { supabase } = auth;

  const { data: row, error: readError } = await supabase
    .from("sections")
    .select("type")
    .eq("id", parsed.data.id)
    .maybeSingle();
  if (readError) return failure(friendlyDbError(readError));
  if (!row) return failure("Esta seção não existe mais. Atualize a página.");

  const definition = getSectionDefinition(row.type);
  if (!definition) return failure("Este tipo de seção não existe mais no sistema. Você pode excluí-la.");

  const content = normalizeContent(definition.fields, definition.defaultContent, clampStrings(parsed.data.content));
  const style = normalizeStyle(parsed.data.style, definition.defaultStyle);

  const linkProblem = findInvalidSectionLink(definition.fields, content);
  if (linkProblem) return failure(linkProblem);

  const { error } = await supabase
    .from("sections")
    .update({ content: content as Json, style: style as Json, is_active: parsed.data.isActive })
    .eq("id", parsed.data.id);

  if (error) return failure(friendlyDbError(error));
  revalidateSite();
  return success("Seção salva! O site já foi atualizado.");
}

export async function setSectionActive(id: string, isActive: boolean): Promise<ActionResult> {
  const auth = await authorize();
  if ("error" in auth) return failure(auth.error);

  const { error } = await auth.supabase.from("sections").update({ is_active: isActive }).eq("id", id);
  if (error) return failure(friendlyDbError(error));
  revalidateSite();
  return success(isActive ? "Seção ativada: já aparece no site." : "Seção desativada: não aparece mais no site.");
}

export async function duplicateSection(id: string): Promise<ActionResult<{ id: string }>> {
  const auth = await authorize();
  if ("error" in auth) return failure(auth.error);
  const { supabase } = auth;

  const { data: original, error: readError } = await supabase
    .from("sections")
    .select("page, type, content, style")
    .eq("id", id)
    .maybeSingle();
  if (readError) return failure(friendlyDbError(readError));
  if (!original) return failure("Esta seção não existe mais. Atualize a página.");

  const { data: copy, error } = await supabase
    .from("sections")
    .insert({ ...original, is_active: false, position: 9999 })
    .select("id")
    .single();
  if (error) return failure(friendlyDbError(error, "Não foi possível duplicar a seção."));

  // Coloca a cópia logo abaixo da original.
  const { data: all } = await supabase
    .from("sections")
    .select("id")
    .eq("page", original.page)
    .order("position");
  const ids = (all ?? []).map((section) => section.id).filter((sectionId) => sectionId !== copy.id);
  ids.splice(ids.indexOf(id) + 1, 0, copy.id);
  await supabase.rpc("reorder_rows", { p_table: "sections", p_ids: ids });

  revalidateSite();
  return success("Cópia criada logo abaixo (desativada). Edite e ative quando estiver pronta.", { id: copy.id });
}

export async function deleteSection(id: string): Promise<ActionResult> {
  const auth = await authorize();
  if ("error" in auth) return failure(auth.error);

  const { error } = await auth.supabase.from("sections").delete().eq("id", id);
  if (error) return failure(friendlyDbError(error, "Não foi possível excluir a seção."));
  revalidateSite();
  return success("Seção excluída.");
}

/* --------------------------------- Menu --------------------------------- */

export async function saveMenu(values: MenuValues): Promise<ActionResult> {
  const auth = await authorize();
  if ("error" in auth) return failure(auth.error);

  const parsed = menuSchema.safeParse(values);
  if (!parsed.success) return fromZodError(parsed.error);
  const { location, items } = parsed.data;
  const { supabase } = auth;

  const { data: existing, error: readError } = await supabase.from("menu_items").select("id").eq("location", location);
  if (readError) return failure(friendlyDbError(readError));

  const keep = new Set(items.map((item) => item.id).filter(Boolean));
  const removed = (existing ?? []).map((row) => row.id).filter((id) => !keep.has(id));
  if (removed.length > 0) {
    const { error } = await supabase.from("menu_items").delete().in("id", removed);
    if (error) return failure(friendlyDbError(error));
  }

  if (items.length > 0) {
    const rows = items.map((item, index) => ({
      id: item.id ?? crypto.randomUUID(),
      location,
      label: item.label,
      href: item.href,
      open_in_new_tab: item.openInNewTab,
      is_active: item.isActive,
      position: index,
    }));
    const { error } = await supabase.from("menu_items").upsert(rows, { onConflict: "id" });
    if (error) return failure(friendlyDbError(error));
  }

  revalidateSite();
  return success(location === "header" ? "Menu salvo!" : "Links do rodapé salvos!");
}

/* ---------------------------- Rodapé e textos ---------------------------- */

export async function saveFooter(values: FooterValues): Promise<ActionResult> {
  const auth = await authorize();
  if ("error" in auth) return failure(auth.error);

  const parsed = footerSchema.safeParse(values);
  if (!parsed.success) return fromZodError(parsed.error);

  const { error } = await auth.supabase
    .from("settings")
    .update({ footer: parsed.data })
    .eq("singleton", true);
  if (error) return failure(friendlyDbError(error));

  revalidateSite();
  return success("Rodapé salvo!");
}

export async function savePageTexts(values: PageTextsValues): Promise<ActionResult> {
  const auth = await authorize();
  if ("error" in auth) return failure(auth.error);

  const parsed = pageTextsSchema.safeParse(values);
  if (!parsed.success) return fromZodError(parsed.error);

  const { error } = await auth.supabase
    .from("settings")
    .update({ page_texts: parsed.data })
    .eq("singleton", true);
  if (error) return failure(friendlyDbError(error));

  revalidateSite();
  return success("Textos salvos! O site já foi atualizado.");
}
