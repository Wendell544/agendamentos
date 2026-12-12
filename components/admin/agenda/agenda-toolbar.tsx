// components/admin/agenda/agenda-toolbar.tsx
"use client";

/** Barra da Agenda: navegar entre dias, trocar a visão e filtrar. */
import { CalendarPlus, ChevronLeft, ChevronRight, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  agendaHref,
  type AgendaParams,
  type AgendaProfessional,
  type AgendaStatusFilter,
  type AgendaView,
} from "@/lib/admin/agenda";
import { addDaysToDay, isValidDay, startOfDayInZone, weekStartDay } from "@/lib/admin/dates";
import { APPOINTMENT_STATUS, APPOINTMENT_STATUS_LIST } from "@/lib/booking/status";
import { capitalize, formatInZone, formatPhone } from "@/lib/format";

type AgendaToolbarProps = {
  params: AgendaParams;
  today: string;
  timezone: string;
  professionals: AgendaProfessional[];
  usesProfessionals: boolean;
  customerName: string | null;
  onNew: () => void;
};

const ALL_PROS = "todos";

const VIEWS: { value: AgendaView; label: string }[] = [
  { value: "dia", label: "Dia" },
  { value: "semana", label: "Semana" },
  { value: "lista", label: "Lista" },
];

function periodTitle(params: AgendaParams, timezone: string, customerName: string | null): string {
  const date = (day: string) => startOfDayInZone(day, timezone);
  if (params.visao === "dia") {
    return capitalize(formatInZone(date(params.dia), timezone, "EEEE, d 'de' MMMM 'de' yyyy"));
  }
  if (params.visao === "semana") {
    const first = weekStartDay(params.dia);
    const last = addDaysToDay(first, 6);
    const sameMonth = first.slice(0, 7) === last.slice(0, 7);
    const sameYear = first.slice(0, 4) === last.slice(0, 4);
    const start = formatInZone(date(first), timezone, sameMonth ? "d" : sameYear ? "d 'de' MMMM" : "d 'de' MMMM 'de' yyyy");
    return `${start} a ${formatInZone(date(last), timezone, "d 'de' MMMM 'de' yyyy")}`;
  }
  if (params.cliente) {
    return `Histórico de ${customerName ?? formatPhone(params.cliente)}`;
  }
  return `A partir de ${formatInZone(date(params.dia), timezone, "dd/MM/yyyy")}`;
}

export function AgendaToolbar({
  params,
  today,
  timezone,
  professionals,
  usesProfessionals,
  customerName,
  onNew,
}: AgendaToolbarProps) {
  const router = useRouter();
  const step = params.visao === "dia" ? 1 : 7;
  const showDateControls = !(params.visao === "lista" && params.cliente);
  const go = (changes: Parameters<typeof agendaHref>[1]) => router.push(agendaHref(params, changes));

  const sortedPros = [...professionals].sort((a, b) => Number(b.isActive) - Number(a.isActive));

  return (
    <div className="mb-4 flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          {showDateControls ? (
            <div className="flex items-center gap-1">
              <Button asChild variant="outline" size="icon" aria-label="Anterior">
                <Link href={agendaHref(params, { dia: addDaysToDay(params.dia, -step) })}>
                  <ChevronLeft />
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link href={agendaHref(params, { dia: today })}>Hoje</Link>
              </Button>
              <Button asChild variant="outline" size="icon" aria-label="Próximo">
                <Link href={agendaHref(params, { dia: addDaysToDay(params.dia, step) })}>
                  <ChevronRight />
                </Link>
              </Button>
            </div>
          ) : null}
          <h2 className="min-w-0 text-lg font-semibold">{periodTitle(params, timezone, customerName)}</h2>
        </div>
        <Button onClick={onNew}>
          <CalendarPlus />
          Novo agendamento
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <ToggleGroup
          type="single"
          variant="outline"
          value={params.visao}
          onValueChange={(value) => {
            if (!value) return;
            const view = value as AgendaView;
            go({ visao: view, cliente: view === "lista" ? params.cliente : null });
          }}
          aria-label="Visão da agenda"
        >
          {VIEWS.map((view) => (
            <ToggleGroupItem key={view.value} value={view.value} className="px-3">
              {view.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>

        {showDateControls ? (
          <Input
            type="date"
            aria-label="Ir para a data"
            value={params.dia}
            onChange={(event) => {
              if (isValidDay(event.target.value)) go({ dia: event.target.value });
            }}
            className="w-auto"
          />
        ) : null}

        {usesProfessionals && professionals.length > 0 ? (
          <Select
            value={params.profissional ?? ALL_PROS}
            onValueChange={(value) => go({ profissional: value === ALL_PROS ? null : value })}
          >
            <SelectTrigger aria-label="Filtrar por profissional" className="w-auto min-w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_PROS}>Todos os profissionais</SelectItem>
              {sortedPros.map((pro) => (
                <SelectItem key={pro.id} value={pro.id}>
                  {pro.name}
                  {pro.isActive ? "" : " (inativo)"}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ) : null}

        <Select value={params.situacao} onValueChange={(value) => go({ situacao: value as AgendaStatusFilter })}>
          <SelectTrigger aria-label="Filtrar por situação" className="w-auto min-w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ativos">Ativos (sem cancelados)</SelectItem>
            <SelectItem value="todos">Todas as situações</SelectItem>
            {APPOINTMENT_STATUS_LIST.map((status) => (
              <SelectItem key={status} value={status}>
                {APPOINTMENT_STATUS[status].label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {params.cliente ? (
          <Button asChild variant="secondary" size="sm">
            <Link href={agendaHref(params, { cliente: null, situacao: "ativos", dia: today })}>
              Cliente: {customerName ?? formatPhone(params.cliente)}
              <X />
              <span className="sr-only">Remover filtro de cliente</span>
            </Link>
          </Button>
        ) : null}
      </div>
    </div>
  );
}
