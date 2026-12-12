// components/admin/sections/style-fields.tsx
"use client";

/** Aparência de UMA seção: cor de fundo, espaçamento e âncora (#contato). */
import { useId } from "react";

import { ColorInput } from "@/components/admin/color-input";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { slugifyAnchor } from "@/lib/sections/content";
import { SECTION_BACKGROUNDS, SECTION_SPACINGS, type SectionStyle } from "@/lib/sections/types";
import type { ThemeColors } from "@/lib/theme/types";

type StyleFieldsProps = {
  value: SectionStyle;
  onChange: (value: SectionStyle) => void;
  /** Âncoras usadas por outras seções (para avisar se repetir). */
  usedAnchors: string[];
  /** Cores do tema atual, para as amostras. */
  colors: ThemeColors;
};

/** Amostra de cada opção de fundo com as cores do tema. */
function swatchColor(background: SectionStyle["background"], colors: ThemeColors, customColor: string): string {
  switch (background) {
    case "default":
      return colors.background;
    case "muted":
      return `color-mix(in oklab, ${colors.foreground} 6%, ${colors.background})`;
    case "secondary":
      return colors.secondary;
    case "primary":
      return colors.primary;
    case "dark":
      return colors.footer;
    case "custom":
      return customColor;
  }
}

export function StyleFields({ value, onChange, usedAnchors, colors }: StyleFieldsProps) {
  const id = useId();
  const anchorTaken = Boolean(value.anchor) && usedAnchors.includes(value.anchor);

  return (
    <FieldGroup>
      <Field>
        <FieldLabel htmlFor={`${id}-fundo`}>Cor de fundo</FieldLabel>
        <Select
          value={value.background}
          onValueChange={(background) => onChange({ ...value, background: background as SectionStyle["background"] })}
        >
          <SelectTrigger id={`${id}-fundo`} className="w-full sm:max-w-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SECTION_BACKGROUNDS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                <span
                  className="size-4 rounded-sm border"
                  style={{ background: swatchColor(option.value, colors, value.customColor) }}
                  aria-hidden="true"
                />
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <FieldDescription>
          As cores “principal”, “secundária” e “escuro” vêm da tela Aparência e mudam junto com o tema.
        </FieldDescription>
      </Field>

      {value.background === "custom" ? (
        <ColorInput
          label="Outra cor de fundo"
          help="A cor do texto se ajusta sozinha para ficar legível."
          value={value.customColor}
          onChange={(customColor) => onChange({ ...value, customColor })}
        />
      ) : null}

      <Field>
        <FieldLabel id={`${id}-espaco`}>Espaço acima e abaixo</FieldLabel>
        <ToggleGroup
          type="single"
          variant="outline"
          value={value.spacing}
          onValueChange={(spacing) => {
            if (spacing) onChange({ ...value, spacing: spacing as SectionStyle["spacing"] });
          }}
          aria-labelledby={`${id}-espaco`}
          className="w-full sm:w-auto"
        >
          {SECTION_SPACINGS.map((option) => (
            <ToggleGroupItem key={option.value} value={option.value} className="flex-1 px-4 sm:flex-none">
              {option.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </Field>

      <Field data-invalid={anchorTaken || undefined}>
        <FieldLabel htmlFor={`${id}-ancora`}>Nome da âncora (para links)</FieldLabel>
        <div className="flex items-center gap-1">
          <span className="text-sm text-muted-foreground">/#</span>
          <Input
            id={`${id}-ancora`}
            value={value.anchor}
            onChange={(event) => onChange({ ...value, anchor: event.target.value.toLowerCase() })}
            onBlur={() => onChange({ ...value, anchor: slugifyAnchor(value.anchor) })}
            maxLength={40}
            placeholder="contato"
            spellCheck={false}
            autoCapitalize="none"
            className="max-w-60"
          />
        </div>
        <FieldDescription>
          {anchorTaken
            ? "Outra seção já usa este nome. Use um nome diferente para os links funcionarem."
            : value.anchor
              ? `Use “/#${slugifyAnchor(value.anchor)}” no menu ou em botões para rolar até esta seção.`
              : "Opcional. Ex.: contato, sobre, equipe. Só letras, números e hífen."}
        </FieldDescription>
      </Field>
    </FieldGroup>
  );
}
