// components/booking/booking-wizard.tsx
"use client";

/**
 * Assistente de agendamento (sem login):
 * serviço → profissional → data → horário → dados → confirmação.
 * Os horários livres vêm do banco; o próprio banco confere tudo de novo
 * ao confirmar e impede dois agendamentos no mesmo horário.
 */
import { ChevronLeft } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { customerErrorMessage, isSlotTakenMessage } from "@/lib/booking/errors";
import { capitalize, formatClock, formatLongDate } from "@/lib/format";
import { createClient } from "@/lib/supabase/client";
import type { CustomerFormValues } from "@/lib/validations/booking";
import { onlyDigits } from "@/lib/whatsapp";

import { BookingSteps, STEP_LABELS, type StepKey } from "./booking-steps";
import { BookingSummary } from "./booking-summary";
import { DateStep } from "./date-step";
import { DetailsStep } from "./details-step";
import { ProfessionalStep } from "./professional-step";
import { ServiceStep } from "./service-step";
import { SuccessView } from "./success-view";
import { TimeStep } from "./time-step";
import type {
  BookingConfig,
  BookingProfessional,
  BookingResult,
  BookingService,
  BookingSlot,
} from "./types";

type BookingWizardProps = {
  services: BookingService[];
  professionals: BookingProfessional[];
  config: BookingConfig;
  /** Hoje no fuso da empresa (aaaa-mm-dd) */
  today: string;
  initialServiceId: string | null;
  initialProfessionalId: string | null;
};

const EMPTY_CUSTOMER: CustomerFormValues = { name: "", phone: "", email: "", notes: "" };

/** O profissional faz este serviço? (sem serviços marcados = faz todos) */
function canDo(professional: BookingProfessional, serviceId: string) {
  return professional.itemIds.length === 0 || professional.itemIds.includes(serviceId);
}

const STEP_TITLES: Record<StepKey, string> = {
  servico: "Qual serviço você deseja?",
  profissional: "Com quem você quer ser atendido(a)?",
  data: "Escolha o dia",
  horario: "Escolha o horário",
  dados: "Seus dados para o agendamento",
};

