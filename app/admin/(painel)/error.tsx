// app/admin/(painel)/error.tsx
"use client";

/** Se algo der errado ao abrir uma tela do painel. */
import { RefreshCw, TriangleAlert } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";

export default function PanelError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <Empty className="border bg-background">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <TriangleAlert />
        </EmptyMedia>
        <EmptyTitle>Não foi possível abrir esta tela</EmptyTitle>
        <EmptyDescription>
          Pode ser uma falha de conexão com o banco de dados. Confira a internet e tente de novo.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button onClick={reset}>
          <RefreshCw />
          Tentar de novo
        </Button>
      </EmptyContent>
    </Empty>
  );
}
