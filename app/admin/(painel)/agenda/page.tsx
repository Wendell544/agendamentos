// app/admin/(painel)/agenda/page.tsx
/** AGENDA: agendamentos do dia, da semana ou em lista, detalhes e novo agendamento. */
import { CalendarOff, Info } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { AgendaView } from "@/components/admin/agenda/agenda-view";
import { AdminPageHeader } from "@/components/admin/page-header";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  parseAgendaParams,
  type AgendaAppointment,
  type AgendaBlock,
  type AgendaDayHours,
  type AgendaProfessional,
  type AgendaService,
} from "@/lib/admin/agenda";
import { getAdminSettings } from "@/lib/admin/data";
import { addDaysToDay, dayRange, startOfDayInZone, todayInZone, weekStartDay, weekdayOf } from "@/lib/admin/dates";
import { requireAdminPage } from "@/lib/admin/session";
import { hasServices } from "@/lib/settings";
import { createClient } from "@/lib/supabase/server";
import { firstParam } from "@/lib/utils";
import { toWhatsappNumber } from "@/lib/whatsapp";

export const metadata: Metadata = { title: "Agenda" };

/** Máximo de linhas na visão Lista. */
const LIST_LIMIT = 200;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const APPOINTMENT_FIELDS =
  "id, code, item_id, item_name, price, professional_id, customer_name, customer_phone, customer_email, notes, admin_notes, starts_at, ends_at, status, created_by, created_at, professional:professionals(name)";

type AppointmentRow = {
  id: string;
  code: string;
  item_id: string | null;
  item_name: string;
  price: number | null;
  professional_id: string | null;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  notes: string;
  admin_notes: string;
  starts_at: string;
  ends_at: string;
  status: AgendaAppointment["status"];
  created_by: AgendaAppointment["createdBy"];
  created_at: string;
  professional: { name: string } | null;
};

function toAppointment(row: AppointmentRow): AgendaAppointment {
  return {
    id: row.id,
    code: row.code,
    itemId: row.item_id,
    itemName: row.item_name,
    price: row.price,
    professionalId: row.professional_id,
    professionalName: row.professional?.name ?? null,
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    customerEmail: row.customer_email,
    notes: row.notes,
    adminNotes: row.admin_notes,
    startsAt: row.starts_at,
    endsAt: row.ends_at,
    status: row.status,
    createdBy: row.created_by,
    createdAt: row.created_at,
  };
}

