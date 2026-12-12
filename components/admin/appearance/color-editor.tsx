// components/admin/appearance/color-editor.tsx
"use client";

/** Cores do site: paletas prontas + cada cor ajustável. */
import { TriangleAlert } from "lucide-react";

import { ColorInput } from "@/components/admin/color-input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { contrastRatio } from "@/lib/theme/colors";
import { COLOR_PALETTES, THEME_COLOR_LABELS } from "@/lib/theme/defaults";
import { THEME_COLOR_KEYS, type ThemeColors } from "@/lib/theme/types";

type ColorEditorProps = {
  colors: ThemeColors;
  onChange: (colors: ThemeColors) => void;
};

export function ColorEditor({ colors, onChange }: ColorEditorProps) {
  const warnings: string[] = [];
  if (contrastRatio(colors.foreground, colors.background) < 4.5) {
    warnings.push("O texto está com pouco contraste com o fundo e pode ficar difícil de ler.");
  }
  if (contrastRatio(colors.primary, colors.background) < 2.2) {
    warnings.push("A cor principal está muito parecida com o fundo: títulos e links podem sumir.");
  }

  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col gap-3">
        <h3 className="text-sm font-medium">Paletas prontas</h3>
        <ul className="grid grid-cols-2 gap-2">
          {COLOR_PALETTES.map((palette) => (
            <li key={palette.name}>
              <button
                type="button"
                onClick={() => onChange(palette.colors)}
                className="flex w-full flex-col gap-2 rounded-lg border bg-background p-2 text-left text-sm transition-colors hover:bg-muted/60 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                <span className="flex h-7 overflow-hidden rounded border" aria-hidden="true">
                  {(["background", "primary", "secondary", "highlight", "footer"] as const).map((key) => (
                    <span key={key} className="flex-1" style={{ backgroundColor: palette.colors[key] }} />
                  ))}
                </span>
                {palette.name}
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-3">
        <h3 className="text-sm font-medium">Cores do site</h3>
        {warnings.length > 0 ? (
          <Alert>
            <TriangleAlert />
            <AlertDescription>
              {warnings.map((warning) => (
                <p key={warning}>{warning}</p>
              ))}
            </AlertDescription>
          </Alert>
        ) : null}
        <ul className="flex flex-col divide-y rounded-lg border bg-background">
          {THEME_COLOR_KEYS.map((key) => (
            <li key={key} className="p-3">
              <ColorInput
                label={THEME_COLOR_LABELS[key].label}
                help={THEME_COLOR_LABELS[key].help}
                value={colors[key]}
                onChange={(value) => onChange({ ...colors, [key]: value })}
              />
            </li>
          ))}
        </ul>
        <p className="text-xs text-muted-foreground">
          A cor dos textos em cima de cada cor (botões, rodapé...) é escolhida sozinha para ficar legível.
        </p>
      </section>
    </div>
  );
}
