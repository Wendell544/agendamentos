// components/admin/agenda/appointment-sheet.tsx
"use client";

/**
 * Detalhes de um agendamento (painel lateral): dados do cliente, WhatsApp,
 * mudar a situação, remarcar e anotações internas.
 */
import {
  CalendarClock,
  CalendarX2,
  Check,
  CheckCheck,
  Mail,
  MessageCircle,
  Phone,
  RotateCcw,
  Save,
  UserX,
} from "lucide-react";
import { useState } from "react";

import { saveAppointmentNotes, updateAppointmentStatus } from "@/app/admin/(painel)/agenda/actions";
import { AppointmentStatusBadge } from "@/components/admin/appointment-status-badge";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { useAction } from "@/components/admin/use-action";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import type { AgendaAppointment } from "@/lib/admin/agenda";
import { customerContactLink } from "@/lib/booking/messages";
import { APPOINTMENT_STATUS, type AppointmentStatus } from "@/lib/booking/status";
import {
  capitalize,
  formatClock,
  formatDuration,
  formatInZone,
  formatLongDate,
  formatPhone,
  formatPrice,
  phoneHref,
} from "@/lib/format";

import { durationMinutes } from "./agenda-utils";
import { RescheduleDialog } from "./reschedule-dialog";

type AppointmentSheetProps = {
  appointment: AgendaAppointment | null;
  onClose: () => void;
  timezone: string;
  contactTemplate: string;
  usesProfessionals: boolean;
  professionalsForItem: (itemId: string | null) => { id: string; name: string }[];
  onStatusChanged: (status: AppointmentStatus) => void;
  onNotesSaved: (notes: string) => void;
  onRescheduled: (startsAt: string) => void;
};

type StatusAction = {
  status: AppointmentStatus;
  label: string;
  icon: React.ReactNode;
  variant: "default" | "outline";
  confirm?: { title: string; description: string; label: string };
};

const CONFIRM: StatusAction = { status: "confirmado", label: "Confirmar", icon: <Check />, variant: "default" };
const COMPLETE: StatusAction = { status: "concluido", label: "Concluir atendimento", icon: <CheckCheck />, variant: "default" };
const NO_SHOW: StatusAction = {
  status: "nao_compareceu",
  label: "Não compareceu",
  icon: <UserX />,
  variant: "outline",
  confirm: {
    title: "Marcar que o cliente não compareceu?",
    description: "O agendamento fica no histórico do cliente como falta. Você pode desfazer depois.",
    label: "Marcar falta",
  },
};
const CANCEL: StatusAction = {
  status: "cancelado",
  label: "Cancelar",
  icon: <CalendarX2 />,
  variant: "outline",
  confirm: {
    title: "Cancelar este agendamento?",
    description: "O horário fica livre para outra pessoa agendar. Lembre-se de avisar o cliente pelo WhatsApp.",
    label: "Cancelar agendamento",
  },
};

function actionsFor(status: AppointmentStatus): StatusAction[] {
  switch (status) {
    case "pendente":
      return [CONFIRM, CANCEL];
    case "confirmado":
      return [COMPLETE, NO_SHOW, CANCEL];
    case "concluido":
    case "nao_compareceu":
      return [{ status: "confirmado", label: "Voltar para confirmado", icon: <RotateCcw />, variant: "outline" }];
    case "cancelado":
      return [{ status: "confirmado", label: "Reativar agendamento", icon: <RotateCcw />, variant: "outline" }];
  }
}

export function AppointmentSheet({ appointment, onClose, ...props }: AppointmentSheetProps) {
  return (
    <Sheet open={appointment !== null} onOpenChange={(open) => (open ? null : onClose())}>
      <SheetContent className="w-full gap-0 overflow-y-auto sm:max-w-md">
        {appointment ? <SheetBody key={appointment.id} appointment={appointment} {...props} /> : null}
      </SheetContent>
    </Sheet>
  );
}

