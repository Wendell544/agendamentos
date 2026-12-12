// lib/admin/customers.ts
/**
 * Clientes do painel (visão "customers", montada a partir dos agendamentos).
 * Usado pela tela Clientes e pela exportação em CSV.
 */
import "server-only";

import { onlyDigits } from "@/lib/whatsapp";

import type { ServerSupabase } from "./session";

export const CUSTOMER_SORTS = {
  nome: "Nome (A a Z)",
  recentes: "Visita mais recente",
  visitas: "Mais atendimentos",
  proximos: "Próximo agendamento",
} as const;

export type CustomerSort = keyof typeof CUSTOMER_SORTS;

export type CustomerParams = { busca: string; ordem: CustomerSort; pagina: number };

export type CustomerRow = {
  phone: string;
  name: string;
  email: string | null;
  visits: number;
  totalAppointments: number;
  lastVisit: string | null;
  nextAppointment: string | null;
};

type RawParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

/** Tira caracteres que atrapalham a busca (vírgulas, parênteses, curingas). */
export function sanitizeSearch(value: string): string {
  return value
    .replace(/[^\p{L}\p{N}\s@._-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 60);
}

export function parseCustomerParams(raw: RawParams): CustomerParams {
  const ordem = first(raw.ordem);
  const pagina = Number.parseInt(first(raw.pagina), 10);
  return {
    busca: sanitizeSearch(first(raw.busca)),
    ordem: ordem in CUSTOMER_SORTS ? (ordem as CustomerSort) : "nome",
    pagina: Number.isFinite(pagina) && pagina > 0 ? Math.min(pagina, 10_000) : 1,
  };
}

const FIELDS = "phone, name, email, visits, total_appointments, last_visit, next_appointment";

/** Consulta com busca e ordenação (sem paginação). */
export function customersQuery(supabase: ServerSupabase, params: Pick<CustomerParams, "busca" | "ordem">) {
  let query = supabase.from("customers").select(FIELDS, { count: "exact" });

  if (params.busca) {
    const digits = onlyDigits(params.busca);
    const filters = [`name.ilike.%${params.busca}%`, `email.ilike.%${params.busca}%`];
    if (digits.length >= 3) filters.push(`phone.like.%${digits}%`);
    query = query.or(filters.join(","));
  }

  switch (params.ordem) {
    case "recentes":
      return query.order("last_visit", { ascending: false, nullsFirst: false }).order("name");
    case "visitas":
      return query.order("visits", { ascending: false }).order("name");
    case "proximos":
      return query.order("next_appointment", { ascending: true, nullsFirst: false }).order("name");
    default:
      return query.order("name");
  }
}

export function toCustomerRow(row: {
  phone: string | null;
  name: string | null;
  email: string | null;
  visits: number | null;
  total_appointments: number | null;
  last_visit: string | null;
  next_appointment: string | null;
}): CustomerRow {
  return {
    phone: row.phone ?? "",
    name: row.name ?? "",
    email: row.email,
    visits: row.visits ?? 0,
    totalAppointments: row.total_appointments ?? 0,
    lastVisit: row.last_visit,
    nextAppointment: row.next_appointment,
  };
}

/** Endereço da agenda com todo o histórico do cliente. */
export function customerHistoryHref(phone: string): string {
  return `/admin/agenda?visao=lista&situacao=todos&cliente=${encodeURIComponent(phone)}`;
}
