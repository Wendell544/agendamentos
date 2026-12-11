// components/admin/appearance/font-picker.tsx
"use client";

/** Fontes do Google para títulos e textos, com prévia. */
import { useId } from "react";

import { Field, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FONT_CATEGORY_LABELS, FONT_OPTIONS, fontFamilyValue, type FontCategory } from "@/lib/theme/font-list";

type FontPickerProps = {
  heading: string;
  body: string;
  onChange: (fonts: { heading: string; body: string }) => void;
};

const CATEGORIES = Object.keys(FONT_CATEGORY_LABELS) as FontCategory[];

function FontSelect({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  const id = useId();
  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger id={id} className="w-full" style={{ fontFamily: fontFamilyValue(value) }}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent className="max-h-80">
          {CATEGORIES.map((category) => (
            <SelectGroup key={category}>
              <SelectLabel>{FONT_CATEGORY_LABELS[category]}</SelectLabel>
              {FONT_OPTIONS.filter((font) => font.category === category).map((font) => (
                <SelectItem key={font.key} value={font.key} style={{ fontFamily: fontFamilyValue(font.key) }}>
                  {font.label}
                </SelectItem>
              ))}
            </SelectGroup>
          ))}
        </SelectContent>
      </Select>
    </Field>
  );
}

export function FontPicker({ heading, body, onChange }: FontPickerProps) {
  return (
    <div className="flex flex-col gap-6">
      <FontSelect label="Fonte dos títulos" value={heading} onChange={(value) => onChange({ heading: value, body })} />
      <FontSelect label="Fonte dos textos" value={body} onChange={(value) => onChange({ heading, body: value })} />

      <div className="rounded-lg border bg-background p-5">
        <p className="mb-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">Prévia</p>
        <p className="text-2xl leading-tight" style={{ fontFamily: fontFamilyValue(heading) }}>
          Cuidado e qualidade em cada detalhe
        </p>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground" style={{ fontFamily: fontFamilyValue(body) }}>
          Agende seu horário online em poucos cliques. Atendimento com hora marcada, do jeito que você merece.
        </p>
      </div>
      <p className="text-xs text-muted-foreground">
        Dica: combine uma fonte marcante nos títulos com uma fonte simples nos textos.
      </p>
    </div>
  );
}
