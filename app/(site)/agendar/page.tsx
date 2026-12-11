// app/(site)/agendar/page.tsx
/** AGENDAR: agendamento online passo a passo, sem precisar de login. */
import { CalendarOff } from "lucide-react";
import type { Metadata } from "next";

import { WhatsappIcon } from "@/components/icons/social";
import { BookingWizard } from "@/components/booking/booking-wizard";
import type { BookingConfig, BookingProfessional, BookingService } from "@/components/booking/types";
import { PageHeader } from "@/components/site/page-header";
import { Button } from "@/components/ui/button";
import { getBookableServices } from "@/lib/data/catalog";
import { getProfessionals } from "@/lib/data/content";
import { getSettings } from "@/lib/data/site";
import { describePrice, formatInZone } from "@/lib/format";
import { truncate } from "@/lib/metadata";
import { formatAddress, isBookingOpen } from "@/lib/settings";
import { whatsappLink } from "@/lib/whatsapp";

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  return {
    title: settings.page_texts.booking_title,
    description: truncate(settings.page_texts.booking_subtitle),
    alternates: { canonical: "/agendar" },
  };
}

function firstParam(value: string | string[] | undefined): string | null {
  const text = Array.isArray(value) ? value[0] : value;
  return text?.trim() || null;
}

export default async function BookingPage({ searchParams }: PageProps) {
  const [params, settings, services, professionals] = await Promise.all([
    searchParams,
    getSettings(),
    getBookableServices(),
    getProfessionals(),
  ]);
  const texts = settings.page_texts;

  if (!isBookingOpen(settings)) {
    const contact = whatsappLink(settings.whatsapp, settings.whatsapp_message);
    return (
      <>
        <PageHeader title={texts.booking_title} />
        <div className="site-container flex flex-col items-center gap-5 py-20 text-center">
          <CalendarOff className="size-12 text-muted-foreground" aria-hidden="true" />
          <div className="flex max-w-md flex-col gap-2">
            <h2 className="text-2xl font-semibold">Agendamento online indisponível</h2>
            <p className="text-muted-foreground">
              No momento não estamos recebendo agendamentos pelo site. Fale com a gente para marcar seu horário.
            </p>
          </div>
          {contact ? (
            <Button asChild variant="theme" size="xl">
              <a href={contact} target="_blank" rel="noopener noreferrer">
                <WhatsappIcon className="size-5" />
                Falar no WhatsApp
              </a>
            </Button>
          ) : null}
        </div>
      </>
    );
  }

  const bookingServices: BookingService[] = services.map((service) => {
    const price = describePrice(service);
    return {
      id: service.id,
      name: service.name,
      description: service.description,
      categoryName: service.category?.name ?? null,
      durationMinutes: service.duration_minutes ?? 30,
      priceLabel: price.current,
      originalPriceLabel: price.original,
      imageUrl: service.images[0]?.url ?? null,
    };
  });

  const bookingProfessionals: BookingProfessional[] = professionals.map((professional) => ({
    id: professional.id,
    name: professional.name,
    role: professional.role,
    photoUrl: professional.photo?.url ?? null,
    itemIds: professional.itemIds,
  }));

  const config: BookingConfig = {
    useProfessionals: settings.use_professionals && bookingProfessionals.length > 0,
    timezone: settings.timezone,
    maxDaysAhead: settings.booking_max_days_ahead,
    businessName: settings.business_name,
    businessAddress: formatAddress(settings),
    whatsapp: settings.whatsapp,
    texts: {
      successTitle: texts.booking_success_title,
      successPending: texts.booking_success_pending,
      successConfirmed: texts.booking_success_confirmed,
      whatsappMessage: texts.booking_whatsapp_message,
    },
  };

  const today = formatInZone(new Date(), settings.timezone, "yyyy-MM-dd");

  return (
    <>
      <PageHeader title={texts.booking_title} subtitle={texts.booking_subtitle} />
      <div className="site-container py-8 sm:py-12">
        <BookingWizard
          services={bookingServices}
          professionals={bookingProfessionals}
          config={config}
          today={today}
          initialServiceId={firstParam(params.servico)}
          initialProfessionalId={firstParam(params.profissional)}
        />
      </div>
    </>
  );
}
