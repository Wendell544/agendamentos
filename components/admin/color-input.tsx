// components/admin/color-input.tsx
"use client";

/** Campo de cor: quadradinho que abre o seletor + código (#RRGGBB). */
import { useId, useState } from "react";

import { Input } from "@/components/ui/input";
import { normalizeHex } from "@/lib/theme/colors";

type ColorInputProps = {
  label: string;
  help?: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
};

export function ColorInput({ label, help, value, onChange, disabled }: ColorInputProps) {
  const id = useId();
  const [text, setText] = useState(value);
  const [previous, setPrevious] = useState(value);
  // Se a cor mudar por fora (paleta, tema pronto), atualiza o campo de texto.
  if (value !== previous) {
    setPrevious(value);
    setText(value);
  }

  return (
    <div className="flex items-center gap-3">
      <label
        className="relative size-10 shrink-0 cursor-pointer overflow-hidden rounded-md border shadow-xs has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50"
        style={{ backgroundColor: value }}
      >
        <span className="sr-only">Escolher {label.toLowerCase()}</span>
        <input
          type="color"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          disabled={disabled}
          className="absolute inset-0 size-full cursor-pointer opacity-0"
        />
      </label>
      <div className="min-w-0 flex-1">
        <label htmlFor={id} className="block text-sm font-medium">
          {label}
        </label>
        {help ? <p className="truncate text-xs text-muted-foreground">{help}</p> : null}
      </div>
      <Input
        id={id}
        value={text}
        disabled={disabled}
        onChange={(event) => {
          const next = event.target.value;
          setText(next);
          // Aplica enquanto digita só quando o código está completo (#RRGGBB).
          if (/^#?[0-9a-fA-F]{6}$/.test(next.trim())) {
            const hex = normalizeHex(next) ?? value;
            setPrevious(hex);
            onChange(hex);
          }
        }}
        onBlur={() => {
          const hex = normalizeHex(text);
          if (hex && hex !== value) {
            setPrevious(hex);
            setText(hex);
            onChange(hex);
          } else {
            setText(value);
          }
        }}
        maxLength={7}
        spellCheck={false}
        className="w-24 font-mono text-sm uppercase"
        aria-label={`${label} (código da cor)`}
      />
    </div>
  );
}
