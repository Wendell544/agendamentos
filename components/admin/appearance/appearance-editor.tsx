// components/admin/appearance/appearance-editor.tsx
"use client";

/** Tela "Aparência": edita o tema com prévia ao vivo e salva com um clique. */
import { Eye, Image as ImageIcon, LayoutGrid, Palette, RotateCcw, Shapes, Type, Undo2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { SaveBar } from "@/components/admin/save-bar";
import { useAction } from "@/components/admin/use-action";
import { saveTheme, undoThemeChange } from "@/app/admin/(painel)/aparencia/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MODE_BASE_COLORS } from "@/lib/theme/defaults";
import type { ThemePreset } from "@/lib/theme/types";

import { BrandImages } from "./brand-images";
import { ColorEditor } from "./color-editor";
import { FontPicker } from "./font-picker";
import { PresetPicker } from "./preset-picker";
import { ShapeOptions } from "./shape-options";
import { SitePreview } from "./site-preview";
import { draftToValues, sameDraft, type ThemeDraft } from "./types";

type AppearanceEditorProps = {
  initial: ThemeDraft;
  presets: ThemePreset[];
  canUndo: boolean;
  previewPages: { value: string; label: string }[];
  /** Muda a cada vez que o tema é salvo (recarrega a prévia). */
  version: string;
};

export function AppearanceEditor({ initial, presets, canUndo, previewPages, version }: AppearanceEditorProps) {
  const [draft, setDraft] = useState<ThemeDraft>(initial);
  const [previewOpen, setPreviewOpen] = useState(false);
  const dirty = !sameDraft(draft, initial);

  const save = useAction(saveTheme);
  const undo = useAction(undoThemeChange);

  function update(patch: Partial<ThemeDraft>) {
    setDraft((current) => ({ ...current, ...patch }));
  }

  function applyPreset(preset: ThemePreset) {
    update({
      preset: preset.key,
      colors: preset.colors,
      fontHeading: preset.fontHeading,
      fontBody: preset.fontBody,
      radius: preset.radius,
      buttonStyle: preset.buttonStyle,
      mode: preset.mode,
    });
  }

  function restoreDefault() {
    const preset = presets[0];
    if (!preset) return;
    applyPreset(preset);
    toast.info(`Tema padrão (${preset.name}) aplicado na prévia. Clique em “Salvar” para publicar.`);
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void save.run(draftToValues(draft));
      }}
      className="flex flex-col gap-6"
    >
      <div className="grid gap-6 lg:grid-cols-[minmax(0,25rem)_minmax(0,1fr)]">
        <Card className="py-4">
          <CardContent className="px-4">
            <Tabs defaultValue="temas">
              <TabsList className="mb-4 grid h-auto w-full grid-cols-5">
                <TabsTrigger value="temas" className="flex-col gap-1 py-1.5 text-xs">
                  <LayoutGrid /> Temas
                </TabsTrigger>
                <TabsTrigger value="cores" className="flex-col gap-1 py-1.5 text-xs">
                  <Palette /> Cores
                </TabsTrigger>
                <TabsTrigger value="fontes" className="flex-col gap-1 py-1.5 text-xs">
                  <Type /> Fontes
                </TabsTrigger>
                <TabsTrigger value="formato" className="flex-col gap-1 py-1.5 text-xs">
                  <Shapes /> Formato
                </TabsTrigger>
                <TabsTrigger value="logo" className="flex-col gap-1 py-1.5 text-xs">
                  <ImageIcon /> Logo
                </TabsTrigger>
              </TabsList>

              <TabsContent value="temas">
                <PresetPicker presets={presets} current={draft.preset} onApply={applyPreset} />
              </TabsContent>
              <TabsContent value="cores">
                <ColorEditor colors={draft.colors} onChange={(colors) => update({ colors })} />
              </TabsContent>
              <TabsContent value="fontes">
                <FontPicker
                  heading={draft.fontHeading}
                  body={draft.fontBody}
                  onChange={({ heading, body }) => update({ fontHeading: heading, fontBody: body })}
                />
              </TabsContent>
              <TabsContent value="formato">
                <ShapeOptions
                  radius={draft.radius}
                  buttonStyle={draft.buttonStyle}
                  mode={draft.mode}
                  primary={draft.colors.button}
                  onRadiusChange={(radius) => update({ radius })}
                  onButtonStyleChange={(buttonStyle) => update({ buttonStyle })}
                  onModeChange={(mode) =>
                    update({ mode, colors: { ...draft.colors, ...MODE_BASE_COLORS[mode] } })
                  }
                />
              </TabsContent>
              <TabsContent value="logo">
                <BrandImages
                  logoLight={draft.logoLight}
                  logoDark={draft.logoDark}
                  favicon={draft.favicon}
                  shareImage={draft.shareImage}
                  lightBackground={draft.colors.header}
                  darkBackground={draft.colors.footer}
                  onChange={update}
                />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        <div className="hidden min-w-0 lg:block">
          <div className="sticky top-6">
            <SitePreview theme={draft} pages={previewPages} reloadKey={version} height={680} />
          </div>
        </div>
      </div>

      <SaveBar pending={save.pending} dirty={dirty}>
        <Button type="button" variant="outline" className="lg:hidden" onClick={() => setPreviewOpen(true)}>
          <Eye />
          Ver prévia
        </Button>
        <ConfirmDialog
          trigger={
            <Button type="button" variant="ghost" disabled={!canUndo || undo.pending}>
              <Undo2 />
              Desfazer
            </Button>
          }
          title="Desfazer a última alteração salva?"
          description="A aparência do site volta a ser como estava antes da última vez que você salvou."
          confirmLabel="Desfazer"
          onConfirm={() => undo.run()}
        />
        <ConfirmDialog
          trigger={
            <Button type="button" variant="ghost">
              <RotateCcw />
              Restaurar padrão
            </Button>
          }
          title="Restaurar o visual padrão?"
          description="Cores, fontes e formato voltam ao tema padrão na prévia. As logos continuam. Nada muda no site até você salvar."
          confirmLabel="Restaurar"
          onConfirm={restoreDefault}
        />
        {dirty ? (
          <Button type="button" variant="ghost" onClick={() => setDraft(initial)}>
            Descartar
          </Button>
        ) : null}
      </SaveBar>

      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="max-h-[95dvh] sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>Prévia do site</DialogTitle>
            <DialogDescription>Assim o site vai ficar depois de salvar.</DialogDescription>
          </DialogHeader>
          <SitePreview theme={draft} pages={previewPages} reloadKey={version} defaultDevice="mobile" height={520} />
        </DialogContent>
      </Dialog>
    </form>
  );
}