export default async function AgendaPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdminPage();
  const [raw, settings, supabase] = await Promise.all([searchParams, getAdminSettings(), createClient()]);

  if (!hasServices(settings)) {
    return (
      <>
        <AdminPageHeader title="Agenda" />
        <Alert>
          <CalendarOff />
          <AlertTitle>A agenda está desligada</AlertTitle>
          <AlertDescription>
            <p>
              O tipo do negócio está como <strong>Produtos</strong>, então o site não recebe agendamentos. Para usar a
              agenda, o dono pode mudar o tipo para “Serviços” ou “Serviços e produtos” em Configurações.
            </p>
            <Button asChild size="sm" variant="outline" className="mt-2">
              <Link href="/admin/configuracoes">Abrir Configurações</Link>
            </Button>
          </AlertDescription>
        </Alert>
      </>
    );
  }

  const timezone = settings.timezone;
  const today = todayInZone(timezone);
  const parsed = parseAgendaParams(raw, today);
  const usesProfessionals = settings.use_professionals;
  // Sem profissionais, o filtro por profissional não vale.
  const params = { ...parsed, profissional: usesProfessionals ? parsed.profissional : null };
  const selectedParam = firstParam(raw.agendamento);
  const selectedId = selectedParam && UUID.test(selectedParam) ? selectedParam : null;

  const range =
    params.visao === "dia"
      ? dayRange(params.dia, timezone)
      : params.visao === "semana"
        ? dayRange(weekStartDay(params.dia), timezone, 7)
        : null;

  // Agendamentos
  let query = supabase.from("appointments").select(APPOINTMENT_FIELDS);
  if (params.profissional) query = query.eq("professional_id", params.profissional);
  if (params.situacao === "ativos") query = query.neq("status", "cancelado");
  else if (params.situacao !== "todos") query = query.eq("status", params.situacao);
  if (range) {
    query = query.gte("starts_at", range.start.toISOString()).lt("starts_at", range.end.toISOString());
  } else if (params.cliente) {
    query = query.eq("customer_phone", toWhatsappNumber(params.cliente));
  } else {
    query = query.gte("starts_at", startOfDayInZone(params.dia, timezone).toISOString());
  }
  const appointmentsRequest = range
    ? query.order("starts_at")
    : query.order("starts_at", { ascending: !params.cliente }).limit(LIST_LIMIT + 1);

  // Bloqueios (só nas visões Dia e Semana)
  let blocksRequest = null;
  if (range) {
    let blockQuery = supabase
      .from("blocked_periods")
      .select("id, starts_at, ends_at, all_day, reason, professional_id, professional:professionals(name)")
      .lt("starts_at", range.end.toISOString())
      .gt("ends_at", range.start.toISOString());
    if (!usesProfessionals) blockQuery = blockQuery.is("professional_id", null);
    else if (params.profissional) {
      blockQuery = blockQuery.or(`professional_id.is.null,professional_id.eq.${params.profissional}`);
    }
    blocksRequest = blockQuery.order("starts_at");
  }

  const [appointmentsResult, blocksResult, hoursResult, prosResult, servicesResult, linksResult] = await Promise.all([
    appointmentsRequest,
    blocksRequest,
    params.visao === "dia"
      ? supabase
          .from("business_hours")
          .select("professional_id, open_time, close_time, break_start, break_end, is_closed")
          .eq("weekday", weekdayOf(params.dia))
      : null,
    usesProfessionals ? supabase.from("professionals").select("id, name, is_active").order("position") : null,
    supabase
      .from("items")
      .select("id, name, duration_minutes")
      .eq("type", "service")
      .eq("is_active", true)
      .order("position"),
    usesProfessionals ? supabase.from("professional_items").select("professional_id, item_id") : null,
  ]);

  const rows = ((appointmentsResult.data ?? []) as AppointmentRow[]).map(toAppointment);
  const truncated = !range && rows.length > LIST_LIMIT;
  const appointments = truncated ? rows.slice(0, LIST_LIMIT) : rows;

  // Agendamento aberto pela URL que não está na tela (outro dia ou filtrado).
  let initialSelected: AgendaAppointment | null = null;
  if (selectedId) {
    initialSelected = appointments.find((item) => item.id === selectedId) ?? null;
    if (!initialSelected) {
      const { data } = await supabase.from("appointments").select(APPOINTMENT_FIELDS).eq("id", selectedId).maybeSingle();
      initialSelected = data ? toAppointment(data as AppointmentRow) : null;
    }
  }

  const blocks: AgendaBlock[] = (blocksResult?.data ?? []).map((block) => ({
    id: block.id,
    startsAt: block.starts_at,
    endsAt: block.ends_at,
    allDay: block.all_day,
    reason: block.reason,
    professionalId: block.professional_id,
    professionalName: block.professional?.name ?? null,
  }));

  const dayHours: AgendaDayHours[] = (hoursResult?.data ?? []).map((row) => ({
    professionalId: row.professional_id,
    openTime: row.open_time,
    closeTime: row.close_time,
    breakStart: row.break_start,
    breakEnd: row.break_end,
    isClosed: row.is_closed,
  }));

  const professionals: AgendaProfessional[] = (prosResult?.data ?? []).map((pro) => ({
    id: pro.id,
    name: pro.name,
    isActive: pro.is_active,
  }));

  const services: AgendaService[] = (servicesResult.data ?? [])
    .filter((item) => item.duration_minutes)
    .map((item) => ({ id: item.id, name: item.name, durationMinutes: item.duration_minutes ?? 30 }));

  const professionalItems = (linksResult?.data ?? []).map((link) => ({
    professionalId: link.professional_id,
    itemId: link.item_id,
  }));

  const weekStart = weekStartDay(params.dia);
  const weekDays = Array.from({ length: 7 }, (_, index) => addDaysToDay(weekStart, index));
  const customerName = params.cliente ? (appointments[0]?.customerName ?? null) : null;

  return (
    <>
      <AdminPageHeader
        title="Agenda"
        description="Veja os horários marcados, confirme, remarque ou cancele. Clique em um agendamento para ver os detalhes."
      />
      {!settings.booking_enabled ? (
        <Alert className="mb-4">
          <Info />
          <AlertTitle>O agendamento pelo site está desligado</AlertTitle>
          <AlertDescription>
            Os clientes não conseguem agendar pelo site agora, mas você pode registrar agendamentos aqui. Para ligar,
            acesse Configurações (só o dono).
          </AlertDescription>
        </Alert>
      ) : null}
      {appointmentsResult.error ? (
        <Alert variant="destructive" className="mb-4">
          <AlertTitle>Não foi possível carregar a agenda</AlertTitle>
          <AlertDescription>Atualize a página. Se continuar, confira a conexão com o Supabase.</AlertDescription>
        </Alert>
      ) : null}
      <AgendaView
        params={params}
        today={today}
        timezone={timezone}
        appointments={appointments}
        blocks={blocks}
        dayHours={dayHours}
        weekDays={weekDays}
        initialSelected={initialSelected}
        openNew={firstParam(raw.novo) === "1"}
        professionals={professionals}
        services={services}
        professionalItems={professionalItems}
        usesProfessionals={usesProfessionals}
        contactTemplate={settings.page_texts.customer_contact_message}
        truncated={truncated}
        customerName={customerName}
      />
    </>
  );
}
