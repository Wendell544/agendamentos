// components/admin/appearance/preset-picker.tsx
"use client";

/** Temas prontos: aplicam cores, fontes e formato com um clique. */
import { Check } from "lucide-react";

import { findFont } from "@/lib/theme/font-list";
import type { ThemePreset } from "@/lib/theme/types";
import { cn } from "@/lib/utils";

type PresetPickerProps = {
  presets: ThemePreset[];
  current: string;
  onApply: (preset: ThemePreset) => void;
};

const SWATCH_KEYS = ["background", "primary", "secondary", "highlight", "footer"] as const;

export function PresetPicker({ presets, current, onApply }: PresetPickerProps) {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-muted-foreground">
        Escolha um ponto de partida. Depois você pode ajustar cores, fontes e formato.
      </p>
      <ul className="grid gap-3">
        {presets.map((preset) => {
          const active = preset.key === current;
          return (
            <li key={preset.key}>
              <button
                type="button"
                onClick={() => onApply(preset)}
                aria-pressed={active}
                className={cn(
                  "flex w-full items-center gap-4 rounded-lg border bg-background p-3 text-left transition-colors hover:bg-muted/60 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none",
                  active && "border-primary ring-1 ring-primary",
                )}
              >
                <span className="flex h-12 w-20 shrink-0 overflow-hidden rounded-md border" aria-hidden="true">
                  {SWATCH_KEYS.map((key) => (
                    <span key={key} className="flex-1" style={{ backgroundColor: preset.colors[key] }} />
                  ))}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2 font-medium">
                    {preset.name}
                    {active ? <Check className="size-4 text-primary" aria-label="(em uso)" /> : null}
                  </span>
                  <span className="block text-sm text-muted-foreground">{preset.description}</span>
                  <span className="mt-1 block text-xs text-muted-foreground">
                    {findFont(preset.fontHeading)?.label} + {findFont(preset.fontBody)?.label}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
