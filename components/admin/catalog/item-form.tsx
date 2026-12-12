// components/admin/catalog/item-form.tsx
"use client";

/** Formulário de um item do catálogo (serviço ou produto). */
import { zodResolver } from "@hookform/resolvers/zod";
import { Clock, ExternalLink, Eye, Images, Info, Link2, Tag, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";

import { deleteItem, saveItem } from "@/app/admin/(painel)/catalogo/actions";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { FormSection } from "@/components/admin/form-section";
import { NumberField, SwitchField, TextareaField, TextField } from "@/components/admin/form-fields";
import { MediaGalleryField } from "@/components/admin/media/media-gallery-field";
import { SaveBar } from "@/components/admin/save-bar";
import { useAction } from "@/components/admin/use-action";
import { useUnsavedWarning } from "@/components/admin/use-unsaved-warning";
import { Button } from "@/components/ui/button";
import { Field, FieldContent, FieldDescription, FieldLabel, FieldTitle } from "@/components/ui/field";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { describePrice, formatDuration } from "@/lib/format";
import type { MediaItem } from "@/lib/media";
import { slugify } from "@/lib/utils";
import { itemSchema, MAX_ITEM_IMAGES, type ItemValues } from "@/lib/validations/catalog";

type ItemFormProps = {
  initial: ItemValues;
  initialImages: MediaItem[];
  categories: { id: string; name: string }[];
  allowedTypes: ItemValues["type"][];
  /** Endereço do site (para mostrar o link da página do item). */
  siteUrl: string;
  /** A empresa usa profissionais na agenda? */
  usesProfessionals: boolean;
};

const DURATION_PRESETS = [15, 30, 45, 60, 90, 120];
const NO_CATEGORY = "sem-categoria";

export function ItemForm({
  initial,
  initialImages,
  categories,
  allowedTypes,
  siteUrl,
  usesProfessionals,
}: ItemFormProps) {
  const router = useRouter();
  const isNew = initial.id === null;
  const [images, setImages] = useState(initialImages);
  const [slugEdited, setSlugEdited] = useState(!isNew);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const form = useForm<ItemValues>({
    resolver: zodResolver(itemSchema),
    defaultValues: initial,
  });
  const { control, formState } = form;
  const [type, priceOnRequest, slug, price, promoPrice, priceFrom, isActive] = useWatch({
    control,
    name: ["type", "priceOnRequest", "slug", "price", "promoPrice", "priceFrom", "isActive"],
  });
  useUnsavedWarning(formState.isDirty);

  const save = useAction(saveItem, {
    form,
    onSuccess: (data) => {
      if (isNew && data?.id) {
        router.replace(`/admin/catalogo/${data.id}`);
      } else {
        form.reset(form.getValues());
        router.refresh();
      }
    },
  });
  const remove = useAction(deleteItem, { onSuccess: () => router.push("/admin/catalogo") });

  const onSubmit = form.handleSubmit((values) => save.run(values));

  const pricePreview = priceOnRequest
    ? "Sob consulta"
    : describePrice({
        price: typeof price === "number" ? price : null,
        promo_price: typeof promoPrice === "number" ? promoPrice : null,
        price_on_request: false,
        price_from: priceFrom,
      }).current;
  const typeWord = type === "service" ? "serviço" : "produto";

  return (
    <form noValidate onSubmit={onSubmit}>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex flex-col gap-6">
          <FormSection title="Informações" icon={<Info />}>
            {allowedTypes.length > 1 ? (
              <Controller
                control={control}
                name="type"
                render={({ field }) => (
                  <Field>
                    <FieldLabel>Tipo</FieldLabel>
                    <RadioGroup
                      value={field.value}
                      onValueChange={(value) => field.onChange(value as ItemValues["type"])}
                      className="grid gap-3 sm:grid-cols-2"
                    >
                      {(
                        [
                          { value: "service", title: "Serviço", help: "Tem duração e pode ser agendado." },
                          { value: "product", title: "Produto", help: "Pedido pelo WhatsApp, sem agendamento." },
                        ] as const
                      ).map((option) => (
                        <FieldLabel key={option.value} htmlFor={`tipo-${option.value}`}>
                          <Field orientation="horizontal">
                            <FieldContent>
                              <FieldTitle>{option.title}</FieldTitle>
                              <FieldDescription>{option.help}</FieldDescription>
                            </FieldContent>
                            <RadioGroupItem value={option.value} id={`tipo-${option.value}`} />
                          </Field>
                        </FieldLabel>
                      ))}
                    </RadioGroup>
                  </Field>
                )}
              />
            ) : null}
            <TextField
              control={control}
              name="name"
              label="Nome"
              maxLength={120}
              placeholder={type === "service" ? "Ex.: Corte masculino" : "Ex.: Pomada modeladora"}
              onInput={(event) => {
                if (!slugEdited) form.setValue("slug", slugify(event.currentTarget.value), { shouldDirty: true });
              }}
            />
            <Controller
              control={control}
              name="categoryId"
              render={({ field }) => (
                <Field>
                  <FieldLabel htmlFor="item-categoria">Categoria</FieldLabel>
                  <Select
                    value={field.value ?? NO_CATEGORY}
                    onValueChange={(value) => field.onChange(value === NO_CATEGORY ? null : value)}
                  >
                    <SelectTrigger id="item-categoria" className="w-full sm:max-w-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={NO_CATEGORY}>Sem categoria</SelectItem>
                      {categories.map((category) => (
                        <SelectItem key={category.id} value={category.id}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FieldDescription>
                    <Link href="/admin/catalogo/categorias" className="text-primary underline-offset-4 hover:underline">
                      Criar ou editar categorias
                    </Link>
                  </FieldDescription>
                </Field>
              )}
            />
            <TextareaField
              control={control}
              name="description"
              label="Descrição"
              optional
              maxLength={3000}
              showCount
              rows={5}
              description="Conte o que está incluso, benefícios e cuidados. Use uma linha em branco para separar parágrafos."
            />
          </FormSection>

          <FormSection title="Fotos" icon={<Images />} plain>
            <MediaGalleryField
              label="Fotos do item"
              description="A primeira foto é a capa, usada nas listas."
              value={images}
              max={MAX_ITEM_IMAGES}
              firstBadge="Capa"
              onChange={(next) => {
                setImages(next);
                form.setValue(
                  "imageIds",
                  next.map((image) => image.id),
                  { shouldDirty: true },
                );
              }}
            />
          </FormSection>

          <FormSection title="Preço" icon={<Tag />} description={`No site: ${pricePreview || "—"}`}>
            <SwitchField
              control={control}
              name="priceOnRequest"
              label="Preço sob consulta"
              description="O site mostra “Sob consulta” em vez do valor."
            />
            {!priceOnRequest ? (
              <>
                <div className="grid gap-4 sm:grid-cols-2">
                  <NumberField control={control} name="price" label="Preço" prefix="R$" step={0.01} min={0} nullable />
                  <NumberField
                    control={control}
                    name="promoPrice"
                    label="Preço promocional"
                    optional
                    prefix="R$"
                    step={0.01}
                    min={0}
                    nullable
                    description="O preço normal aparece riscado."
                  />
                </div>
                <SwitchField
                  control={control}
                  name="priceFrom"
                  label="Mostrar “a partir de”"
                  description="Use quando o valor muda conforme o caso (ex.: tamanho do cabelo)."
                />
              </>
            ) : null}
          </FormSection>

          {type === "service" ? (
            <FormSection title="Duração" icon={<Clock />}>
              <NumberField
                control={control}
                name="durationMinutes"
                label="Quanto tempo dura"
                suffix="minutos"
                min={5}
                max={1440}
                step={5}
                nullable
                description="Usado para montar os horários livres da agenda."
              />
              <div className="flex flex-wrap gap-2" role="group" aria-label="Durações comuns">
                {DURATION_PRESETS.map((minutes) => (
                  <Button
                    key={minutes}
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      form.setValue("durationMinutes", minutes, { shouldDirty: true, shouldValidate: true })
                    }
                  >
                    {formatDuration(minutes)}
                  </Button>
                ))}
              </div>
              {usesProfessionals ? (
                <p className="text-sm text-muted-foreground">
                  Quem faz este serviço é escolhido na tela{" "}
                  <Link href="/admin/equipe" className="font-medium text-primary underline-offset-4 hover:underline">
                    Equipe
                  </Link>
                  .
                </p>
              ) : null}
            </FormSection>
          ) : null}
        </div>

        <div className="flex flex-col gap-6">
          <FormSection title="Exibição" icon={<Eye />}>
            <SwitchField
              control={control}
              name="isActive"
              label="Mostrar no site"
              description={`Desligue para esconder o ${typeWord} sem apagar.`}
            />
            <SwitchField
              control={control}
              name="isFeatured"
              label="Destaque"
              description="Aparece na seção “Itens em destaque” da página inicial."
            />
          </FormSection>

          <FormSection title="Endereço da página" icon={<Link2 />}>
            <TextField
              control={control}
              name="slug"
              label="Endereço"
              optional
              maxLength={80}
              onInput={() => setSlugEdited(true)}
              description={
                <>
                  <span className="block break-all">
                    {siteUrl}/catalogo/{slug || "..."}
                  </span>
                  {!isNew && slug !== initial.slug
                    ? "Atenção: links antigos para este item vão parar de funcionar."
                    : "Criado sozinho a partir do nome. Só letras minúsculas, números e hífen."}
                </>
              }
            />
          </FormSection>

          {!isNew ? (
            <FormSection title={`Excluir ${typeWord}`} plain>
              <p className="mb-3 text-sm text-muted-foreground">
                Some do site e do catálogo. Para só esconder, desligue “Mostrar no site”.
              </p>
              <Button
                type="button"
                variant="outline"
                className="text-destructive hover:text-destructive"
                onClick={() => setConfirmDelete(true)}
                disabled={remove.pending}
              >
                <Trash2 />
                Excluir {typeWord}
              </Button>
            </FormSection>
          ) : null}
        </div>
      </div>

      <SaveBar pending={save.pending} dirty={formState.isDirty} label={isNew ? `Criar ${typeWord}` : "Salvar alterações"}>
        {!isNew && isActive && initial.isActive ? (
          <Button type="button" variant="outline" asChild>
            <a href={`/catalogo/${initial.slug}`} target="_blank" rel="noreferrer">
              <ExternalLink />
              Ver no site
            </a>
          </Button>
        ) : null}
      </SaveBar>

      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title={`Excluir “${initial.name}”?`}
        description="Esta ação não pode ser desfeita. As fotos continuam na biblioteca."
        confirmLabel="Excluir"
        destructive
        onConfirm={() => (initial.id ? remove.run(initial.id) : undefined)}
      />
    </form>
  );
}
