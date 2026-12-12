// components/admin/sections/section-editor.tsx
"use client";

/**
 * Editor de UMA seção da página inicial. O formulário é montado sozinho
 * a partir dos campos declarados no registro de seções.
 */
import { ArrowUpRight, Database, ExternalLink, Trash2, Undo2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { deleteSection, saveSection } from "@/app/admin/(painel)/paginas/actions";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { FormSection } from "@/components/admin/form-section";
import { SaveBar } from "@/components/admin/save-bar";
import { useAction } from "@/components/admin/use-action";
import { useUnsavedWarning } from "@/components/admin/use-unsaved-warning";
import { Button } from "@/components/ui/button";
import { Field, FieldContent, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import type { LinkTarget } from "@/lib/links";
import type { MediaItem, MediaMap } from "@/lib/media";
import { slugifyAnchor } from "@/lib/sections/content";
import type { SectionContent, SectionDataSource, SectionField, SectionStyle } from "@/lib/sections/types";
import type { ThemeColors } from "@/lib/theme/types";
import { findInvalidSectionLink } from "@/lib/validations/pages";

import { ContentField, type EditorContext } from "./content-field";
import { StyleFields } from "./style-fields";

type SectionEditorProps = {
  id: string;
  label: string;
  description: string;
  fields: SectionField[];
  dataSources: SectionDataSource[];
  initialContent: SectionContent;
  initialStyle: SectionStyle;
  initialActive: boolean;
  initialMedia: MediaMap;
  targets: LinkTarget[];
  usedAnchors: string[];
  colors: ThemeColors;
};

type Snapshot = { content: SectionContent; style: SectionStyle; isActive: boolean };

export function SectionEditor({
  id,
  label,
  description,
  fields,
  dataSources,
  initialContent,
  initialStyle,
  initialActive,
  initialMedia,
  targets,
  usedAnchors,
  colors,
}: SectionEditorProps) {
  const router = useRouter();
  const [saved, setSaved] = useState<Snapshot>({
    content: initialContent,
    style: initialStyle,
    isActive: initialActive,
  });
  const [content, setContent] = useState(initialContent);
  const [style, setStyle] = useState(initialStyle);
  const [isActive, setIsActive] = useState(initialActive);
  const [media, setMedia] = useState(initialMedia);
  const [showErrors, setShowErrors] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const current: Snapshot = { content, style, isActive };
  const dirty = JSON.stringify(current) !== JSON.stringify(saved);
  useUnsavedWarning(dirty);

  const save = useAction(saveSection, {
    onSuccess: () => {
      setSaved({ content, style: { ...style, anchor: slugifyAnchor(style.anchor) }, isActive });
      setShowErrors(false);
      router.refresh();
    },
  });
  const remove = useAction(deleteSection, {
    onSuccess: () => router.push("/admin/paginas"),
  });

  const ctx: EditorContext = {
    media,
    targets,
    showErrors,
    registerMedia: (records: MediaItem[]) =>
      setMedia((map) => ({ ...map, ...Object.fromEntries(records.map((record) => [record.id, record])) })),
  };

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const problem = findInvalidSectionLink(fields, content);
    if (problem) {
      setShowErrors(true);
      toast.error(problem);
      return;
    }
    const anchor = slugifyAnchor(style.anchor);
    if (anchor !== style.anchor) setStyle({ ...style, anchor });
    void save.run({ id, isActive, content, style: { ...style, anchor } });
  }

  function discard() {
    setContent(saved.content);
    setStyle(saved.style);
    setIsActive(saved.isActive);
    setShowErrors(false);
  }

  const anchor = slugifyAnchor(saved.style.anchor);
  const siteHref = saved.isActive && anchor ? `/#${anchor}` : "/";

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <FormSection title="Conteúdo" description={description}>
          {fields.map((field) => (
            <ContentField
              key={field.name}
              field={field}
              value={content[field.name]}
              onChange={(value) => setContent((previous) => ({ ...previous, [field.name]: value }))}
              ctx={ctx}
            />
          ))}
        </FormSection>

        <div className="flex flex-col gap-6">
          <FormSection title="Visibilidade">
            <Field orientation="horizontal" className="items-start justify-between gap-4">
              <FieldContent>
                <FieldLabel htmlFor="secao-ativa">Mostrar no site</FieldLabel>
                <FieldDescription>
                  {isActive
                    ? "Os visitantes veem esta seção na página inicial."
                    : "Escondida: só aparece aqui no painel."}
                </FieldDescription>
              </FieldContent>
              <Switch id="secao-ativa" checked={isActive} onCheckedChange={setIsActive} />
            </Field>
          </FormSection>

          {dataSources.length > 0 ? (
            <FormSection
              title="De onde vêm os dados"
              icon={<Database />}
              description={`Aqui você muda só os títulos. O conteúdo da seção “${label}” é cadastrado em:`}
              plain
            >
              <ul className="flex flex-col gap-2">
                {dataSources.map((source) => (
                  <li key={source.href}>
                    <Link
                      href={source.href}
                      className="inline-flex items-center gap-1 text-sm font-medium text-primary underline-offset-4 hover:underline"
                    >
                      {source.label}
                      <ArrowUpRight className="size-4" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </FormSection>
          ) : null}

          <FormSection title="Aparência da seção">
            <StyleFields
              value={style}
              onChange={setStyle}
              usedAnchors={usedAnchors}
              colors={colors}
            />
          </FormSection>

          <FormSection title="Excluir seção" plain>
            <p className="mb-3 text-sm text-muted-foreground">
              Apaga esta seção da página. As fotos continuam na biblioteca.
            </p>
            <Button
              type="button"
              variant="outline"
              className="text-destructive hover:text-destructive"
              onClick={() => setConfirmDelete(true)}
              disabled={remove.pending}
            >
              <Trash2 />
              Excluir seção
            </Button>
          </FormSection>
        </div>
      </div>

      <SaveBar pending={save.pending} dirty={dirty}>
        <Button type="button" variant="outline" asChild>
          <a href={siteHref} target="_blank" rel="noreferrer">
            <ExternalLink />
            Ver no site
          </a>
        </Button>
        {dirty ? (
          <Button type="button" variant="ghost" onClick={discard} disabled={save.pending}>
            <Undo2 />
            Descartar
          </Button>
        ) : null}
      </SaveBar>

      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title={`Excluir a seção “${label}”?`}
        description="O conteúdo desta seção será apagado. Se quiser só esconder, desligue “Mostrar no site”."
        confirmLabel="Excluir seção"
        destructive
        onConfirm={() => remove.run(id)}
      />
    </form>
  );
}
