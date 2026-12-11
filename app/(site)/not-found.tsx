// app/(site)/not-found.tsx
/** Página 404 (endereço inexistente), com os textos editáveis no painel. */
import { Compass } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { getSettings } from "@/lib/data/site";

export default async function NotFound() {
  const settings = await getSettings();

  return (
    <div className="site-container flex flex-1 flex-col items-center justify-center gap-6 py-24 text-center">
      <span className="flex size-16 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
        <Compass className="size-8" aria-hidden="true" />
      </span>
      <p className="font-heading text-6xl font-semibold text-primary">404</p>
      <div className="flex max-w-md flex-col gap-2">
        <h1 className="text-2xl font-semibold sm:text-3xl">{settings.page_texts.not_found_title}</h1>
        <p className="text-muted-foreground">{settings.page_texts.not_found_message}</p>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button asChild variant="theme" size="lg">
          <Link href="/">Ir para a página inicial</Link>
        </Button>
        <Button asChild variant="outline" size="lg">
          <Link href="/catalogo">Ver o catálogo</Link>
        </Button>
      </div>
    </div>
  );
}
