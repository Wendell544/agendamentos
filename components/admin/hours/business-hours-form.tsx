// components/admin/hours/business-hours-form.tsx
"use client";

/** Horário geral de funcionamento da empresa. */
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { saveBusinessHours } from "@/app/admin/(painel)/horarios/actions";
import { WeekHoursEditor } from "@/components/admin/hours/week-hours-editor";
import { SaveBar } from "@/components/admin/save-bar";
import { useAction } from "@/components/admin/use-action";
import { useUnsavedWarning } from "@/components/admin/use-unsaved-warning";
import { dayHoursProblem, type DayHours } from "@/lib/hours-form";

export function BusinessHoursForm({ initial }: { initial: DayHours[] }) {
  const router = useRouter();
  const [saved, setSaved] = useState(initial);
  const [days, setDays] = useState(initial);
  const dirty = JSON.stringify(days) !== JSON.stringify(saved);
  useUnsavedWarning(dirty);

  const { pending, run } = useAction(saveBusinessHours, {
    onSuccess: () => {
      setSaved(days);
      router.refresh();
    },
  });

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        if (days.some((day) => dayHoursProblem(day))) {
          toast.error("Confira os dias marcados em vermelho.");
          return;
        }
        void run(days);
      }}
      className="flex flex-col gap-4"
    >
      <WeekHoursEditor value={days} onChange={setDays} disabled={pending} />
      <p className="text-sm text-muted-foreground">
        Este horário aparece no site e define os horários livres para agendar. Profissionais com horário próprio seguem o
        horário cadastrado na Equipe.
      </p>
      <SaveBar pending={pending} dirty={dirty} />
    </form>
  );
}
