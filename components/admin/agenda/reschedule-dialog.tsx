// components/admin/agenda/reschedule-dialog.tsx
"use client";

/** Remarcar: escolhe outro dia/horário (e, se quiser, outro profissional). */
import { CalendarClock } from "lucide-react";
import { useState } from "react";

import { rescheduleAppointment } from "@/app/admin/(painel)/agenda/actions";
import { useAction } from "@/components/admin/use-action";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import type { AgendaAppointment } from "@/lib/admin/agenda";
import { dayInZone } from "@/lib/admin/dates";
import { capitalize, formatClock, formatInZone } from "@/lib/format";

import { SlotPicker, type PickedSlot } from "./slot-picker";

type RescheduleDialogProps = {
  appointment: AgendaAppointment;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  timezone: string;
  usesProfessionals: boolean;
  professionals: { id: string; name: string }[];
  onDone: (startsAt: string) => void;
};

export function RescheduleDialog({ open, onOpenChange, ...props }: RescheduleDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Remarcar agendamento</DialogTitle>
          <DialogDescription>
            {props.appointment.customerName} · {props.appointment.itemName}. Hoje está marcado para{" "}
            {formatInZone(props.appointment.startsAt, props.timezone, "dd/MM 'às' HH:mm")}.
          </DialogDescription>
        </DialogHeader>
        {open ? <RescheduleForm {...props} onCancel={() => onOpenChange(false)} /> : null}
      </DialogContent>
    </Dialog>
  );
}

function RescheduleForm({
  appointment,
  timezone,
  usesProfessionals,
  professionals,
  onDone,
  onCancel,
}: Omit<RescheduleDialogProps, "open" | "onOpenChange"> & { onCancel: () => void }) {
  const currentPro =
    appointment.professionalId && professionals.some((pro) => pro.id === appointment.professionalId)
      ? appointment.professionalId
      : null;
  const [day, setDay] = useState(dayInZone(appointment.startsAt, timezone));
  const [professionalId, setProfessionalId] = useState<string | null>(currentPro);
  const [picked, setPicked] = useState<PickedSlot | null>(null);
  const save = useAction(rescheduleAppointment, { onSuccess: () => picked && onDone(picked.startsAt) });

  const pickedPro = picked?.professionalId
    ? (professionals.find((pro) => pro.id === picked.professionalId)?.name ?? appointment.professionalName)
    : null;

  return (
    <>
      <SlotPicker
        itemId={appointment.itemId}
        professionalId={professionalId}
        onProfessionalChange={setProfessionalId}
        professionals={professionals}
        usesProfessionals={usesProfessionals}
        day={day}
        onDayChange={setDay}
        timezone={timezone}
        ignoreAppointmentId={appointment.id}
        value={picked}
        onChange={setPicked}
        noItemText="O serviço deste agendamento foi removido do catálogo. Use um encaixe abaixo."
      />
      {picked ? (
        <p className="rounded-lg bg-muted px-3 py-2 text-sm">
          Novo horário:{" "}
          <strong>
            {capitalize(formatInZone(picked.startsAt, timezone, "EEEE, dd/MM"))} às {formatClock(picked.startsAt, timezone)}
          </strong>
          {usesProfessionals && pickedPro ? ` com ${pickedPro}` : ""}
        </p>
      ) : null}
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel} disabled={save.pending}>
          Voltar
        </Button>
        <Button
          type="button"
          disabled={!picked || save.pending}
          onClick={() =>
            picked &&
            save.run({
              id: appointment.id,
              startsAt: picked.startsAt,
              professionalId: usesProfessionals ? (picked.professionalId ?? professionalId) : null,
            })
          }
        >
          {save.pending ? <Spinner /> : <CalendarClock />}
          Remarcar
        </Button>
      </DialogFooter>
    </>
  );
}
