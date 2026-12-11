// app/admin/(painel)/page.tsx
/** INÍCIO do painel: resumo de hoje, da semana, próximos horários e atalhos. */
import {
  CalendarCheck,
  CalendarDays,
  CalendarPlus,
  Clock,
  ExternalLink,
  Hourglass,
  ImagePlus,
  Images,
  LayoutTemplate,
  Package,
  Palette,
  Star,
  Tags,
  Users,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { AppointmentList, type DashboardAppointment } from "@/components/admin/dashboard/appointment-list";
import { GettingStarted, type ChecklistItem } from "@/components/admin/dashboard/getting-started";
import { Shortcuts, type Shortcut } from "@/components/admin/dashboard/shortcuts";
import { StatCard } from "@/components/admin/dashboard/stat-card";
import { AdminPageHeader } from "@/components/admin/page-header";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getAdminSettings, getAdminTheme } from "@/lib/admin/data";
import { dayRange, todayInZone, weekStartDay } from "@/lib/admin/dates";
import { requireAdminPage } from "@/lib/admin/session";
import { capitalize, formatLongDate } from "@/lib/format";
import { hasServices } from "@/lib/settings";
import { createClient } from "@/lib/supabase/server";
import { firstParam } from "@/lib/utils";

export const metadata: Metadata = { title: "Início" };

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const APPOINTMENT_FIELDS =
  "id, starts_at, status, customer_name, customer_phone, item_name, professional:professionals(name)";

