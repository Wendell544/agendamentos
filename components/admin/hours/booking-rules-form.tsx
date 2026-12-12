// components/admin/hours/booking-rules-form.tsx
"use client";

/** Regras do agendamento online: antecedência, intervalos e confirmação. */
import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarCog, CalendarX2, CircleCheck } from "lucide-react";
import { useForm } from "react-hook-form";

import { saveBookingRules } from "@/app/admin/(painel)/horarios/actions";
import { FormSection } from "@/components/admin/form-section";
import { NumberField, SelectField, SwitchField } from "@/components/admin/form-fields";
import { SaveBar } from "@/components/admin/save-bar";
import { useAction } from "@/components/admin/use-action";
import { useUnsavedWarning } from "@/components/admin/use-unsaved-warning";
import { bookingRulesSchema, SLOT_INTERVALS, type BookingRulesValues } from "@/lib/validations/hours";

const BUFFER_OPTIONS = [0, 5, 10, 15, 20, 30, 45, 60, 90, 120].map((minutes) => ({
  value: String(minutes),
  label: minutes === 0 ? "Sem intervalo" : `${minutes} minutos`,
}));

const NOTICE_OPTIONS = [
  { value: "0", label: "Sem antecedência (até em cima da hora)" },
  { value: "30", label: "30 minutos" },
  { value: "60", label: "1 hora" },
  { value: "120", label: "2 horas" },
  { value: "180", label: "3 horas" },
  { value: "360", label: "6 horas" },
  { value: "720", label: "12 horas" },
  { value: "1440", label: "1 dia" },
  { value: "2880", label: "2 dias" },
  { value: "4320", label: "3 dias" },
  { value: "10080", label: "1 semana" },
];

const CANCEL_OPTIONS = [
  { value: "0", label: "Até a hora do atendimento" },
  { value: "60", label: "Até 1 hora antes" },
  { value: "120", label: "Até 2 horas antes" },
  { value: "360", label: "Até 6 horas antes" },
  { value: "720", label: "Até 12 horas antes" },
  { value: "1440", label: "Até 1 dia antes" },
  { value: "2880", label: "Até 2 dias antes" },
  { value: "10080", label: "Até 1 semana antes" },
];

/** Garante que o valor salvo apareça na lista mesmo se não for um dos prontos. */
function withCurrent(options: { value: string; label: string }[], current: number, label: (value: number) => string) {
  return options.some((option) => option.value === String(current))
    ? options
    : [...options, { value: String(current), label: label(current) }].sort((a, b) => Number(a.value) - Number(b.value));
}

export function BookingRulesForm({ defaultValues }: { defaultValues: BookingRulesValues }) {
  const form = useForm<BookingRulesValues>({
    resolver: zodResolver(bookingRulesSchema),
    defaultValues,
  });
  const { control, formState } = form;
  useUnsavedWarning(formState.isDirty);
  const { pending, run } = useAction(saveBookingRules, { form });

  const onSubmit = form.handleSubmit(async (values) => {
    const result = await run(values);
    if (result.ok) form.reset(values);
  });

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-6">
      <FormSection title="Confirmação" icon={<CircleCheck />}>
        <SwitchField
          control={control}
          name="booking_auto_confirm"
          label="Confirmar agendamentos automaticamente"
          description="Desligado, cada agendamento do site chega como “pendente” e você confirma na Agenda."
        />
      </FormSection>

      <FormSection title="Horários oferecidos" icon={<CalendarCog />}>
        <SelectField
          control={control}
          name="booking_slot_interval"
          label="De quanto em quanto tempo mostrar horários"
          numeric
          options={SLOT_INTERVALS.map((minutes) => ({ value: String(minutes), label: `A cada ${minutes} minutos` }))}
          description="Ex.: a cada 30 minutos mostra 09:00, 09:30, 10:00..."
        />
        <SelectField
          control={control}
          name="booking_buffer_minutes"
          label="Intervalo entre um atendimento e outro"
          numeric
          options={withCurrent(BUFFER_OPTIONS, defaultValues.booking_buffer_minutes, (value) => `${value} minutos`)}
          description="Tempo livre depois de cada atendimento (limpeza, preparação...)."
        />
        <SelectField
          control={control}
          name="booking_min_notice_minutes"
          label="Antecedência mínima para agendar"
          numeric
          options={withCurrent(NOTICE_OPTIONS, defaultValues.booking_min_notice_minutes, (value) => `${value} minutos`)}
          description="Evita agendamentos em cima da hora."
        />
        <NumberField
          control={control}
          name="booking_max_days_ahead"
          label="Até quantos dias no futuro o cliente pode agendar"
          suffix="dias"
          min={1}
          max={365}
        />
      </FormSection>

      <FormSection title="Cancelamento pelo cliente" icon={<CalendarX2 />}>
        <SelectField
          control={control}
          name="booking_cancel_notice_minutes"
          label="O cliente pode cancelar pelo site"
          numeric
          options={withCurrent(CANCEL_OPTIONS, defaultValues.booking_cancel_notice_minutes, (value) => `Até ${value} minutos antes`)}
          description="Depois desse prazo, o site pede para o cliente falar com você pelo WhatsApp."
        />
      </FormSection>

      <SaveBar pending={pending} dirty={formState.isDirty} />
    </form>
  );
}
