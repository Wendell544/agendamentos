// app/admin/(painel)/horarios/page.tsx
/** HORÁRIOS: funcionamento, folgas e bloqueios, regras do agendamento. */
import { CalendarCog, CalendarOff, Clock } from "lucide-react";
import type { Metadata } from "next";

import { BlockedPeriods, type BlockedRow } from "@/components/admin/hours/blocked-periods";
import { BookingRulesForm } from "@/components/admin/hours/booking-rules-form";
import { BusinessHoursForm } from "@/components/admin/hours/business-hours-form";
import { LinkTabs } from "@/components/admin/link-tabs";
import { AdminPageHeader } from "@/components/admin/page-header";
import { getAdminSettings } from "@/lib/admin/data";
import { todayInZone } from "@/lib/admin/dates";
import { requireAdminPage, type ServerSupabase } from "@/lib/admin/session";
import { formatInZone } from "@/lib/format";
import type { BusinessHourRow } from "@/lib/hours";
import { toWeekForm } from "@/lib/hours-form";
import { createClient } from "@/lib/supabase/server";
import { firstParam } from "@/lib/utils";

export const metadata: Metadata = { title: "Horários" };

type Tab = "funcionamento" | "bloqueios" | "regras";

const TABS = [
  { href: "/admin/horarios", label: "Funcionamento", icon: <Clock aria-hidden="true" /> },
  { href: "/admin/horarios?aba=bloqueios", label: "Folgas e bloqueios", icon: <CalendarOff aria-hidden="true" /> },
  { href: "/admin/horarios?aba=regras", label: "Regras do agendamento", icon: <CalendarCog aria-hidden="true" /> },
];

/** Texto da data de um bloqueio no fuso da empresa. */
function describeBlock(startsAt: string, endsAt: string, allDay: boolean, timezone: string): string {
  if (allDay) {
    // O fim é a meia-noite do dia seguinte: mostra o último dia bloqueado.
    const lastDay = new Date(new Date(endsAt).getTime() - 60_000);
    const first = formatInZone(startsAt, timezone, "dd/MM/yyyy");
    const last = formatInZone(lastDay, timezone, "dd/MM/yyyy");
    const weekday = formatInZone(startsAt, timezone, "EEE");
    return first === last ? `${first} (${weekday}) · dia inteiro` : `${first} até ${last} · dias inteiros`;
  }
  const day = formatInZone(startsAt, timezone, "dd/MM/yyyy (EEE)");
  return `${day} · ${formatInZone(startsAt, timezone, "HH:mm")} às ${formatInZone(endsAt, timezone, "HH:mm")}`;
}

/** Bloqueios da última semana em diante (os antigos somem da lista). */
async function loadBlockedPeriods(supabase: ServerSupabase, timezone: string) {
  const now = Date.now();
  const since = new Date(now - 7 * 86_400_000).toISOString();
  const [{ data: blocks }, { data: professionals }] = await Promise.all([
    supabase
      .from("blocked_periods")
      .select("id, starts_at, ends_at, all_day, reason, professional_id, professional:professionals(name)")
      .gte("ends_at", since)
      .order("starts_at"),
    supabase.from("professionals").select("id, name").eq("is_active", true).order("position"),
  ]);
  const rows: BlockedRow[] = (blocks ?? []).map((block) => ({
    id: block.id,
    when: describeBlock(block.starts_at, block.ends_at, block.all_day, timezone),
    who: block.professional_id ? (block.professional?.name ?? "Profissional removido") : "Toda a empresa",
    reason: block.reason,
    isGeneral: !block.professional_id,
    isPast: new Date(block.ends_at).getTime() < now,
  }));
  return { rows, professionals: professionals ?? [] };
}

export default async function HoursPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdminPage();
  const params = await searchParams;
  const aba = firstParam(params.aba);
  const tab: Tab = aba === "bloqueios" ? "bloqueios" : aba === "regras" ? "regras" : "funcionamento";
  const [supabase, settings] = await Promise.all([createClient(), getAdminSettings()]);

  let content: React.ReactNode;
  if (tab === "funcionamento") {
    const { data } = await supabase
      .from("business_hours")
      .select("weekday, open_time, close_time, break_start, break_end, is_closed, updated_at")
      .is("professional_id", null);
    const version = (data ?? []).map((row) => row.updated_at).join("|");
    content = <BusinessHoursForm key={version} initial={toWeekForm((data ?? []) as BusinessHourRow[])} />;
  } else if (tab === "bloqueios") {
    const { rows, professionals } = await loadBlockedPeriods(supabase, settings.timezone);
    content = (
      <BlockedPeriods
        rows={rows}
        professionals={settings.use_professionals ? professionals : []}
        today={todayInZone(settings.timezone)}
      />
    );
  } else {
    const rules = {
      booking_auto_confirm: settings.booking_auto_confirm,
      booking_buffer_minutes: settings.booking_buffer_minutes,
      booking_min_notice_minutes: settings.booking_min_notice_minutes,
      booking_max_days_ahead: settings.booking_max_days_ahead,
      booking_slot_interval: settings.booking_slot_interval,
      booking_cancel_notice_minutes: settings.booking_cancel_notice_minutes,
    };
    content = <BookingRulesForm key={JSON.stringify(rules)} defaultValues={rules} />;
  }

  return (
    <>
      <AdminPageHeader
        title="Horários"
        description="Quando a empresa atende, os dias de folga e as regras para os clientes agendarem pelo site."
      />
      <LinkTabs
        label="Partes dos horários"
        current={TABS.find((item) => item.href.endsWith(tab === "funcionamento" ? "/horarios" : `aba=${tab}`))?.href ?? TABS[0].href}
        tabs={TABS}
      />
      {content}
    </>
  );
}
