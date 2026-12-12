// components/admin/team/professional-form.tsx
"use client";

/** Formulário de um profissional: dados, serviços que faz e horário. */
import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarClock, Scissors, Trash2, UserRound } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

import { deleteProfessional, saveProfessional } from "@/app/admin/(painel)/equipe/actions";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { FormSection } from "@/components/admin/form-section";
import { SwitchField, TextareaField, TextField } from "@/components/admin/form-fields";
import { WeekHoursEditor } from "@/components/admin/hours/week-hours-editor";
import { MediaField } from "@/components/admin/media/media-field";
import { SaveBar } from "@/components/admin/save-bar";
import { useAction } from "@/components/admin/use-action";
import { useUnsavedWarning } from "@/components/admin/use-unsaved-warning";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldContent, FieldDescription, FieldLabel, FieldTitle } from "@/components/ui/field";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { formatDuration } from "@/lib/format";
import { dayHoursProblem } from "@/lib/hours-form";
import type { MediaItem } from "@/lib/media";
import { professionalSchema, type ProfessionalValues } from "@/lib/validations/team";

export type ServiceOption = { id: string; name: string; durationMinutes: number | null; isActive: boolean };

type ProfessionalFormProps = {
  initial: ProfessionalValues;
  initialPhoto: MediaItem | null;
  services: ServiceOption[];
  /** A empresa tem serviços (agendamento)? */
  hasServices: boolean;
};

