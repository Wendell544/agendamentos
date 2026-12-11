// app/(site)/meu-agendamento/page.tsx
/** MEU AGENDAMENTO: o cliente consulta ou cancela com código + WhatsApp. */
import type { Metadata } from "next";

import { LookupForm } from "@/components/booking/lookup-form";
import { PageHeader } from "@/components/site/page-header";
import { getSettings } from "@/lib/data/site";
import { truncate } from "@/lib/metadata";

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  return {
    title: settings.page_texts.my_booking_title,
    description: truncate(settings.page_texts.my_booking_subtitle),
    alternates: { canonical: "/meu-agendamento" },
    robots: { index: false, follow: true },
  };
}

export default async function MyBookingPage({ searchParams }: PageProps) {
  const [params, settings] = await Promise.all([searchParams, getSettings()]);
  const code = Array.isArray(params.codigo) ? params.codigo[0] : params.codigo;

  return (
    <>
      <PageHeader title={settings.page_texts.my_booking_title} subtitle={settings.page_texts.my_booking_subtitle} />
      <div className="site-container py-8 sm:py-12">
        <LookupForm
          initialCode={(code ?? "").toUpperCase().slice(0, 12)}
          timezone={settings.timezone}
          whatsapp={settings.whatsapp}
          showProfessional={settings.use_professionals}
        />
      </div>
    </>
  );
}