function SheetBody({
  appointment,
  timezone,
  contactTemplate,
  usesProfessionals,
  professionalsForItem,
  onStatusChanged,
  onNotesSaved,
  onRescheduled,
}: Omit<AppointmentSheetProps, "appointment" | "onClose"> & { appointment: AgendaAppointment }) {
  const [confirming, setConfirming] = useState<StatusAction | null>(null);
  const [rescheduling, setRescheduling] = useState(false);
  const [notes, setNotes] = useState(appointment.adminNotes);
  const [lastStatus, setLastStatus] = useState<AppointmentStatus | null>(null);

  const changeStatus = useAction(updateAppointmentStatus);
  const saveNotes = useAction(saveAppointmentNotes);

  const runStatus = async (action: StatusAction) => {
    setLastStatus(action.status);
    const result = await changeStatus.run(appointment.id, action.status);
    if (result.ok) onStatusChanged(action.status);
  };

  const runSaveNotes = async () => {
    const value = notes.trim();
    const result = await saveNotes.run(appointment.id, value);
    if (result.ok) onNotesSaved(value);
  };

  const whatsapp = customerContactLink({
    template: contactTemplate,
    customerName: appointment.customerName,
    customerPhone: appointment.customerPhone,
    itemName: appointment.itemName,
    startsAt: appointment.startsAt,
    timezone,
  });
  const tel = phoneHref(appointment.customerPhone);
  const minutes = durationMinutes(appointment.startsAt, appointment.endsAt);
  const canReschedule = appointment.status === "pendente" || appointment.status === "confirmado";
  const notesChanged = notes.trim() !== appointment.adminNotes.trim();

  return (
    <>
      <SheetHeader className="border-b pr-12">
        <div className="flex flex-wrap items-center gap-2">
          <AppointmentStatusBadge status={appointment.status} />
          <span className="font-mono text-xs text-muted-foreground">#{appointment.code}</span>
        </div>
        <SheetTitle className="text-xl">{appointment.customerName}</SheetTitle>
        <SheetDescription>
          {capitalize(formatLongDate(appointment.startsAt, timezone))} ·{" "}
          {formatClock(appointment.startsAt, timezone)} às {formatClock(appointment.endsAt, timezone)}
        </SheetDescription>
      </SheetHeader>

      <div className="flex flex-col gap-5 p-4">
        {/* Contato */}
        <div className="flex flex-wrap gap-2">
          {whatsapp ? (
            <Button asChild className="bg-[#128c7e] text-white hover:bg-[#0f7a6d]">
              <a href={whatsapp} target="_blank" rel="noopener noreferrer">
                <MessageCircle />
                WhatsApp
              </a>
            </Button>
          ) : null}
          {tel ? (
            <Button asChild variant="outline">
              <a href={tel}>
                <Phone />
                Ligar
              </a>
            </Button>
          ) : null}
          {appointment.customerEmail ? (
            <Button asChild variant="outline">
              <a href={`mailto:${appointment.customerEmail}`}>
                <Mail />
                E-mail
              </a>
            </Button>
          ) : null}
        </div>

        {/* Dados */}
        <dl className="grid grid-cols-[7.5rem_minmax(0,1fr)] gap-x-3 gap-y-2.5 text-sm">
          <dt className="text-muted-foreground">Serviço</dt>
          <dd className="font-medium">
            {appointment.itemName || "—"}
            {appointment.price !== null ? (
              <span className="font-normal text-muted-foreground"> · {formatPrice(appointment.price)}</span>
            ) : null}
          </dd>
          {usesProfessionals ? (
            <>
              <dt className="text-muted-foreground">Profissional</dt>
              <dd>{appointment.professionalName ?? "—"}</dd>
            </>
          ) : null}
          <dt className="text-muted-foreground">Data</dt>
          <dd>{formatInZone(appointment.startsAt, timezone, "dd/MM/yyyy (EEEE)")}</dd>
          <dt className="text-muted-foreground">Horário</dt>
          <dd>
            {formatClock(appointment.startsAt, timezone)} às {formatClock(appointment.endsAt, timezone)}
            <span className="text-muted-foreground"> ({formatDuration(minutes)})</span>
          </dd>
          <dt className="text-muted-foreground">WhatsApp</dt>
          <dd>{formatPhone(appointment.customerPhone)}</dd>
          {appointment.customerEmail ? (
            <>
              <dt className="text-muted-foreground">E-mail</dt>
              <dd className="break-all">{appointment.customerEmail}</dd>
            </>
          ) : null}
          <dt className="text-muted-foreground">Situação</dt>
          <dd>{APPOINTMENT_STATUS[appointment.status].label}</dd>
          <dt className="text-muted-foreground">Origem</dt>
          <dd>
            {appointment.createdBy === "admin" ? "Criado no painel" : "Agendado pelo site"} em{" "}
            {formatInZone(appointment.createdAt, timezone, "dd/MM/yyyy 'às' HH:mm")}
          </dd>
        </dl>

        {appointment.notes ? (
          <div className="rounded-lg bg-muted p-3 text-sm">
            <p className="mb-1 font-medium">Observação do cliente</p>
            <p className="whitespace-pre-line text-muted-foreground">{appointment.notes}</p>
          </div>
        ) : null}

        <Separator />

        {/* Ações */}
        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium">O que fazer com este agendamento?</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {actionsFor(appointment.status).map((action) => (
              <Button
                key={action.label}
                variant={action.variant}
                className={action.status === "cancelado" ? "text-destructive hover:text-destructive" : undefined}
                disabled={changeStatus.pending}
                onClick={() => (action.confirm ? setConfirming(action) : runStatus(action))}
              >
                {changeStatus.pending && lastStatus === action.status ? <Spinner /> : action.icon}
                {action.label}
              </Button>
            ))}
            {canReschedule ? (
              <Button variant="outline" disabled={changeStatus.pending} onClick={() => setRescheduling(true)}>
                <CalendarClock />
                Remarcar
              </Button>
            ) : null}
          </div>
        </div>

        <Separator />

        {/* Anotações internas */}
        <div className="flex flex-col gap-2">
          <Label htmlFor="anotacao-interna">Anotações internas</Label>
          <Textarea
            id="anotacao-interna"
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            maxLength={2000}
            rows={3}
            placeholder="Só a equipe vê. Ex.: cliente prefere tesoura, alergia a produto X..."
          />
          <div>
            <Button
              size="sm"
              variant="outline"
              disabled={!notesChanged || saveNotes.pending}
              onClick={runSaveNotes}
            >
              {saveNotes.pending ? <Spinner /> : <Save />}
              Salvar anotação
            </Button>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirming !== null}
        onOpenChange={(open) => (open ? null : setConfirming(null))}
        title={confirming?.confirm?.title ?? ""}
        description={confirming?.confirm?.description}
        confirmLabel={confirming?.confirm?.label}
        cancelLabel="Voltar"
        destructive={confirming?.status === "cancelado"}
        onConfirm={() => {
          if (!confirming) return;
          const action = confirming;
          setConfirming(null);
          return runStatus(action);
        }}
      />

      {canReschedule ? (
        <RescheduleDialog
          appointment={appointment}
          open={rescheduling}
          onOpenChange={setRescheduling}
          timezone={timezone}
          usesProfessionals={usesProfessionals}
          professionals={professionalsForItem(appointment.itemId)}
          onDone={(startsAt) => {
            setRescheduling(false);
            onRescheduled(startsAt);
          }}
        />
      ) : null}
    </>
  );
}
