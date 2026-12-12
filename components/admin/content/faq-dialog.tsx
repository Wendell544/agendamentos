// components/admin/content/faq-dialog.tsx
"use client";

/** Janela para criar ou editar uma pergunta frequente. */
import { zodResolver } from "@hookform/resolvers/zod";
import { Save } from "lucide-react";
import { useForm } from "react-hook-form";

import { saveFaq } from "@/app/admin/(painel)/depoimentos/actions";
import { SwitchField, TextareaField, TextField } from "@/components/admin/form-fields";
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
import { FieldGroup } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { faqSchema, type FaqValues } from "@/lib/validations/content";

type FaqDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  faq: FaqValues | null;
  onSaved: () => void;
};

export function FaqDialog({ open, onOpenChange, faq, onSaved }: FaqDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{faq ? "Editar pergunta" : "Nova pergunta"}</DialogTitle>
          <DialogDescription>Responda dúvidas comuns: pagamento, atrasos, estacionamento, cancelamento...</DialogDescription>
        </DialogHeader>
        {open ? (
          <FaqForm
            faq={faq}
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

function FaqForm({ faq, onDone, onCancel }: { faq: FaqValues | null; onDone: () => void; onCancel: () => void }) {
  const form = useForm<FaqValues>({
    resolver: zodResolver(faqSchema),
    defaultValues: faq ?? { id: null, question: "", answer: "", isActive: true },
  });
  const { control } = form;
  const { pending, run } = useAction(saveFaq, { form, onSuccess: onDone });

  return (
    <form noValidate onSubmit={form.handleSubmit((values) => run(values))} className="flex flex-col gap-6">
      <FieldGroup>
        <TextField control={control} name="question" label="Pergunta" maxLength={200} autoFocus />
        <TextareaField control={control} name="answer" label="Resposta" maxLength={2000} showCount rows={5} />
        <SwitchField control={control} name="isActive" label="Mostrar no site" />
      </FieldGroup>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel} disabled={pending}>
          Cancelar
        </Button>
        <Button type="submit" disabled={pending}>
          {pending ? <Spinner /> : <Save />}
          {pending ? "Salvando..." : "Salvar pergunta"}
        </Button>
      </DialogFooter>
    </form>
  );
}
