// app/admin/(painel)/depoimentos/page.tsx
/** DEPOIMENTOS E PERGUNTAS FREQUENTES. */
import { CircleHelp, MessageSquareQuote } from "lucide-react";
import type { Metadata } from "next";

import { FaqsManager, type FaqRow } from "@/components/admin/content/faqs-manager";
import { TestimonialsManager, type TestimonialRow } from "@/components/admin/content/testimonials-manager";
import { LinkTabs } from "@/components/admin/link-tabs";
import { AdminPageHeader } from "@/components/admin/page-header";
import { requireAdminPage } from "@/lib/admin/session";
import { toMediaItem } from "@/lib/media";
import { createClient } from "@/lib/supabase/server";
import { firstParam } from "@/lib/utils";

export const metadata: Metadata = { title: "Depoimentos e perguntas" };

export default async function ContentPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdminPage();
  const params = await searchParams;
  const tab = firstParam(params.aba) === "perguntas" ? "perguntas" : "depoimentos";
  const supabase = await createClient();

  let content: React.ReactNode;
  if (tab === "perguntas") {
    const { data } = await supabase.from("faqs").select("id, question, answer, is_active").order("position");
    const rows: FaqRow[] = (data ?? []).map((faq) => ({
      id: faq.id,
      question: faq.question,
      answer: faq.answer,
      isActive: faq.is_active,
    }));
    content = <FaqsManager initialRows={rows} />;
  } else {
    const { data } = await supabase
      .from("testimonials")
      .select("id, name, subtitle, text, rating, photo_id, is_active, photo:media(id, path, url, alt, name, width, height)")
      .order("position");
    const rows: TestimonialRow[] = (data ?? []).map((item) => ({
      id: item.id,
      name: item.name,
      subtitle: item.subtitle,
      text: item.text,
      rating: item.rating,
      photoId: item.photo_id,
      isActive: item.is_active,
      photo: item.photo ? toMediaItem(item.photo) : null,
    }));
    content = <TestimonialsManager initialRows={rows} />;
  }

  return (
    <>
      <AdminPageHeader
        title="Depoimentos e perguntas"
        description="Aparecem nas seções Depoimentos e Perguntas frequentes da página inicial."
      />
      <LinkTabs
        label="Tipo de conteúdo"
        current={tab === "perguntas" ? "/admin/depoimentos?aba=perguntas" : "/admin/depoimentos"}
        tabs={[
          { href: "/admin/depoimentos", label: "Depoimentos", icon: <MessageSquareQuote aria-hidden="true" /> },
          {
            href: "/admin/depoimentos?aba=perguntas",
            label: "Perguntas frequentes",
            icon: <CircleHelp aria-hidden="true" />,
          },
        ]}
      />
      {content}
    </>
  );
}
