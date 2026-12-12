// components/admin/content/testimonial-dialog.tsx
"use client";

/** Janela para criar ou editar um depoimento. */
import { zodResolver } from "@hookform/resolvers/zod";
import { Save } from "lucide-react";
import { useId, useState } from "react";
import { Controller, useForm } from "react-hook-form";

import { saveTestimonial } from "@/app/admin/(painel)/depoimentos/actions";
import { SwitchField, TextareaField, TextField } from "@/components/admin/form-fields";
import { MediaField } from "@/components/admin/media/media-field";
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
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import type { MediaItem } from "@/lib/media";
import { testimonialSchema, type TestimonialValues } from "@/lib/validations/content";

import { RatingInput } from "./rating-input";

export type TestimonialDraft = TestimonialValues & { photo: MediaItem | null };

type TestimonialDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  testimonial: TestimonialDraft | null;
  onSaved: () => void;
};

export function TestimonialDialog({ open, onOpenChange, testimonial, onSaved }: TestimonialDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{testimonial ? "Editar depoimento" : "Novo depoimento"}</DialogTitle>
          <DialogDescription>Peça autorização ao cliente antes de publicar a opinião dele.</DialogDescription>
        </DialogHeader>
        {open ? (
          <TestimonialForm
            testimonial={testimonial}
            onDone={() => {
              onOpenChange(false);
              onSaved();
            }}
            onCancel={() => onOpenChange(false)}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

function TestimonialForm({
  testimonial,
  onDone,
  onCancel,
}: {
  testimonial: TestimonialDraft | null;
  onDone: () => void;
  onCancel: () => void;
}) {
  const ratingLabel = useId();
  const [photo, setPhoto] = useState<MediaItem | null>(testimonial?.photo ?? null);
  const form = useForm<TestimonialValues>({
    resolver: zodResolver(testimonialSchema),
    defaultValues: testimonial
      ? {
          id: testimonial.id,
          name: testimonial.name,
          subtitle: testimonial.subtitle,
          text: testimonial.text,
          rating: testimonial.rating,
          photoId: testimonial.photoId,
          isActive: testimonial.isActive,
        }
      : { id: null, name: "", subtitle: "", text: "", rating: 5, photoId: null, isActive: true },
  });
  const { control } = form;
  const { pending, run } = useAction(saveTestimonial, { form, onSuccess: onDone });

  return (
    <form noValidate onSubmit={form.handleSubmit((values) => run(values))} className="flex flex-col gap-6">
      <FieldGroup>
        <TextField control={control} name="name" label="Nome do cliente" maxLength={80} autoFocus />
        <TextField
          control={control}
          name="subtitle"
          label="Detalhe"
          optional
          maxLength={80}
          placeholder="Ex.: Cliente desde 2020, Corte e barba"
        />
        <TextareaField control={control} name="text" label="Depoimento" maxLength={1000} showCount rows={4} />
        <Controller
          control={control}
          name="rating"
          render={({ field }) => (
            <Field>
              <FieldLabel id={ratingLabel}>Nota</FieldLabel>
              <RatingInput value={field.value} onChange={field.onChange} labelledBy={ratingLabel} />
            </Field>
          )}
        />
        <MediaField
          label="Foto do cliente"
          description="Opcional. Sem foto, aparece a inicial do nome."
          value={photo}
          onChange={(media) => {
            setPhoto(media);
            form.setValue("photoId", media?.id ?? null, { shouldDirty: true });
          }}
        />
        <SwitchField control={control} name="isActive" label="Mostrar no site" />
      </FieldGroup>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel} disabled={pending}>
          Cancelar
        </Button>
        <Button type="submit" disabled={pending}>
          {pending ? <Spinner /> : <Save />}
          {pending ? "Salvando..." : "Salvar depoimento"}
        </Button>
      </DialogFooter>
    </form>
  );
}
