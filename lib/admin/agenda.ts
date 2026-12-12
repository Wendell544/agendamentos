// lib/admin/agenda.ts
/**
 * Tipos e endereços da Agenda do painel. A tela é controlada pela URL:
 * /admin/agenda?dia=2026-12-14&visao=semana&profissional=...&situacao=pendente
 */
import { isAppointmentStatus, type AppointmentStatus } from "@/lib/booking/status";

import { isValidDay } from "./dates";

export type AgendaView = "dia" | "semana" | "lista";

/** "ativos" = tudo menos cancelados; "todos" = inclusive cancelados. */
export type AgendaStatusFilter = AppointmentStatus | "ativos" | "todos";

export type AgendaParams = {
  dia: string;
  visao: AgendaView;
  profissional: string | null;
  situacao: AgendaStatusFilter;
  /** Telefone do cliente (mostra todo o histórico dele). */
  cliente: string | null;
};

export type AgendaAppointment = {
  id: string;
  code: string;
  itemId: string | null;
  itemName: string;
  price: number | null;
  professionalId: string | null;
  professionalName: string | null;
  customerName: string;
  customerPhone: string;
  customerEmail: string | null;
  notes: string;
  adminNotes: string;
  startsAt: string;
  endsAt: string;
  status: AppointmentStatus;
  createdBy: "site" | "admin";
  createdAt: string;
};

export type AgendaBlock = {
  id: string;
  startsAt: string;
  endsAt: string;
  allDay: boolean;
  reason: string;
  /** null = vale para a empresa toda. */
  professionalId: string | null;
  professionalName: string | null;
};

/** Horário de um dia da semana (geral ou de um profissional). */
export type AgendaDayHours = {
  professionalId: string | null;
  openTime: string | null;
  closeTime: string | null;
  breakStart: string | null;
  breakEnd: string | null;
  isClosed: boolean;
};

export type AgendaProfessional = { id: string; name: string; isActive: boolean };

export type AgendaService = { id: string; name: string; durationMinutes: number };

type RawParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function parseAgendaParams(raw: RawParams, today: string): AgendaParams {
  const dia = first(raw.dia);
  const visao = first(raw.visao);
  const profissional = first(raw.profissional);
  const situacao = first(raw.situacao);
  const cliente = first(raw.cliente)?.replace(/\D/g, "") ?? "";

  const status: AgendaStatusFilter =
    situacao === "todos" ? "todos" : isAppointmentStatus(situacao) ? situacao : "ativos";
  // Filtrar por situação ou por cliente sem escolher a visão abre a lista.
  const view: AgendaView =
    visao === "dia" || visao === "semana" || visao === "lista"
      ? visao
      : status !== "ativos" || cliente
        ? "lista"
        : "dia";

  return {
    dia: isValidDay(dia) ? dia : today,
    visao: view,
    profissional: profissional && UUID.test(profissional) ? profissional : null,
    situacao: status,
    cliente: cliente.length >= 8 ? cliente : null,
  };
}

/** Monta o endereço da agenda mudando só o que for pedido. */
export function agendaHref(
  params: AgendaParams,
  changes: Partial<AgendaParams> & { agendamento?: string | null; novo?: boolean } = {},
): string {
  const next = { ...params, ...changes };
  const search = new URLSearchParams();
  search.set("dia", next.dia);
  search.set("visao", next.visao);
  if (next.profissional) search.set("profissional", next.profissional);
  if (next.situacao !== "ativos") search.set("situacao", next.situacao);
  if (next.cliente) search.set("cliente", next.cliente);
  if (changes.agendamento) search.set("agendamento", changes.agendamento);
  if (changes.novo) search.set("novo", "1");
  return `/admin/agenda?${search.toString()}`;
}