export function ProfessionalForm({ initial, initialPhoto, services, hasServices }: ProfessionalFormProps) {
  const router = useRouter();
  const isNew = initial.id === null;
  const [photo, setPhoto] = useState(initialPhoto);
  const [onlySome, setOnlySome] = useState(initial.serviceIds.length > 0);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const form = useForm<ProfessionalValues>({
    resolver: zodResolver(professionalSchema),
    defaultValues: initial,
  });
  const { control, formState } = form;
  const customHours = useWatch({ control, name: "customHours" });
  const name = useWatch({ control, name: "name" });
  useUnsavedWarning(formState.isDirty);

  const save = useAction(saveProfessional, {
    form,
    onSuccess: (data) => {
      if (isNew && data?.id) {
        router.replace(`/admin/equipe/${data.id}`);
      } else {
        form.reset(form.getValues());
        router.refresh();
      }
    },
  });
  const remove = useAction(deleteProfessional, { onSuccess: () => router.push("/admin/equipe") });

  const onSubmit = form.handleSubmit(
    (values) => {
      if (hasServices && onlySome && values.serviceIds.length === 0) {
        toast.error("Marque pelo menos um serviço ou escolha “Faz todos os serviços”.");
        return;
      }
      if (values.customHours && values.hours.some((day) => dayHoursProblem(day))) {
        toast.error("Confira o horário: há dias com problema.");
        return;
      }
      return save.run({ ...values, serviceIds: hasServices && onlySome ? values.serviceIds : [] });
    },
    () => toast.error("Confira os campos destacados."),
  );

  return (
    <form noValidate onSubmit={onSubmit}>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex flex-col gap-6">
          <FormSection title="Dados do profissional" icon={<UserRound />}>
            <MediaField
              label="Foto"
              description="De preferência quadrada, com o rosto bem visível."
              value={photo}
              onChange={(media) => {
                setPhoto(media);
                form.setValue("photoId", media?.id ?? null, { shouldDirty: true });
              }}
            />
            <TextField control={control} name="name" label="Nome" maxLength={80} autoComplete="off" />
            <TextField
              control={control}
              name="role"
              label="Cargo ou especialidade"
              optional
              maxLength={80}
              placeholder="Ex.: Barbeiro, Manicure, Veterinária"
            />
            <TextareaField
              control={control}
              name="bio"
              label="Sobre"
              optional
              maxLength={1000}
              showCount
              rows={4}
              description="Uma apresentação curta: experiência, especialidades..."
            />
          </FormSection>

          {hasServices ? (
            <FormSection
              title="Serviços que faz"
              icon={<Scissors />}
              description="O cliente só consegue agendar com este profissional os serviços marcados."
            >
              <RadioGroup
                value={onlySome ? "alguns" : "todos"}
                onValueChange={(value) => {
                  setOnlySome(value === "alguns");
                  form.setValue("serviceIds", form.getValues("serviceIds"), { shouldDirty: true });
                }}
                className="grid gap-3 sm:grid-cols-2"
              >
                {(
                  [
                    { value: "todos", title: "Faz todos os serviços", help: "Inclusive os que forem criados depois." },
                    { value: "alguns", title: "Só alguns serviços", help: "Escolha na lista abaixo." },
                  ] as const
                ).map((option) => (
                  <FieldLabel key={option.value} htmlFor={`servicos-${option.value}`}>
                    <Field orientation="horizontal">
                      <FieldContent>
                        <FieldTitle>{option.title}</FieldTitle>
                        <FieldDescription>{option.help}</FieldDescription>
                      </FieldContent>
                      <RadioGroupItem value={option.value} id={`servicos-${option.value}`} />
                    </Field>
                  </FieldLabel>
                ))}
              </RadioGroup>

              {onlySome ? (
                services.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    Nenhum serviço cadastrado.{" "}
                    <Link href="/admin/catalogo/novo" className="font-medium text-primary underline-offset-4 hover:underline">
                      Cadastrar serviço
                    </Link>
                  </p>
                ) : (
                  <Controller
                    control={control}
                    name="serviceIds"
                    render={({ field }) => (
                      <ul className="grid gap-2 sm:grid-cols-2" aria-label="Serviços">
                        {services.map((service) => {
                          const checked = field.value.includes(service.id);
                          return (
                            <li key={service.id}>
                              <label className="flex cursor-pointer items-start gap-3 rounded-lg border p-3 has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-primary/5">
                                <Checkbox
                                  checked={checked}
                                  onCheckedChange={(value) =>
                                    field.onChange(
                                      value === true
                                        ? [...field.value, service.id]
                                        : field.value.filter((id) => id !== service.id),
                                    )
                                  }
                                  className="mt-0.5"
                                />
                                <span className="min-w-0 text-sm">
                                  <span className="font-medium">{service.name}</span>
                                  <span className="block text-muted-foreground">
                                    {service.durationMinutes ? formatDuration(service.durationMinutes) : ""}
                                    {!service.isActive ? (
                                      <Badge variant="outline" className="ml-2">
                                        Escondido
                                      </Badge>
                                    ) : null}
                                  </span>
                                </span>
                              </label>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  />
                )
              ) : null}
            </FormSection>
          ) : null}

          {hasServices ? (
            <FormSection
              title="Horário de atendimento"
              icon={<CalendarClock />}
              description="Por padrão, o profissional segue o horário geral da tela Horários."
            >
              <SwitchField
                control={control}
                name="customHours"
                label="Usar horário próprio"
                description="Ligue se esta pessoa trabalha em dias ou horários diferentes do geral."
              />
              {customHours ? (
                <Controller
                  control={control}
                  name="hours"
                  render={({ field }) => <WeekHoursEditor value={field.value} onChange={field.onChange} />}
                />
              ) : null}
              <p className="text-sm text-muted-foreground">
                Folgas, férias e bloqueios de um dia específico ficam em{" "}
                <Link href="/admin/horarios" className="font-medium text-primary underline-offset-4 hover:underline">
                  Horários → Folgas e bloqueios
                </Link>
                .
              </p>
            </FormSection>
          ) : null}
        </div>

        <div className="flex flex-col gap-6">
          <FormSection title="Exibição">
            <SwitchField
              control={control}
              name="isActive"
              label="Ativo"
              description={
                hasServices
                  ? "Desligado: some do site e não recebe novos agendamentos."
                  : "Desligado: não aparece na seção Equipe do site."
              }
            />
          </FormSection>

          {!isNew ? (
            <FormSection title="Excluir profissional" plain>
              <p className="mb-3 text-sm text-muted-foreground">
                Só é possível excluir quem não tem agendamentos futuros. Se a pessoa saiu da equipe, você também pode só
                desativar.
              </p>
              <Button
                type="button"
                variant="outline"
                className="text-destructive hover:text-destructive"
                onClick={() => setConfirmDelete(true)}
                disabled={remove.pending}
              >
                <Trash2 />
                Excluir profissional
              </Button>
            </FormSection>
          ) : null}
        </div>
      </div>

      <SaveBar pending={save.pending} dirty={formState.isDirty} label={isNew ? "Cadastrar profissional" : "Salvar alterações"} />

      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title={`Excluir ${name || "este profissional"}?`}
        description="Os agendamentos antigos continuam na agenda, sem o nome do profissional ligado."
        confirmLabel="Excluir"
        destructive
        onConfirm={() => (initial.id ? remove.run(initial.id) : undefined)}
      />
    </form>
  );
}
