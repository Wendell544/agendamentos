// components/admin/save-bar.tsx
"use client";

/** Barra fixa no rodapé dos formulários com o botão "Salvar". */
import { Save } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

type SaveBarProps = {
  pending: boolean;
  dirty?: boolean;
  label?: string;
  className?: string;
  children?: React.ReactNode;
};

export function SaveBar({ pending, dirty, label = "Salvar alterações", className, children }: SaveBarProps) {
  return (
    <div
      className={cn(
        "sticky bottom-0 z-20 -mx-4 mt-2 border-t bg-background/95 px-4 py-3 backdrop-blur supports-[backdrop-filter]:bg-background/80 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8",
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-end gap-3">
        {dirty && !pending ? (
          <span className="mr-auto text-sm text-muted-foreground" role="status">
            Você tem alterações não salvas.
          </span>
        ) : null}
        {children}
        <Button type="submit" disabled={pending} className="min-w-36">
          {pending ? <Spinner /> : <Save />}
          {pending ? "Salvando..." : label}
        </Button>
      </div>
    </div>
  );
}