export default async function DashboardPage({ searchParams }: PageProps) {
  const [session, settings, theme, params] = await Promise.all([
    requireAdminPage(),
    getAdminSettings(),
    getAdminTheme(),
    searchParams,
  ]);
  const supabase = await createClient();
  const timezone = settings.timezone;
  const services = hasServices(settings);
  const isOwner = session.role === "owner";

  const today = todayInZone(timezone);
  const todayRange = dayRange(today, timezone);
  const weekRange = dayRange(weekStartDay(today), timezone, 7);
  const now = new Date().toISOString();

  const [todayList, weekCount, pendingCount, upcoming, customers, items, categories, media, hours] =
    await Promise.all([
      services
        ? supabase
            .from("appointments")
            .select(APPOINTMENT_FIELDS)
            .gte("starts_at", todayRange.start.toISOString())
            .lt("starts_at", todayRange.end.toISOString())
            .neq("status", "cancelado")
            .order("starts_at")
        : null,
      services
        ? supabase
            .from("appointments")
            .select("id", { count: "exact", head: true })
            .gte("starts_at", weekRange.start.toISOString())
            .lt("starts_at", weekRange.end.toISOString())
            .neq("status", "cancelado")
        : null,
      services
        ? supabase
            .from("appointments")
            .select("id", { count: "exact", head: true })
            .eq("status", "pendente")
            .gte("starts_at", now)
        : null,
      services
        ? supabase
            .from("appointments")
            .select(APPOINTMENT_FIELDS)
            .gte("starts_at", todayRange.end.toISOString())
            .in("status", ["pendente", "confirmado"])
            .order("starts_at")
            .limit(8)
        : null,
      services ? supabase.from("customers").select("phone", { count: "exact", head: true }) : null,
      supabase.from("items").select("id, is_featured, is_active"),
      supabase.from("categories").select("id", { count: "exact", head: true }),
      supabase.from("media").select("id", { count: "exact", head: true }),
      services
        ? supabase.from("business_hours").select("id", { count: "exact", head: true }).is("professional_id", null)
        : null,
    ]);

  const todayAppointments = (todayList?.data ?? []) as DashboardAppointment[];
  const upcomingAppointments = (upcoming?.data ?? []) as DashboardAppointment[];
  const itemRows = items.data ?? [];
  const activeItems = itemRows.filter((item) => item.is_active).length;
  const featuredItems = itemRows.filter((item) => item.is_active && item.is_featured).length;
  const contactTemplate = settings.page_texts.customer_contact_message;

  const checklist: ChecklistItem[] = [
    { label: "Cadastre o WhatsApp da empresa", href: "/admin/configuracoes", done: Boolean(settings.whatsapp) },
    { label: "Informe o endereço e a cidade", href: "/admin/configuracoes", done: Boolean(settings.address_line || settings.city) },
    ...(isOwner
      ? [
          {
            label: "Envie a logo da empresa",
            href: "/admin/aparencia",
            done: Boolean(theme.logoLightId || theme.logoDarkId),
          },
        ]
      : []),
    { label: "Cadastre seus serviços e produtos", href: "/admin/catalogo", done: activeItems > 0 },
    ...(services
      ? [{ label: "Defina os horários de funcionamento", href: "/admin/horarios", done: (hours?.count ?? 0) > 0 }]
      : []),
    { label: "Envie fotos do seu trabalho", href: "/admin/fotos", done: (media.count ?? 0) > 0 },
  ];

  const shortcuts: Shortcut[] = [
    ...(services
      ? [
          { label: "Novo agendamento", href: "/admin/agenda?novo=1", icon: <CalendarPlus /> },
          { label: "Ver a agenda", href: "/admin/agenda", icon: <CalendarDays /> },
        ]
      : []),
    { label: "Adicionar ao catálogo", href: "/admin/catalogo/novo", icon: <Tags /> },
    { label: "Editar a página inicial", href: "/admin/paginas", icon: <LayoutTemplate /> },
    { label: "Enviar fotos", href: "/admin/fotos", icon: <ImagePlus /> },
    ...(isOwner ? [{ label: "Mudar cores e fontes", href: "/admin/aparencia", icon: <Palette /> }] : []),
    { label: "Ver o site", href: "/", icon: <ExternalLink />, external: true },
  ];

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        title="Olá! 👋"
        description={`${capitalize(formatLongDate(new Date(), timezone))}. Aqui está o resumo do seu negócio.`}
        actions={
          services ? (
            <Button asChild>
              <Link href="/admin/agenda?novo=1">
                <CalendarPlus />
                Novo agendamento
              </Link>
            </Button>
          ) : (
            <Button asChild>
              <Link href="/admin/catalogo/novo">
                <Tags />
                Adicionar ao catálogo
              </Link>
            </Button>
          )
        }
      />

      {firstParam(params.aviso) === "somente-dono" ? (
        <Alert>
          <AlertDescription>Essa tela é exclusiva do dono do site. Peça a ele, se precisar mudar algo lá.</AlertDescription>
        </Alert>
      ) : null}

      {services ? (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard label="Hoje" value={todayAppointments.length} hint="agendamentos" icon={<CalendarCheck />} href={`/admin/agenda?dia=${today}`} />
          <StatCard label="Esta semana" value={weekCount?.count ?? 0} hint="agendamentos" icon={<CalendarDays />} href={`/admin/agenda?dia=${today}&visao=semana`} />
          <StatCard label="Aguardando confirmação" value={pendingCount?.count ?? 0} hint="pedidos pendentes" icon={<Hourglass />} href="/admin/agenda?situacao=pendente" />
          <StatCard label="Clientes" value={customers?.count ?? 0} hint="no total" icon={<Users />} href="/admin/clientes" />
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard label="Itens no catálogo" value={activeItems} hint="ativos" icon={<Package />} href="/admin/catalogo" />
          <StatCard label="Em destaque" value={featuredItems} hint="na página inicial" icon={<Star />} href="/admin/catalogo" />
          <StatCard label="Categorias" value={categories.count ?? 0} icon={<Tags />} href="/admin/catalogo/categorias" />
          <StatCard label="Fotos" value={media.count ?? 0} hint="na biblioteca" icon={<Images />} href="/admin/fotos" />
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="flex min-w-0 flex-col gap-6">
          {services ? (
            <>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="size-4 text-muted-foreground" aria-hidden="true" />
                    Agenda de hoje
                  </CardTitle>
                  <CardDescription>Clique em um horário para ver os detalhes.</CardDescription>
                  <CardAction>
                    <Button asChild variant="outline" size="sm">
                      <Link href={`/admin/agenda?dia=${today}`}>Abrir agenda</Link>
                    </Button>
                  </CardAction>
                </CardHeader>
                <CardContent>
                  <AppointmentList
                    appointments={todayAppointments}
                    timezone={timezone}
                    contactTemplate={contactTemplate}
                    emptyText="Nenhum agendamento para hoje."
                  />
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>Próximos dias</CardTitle>
                  <CardDescription>Os próximos agendamentos a partir de amanhã.</CardDescription>
                </CardHeader>
                <CardContent>
                  <AppointmentList
                    appointments={upcomingAppointments}
                    timezone={timezone}
                    contactTemplate={contactTemplate}
                    showDate
                    emptyText="Nenhum agendamento nos próximos dias."
                  />
                </CardContent>
              </Card>
            </>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>Seu catálogo</CardTitle>
                <CardDescription>
                  Os clientes veem os produtos no site e fazem o pedido pelo WhatsApp.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                <Button asChild>
                  <Link href="/admin/catalogo">Gerenciar catálogo</Link>
                </Button>
                <Button asChild variant="outline">
                  <a href="/catalogo" target="_blank" rel="noopener noreferrer">
                    Ver catálogo no site
                  </a>
                </Button>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="flex flex-col gap-6">
          <GettingStarted items={checklist} />
          <Shortcuts items={shortcuts} />
        </div>
      </div>
    </div>
  );
}