export function BookingWizard({
  services,
  professionals,
  config,
  today,
  initialServiceId,
  initialProfessionalId,
}: BookingWizardProps) {
  const initialService = services.find((service) => service.id === initialServiceId) ?? null;
  const initialProfessional =
    config.useProfessionals && initialProfessionalId
      ? (professionals.find(
          (professional) =>
            professional.id === initialProfessionalId &&
            (!initialService || canDo(professional, initialService.id)),
        ) ?? null)
      : null;

  const [serviceId, setServiceId] = useState<string | null>(initialService?.id ?? null);
  // undefined = ainda não escolheu · null = qualquer profissional
  const [professionalId, setProfessionalId] = useState<string | null | undefined>(
    initialProfessional ? initialProfessional.id : undefined,
  );
  const [date, setDate] = useState<string | null>(null);
  const [slot, setSlot] = useState<BookingSlot | null>(null);
  const [customer, setCustomer] = useState<CustomerFormValues>(EMPTY_CUSTOMER);
  const [step, setStep] = useState<StepKey>(() => {
    if (!initialService) return "servico";
    if (config.useProfessionals && !initialProfessional) return "profissional";
    return "data";
  });
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<BookingResult | null>(null);
  const [slotsVersion, setSlotsVersion] = useState(0);

  const headingRef = useRef<HTMLHeadingElement>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const firstRender = useRef(true);

  const service = services.find((item) => item.id === serviceId) ?? null;
  const availableProfessionals = useMemo(
    () => (service ? professionals.filter((professional) => canDo(professional, service.id)) : professionals),
    [professionals, service],
  );
  const effectiveProfessionalId = config.useProfessionals ? (professionalId ?? null) : null;
  const professionalName =
    professionalId === null
      ? "Qualquer profissional"
      : (professionals.find((professional) => professional.id === professionalId)?.name ?? null);

  const steps: StepKey[] = config.useProfessionals
    ? ["servico", "profissional", "data", "horario", "dados"]
    : ["servico", "data", "horario", "dados"];

  // Ao trocar de etapa: rola até o topo do assistente e foca o título
  // (ajuda quem usa leitor de tela e quem está no celular).
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    headingRef.current?.focus({ preventScroll: true });
  }, [step, result]);

  const canOpen = (target: StepKey): boolean => {
    switch (target) {
      case "servico":
        return true;
      case "profissional":
        return Boolean(service);
      case "data":
        return Boolean(service) && (!config.useProfessionals || professionalId !== undefined);
      case "horario":
        return canOpen("data") && Boolean(date);
      case "dados":
        return canOpen("horario") && Boolean(slot);
    }
  };

  const goBack = () => {
    const index = steps.indexOf(step);
    if (index > 0) setStep(steps[index - 1]);
  };

  const chooseService = (chosen: BookingService) => {
    setServiceId(chosen.id);
    setDate(null);
    setSlot(null);
    // Se o profissional escolhido não faz este serviço, volta para "escolher".
    if (professionalId) {
      const current = professionals.find((professional) => professional.id === professionalId);
      if (!current || !canDo(current, chosen.id)) setProfessionalId(undefined);
    }
    setStep(config.useProfessionals ? "profissional" : "data");
  };

  const chooseProfessional = (id: string | null) => {
    setProfessionalId(id);
    setDate(null);
    setSlot(null);
    setStep("data");
  };

  const chooseDate = (value: string) => {
    setDate(value);
    setSlot(null);
    setStep("horario");
  };

  const chooseSlot = (value: BookingSlot) => {
    setSlot(value);
    setStep("dados");
  };

  const confirm = async (values: CustomerFormValues) => {
    if (!service || !slot) return;
    setCustomer(values);
    setSubmitting(true);

    const { data, error } = await createClient().rpc("create_appointment", {
      p_item_id: service.id,
      p_professional_id: effectiveProfessionalId,
      p_starts_at: slot.start,
      p_customer_name: values.name.trim(),
      p_customer_phone: onlyDigits(values.phone),
      p_customer_email: values.email?.trim() || null,
      p_notes: values.notes?.trim() || null,
    });

    setSubmitting(false);

    if (error) {
      const message = customerErrorMessage(
        error,
        "Não foi possível confirmar agora. Verifique sua internet e tente de novo.",
      );
      toast.error(message);
      // Alguém pegou o horário antes (ou no mesmo instante): volta para a
      // lista de horários, já atualizada, para escolher outro.
      if (isSlotTakenMessage(message)) {
        setSlot(null);
        setSlotsVersion((version) => version + 1);
        setStep("horario");
      }
      return;
    }

    setResult(data as BookingResult);
  };

  const restart = () => {
    setResult(null);
    setServiceId(null);
    setProfessionalId(undefined);
    setDate(null);
    setSlot(null);
    setStep("servico");
  };

  if (result) {
    return (
      <div ref={topRef} className="scroll-mt-24">
        <SuccessView result={result} config={config} onNewBooking={restart} />
      </div>
    );
  }

  if (services.length === 0) {
    return (
      <div className="rounded-xl border border-dashed p-10 text-center text-muted-foreground">
        Ainda não há serviços disponíveis para agendamento online.
      </div>
    );
  }

  const stepIndex = steps.indexOf(step);

  return (
    <div ref={topRef} className="grid scroll-mt-24 gap-8 lg:grid-cols-[1fr_20rem]">
      <div className="flex min-w-0 flex-col gap-6">
        <BookingSteps steps={steps} current={step} canOpen={canOpen} onOpen={setStep} />

        <div className="flex flex-col gap-1">
          {stepIndex > 0 ? (
            <Button variant="ghost" size="sm" onClick={goBack} className="-ml-2 w-fit text-muted-foreground">
              <ChevronLeft aria-hidden="true" />
              Voltar
            </Button>
          ) : null}
          <h2 ref={headingRef} tabIndex={-1} className="text-xl font-semibold outline-none sm:text-2xl">
            {STEP_TITLES[step]}
          </h2>
          {step === "horario" && date ? (
            <p className="text-muted-foreground">{capitalize(formatLongDate(`${date}T12:00:00Z`, "UTC"))}</p>
          ) : null}
          {step === "dados" && slot ? (
            <p className="text-muted-foreground">
              {service?.name} · {capitalize(formatLongDate(slot.start, config.timezone))} às{" "}
              {formatClock(slot.start, config.timezone)}
            </p>
          ) : null}
        </div>

        <section aria-label={STEP_LABELS[step]}>
          {step === "servico" ? (
            <ServiceStep services={services} selectedId={serviceId} onSelect={chooseService} />
          ) : null}
          {step === "profissional" ? (
            <ProfessionalStep
              professionals={availableProfessionals}
              selectedId={professionalId}
              onSelect={chooseProfessional}
            />
          ) : null}
          {step === "data" && service ? (
            <DateStep
              serviceId={service.id}
              professionalId={effectiveProfessionalId}
              today={today}
              maxDaysAhead={config.maxDaysAhead}
              selected={date}
              onSelect={chooseDate}
            />
          ) : null}
          {step === "horario" && service && date ? (
            <TimeStep
              serviceId={service.id}
              professionalId={effectiveProfessionalId}
              date={date}
              timezone={config.timezone}
              selected={slot}
              onSelect={chooseSlot}
              onChangeDate={() => setStep("data")}
              refreshKey={slotsVersion}
            />
          ) : null}
          {step === "dados" ? (
            <DetailsStep defaultValues={customer} submitting={submitting} onSubmit={confirm} />
          ) : null}
        </section>
      </div>

      <div>
        <div className="lg:sticky lg:top-[calc(var(--header-height)+1.5rem)]">
          <BookingSummary
            service={service}
            professionalName={professionalName}
            showProfessional={config.useProfessionals}
            date={date}
            slot={slot}
            timezone={config.timezone}
          />
        </div>
      </div>
    </div>
  );
}
