// components/admin/pages/page-texts-form.tsx
"use client";

/** Textos fixos das páginas: catálogo, agendamento, confirmação, 404... */
import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarCheck, FileQuestion, LayoutPanelTop, MessageCircle, RotateCcw, ShoppingBag, Ticket } from "lucide-react";
import { useForm } from "react-hook-form";

import { savePageTexts } from "@/app/admin/(painel)/paginas/actions";
import { FormSection } from "@/components/admin/form-section";
import { TextareaField, TextField } from "@/components/admin/form-fields";
import { SaveBar } from "@/components/admin/save-bar";
import { useAction } from "@/components/admin/use-action";
import { useUnsavedWarning } from "@/components/admin/use-unsaved-warning";
import { Button } from "@/components/ui/button";
import { DEFAULT_PAGE_TEXTS, PAGE_TEXT_FIELDS, type PageTextKey } from "@/lib/settings";
import { pageTextsSchema, type PageTextsValues } from "@/lib/validations/pages";

type Group = {
  title: string;
  description: string;
  icon: React.ReactNode;
  keys: PageTextKey[];
  /** Só aparece para quem tem serviços (agendamento) ou produtos. */
  needs?: "services" | "products";
};

const GROUPS: Group[] = [
  {
    title: "Cabeçalho",
    description: "Botão de destaque no topo do site.",
    icon: <LayoutPanelTop />,
    keys: ["header_cta"],
  },
  {
    title: "Catálogo",
    description: "Página com a lista de serviços e produtos.",
    icon: <ShoppingBag />,
    keys: ["catalog_title", "catalog_subtitle", "product_whatsapp_message"],
  },
  {
    title: "Agendamento",
    description: "Página onde o cliente escolhe serviço, profissional e horário.",
    icon: <CalendarCheck />,
    keys: ["booking_title", "booking_subtitle", "booking_success_title", "booking_success_pending", "booking_success_confirmed", "booking_whatsapp_message"],
    needs: "services",
  },
  {
    title: "Meu agendamento",
    description: "Página onde o cliente consulta ou cancela pelo código.",
    icon: <Ticket />,
    keys: ["my_booking_title", "my_booking_subtitle"],
    needs: "services",
  },
  {
    title: "Mensagens do painel",
    description: "Texto pronto usado quando você chama um cliente no WhatsApp pela Agenda.",
    icon: <MessageCircle />,
    keys: ["customer_contact_message"],
    needs: "services",
  },
  {
    title: "Página não encontrada",
    description: "Aparece quando alguém abre um endereço que não existe.",
    icon: <FileQuestion />,
    keys: ["not_found_title", "not_found_message"],
  },
];

type PageTextsFormProps = {
  defaultValues: PageTextsValues;
  hasServices: boolean;
  hasProducts: boolean;
};

export function PageTextsForm({ defaultValues, hasServices, hasProducts }: PageTextsFormProps) {
  const form = useForm<PageTextsValues>({
    resolver: zodResolver(pageTextsSchema),
    defaultValues,
  });
  const { control, formState } = form;
  useUnsavedWarning(formState.isDirty);

  const { pending, run } = useAction(savePageTexts, { form });

  const onSubmit = form.handleSubmit(async (values) => {
    const result = await run(values);
    if (result.ok) form.reset(values);
  });

  const fieldInfo = new Map(PAGE_TEXT_FIELDS.map((field) => [field.key, field]));
  const groups = GROUPS.filter(
    (group) => !group.needs || (group.needs === "services" ? hasServices : hasProducts),
  );

  function restoreDefaults() {
    for (const key of Object.keys(DEFAULT_PAGE_TEXTS) as PageTextKey[]) {
      form.setValue(key, DEFAULT_PAGE_TEXTS[key], { shouldDirty: true });
    }
  }

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-6">
      {groups.map((group) => (
        <FormSection key={group.title} title={group.title} description={group.description} icon={group.icon}>
          {group.keys
            .filter((key) => key !== "product_whatsapp_message" || hasProducts)
            .map((key) => {
              const info = fieldInfo.get(key);
              if (!info) return null;
              const label = info.label.includes(": ") ? info.label.split(": ").slice(1).join(": ") : info.label;
              const common = {
                control,
                name: key,
                label: label.charAt(0).toUpperCase() + label.slice(1),
                description: info.help || undefined,
                optional: true,
              } as const;
              return info.multiline ? (
                <TextareaField key={key} {...common} maxLength={1000} rows={3} showCount />
              ) : (
                <TextField key={key} {...common} maxLength={160} />
              );
            })}
        </FormSection>
      ))}

      <SaveBar pending={pending} dirty={formState.isDirty}>
        <Button type="button" variant="ghost" onClick={restoreDefaults} disabled={pending}>
          <RotateCcw />
          Restaurar textos padrão
        </Button>
      </SaveBar>
    </form>
  );
}
