// components/admin/catalog/category-dialog.tsx
"use client";

/** Janela para criar ou editar uma categoria. */
import { zodResolver } from "@hookform/resolvers/zod";
import { Save } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { saveCategory } from "@/app/admin/(painel)/catalogo/actions";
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
import { FieldGroup } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import type { MediaItem } from "@/lib/media";
import { slugify } from "@/lib/utils";
import { categorySchema, type CategoryValues } from "@/lib/validations/catalog";

export type CategoryDraft = CategoryValues & { image: MediaItem | null };

type CategoryDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** null = nova categoria */
  category: CategoryDraft | null;
  onSaved: () => void;
};

export function CategoryDialog({ open, onOpenChange, category, onSaved }: CategoryDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{category ? "Editar categoria" : "Nova categoria"}</DialogTitle>
          <DialogDescription>Categorias agrupam os itens do catálogo (ex.: Cabelo, Unhas, Acessórios).</DialogDescription>
        </DialogHeader>
        {open ? (
          <CategoryForm
            category={category}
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

function CategoryForm({
  category,
  onDone,
  onCancel,
}: {
  category: CategoryDraft | null;
  onDone: () => void;
  onCancel: () => void;
}) {
  const [image, setImage] = useState<MediaItem | null>(category?.image ?? null);
  const [slugEdited, setSlugEdited] = useState(Boolean(category));
  const form = useForm<CategoryValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: category
      ? {
          id: category.id,
          name: category.name,
          slug: category.slug,
          description: category.description,
          imageId: category.imageId,
          isActive: category.isActive,
        }
      : { id: null, name: "", slug: "", description: "", imageId: null, isActive: true },
  });
  const { control } = form;
  const { pending, run } = useAction(saveCategory, { form, onSuccess: onDone });

  const onSubmit = form.handleSubmit((values) => run(values));

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-6">
      <FieldGroup>
        <TextField
          control={control}
          name="name"
          label="Nome"
          maxLength={80}
          autoFocus
          onInput={(event) => {
            if (!slugEdited) {
              form.setValue("slug", slugify(event.currentTarget.value), { shouldDirty: true });
            }
          }}
        />
        <TextField
          control={control}
          name="slug"
          label="Endereço"
          optional
          maxLength={80}
          onInput={() => setSlugEdited(true)}
          description="Aparece no link do catálogo filtrado: /catalogo?categoria=endereco. Deixe vazio para criar a partir do nome."
        />
        <TextareaField control={control} name="description" label="Descrição" optional maxLength={500} rows={2} />
        <MediaField
          label="Foto"
          description="Aparece na seção Categorias da página inicial."
          value={image}
          shape="wide"
          onChange={(media) => {
            setImage(media);
            form.setValue("imageId", media?.id ?? null, { shouldDirty: true });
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
          {pending ? "Salvando..." : "Salvar categoria"}
        </Button>
      </DialogFooter>
    </form>
  );
}
