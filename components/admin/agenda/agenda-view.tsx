// components/admin/agenda/agenda-view.tsx
"use client";

/**
 * Tela da Agenda: junta a barra de filtros, a visão escolhida (dia,
 * semana ou lista), os detalhes do agendamento e o "novo agendamento".
 */
import { useRouter } from "next/navigation";
import { useState } from "react";

import {
  agendaHref,
  type AgendaAppointment,
  type AgendaBlock,
  type AgendaDayHours,
  type AgendaParams,
  type AgendaProfessional,
  type AgendaService,
} from "@/lib/admin/agenda";
import { dayInZone } from "@/lib/admin/dates";
import { APPOINTMENT_STATUS, APPOINTMENT_STATUS_LIST, type AppointmentStatus } from "@/lib/booking/status";

import { AgendaToolbar } from "./agenda-toolbar";
import { AppointmentSheet } from "./appointment-sheet";
import { DayView } from "./day-view";
import { ListView } from "./list-view";
import { NewAppointmentDialog } from "./new-appointment-dialog";
import { WeekView } from "./week-view";

type AgendaViewProps = {
  params: AgendaParams;
  today: string;
  timezone: string;
  appointments: AgendaAppointment[];
  blocks: AgendaBlock[];
  dayHours: AgendaDayHours[];
  weekDays: string[];
  initialSelected: AgendaAppointment | null;
  openNew: boolean;
  professionals: AgendaProfessional[];
  services: AgendaService[];
  professionalItems: { professionalId: string; itemId: string }[];
  usesProfessionals: boolean;
  contactTemplate: string;
  truncated: boolean;
  customerName: string | null;
};

type Patch = { id: string; status?: AppointmentStatus; adminNotes?: string };

