// app/admin/(acesso)/layout.tsx
/** Moldura das telas de entrada: login, esqueci a senha e nova senha. */
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

import { getSettings } from "@/lib/data/site";

export default async function AccessLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm">
        <p className="mb-6 text-center text-sm font-medium tracking-wide text-muted-foreground uppercase">
          {settings.business_name} · Painel
        </p>
        {children}
        <p className="mt-6 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Voltar para o site
          </Link>
        </p>
      </div>
    </main>
  );
}
