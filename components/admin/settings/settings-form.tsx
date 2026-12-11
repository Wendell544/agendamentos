// components/admin/settings/settings-form.tsx
"use client";

/** Formulário "Configurações": empresa, contato, redes sociais, fuso e SEO. */
import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarCheck, Globe, MessageCircle, Phone, Search, Share2, Store } from "lucide-react";
import Link from "next/link";
import { Controller, useForm, useWatch } from "react-hook-form";

import { saveSettings } from "@/app/admin/(painel)/configuracoes/actions";
import { FormSection } from "@/components/admin/form-section";
import { SelectField, SwitchField, TextareaField, TextField } from "@/components/admin/form-fields";
import { SaveBar } from "@/components/admin/save-bar";
import { useAction } from "@/components/admin/use-action";
import { Field, FieldContent, FieldDescription, FieldLabel, FieldTitle } from "@/components/ui/field";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { BUSINESS_TYPE_LABELS, SOCIAL_NETWORKS, type BusinessType } from "@/lib/settings";
import { timezoneOptions } from "@/lib/timezones";
import { settingsSchema, type SettingsValues } from "@/lib/validations/settings";

type SettingsFormProps = {
  defaultValues: SettingsValues;
  isOwner: boolean;
};

const OWNER_ONLY = "Somente o dono do site pode mudar esta opção.";

