// app/admin/(painel)/paginas/menu/page.tsx
/** MENU: links do topo do site e do rodapé. */
import { Menu, PanelBottom } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { FormSection } from "@/components/admin/form-section";
import { AdminPageHeader } from "@/components/admin/page-header";
import { MenuEditor, type MenuDraft } from "@/components/admin/pages/menu-editor";
import { PagesTabs } from "@/components/admin/pages/pages-tabs";
import { getAdminSettings } from "@/lib/admin/data";
import { buildLinkTargets, loadSectionAnchors } from "@/lib/admin/link-targets";
import { requireAdminPage } from "@/lib/admin/session";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Menu" };

export default async function MenuPage() {
  await requireAdminPage();
  const supabase = await createClient();

  const [{ data }, settings, anchors] = await Promise.all([
    supabase
      .from("menu_items")
      .select("id, label, href, location, open_in_new_tab, is_active, updated_at")
      .order("position"),
    getAdminSettings(),
    loadSectionAnchors(supabase),
  ]);

  const rows = data ?? [];
  const targets = buildLinkTargets(settings, anchors);
  const toDrafts = (location: "header" | "footer"): MenuDraft[] =>
    rows
      .filter((row) => row.location === location)
      .map((row) => ({
        id: row.id,
        dbId: row.id,
        label: row.label,
        href: row.href,
        openInNewTab: row.open_in_new_tab,
        isActive: row.is_active,
      }));
  const version = (location: "header" | "footer") =>
    rows
      .filter((row) => row.location === location)
      .map((row) => `${row.id}:${row.updated_at}`)
      .join("|");

  return (
    <>
      <AdminPageHeader
        title="Páginas e seções"
        description="Escolha os links que aparecem no topo e no rodapé do site."
      />
      <PagesTabs current="/admin/paginas/menu" />
      <div className="flex flex-col gap-6">
        <FormSection
          title="Menu do topo"
          icon={<Menu />}
          description={
            <>
              Aparece no cabeçalho de todas as páginas. No celular, vira o menu ☰. O botão de destaque do cabeçalho
              (ex.: “Agendar horário”) é editado em{" "}
              <Link href="/admin/paginas/textos" className="font-medium text-primary underline-offset-4 hover:underline">
                Textos das páginas
              </Link>
              .
            </>
          }
          plain
        >
          <MenuEditor
            key={version("header")}
            location="header"
            initialItems={toDrafts("header")}
            targets={targets}
            emptyText="O menu do topo está vazio. Só a logo e o botão de destaque aparecem."
          />
        </FormSection>

        <FormSection
          title="Links do rodapé"
          icon={<PanelBottom />}
          description="Aparecem no rodapé, na coluna “Links”. Os contatos e redes sociais são mostrados automaticamente."
          plain
        >
          <MenuEditor
            key={version("footer")}
            location="footer"
            initialItems={toDrafts("footer")}
            targets={targets}
            emptyText="Nenhum link no rodapé."
          />
        </FormSection>

        <p className="text-sm text-muted-foreground">
          Dica: para levar a uma seção da página inicial, use o nome da âncora da seção, como{" "}
          <code className="rounded bg-muted px-1">/#contato</code>. A âncora de cada seção fica em Editar → Aparência da
          seção.
        </p>
      </div>
    </>
  );
}
