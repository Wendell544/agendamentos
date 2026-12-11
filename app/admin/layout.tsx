// app/admin/layout.tsx
/**
 * Layout raiz do PAINEL (/admin).
 * Visual neutro (não usa as cores do site) para o dono sempre saber que
 * está no painel. As fontes do Google ficam disponíveis para a prévia
 * da tela "Aparência" (só são baixadas quando usadas).
 */
import type { Metadata, Viewport } from "next";

import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { fontVariablesClassName } from "@/lib/theme/fonts";

import "../globals.css";

export const metadata: Metadata = {
  title: { default: "Painel", template: "%s | Painel" },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={fontVariablesClassName}>
      <body className="min-h-dvh bg-muted/50">
        <TooltipProvider delayDuration={300}>{children}</TooltipProvider>
        <Toaster position="top-center" richColors closeButton />
      </body>
    </html>
  );
}
