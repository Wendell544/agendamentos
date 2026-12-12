// components/admin/sections/content-field.tsx
"use client";

/**
 * Desenha UM campo do formulário de uma seção, a partir da declaração
 * do campo no registro (lib/sections/registry.tsx).
 * Tipos: texto, texto longo, botão (link), foto, várias fotos, opções,
 * número, liga/desliga e lista de itens.
 */
import { ArrowDown, ArrowUp, ImagePlus, Plus, Trash2, X } from "lucide-react";
import { useId, useState } from "react";

import { HrefInput } from "@/components/admin/href-input";
import { MediaField } from "@/components/admin/media/media-field";
import { MediaImage } from "@/components/admin/media/media-image";
import { MediaPickerDialog } from "@/components/admin/media/media-picker-dialog";
import { SortableList } from "@/components/admin/sortable-list";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { describeHref, type LinkTarget } from "@/lib/links";
import type { MediaItem, MediaMap } from "@/lib/media";
import type {
  ImagesField,
  LinkField,
  LinkValue,
  ListField,
  ListItemField,
  SectionField,
} from "@/lib/sections/types";
import { hrefSchema } from "@/lib/validations/pages";

/** O que todos os campos precisam saber do editor. */
export type EditorContext = {
  media: MediaMap;
  registerMedia: (records: MediaItem[]) => void;
  targets: LinkTarget[];
  /** Mostrar erros mesmo nos campos ainda não tocados (depois de tentar salvar). */
  showErrors: boolean;
};

type ContentFieldProps = {
  field: SectionField | ListItemField;
  value: unknown;
  onChange: (value: unknown) => void;
  ctx: EditorContext;
};