export function SettingsForm({ defaultValues, isOwner }: SettingsFormProps) {
  const form = useForm<SettingsValues>({
    resolver: zodResolver(settingsSchema),
    defaultValues,
  });
  const { control } = form;
  const businessType = useWatch({ control, name: "business_type" });
  const showWhatsappButton = useWatch({ control, name: "show_whatsapp_button" });

  const { pending, run } = useAction(saveSettings, { form });

  const onSubmit = form.handleSubmit(async (values) => {
    const result = await run(values);
    if (result.ok) form.reset(values);
  });

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-6">
      <FormSection
        title="Sua empresa"
        icon={<Store />}
        description="Nome e apresentação que aparecem no site e no Google."
      >
        <TextField control={control} name="business_name" label="Nome da empresa" maxLength={100} autoComplete="organization" />
        <TextField
          control={control}
          name="tagline"
          label="Frase curta (slogan)"
          optional
          maxLength={160}
          showCount
          placeholder="Ex.: Beleza e cuidado com hora marcada"
        />
        <TextareaField
          control={control}
          name="description"
          label="Descrição da empresa"
          optional
          maxLength={1000}
          showCount
          rows={4}
          description="Usada no Google e em partes do site."
        />

        <Controller
          control={control}
          name="business_type"
          render={({ field }) => (
            <Field>
              <FieldLabel>O que a sua empresa oferece?</FieldLabel>
              <RadioGroup
                value={field.value}
                onValueChange={(value) => field.onChange(value as BusinessType)}
                disabled={!isOwner}
                className="grid gap-3 sm:grid-cols-3"
              >
                {(Object.keys(BUSINESS_TYPE_LABELS) as BusinessType[]).map((type) => (
                  <FieldLabel key={type} htmlFor={`tipo-${type}`}>
                    <Field orientation="horizontal" data-disabled={!isOwner}>
                      <FieldContent>
                        <FieldTitle>{BUSINESS_TYPE_LABELS[type].label}</FieldTitle>
                        <FieldDescription>{BUSINESS_TYPE_LABELS[type].help}</FieldDescription>
                      </FieldContent>
                      <RadioGroupItem value={type} id={`tipo-${type}`} />
                    </Field>
                  </FieldLabel>
                ))}
              </RadioGroup>
              <FieldDescription>
                {isOwner
                  ? "Isso liga ou desliga partes do site, como o agendamento online."
                  : OWNER_ONLY}
              </FieldDescription>
            </Field>
          )}
        />
      </FormSection>

      <FormSection
        title="Contato e endereço"
        icon={<Phone />}
        description="Aparecem no rodapé, na seção de contato e no mapa."
      >
        <div className="grid gap-6 sm:grid-cols-2">
          <TextField
            control={control}
            name="whatsapp"
            label="WhatsApp"
            optional
            inputMode="tel"
            autoComplete="tel"
            placeholder="(11) 99999-9999"
            description="Recebe as mensagens do botão do WhatsApp."
          />
          <TextField control={control} name="phone" label="Telefone fixo" optional inputMode="tel" placeholder="(11) 3333-4444" />
        </div>
        <TextField control={control} name="email" label="E-mail" optional type="email" inputMode="email" placeholder="contato@suaempresa.com.br" />
        <TextField control={control} name="address_line" label="Endereço" optional placeholder="Rua Exemplo, 123 - Centro" />
        <div className="grid gap-6 sm:grid-cols-[1fr_8rem_10rem]">
          <TextField control={control} name="city" label="Cidade" optional />
          <TextField control={control} name="state" label="Estado" optional placeholder="SP" />
          <TextField control={control} name="postal_code" label="CEP" optional inputMode="numeric" placeholder="01000-000" />
        </div>
        <TextField
          control={control}
          name="map_url"
          label="Link do Google Maps"
          optional
          inputMode="url"
          placeholder="https://maps.app.goo.gl/..."
          description="No Google Maps, procure sua empresa, toque em Compartilhar e cole o link aqui. Se ficar vazio, usamos o endereço acima."
        />
      </FormSection>

      <FormSection
        title="Botão do WhatsApp"
        icon={<MessageCircle />}
        description="O botão verde que fica no canto da tela do site."
      >
        <SwitchField
          control={control}
          name="show_whatsapp_button"
          label="Mostrar o botão do WhatsApp"
          description="Aparece em todas as páginas do site (precisa do número de WhatsApp acima)."
        />
        <TextareaField
          control={control}
          name="whatsapp_message"
          label="Mensagem que já vem escrita"
          disabled={!showWhatsappButton}
          maxLength={500}
          showCount
          description="O cliente pode mudar antes de enviar."
        />
      </FormSection>

      <FormSection
        title="Redes sociais"
        icon={<Share2 />}
        description="Cole o link do perfil (ou só o @). Deixe em branco as que você não usa."
      >
        <div className="grid gap-6 sm:grid-cols-2">
          {SOCIAL_NETWORKS.map((network) => (
            <TextField
              key={network.key}
              control={control}
              name={`social.${network.key}`}
              label={network.label}
              optional
              inputMode="url"
              placeholder={network.placeholder}
            />
          ))}
        </div>
      </FormSection>

      {businessType !== "products" ? (
        <FormSection
          title="Agendamento online"
          icon={<CalendarCheck />}
          description={
            <>
              As regras (antecedência, intervalo entre horários, dias à frente) ficam em{" "}
              <Link href="/admin/horarios" className="underline underline-offset-4">
                Horários
              </Link>
              .
            </>
          }
        >
          <SwitchField
            control={control}
            name="booking_enabled"
            label="Receber agendamentos pelo site"
            description={isOwner ? "Desligado, o site mostra só o botão do WhatsApp para marcar horário." : OWNER_ONLY}
            disabled={!isOwner}
          />
          <SwitchField
            control={control}
            name="use_professionals"
            label="O cliente escolhe o profissional"
            description={
              isOwner
                ? "Desligado, a agenda é única (para quem trabalha sozinho ou não quer essa etapa)."
                : OWNER_ONLY
            }
            disabled={!isOwner}
          />
        </FormSection>
      ) : null}

      <FormSection title="Fuso horário" icon={<Globe />} description="Todos os horários do site e da agenda seguem este fuso.">
        <SelectField
          control={control}
          name="timezone"
          label="Fuso horário da empresa"
          options={timezoneOptions(defaultValues.timezone)}
          disabled={!isOwner}
          description={isOwner ? undefined : OWNER_ONLY}
        />
      </FormSection>

      <FormSection
        title="Google e compartilhamento (SEO)"
        icon={<Search />}
        description="Como o site aparece nas buscas e quando alguém envia o link. A imagem de compartilhamento fica em Aparência."
      >
        <TextField
          control={control}
          name="seo_title"
          label="Título para o Google"
          optional
          maxLength={70}
          showCount
          description="Se ficar vazio, usamos o nome da empresa. Ideal: até 60 caracteres."
        />
        <TextareaField
          control={control}
          name="seo_description"
          label="Descrição para o Google"
          optional
          maxLength={300}
          showCount
          description="Um resumo do que você oferece e onde. Ideal: até 160 caracteres."
        />
      </FormSection>

      <SaveBar pending={pending} dirty={form.formState.isDirty} />
    </form>
  );
}