export function AgendaView(props: AgendaViewProps) {
  const { params, today, timezone, appointments, initialSelected, openNew, usesProfessionals } = props;
  const router = useRouter();

  // Agendamento aberto no painel lateral (também pode vir pela URL).
  const initialSelectedId = initialSelected?.id ?? null;
  const [selected, setSelected] = useState<AgendaAppointment | null>(initialSelected);
  const [syncedSelectedId, setSyncedSelectedId] = useState(initialSelectedId);
  if (syncedSelectedId !== initialSelectedId) {
    setSyncedSelectedId(initialSelectedId);
    setSelected(initialSelected);
  }

  // Mudança feita agora, mostrada até o servidor mandar os dados novos.
  const [patch, setPatch] = useState<Patch | null>(null);
  const [syncedAppointments, setSyncedAppointments] = useState(appointments);
  if (syncedAppointments !== appointments) {
    setSyncedAppointments(appointments);
    setPatch(null);
  }

  const [newOpen, setNewOpen] = useState(openNew);
  const [syncedOpenNew, setSyncedOpenNew] = useState(openNew);
  if (syncedOpenNew !== openNew) {
    setSyncedOpenNew(openNew);
    setNewOpen(openNew);
  }

  const base = selected
    ? (appointments.find((item) => item.id === selected.id) ??
      (initialSelected?.id === selected.id ? initialSelected : selected))
    : null;
  const current = base && patch?.id === base.id ? { ...base, ...patch } : base;

  // Profissionais que fazem cada serviço (sem nenhum vínculo = faz todos).
  const links = new Map<string, Set<string>>();
  for (const link of props.professionalItems) {
    const set = links.get(link.professionalId) ?? new Set<string>();
    set.add(link.itemId);
    links.set(link.professionalId, set);
  }
  const professionalsForItem = (itemId: string | null) =>
    props.professionals
      .filter((pro) => pro.isActive && (!itemId || !links.has(pro.id) || links.get(pro.id)?.has(itemId)))
      .map((pro) => ({ id: pro.id, name: pro.name }));

  const openAppointment = (appointment: AgendaAppointment) => {
    setSelected(appointment);
    setPatch(null);
    window.history.replaceState(null, "", agendaHref(params, { agendamento: appointment.id }));
  };

  const closeAppointment = () => {
    setSelected(null);
    window.history.replaceState(null, "", agendaHref(params));
  };

  const handleNewOpenChange = (open: boolean) => {
    setNewOpen(open);
    if (!open) window.history.replaceState(null, "", agendaHref(params, current ? { agendamento: current.id } : {}));
  };

  const showProfessional = usesProfessionals && !params.profissional;
  const counts = APPOINTMENT_STATUS_LIST.map((status) => ({
    status,
    count: appointments.filter((item) => item.status === status).length,
  })).filter((entry) => entry.count > 0);
  const activeTotal = appointments.filter((item) => item.status !== "cancelado").length;

  return (
    <>
      <AgendaToolbar
        params={params}
        today={today}
        timezone={timezone}
        professionals={props.professionals}
        usesProfessionals={usesProfessionals}
        customerName={props.customerName}
        onNew={() => setNewOpen(true)}
      />

      {params.visao !== "lista" ? (
        <p className="mb-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
          <span>
            {activeTotal === 0
              ? params.visao === "dia"
                ? "Nenhum agendamento neste dia."
                : "Nenhum agendamento nesta semana."
              : `${activeTotal} ${activeTotal === 1 ? "agendamento" : "agendamentos"}`}
          </span>
          {counts.map((entry) => (
            <span key={entry.status}>
              {APPOINTMENT_STATUS[entry.status].short}: <strong className="text-foreground">{entry.count}</strong>
            </span>
          ))}
        </p>
      ) : null}

      {params.visao === "dia" ? (
        <DayView
          day={params.dia}
          timezone={timezone}
          appointments={appointments}
          blocks={props.blocks}
          hours={props.dayHours}
          professionals={props.professionals}
          usesProfessionals={usesProfessionals}
          professionalFilter={params.profissional}
          onOpen={openAppointment}
        />
      ) : params.visao === "semana" ? (
        <WeekView
          days={props.weekDays}
          today={today}
          timezone={timezone}
          appointments={appointments}
          blocks={props.blocks}
          showProfessional={showProfessional}
          dayHref={(day) => agendaHref(params, { dia: day, visao: "dia" })}
          onOpen={openAppointment}
        />
      ) : (
        <ListView
          appointments={appointments}
          today={today}
          timezone={timezone}
          showProfessional={showProfessional}
          contactTemplate={props.contactTemplate}
          emptyTitle={params.cliente ? "Nenhum agendamento deste cliente" : "Nenhum agendamento encontrado"}
          emptyText={
            params.cliente
              ? "Tente mudar o filtro de situação para “Todas as situações”."
              : "Não há agendamentos a partir desta data com os filtros escolhidos."
          }
          truncated={props.truncated}
          onOpen={openAppointment}
        />
      )}

      <AppointmentSheet
        appointment={current}
        onClose={closeAppointment}
        timezone={timezone}
        contactTemplate={props.contactTemplate}
        usesProfessionals={usesProfessionals}
        professionalsForItem={professionalsForItem}
        onStatusChanged={(status) => {
          if (current) setPatch({ ...(patch?.id === current.id ? patch : {}), id: current.id, status });
          router.refresh();
        }}
        onNotesSaved={(adminNotes) => {
          if (current) setPatch({ ...(patch?.id === current.id ? patch : {}), id: current.id, adminNotes });
          router.refresh();
        }}
        onRescheduled={(startsAt) => {
          if (!current) return;
          const newDay = dayInZone(startsAt, timezone);
          const day = params.visao === "lista" ? params.dia : newDay;
          if (day === params.dia) router.refresh();
          else router.push(agendaHref(params, { dia: day, agendamento: current.id }));
        }}
      />

      <NewAppointmentDialog
        open={newOpen}
        onOpenChange={handleNewOpenChange}
        services={props.services}
        professionalsForItem={professionalsForItem}
        usesProfessionals={usesProfessionals}
        timezone={timezone}
        initialDay={params.dia < today ? today : params.dia}
        initialProfessionalId={params.profissional}
        onCreated={({ id, day }) => {
          setNewOpen(false);
          router.push(agendaHref(params, { dia: day, visao: "dia", cliente: null, agendamento: id }));
        }}
      />
    </>
  );
}
