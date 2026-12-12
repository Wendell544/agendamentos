// app/admin/(painel)/clientes/page.tsx
/** CLIENTES: lista montada a partir dos agendamentos, com busca e exportação. */
import { CalendarSearch, ChevronLeft, ChevronRight, Download, MessageCircle, Users } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { CustomersFilters } from "@/components/admin/customers/customers-filters";
import { AdminPageHeader } from "@/components/admin/page-header";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  CUSTOMER_SORTS,
  customerHistoryHref,
  customersQuery,
  parseCustomerParams,
  toCustomerRow,
  type CustomerParams,
} from "@/lib/admin/customers";
import { getAdminSettings } from "@/lib/admin/data";
import { requireAdminPage } from "@/lib/admin/session";
import { formatInZone, formatPhone } from "@/lib/format";
import { hasServices } from "@/lib/settings";
import { createClient } from "@/lib/supabase/server";
import { whatsappLink } from "@/lib/whatsapp";

export const metadata: Metadata = { title: "Clientes" };

const PAGE_SIZE = 50;

function pageHref(params: CustomerParams, pagina: number): string {
  const search = new URLSearchParams();
  if (params.busca) search.set("busca", params.busca);
  if (params.ordem !== "nome") search.set("ordem", params.ordem);
  if (pagina > 1) search.set("pagina", String(pagina));
  const query = search.toString();
  return query ? `/admin/clientes?${query}` : "/admin/clientes";
}

function exportHref(params: CustomerParams): string {
  const search = new URLSearchParams();
  if (params.busca) search.set("busca", params.busca);
  if (params.ordem !== "nome") search.set("ordem", params.ordem);
  const query = search.toString();
  return query ? `/admin/clientes/exportar?${query}` : "/admin/clientes/exportar";
}

export default async function CustomersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdminPage();
  const [raw, settings, supabase] = await Promise.all([searchParams, getAdminSettings(), createClient()]);

  if (!hasServices(settings)) {
    return (
      <>
        <AdminPageHeader title="Clientes" />
        <Alert>
          <AlertDescription>
            A lista de clientes é montada a partir dos agendamentos. Ela aparece quando o tipo do negócio inclui
            serviços (em Configurações).
          </AlertDescription>
        </Alert>
      </>
    );
  }

  const params = parseCustomerParams(raw);
  const timezone = settings.timezone;
  const from = (params.pagina - 1) * PAGE_SIZE;
  const { data, count, error } = await customersQuery(supabase, params).range(from, from + PAGE_SIZE - 1);
  const customers = (data ?? []).map(toCustomerRow);
  const total = count ?? 0;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const date = (value: string | null, pattern = "dd/MM/yyyy") => (value ? formatInZone(value, timezone, pattern) : "—");

  return (
    <>
      <AdminPageHeader
        title="Clientes"
        description="Todas as pessoas que já agendaram, com quantas vezes vieram e o próximo horário."
        actions={
          <Button asChild variant="outline">
            <a href={exportHref(params)} download>
              <Download />
              Exportar planilha (CSV)
            </a>
          </Button>
        }
      />

      <CustomersFilters
        busca={params.busca}
        ordem={params.ordem}
        sorts={Object.entries(CUSTOMER_SORTS).map(([value, label]) => ({ value, label }))}
      />

      {error ? (
        <Alert variant="destructive" className="mb-4">
          <AlertDescription>Não foi possível carregar os clientes. Atualize a página.</AlertDescription>
        </Alert>
      ) : null}

      {customers.length === 0 ? (
        <Empty className="border border-dashed">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Users />
            </EmptyMedia>
            <EmptyTitle>{params.busca ? "Nenhum cliente encontrado" : "Nenhum cliente ainda"}</EmptyTitle>
            <EmptyDescription>
              {params.busca
                ? "Confira o que foi digitado ou busque só por uma parte do nome ou do telefone."
                : "Os clientes aparecem aqui automaticamente quando alguém agenda pelo site ou você agenda pelo painel."}
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <>
          <p className="mb-2 text-sm text-muted-foreground">
            {total} {total === 1 ? "cliente" : "clientes"}
            {params.busca ? ` encontrados para “${params.busca}”` : ""}
          </p>
          <div className="overflow-hidden rounded-xl border bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Cliente</TableHead>
                  <TableHead className="hidden md:table-cell">WhatsApp</TableHead>
                  <TableHead className="text-right">Atendimentos</TableHead>
                  <TableHead className="hidden text-right lg:table-cell">Agendamentos</TableHead>
                  <TableHead className="hidden sm:table-cell">Última visita</TableHead>
                  <TableHead className="hidden lg:table-cell">Próximo horário</TableHead>
                  <TableHead className="w-24">
                    <span className="sr-only">Ações</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {customers.map((customer) => {
                  const whatsapp = whatsappLink(customer.phone);
                  return (
                    <TableRow key={customer.phone}>
                      <TableCell className="max-w-56">
                        <p className="truncate font-medium">{customer.name || "Sem nome"}</p>
                        <p className="truncate text-xs text-muted-foreground md:hidden">{formatPhone(customer.phone)}</p>
                        {customer.email ? (
                          <p className="hidden truncate text-xs text-muted-foreground md:block">{customer.email}</p>
                        ) : null}
                      </TableCell>
                      <TableCell className="hidden tabular-nums md:table-cell">{formatPhone(customer.phone)}</TableCell>
                      <TableCell className="text-right tabular-nums">{customer.visits}</TableCell>
                      <TableCell className="hidden text-right tabular-nums lg:table-cell">
                        {customer.totalAppointments}
                      </TableCell>
                      <TableCell className="hidden tabular-nums sm:table-cell">{date(customer.lastVisit)}</TableCell>
                      <TableCell className="hidden tabular-nums lg:table-cell">
                        {date(customer.nextAppointment, "dd/MM/yyyy 'às' HH:mm")}
                      </TableCell>
                      <TableCell>
                        <div className="flex justify-end gap-1">
                          {whatsapp ? (
                            <Button asChild variant="ghost" size="icon-sm" className="text-[#128c7e]">
                              <a
                                href={whatsapp}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`Chamar ${customer.name} no WhatsApp`}
                              >
                                <MessageCircle />
                              </a>
                            </Button>
                          ) : null}
                          <Button asChild variant="ghost" size="icon-sm">
                            <Link
                              href={customerHistoryHref(customer.phone)}
                              aria-label={`Ver agendamentos de ${customer.name}`}
                              title="Ver agendamentos"
                            >
                              <CalendarSearch />
                            </Link>
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>

          {pages > 1 ? (
            <nav aria-label="Páginas" className="mt-4 flex items-center justify-between gap-2">
              {params.pagina > 1 ? (
                <Button asChild variant="outline" size="sm">
                  <Link href={pageHref(params, params.pagina - 1)}>
                    <ChevronLeft />
                    Anterior
                  </Link>
                </Button>
              ) : (
                <span />
              )}
              <span className="text-sm text-muted-foreground">
                Página {params.pagina} de {pages}
              </span>
              {params.pagina < pages ? (
                <Button asChild variant="outline" size="sm">
                  <Link href={pageHref(params, params.pagina + 1)}>
                    Próxima
                    <ChevronRight />
                  </Link>
                </Button>
              ) : (
                <span />
              )}
            </nav>
          ) : null}
        </>
      )}
    </>
  );
}
