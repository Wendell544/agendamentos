// components/admin/appearance/shape-options.tsx
"use client";

/** Formato: cantos, estilo dos botões e modo claro/escuro. */
import { Moon, Sun } from "lucide-react";

import { Field, FieldContent, FieldDescription, FieldLabel, FieldLegend, FieldSet, FieldTitle } from "@/components/ui/field";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import type { ThemeButtonStyle, ThemeMode, ThemeRadius } from "@/lib/theme/types";

type ShapeOptionsProps = {
  radius: ThemeRadius;
  buttonStyle: ThemeButtonStyle;
  mode: ThemeMode;
  primary: string;
  onRadiusChange: (radius: ThemeRadius) => void;
  onButtonStyleChange: (style: ThemeButtonStyle) => void;
  onModeChange: (mode: ThemeMode) => void;
};

const RADIUS_OPTIONS: { value: ThemeRadius; label: string; css: string }[] = [
  { value: "none", label: "Retos", css: "0" },
  { value: "soft", label: "Levemente arredondados", css: "0.5rem" },
  { value: "round", label: "Bem arredondados", css: "9999px" },
];

function Choice({ id, value, children }: { id: string; value: string; children: React.ReactNode }) {
  return (
    <FieldLabel htmlFor={id}>
      <Field orientation="horizontal">
        <FieldContent>{children}</FieldContent>
        <RadioGroupItem value={value} id={id} />
      </Field>
    </FieldLabel>
  );
}

export function ShapeOptions({
  radius,
  buttonStyle,
  mode,
  primary,
  onRadiusChange,
  onButtonStyleChange,
  onModeChange,
}: ShapeOptionsProps) {
  return (
    <div className="flex flex-col gap-8">
      <FieldSet>
        <FieldLegend variant="label">Cantos de botões, fotos e caixas</FieldLegend>
        <RadioGroup value={radius} onValueChange={(value) => onRadiusChange(value as ThemeRadius)} className="gap-2">
          {RADIUS_OPTIONS.map((option) => (
            <Choice key={option.value} id={`cantos-${option.value}`} value={option.value}>
              <span className="flex items-center gap-3">
                <span
                  className="h-7 w-16 border-2 border-foreground/70"
                  style={{ borderRadius: option.css }}
                  aria-hidden="true"
                />
                <FieldTitle>{option.label}</FieldTitle>
              </span>
            </Choice>
          ))}
        </RadioGroup>
      </FieldSet>

      <FieldSet>
        <FieldLegend variant="label">Estilo dos botões</FieldLegend>
        <RadioGroup
          value={buttonStyle}
          onValueChange={(value) => onButtonStyleChange(value as ThemeButtonStyle)}
          className="gap-2"
        >
          <Choice id="botao-solid" value="solid">
            <span className="flex items-center gap-3">
              <span className="rounded-md px-3 py-1 text-xs font-medium text-white" style={{ backgroundColor: primary }}>
                Agendar
              </span>
              <FieldTitle>Preenchidos</FieldTitle>
            </span>
          </Choice>
          <Choice id="botao-outline" value="outline">
            <span className="flex items-center gap-3">
              <span className="rounded-md border-2 px-3 py-1 text-xs font-medium" style={{ borderColor: primary, color: primary }}>
                Agendar
              </span>
              <FieldTitle>Só com contorno</FieldTitle>
            </span>
          </Choice>
        </RadioGroup>
      </FieldSet>

      <FieldSet>
        <FieldLegend variant="label">Modo</FieldLegend>
        <RadioGroup value={mode} onValueChange={(value) => onModeChange(value as ThemeMode)} className="grid grid-cols-2 gap-2">
          <Choice id="modo-claro" value="light">
            <FieldTitle>
              <Sun className="size-4" aria-hidden="true" /> Claro
            </FieldTitle>
            <FieldDescription>Fundo claro</FieldDescription>
          </Choice>
          <Choice id="modo-escuro" value="dark">
            <FieldTitle>
              <Moon className="size-4" aria-hidden="true" /> Escuro
            </FieldTitle>
            <FieldDescription>Fundo escuro</FieldDescription>
          </Choice>
        </RadioGroup>
        <FieldDescription>Ao trocar o modo, ajustamos o fundo, o texto, o cabeçalho e o rodapé.</FieldDescription>
      </FieldSet>
    </div>
  );
}
