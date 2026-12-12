// app/admin/(painel)/clientes/exportar/route.ts
/**
 * Baixa a lista de clientes em CSV (abre no Excel e no Google Planilhas).
 * Usa ";" como separador e BOM UTF-8 para os acentos aparecerem certos.
 */
import { NextResponse, type NextRequest } from "next/server";

import { customersQuery, parseCustomerParams, toCustomerRow, type CustomerRow } from "@/lib/admin/customers";
import { getAdminSettings } from "@/lib/admin/data";
import { todayInZone } from "@/lib/admin/dates";
import { getAdminSession } from "@/lib/admin/session";
import { formatInZone, formatPhone } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

/** Linhas por consulta (o Supabase devolve no máximo 1000 por vez). */
const BATCH = 1000;
/** Limite de segurança. */
const MAX_ROWS = 50_000;

const HEADER = [
  "Nome",
  "WhatsApp",
  "E-mail",
  "Atendimentos",
  "Total de agendamentos",
  "Última visita",
  "Próximo agendamento",
];

/** Protege a célula: aspas quando precisa e sem fórmulas (=, +, -, @). */
function cell(value: string | number | null): string {
  let text = value === null ? "" : String(value);
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  if (/[";\r\n]/.test(text)) text = `"${text.replace(/"/g, '""')}"`;
  return text;
}

function toLine(customer: CustomerRow, timezone: string): string {
  const date = (value: string | null, pattern: string) => (value ? formatInZone(value, timezone, pattern) : "");
  return [
    customer.name,
    formatPhone(customer.phone),
    customer.email ?? "",
    customer.visits,
    customer.totalAppointments,
    date(customer.lastVisit, "dd/MM/yyyy"),
    date(customer.nextAppointment, "dd/MM/yyyy HH:mm"),
  ]
    .map(cell)
    .join(";");
}

export async function GET(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Entre no painel para exportar os clientes." }, { status: 401 });
  }

  const params = parseCustomerParams(Object.fromEntries(request.nextUrl.searchParams));
  const [supabase, settings] = await Promise.all([createClient(), getAdminSettings()]);
  const timezone = settings.timezone;

  const lines = [HEADER.map(cell).join(";")];
  for (let from = 0; from < MAX_ROWS; from += BATCH) {
    const { data, error } = await customersQuery(supabase, params).range(from, from + BATCH - 1);
    if (error) {
      return NextResponse.json({ error: "Não foi possível gerar a planilha. Tente de novo." }, { status: 500 });
    }
    for (const row of data ?? []) lines.push(toLine(toCustomerRow(row), timezone));
    if (!data || data.length < BATCH) break;
  }

  const csv = `﻿${lines.join("\r\n")}\r\n`;
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="clientes-${todayInZone(timezone)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
