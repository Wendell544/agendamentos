// components/admin/pages/footer-form.tsx
"use client";

/** Formulário do rodapé: texto de apresentação, colunas e direitos autorais. */
import { zodResolver } from "@hookform/resolvers/zod";
import { Columns3, Copyright, Info } from "lucide-react";
import Link from "next/link";
import { useForm, useWatch } from "react-hook-form";

import { saveFooter } from "@/app/admin/(painel)/paginas/actions";
import { FormSection } from "@/components/admin/form-section";
import { SwitchField, TextareaField, TextField } from "@/components/admin/form-fields";
import { SaveBar } from "@/components/admin/save-bar";
import { useAction } from "@/components/admin/use-action";
import { useUnsavedWarning } from "@/components/admin/use-unsaved-warning";
import { footerSchema, type FooterValues } from "@/lib/validations/pages";

type FooterFormProps = {
  defaultValues: FooterValues;
  businessName: string;
};

export function FooterForm({ defaultValues, businessName }: FooterFormProps) {
  const form = useForm<FooterValues>({
    resolver: zodResolver(footerSchema),
    defaultValues,
  });
  const { control, formState } = form;
  const copyright = useWatch({ control, name: "copyright" });
  const showContact = useWatch({ control, name: "show_contact" });
  const showHours = useWatch({ control, name: "show_hours" });
  useUnsavedWarning(formState.isDirty);

  const { pending, run } = useAction(saveFooter, { form });

  const onSubmit = form.handleSubmit(async (values) => {
    const result = await run(values);
    if (result.ok) form.reset(values);
  });

  const preview = (copyright ?? "")
    .replaceAll("{ano}", String(new Date().getFullYear()))
    .replaceAll("{empresa}", businessName);

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-6">
      <FormSection title="Apresentação" icon={<Info />} description="Aparece embaixo da logo, no rodapé.">
        <TextareaField
          control={control}
          name="about"
          label="Texto curto sobre a empresa"
          optional
          maxLength={400}
          showCount
          rows={3}
        />
        <SwitchField
          control={control}
          name="show_social"
          label="Mostrar redes sociais"
          description={
            <>
              Os links são cadastrados em{" "}
              <Link href="/admin/configuracoes" className="font-medium text-primary underline-offset-4 hover:underline">
                Configurações
              </Link>
              .
            </>
          }
        />
      </FormSection>

      <FormSection
        title="Colunas do rodapé"
        icon={<Columns3 />}
        description="Escolha o que aparece e o título de cada coluna. Deixe o título vazio para esconder só o título."
      >
        <TextField
          control={control}
          name="links_title"
          label="Título da coluna de links"
          optional
          maxLength={40}
          description={
            <>
              Os links desta coluna são editados em{" "}
              <Link href="/admin/paginas/menu" className="font-medium text-primary underline-offset-4 hover:underline">
                Menu
              </Link>
              .
            </>
          }
        />
        <SwitchField
          control={control}
          name="show_contact"
          label="Mostrar contatos"
          description="WhatsApp, telefone, e-mail e endereço cadastrados em Configurações."
        />
        {showContact ? (
          <TextField control={control} name="contact_title" label="Título da coluna de contatos" optional maxLength={40} />
        ) : null}
        <SwitchField
          control={control}
          name="show_hours"
          label="Mostrar horário de funcionamento"
          description="Usa o horário geral cadastrado em Horários."
        />
        {showHours ? (
          <TextField control={control} name="hours_title" label="Título da coluna de horários" optional maxLength={40} />
        ) : null}
      </FormSection>

      <FormSection title="Direitos autorais" icon={<Copyright />}>
        <TextField
          control={control}
          name="copyright"
          label="Texto da última linha"
          optional
          maxLength={200}
          showCount
          description={
            <>
              Use <code className="rounded bg-muted px-1">{"{ano}"}</code> para o ano atual e{" "}
              <code className="rounded bg-muted px-1">{"{empresa}"}</code> para o nome da empresa.
              {preview ? <span className="mt-1 block">Vai aparecer assim: “{preview}”</span> : null}
            </>
          }
        />
      </FormSection>

      <SaveBar pending={pending} dirty={formState.isDirty} />
    </form>
  );
}
