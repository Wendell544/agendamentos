// components/site/page-header.tsx
/** Título das páginas internas (Catálogo, Agendar, Meu agendamento...). */
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type PageHeaderProps = {
  title: string;
  subtitle?: string;
  children?: ReactNode;
  className?: string;
};

export function PageHeader({ title, subtitle, children, className }: PageHeaderProps) {
  return (
    <div className={cn("border-b bg-muted/60", className)}>
      <div className="site-container flex flex-col gap-3 py-10 sm:py-14">
        <h1 className="text-3xl leading-tight font-semibold tracking-tight sm:text-4xl">{title}</h1>
        {subtitle ? (
          <p className="max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">{subtitle}</p>
        ) : null}
        {children}
      </div>
    </div>
  );
}
