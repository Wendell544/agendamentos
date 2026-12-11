// components/booking/success-view.tsx
"use client";

/** Tela final: código do agendamento, resumo e confirmação pelo WhatsApp. */
import { CalendarPlus, CircleCheck, Copy, Search } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

import { WhatsappIcon } from "@/components/icons/social";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { buildIcs, downloadIcs } from "@/lib/booking/ics";
import { APPOINTMENT_STATUS } from "@/lib/booking/status";
import { capitalize, formatClock, formatLongDate, formatPrice, formatShortDate } from "@/lib/format";
import { fillTemplate, whatsappLink } from "@/lib/whatsapp";

import type { BookingConfig, BookingResult } from "./types";

type SuccessViewProps = {
  result: BookingResult;
  config: BookingConfig;
  onNewBooking: () => void;
};

export function SuccessView({ result, config, onNewBooking }: SuccessViewProps) {
  const { timezone, texts } = config;
  const date = capitalize(formatLongDate(result.starts_at, timezone));
  const time = formatClock(result.starts_at, timezone);
  const professional = result.professional_name ?? "Qualquer profissional";

  const message = fillTemplate(texts.whatsappMessage, {
    servico: result.item_name,
    profissional: professional,
    data: formatShortDate(result.starts_at, timezone),
    hora: time,
    nome: result.customer_name,
    codigo: result.code,
  });
  const confirmLink = whatsappLink(config.whatsapp, message);
  const status = APPOINTMENT_STATUS[result.status];

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(result.code);
      toast.success("Código copiado!");
    } catch {
      toast.error("Não foi possível copiar. Anote o código: " + result.code);
    }
  };

  const addToCalendar = () => {
    const ics = buildIcs({
      uid: `${result.code}@agendamento`,
      title: `${result.item_name} — ${config.businessName}`,
      description: `Código do agendamento: ${result.code}\nProfissional: ${professional}`,
      location: config.businessAddress,
      start: result.starts_at,
      end: result.ends_at,
    });
    downloadIcs(`agendamento-${result.code}.ics`, ics);
  };

  return (
    <div className="mx-auto flex max-w-xl flex-col items-center gap-6 text-center">
      <span className="flex size-16 items-center justify-center rounded-full bg-success/15 text-success">
        <CircleCheck className="size-9" aria-hidden="true" />
      </span>
      <div className="flex flex-col gap-2">
        <h2 className="text-2xl font-semibold sm:text-3xl" tabIndex={-1} data-autofocus>
          {texts.successTitle}
        </h2>
        <p className="text-muted-foreground">
          {result.status === "confirmado" ? texts.successConfirmed : texts.successPending}
        </p>
      </div>

      <div className="w-full rounded-xl border bg-card p-5 text-left text-card-foreground">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4">
          <div>
            <p className="text-xs text-muted-foreground">Código do agendamento</p>
            <p className="font-mono text-3xl font-semibold tracking-[0.2em]">{result.code}</p>
          </div>
          <Button variant="outline" size="sm" onClick={copyCode}>
            <Copy aria-hidden="true" />
            Copiar
          </Button>
        </div>
        <dl className="grid gap-3 pt-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-muted-foreground">Serviço</dt>
            <dd className="font-medium">{result.item_name}</dd>
          </div>
          {config.useProfessionals ? (
            <div>
              <dt className="text-muted-foreground">Profissional</dt>
              <dd className="font-medium">{professional}</dd>
            </div>
          ) : null}
          <div>
            <dt className="text-muted-foreground">Data</dt>
            <dd className="font-medium">{date}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Horário</dt>
            <dd className="font-medium">{time}</dd>
          </div>
          {result.price !== null ? (
            <div>
              <dt className="text-muted-foreground">Valor</dt>
              <dd className="font-medium">{formatPrice(result.price)}</dd>
            </div>
          ) : null}
          <div>
            <dt className="text-muted-foreground">Situação</dt>
            <dd>
              <Badge className={status.className}>{status.label}</Badge>
            </dd>
          </div>
        </dl>
      </div>

      <p className="text-sm text-muted-foreground">
        Guarde o código: com ele e o seu WhatsApp você consulta ou cancela o agendamento.
      </p>

      <div className="flex w-full flex-col gap-3">
        {confirmLink ? (
          <Button asChild variant="theme" size="xl" className="w-full">
            <a href={confirmLink} target="_blank" rel="noopener noreferrer">
              <WhatsappIcon className="size-5" />
              Enviar confirmação pelo WhatsApp
            </a>
          </Button>
        ) : null}
        <div className="grid gap-3 sm:grid-cols-2">
          <Button variant="outline" size="lg" onClick={addToCalendar}>
            <CalendarPlus aria-hidden="true" />
            Salvar na minha agenda
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href={`/meu-agendamento?codigo=${result.code}`}>
              <Search aria-hidden="true" />
              Ver meu agendamento
            </Link>
          </Button>
        </div>
        <Button variant="ghost" onClick={onNewBooking}>
          Fazer outro agendamento
        </Button>
      </div>
    </div>
  );
}
