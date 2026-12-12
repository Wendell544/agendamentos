// components/admin/pages/add-section-dialog.tsx
"use client";

/** Janela "Adicionar seção": lista todos os tipos do registro de seções. */
import { Plus } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

export type SectionTypeOption = {
  type: string;
  label: string;
  description: string;
  icon: React.ReactNode;
};

type AddSectionDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  types: SectionTypeOption[];
  /** Tipo sendo adicionado agora (mostra o carregando). */
  adding: string | null;
  onAdd: (type: string) => void;
};

export function AddSectionDialog({ open, onOpenChange, types, adding, onAdd }: AddSectionDialogProps) {
  return (
    <Dialog open={open} onOpenChange={(value) => (adding ? null : onOpenChange(value))}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>Adicionar seção</DialogTitle>
          <DialogDescription>
            Escolha o tipo de bloco. Ele entra no fim da página e você pode arrastar para outro lugar depois.
          </DialogDescription>
        </DialogHeader>
        <ul className="grid gap-3 sm:grid-cols-2">
          {types.map((option) => {
            const busy = adding === option.type;
            return (
              <li key={option.type}>
                <button
                  type="button"
                  onClick={() => onAdd(option.type)}
                  disabled={Boolean(adding)}
                  className={cn(
                    "flex h-full w-full items-start gap-3 rounded-lg border p-4 text-left transition-colors hover:border-primary hover:bg-muted/50 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60",
                    busy && "border-primary",
                  )}
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-muted text-foreground">
                    {busy ? <Spinner /> : option.icon}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1 font-medium">
                      {option.label}
                      <Plus className="ml-auto size-4 text-muted-foreground" aria-hidden="true" />
                    </span>
                    <span className="mt-1 block text-sm text-muted-foreground">{option.description}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </DialogContent>
    </Dialog>
  );
}