export function ContentField({ field, value, onChange, ctx }: ContentFieldProps) {
  switch (field.type) {
    case "text":
      return (
        <SimpleField label={field.label} help={field.help}>
          {(id, describedBy) => (
            <Input
              id={id}
              value={typeof value === "string" ? value : ""}
              onChange={(event) => onChange(event.target.value)}
              placeholder={field.placeholder}
              maxLength={field.maxLength ?? 300}
              aria-describedby={describedBy}
            />
          )}
        </SimpleField>
      );
    case "textarea":
      return (
        <SimpleField label={field.label} help={field.help}>
          {(id, describedBy) => (
            <Textarea
              id={id}
              value={typeof value === "string" ? value : ""}
              onChange={(event) => onChange(event.target.value)}
              rows={field.rows ?? 3}
              maxLength={field.maxLength ?? 3000}
              aria-describedby={describedBy}
            />
          )}
        </SimpleField>
      );
    case "number":
      return (
        <SimpleField label={field.label} help={field.help}>
          {(id, describedBy) => (
            <Input
              id={id}
              type="number"
              inputMode="numeric"
              min={field.min}
              max={field.max}
              step={field.step ?? 1}
              value={typeof value === "number" ? String(value) : ""}
              onChange={(event) => {
                const parsed = Number(event.target.value);
                onChange(event.target.value === "" || Number.isNaN(parsed) ? (field.min ?? 0) : parsed);
              }}
              aria-describedby={describedBy}
              className="max-w-32"
            />
          )}
        </SimpleField>
      );
    case "boolean":
      return <BooleanInput label={field.label} help={field.help} value={value === true} onChange={onChange} />;
    case "select":
      return (
        <SimpleField label={field.label} help={field.help}>
          {(id, describedBy) => (
            <Select value={typeof value === "string" ? value : ""} onValueChange={onChange}>
              <SelectTrigger id={id} aria-describedby={describedBy} className="w-full sm:max-w-xs">
                <SelectValue placeholder="Escolha..." />
              </SelectTrigger>
              <SelectContent>
                {field.options.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </SimpleField>
      );
    case "link":
      return <LinkInput field={field} value={value} onChange={onChange} ctx={ctx} />;
    case "image": {
      const id = typeof value === "string" ? value : null;
      return (
        <MediaField
          label={field.label}
          description={field.help}
          value={id ? (ctx.media[id] ?? null) : null}
          shape="wide"
          onChange={(record) => {
            if (record) ctx.registerMedia([record]);
            onChange(record?.id ?? null);
          }}
        />
      );
    }
    case "images":
      return <ImagesInput field={field} value={value} onChange={onChange} ctx={ctx} />;
    case "list":
      return <ListInput field={field} value={value} onChange={onChange} ctx={ctx} />;
  }
}

/* ------------------------------ Campo simples ----------------------------- */

function SimpleField({
  label,
  help,
  children,
}: {
  label: string;
  help?: string;
  children: (id: string, describedBy: string | undefined) => React.ReactNode;
}) {
  const id = useId();
  const helpId = `${id}-ajuda`;
  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      {children(id, help ? helpId : undefined)}
      {help ? <FieldDescription id={helpId}>{help}</FieldDescription> : null}
    </Field>
  );
}

function BooleanInput({
  label,
  help,
  value,
  onChange,
}: {
  label: string;
  help?: string;
  value: boolean;
  onChange: (value: boolean) => void;
}) {
  const id = useId();
  return (
    <Field orientation="horizontal" className="items-start justify-between gap-4 rounded-lg border p-4">
      <FieldContent>
        <FieldLabel htmlFor={id}>{label}</FieldLabel>
        {help ? <FieldDescription>{help}</FieldDescription> : null}
      </FieldContent>
      <Switch id={id} checked={value} onCheckedChange={onChange} />
    </Field>
  );
}

/* --------------------------------- Botão --------------------------------- */

function toLink(value: unknown): LinkValue {
  if (value && typeof value === "object") {
    const link = value as Partial<LinkValue>;
    return {
      label: typeof link.label === "string" ? link.label : "",
      href: typeof link.href === "string" ? link.href : "",
    };
  }
  return { label: "", href: "" };
}

/** Problema no botão (ou null). Só exige destino quando há texto. */
export function linkProblem(link: LinkValue): string | null {
  const label = link.label.trim();
  const href = link.href.trim();
  if (label && !href) return "Informe para onde o botão leva.";
  if (href && !hrefSchema.safeParse(href).success) {
    return "Destino inválido. Use uma página (/catalogo), uma seção (/#contato), um site (https://...) ou “whatsapp”.";
  }
  return null;
}

function LinkInput({
  field,
  value,
  onChange,
  ctx,
}: {
  field: LinkField;
  value: unknown;
  onChange: (value: LinkValue) => void;
  ctx: EditorContext;
}) {
  const id = useId();
  const [touched, setTouched] = useState(false);
  const link = toLink(value);
  const problem = linkProblem(link);
  const showProblem = Boolean(problem) && (touched || ctx.showErrors);
  const description = describeHref(link.href, ctx.targets);

  return (
    <FieldSet className="rounded-lg border p-4">
      <FieldLegend variant="label">{field.label}</FieldLegend>
      {field.help ? <FieldDescription>{field.help}</FieldDescription> : null}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field>
          <FieldLabel htmlFor={`${id}-texto`}>Texto do botão</FieldLabel>
          <Input
            id={`${id}-texto`}
            value={link.label}
            onChange={(event) => onChange({ ...link, label: event.target.value })}
            maxLength={60}
            placeholder="Ex.: Agendar horário"
          />
        </Field>
        <Field data-invalid={showProblem || undefined}>
          <FieldLabel htmlFor={`${id}-destino`}>Destino</FieldLabel>
          <HrefInput
            id={`${id}-destino`}
            value={link.href}
            onChange={(href) => onChange({ ...link, href })}
            onBlur={() => setTouched(true)}
            targets={ctx.targets}
            invalid={showProblem}
            describedBy={!showProblem && description ? `${id}-explica` : undefined}
          />
          {showProblem ? (
            <FieldError>{problem}</FieldError>
          ) : description ? (
            <FieldDescription id={`${id}-explica`}>{description}</FieldDescription>
          ) : null}
        </Field>
      </div>
    </FieldSet>
  );
}

/* ------------------------------ Várias fotos ------------------------------ */

function ImagesInput({
  field,
  value,
  onChange,
  ctx,
}: {
  field: ImagesField;
  value: unknown;
  onChange: (value: string[]) => void;
  ctx: EditorContext;
}) {
  const [open, setOpen] = useState(false);
  const ids = Array.isArray(value) ? value.filter((id): id is string => typeof id === "string") : [];
  const max = field.max ?? 24;
  const full = ids.length >= max;
  const items = ids.map((id) => ({ id, media: ctx.media[id] ?? null }));

  return (
    <FieldSet>
      <FieldLegend variant="label">{field.label}</FieldLegend>
      <FieldDescription>
        {field.help ? `${field.help} ` : ""}
        {ids.length} de {max} fotos. Arraste para mudar a ordem.
      </FieldDescription>
      {items.length > 0 ? (
        <SortableList
          items={items}
          layout="grid"
          itemName="a foto"
          onReorder={(next) => onChange(next.map((item) => item.id))}
          className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4"
          renderItem={(item, handle, index) => (
            <div className="group relative overflow-hidden rounded-lg border bg-muted">
              <div className="aspect-square">
                {item.media ? (
                  <MediaImage src={item.media.url} alt={item.media.alt} className="size-full object-cover" />
                ) : (
                  <div className="flex size-full items-center justify-center p-2 text-center text-xs text-muted-foreground">
                    Foto apagada da biblioteca
                  </div>
                )}
              </div>
              <div className="absolute inset-x-0 top-0 flex items-center justify-between p-1">
                <span className="rounded-md bg-background/90 shadow-sm">{handle}</span>
                <Button
                  type="button"
                  size="icon-sm"
                  variant="secondary"
                  className="bg-background/90 shadow-sm"
                  aria-label={`Tirar a foto ${index + 1} da seção`}
                  onClick={() => onChange(ids.filter((id) => id !== item.id))}
                >
                  <X />
                </Button>
              </div>
            </div>
          )}
        />
      ) : null}
      <div>
        <Button type="button" variant="outline" onClick={() => setOpen(true)} disabled={full}>
          <ImagePlus />
          {full ? "Limite de fotos atingido" : "Adicionar fotos"}
        </Button>
      </div>
      <MediaPickerDialog
        open={open}
        onOpenChange={setOpen}
        multiple
        onSelect={(records) => {
          ctx.registerMedia(records);
          const next = [...ids];
          for (const record of records) {
            if (!next.includes(record.id) && next.length < max) next.push(record.id);
          }
          onChange(next);
        }}
      />
    </FieldSet>
  );
}

/* --------------------------------- Lista --------------------------------- */

/** Item novo com os campos vazios. */
function emptyItem(fields: ListItemField[]): Record<string, unknown> {
  const item: Record<string, unknown> = {};
  for (const sub of fields) {
    if (sub.type === "link") item[sub.name] = { label: "", href: "" };
    else if (sub.type === "image") item[sub.name] = null;
    else if (sub.type === "number") item[sub.name] = sub.min ?? 0;
    else if (sub.type === "boolean") item[sub.name] = false;
    else item[sub.name] = "";
  }
  return item;
}

function ListInput({
  field,
  value,
  onChange,
  ctx,
}: {
  field: ListField;
  value: unknown;
  onChange: (value: Record<string, unknown>[]) => void;
  ctx: EditorContext;
}) {
  const items = Array.isArray(value)
    ? value.filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === "object")
    : [];
  const max = field.max ?? 20;

  const move = (from: number, to: number) => {
    const next = [...items];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    onChange(next);
  };

  return (
    <FieldSet>
      <FieldLegend variant="label">{field.label}</FieldLegend>
      {field.help ? <FieldDescription>{field.help}</FieldDescription> : null}
      {items.length === 0 ? (
        <p className="rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground">
          Nenhum item ainda.
        </p>
      ) : (
        <ol className="flex flex-col gap-3">
          {items.map((item, index) => (
            <li key={index} className="rounded-lg border bg-muted/30 p-4">
              <div className="mb-3 flex items-center gap-1">
                <span className="mr-auto text-sm font-medium">
                  {field.itemLabel} {index + 1}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  disabled={index === 0}
                  onClick={() => move(index, index - 1)}
                  aria-label={`Subir ${field.itemLabel.toLowerCase()} ${index + 1}`}
                >
                  <ArrowUp />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  disabled={index === items.length - 1}
                  onClick={() => move(index, index + 1)}
                  aria-label={`Descer ${field.itemLabel.toLowerCase()} ${index + 1}`}
                >
                  <ArrowDown />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => onChange(items.filter((_, position) => position !== index))}
                  aria-label={`Remover ${field.itemLabel.toLowerCase()} ${index + 1}`}
                >
                  <Trash2 />
                </Button>
              </div>
              <FieldGroup className="gap-4">
                {field.fields.map((sub) => (
                  <ContentField
                    key={sub.name}
                    field={sub}
                    value={item[sub.name]}
                    onChange={(subValue) =>
                      onChange(items.map((current, position) => (position === index ? { ...current, [sub.name]: subValue } : current)))
                    }
                    ctx={ctx}
                  />
                ))}
              </FieldGroup>
            </li>
          ))}
        </ol>
      )}
      <div>
        <Button
          type="button"
          variant="outline"
          disabled={items.length >= max}
          onClick={() => onChange([...items, emptyItem(field.fields)])}
        >
          <Plus />
          Adicionar {field.itemLabel.toLowerCase()}
        </Button>
        {items.length >= max ? (
          <p className="mt-2 text-xs text-muted-foreground">Limite de {max} itens atingido.</p>
        ) : null}
      </div>
    </FieldSet>
  );
}
