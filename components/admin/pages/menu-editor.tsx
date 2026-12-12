// components/admin/pages/menu-editor.tsx
"use client";

/**
 * Editor de um menu (topo ou rodapé): adicionar, editar, esconder,
 * excluir e arrastar para mudar a ordem. Salva tudo de uma vez.
 */
import { Plus, Save, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { toast } from "sonner";

import { saveMenu } from "@/app/admin/(painel)/paginas/actions";
import { HrefInput } from "@/components/admin/href-input";
import { SortableList } from "@/components/admin/sortable-list";
import { useAction } from "@/components/admin/use-action";
import { useUnsavedWarning } from "@/components/admin/use-unsaved-warning";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { describeHref, type LinkTarget } from "@/lib/links";
import { cn } from "@/lib/utils";
import { menuItemSchema } from "@/lib/validations/pages";

export type MenuDraft = {
  /** Chave local (o id do banco ou um id temporário). */
  id: string;
  /** Id no banco (null = link novo, ainda não salvo). */
  dbId: string | null;
  label: string;
  href: string;
  openInNewTab: boolean;
  isActive: boolean;
};

type DraftErrors = Record<string, { label?: string; href?: string }>;

type MenuEditorProps = {
  location: "header" | "footer";
  initialItems: MenuDraft[];
  targets: LinkTarget[];
  emptyText: string;
};

const MAX_ITEMS = 20;

function newKey() {
  return `novo-${Math.random().toString(36).slice(2, 10)}`;
}

export function MenuEditor({ location, initialItems, targets, emptyText }: MenuEditorProps) {
  const router = useRouter();
  const [saved, setSaved] = useState(initialItems);
  const [items, setItems] = useState(initialItems);
  const [errors, setErrors] = useState<DraftErrors>({});

  const dirty = JSON.stringify(items) !== JSON.stringify(saved);
  useUnsavedWarning(dirty);

  const save = useAction(saveMenu, {
    onSuccess: () => {
      setSaved(items);
      router.refresh();
    },
  });

  function update(id: string, patch: Partial<MenuDraft>) {
    setItems((current) => current.map((item) => (item.id === id ? { ...item, ...patch } : item)));
    if (errors[id]) {
      setErrors((current) => {
        const next = { ...current };
        delete next[id];
        return next;
      });
    }
  }

  function handleSave() {
    const found: DraftErrors = {};
    for (const item of items) {
      const result = menuItemSchema.safeParse({
        id: item.dbId,
        label: item.label,
        href: item.href,
        openInNewTab: item.openInNewTab,
        isActive: item.isActive,
      });
      if (!result.success) {
        const entry: DraftErrors[string] = {};
        for (const issue of result.error.issues) {
          const key = issue.path[0];
          if ((key === "label" || key === "href") && !entry[key]) entry[key] = issue.message;
        }
        found[item.id] = entry;
      }
    }
    setErrors(found);
    if (Object.keys(found).length > 0) {
      toast.error("Confira os links marcados em vermelho.");
      return;
    }
    void save.run({
      location,
      items: items.map((item) => ({
        id: item.dbId,
        label: item.label.trim(),
        href: item.href.trim(),
        openInNewTab: item.openInNewTab,
        isActive: item.isActive,
      })),
    });
  }

  return (
    <div className="flex flex-col gap-4">
      {items.length === 0 ? (
        <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">{emptyText}</p>
      ) : (
        <SortableList
          items={items}
          onReorder={setItems}
          itemName="o link"
          className="flex flex-col gap-3"
          renderItem={(item, handle) => (
            <MenuRow
              item={item}
              handle={handle}
              targets={targets}
              errors={errors[item.id]}
              onChange={(patch) => update(item.id, patch)}
              onRemove={() => setItems((current) => current.filter((entry) => entry.id !== item.id))}
            />
          )}
        />
      )}

      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="button"
          variant="outline"
          disabled={items.length >= MAX_ITEMS}
          onClick={() =>
            setItems((current) => [
              ...current,
              { id: newKey(), dbId: null, label: "", href: "", openInNewTab: false, isActive: true },
            ])
          }
        >
          <Plus />
          Adicionar link
        </Button>
        <div className="ml-auto flex flex-wrap items-center gap-3">
          {dirty && !save.pending ? (
            <span className="text-sm text-muted-foreground" role="status">
              Alterações não salvas.
            </span>
          ) : null}
          {dirty ? (
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setItems(saved);
                setErrors({});
              }}
              disabled={save.pending}
            >
              Descartar
            </Button>
          ) : null}
          <Button type="button" onClick={handleSave} disabled={save.pending || !dirty}>
            {save.pending ? <Spinner /> : <Save />}
            {save.pending ? "Salvando..." : location === "header" ? "Salvar menu" : "Salvar links do rodapé"}
          </Button>
        </div>
      </div>
    </div>
  );
}

function MenuRow({
  item,
  handle,
  targets,
  errors,
  onChange,
  onRemove,
}: {
  item: MenuDraft;
  handle: React.ReactNode;
  targets: LinkTarget[];
  errors?: { label?: string; href?: string };
  onChange: (patch: Partial<MenuDraft>) => void;
  onRemove: () => void;
}) {
  const id = useId();
  const description = describeHref(item.href, targets);

  return (
    <div className={cn("flex gap-2 rounded-lg border bg-card p-3", !item.isActive && "bg-muted/40")}>
      <div className="pt-6">{handle}</div>
      <div className="grid min-w-0 flex-1 gap-3 md:grid-cols-[minmax(0,14rem)_minmax(0,1fr)]">
        <Field data-invalid={Boolean(errors?.label) || undefined}>
          <FieldLabel htmlFor={`${id}-texto`}>Texto</FieldLabel>
          <Input
            id={`${id}-texto`}
            value={item.label}
            onChange={(event) => onChange({ label: event.target.value })}
            maxLength={40}
            placeholder="Ex.: Contato"
            aria-invalid={Boolean(errors?.label) || undefined}
          />
          {errors?.label ? <FieldError>{errors.label}</FieldError> : null}
        </Field>
        <Field data-invalid={Boolean(errors?.href) || undefined}>
          <FieldLabel htmlFor={`${id}-destino`}>Destino</FieldLabel>
          <HrefInput
            id={`${id}-destino`}
            value={item.href}
            onChange={(href) => onChange({ href })}
            targets={targets}
            invalid={Boolean(errors?.href)}
          />
          {errors?.href ? (
            <FieldError>{errors.href}</FieldError>
          ) : description ? (
            <FieldDescription>{description}</FieldDescription>
          ) : null}
        </Field>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 md:col-span-2">
          <label className="flex items-center gap-2 text-sm">
            <Switch checked={item.isActive} onCheckedChange={(isActive) => onChange({ isActive })} />
            {item.isActive ? "Aparece no site" : "Escondido"}
          </label>
          <label className="flex items-center gap-2 text-sm">
            <Checkbox
              checked={item.openInNewTab}
              onCheckedChange={(checked) => onChange({ openInNewTab: checked === true })}
            />
            Abrir em nova aba
          </label>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onRemove}
            className="ml-auto text-destructive hover:text-destructive"
            aria-label={`Excluir o link “${item.label || "sem texto"}”`}
          >
            <Trash2 />
            Excluir
          </Button>
        </div>
      </div>
    </div>
  );
}
