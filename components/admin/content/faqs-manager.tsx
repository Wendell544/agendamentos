// components/admin/content/faqs-manager.tsx
"use client";

/** Perguntas frequentes: lista + janela de edição. */
import { CircleHelp } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import type { FaqValues } from "@/lib/validations/content";

import { ContentList } from "./content-list";
import { FaqDialog } from "./faq-dialog";

export type FaqRow = FaqValues & { id: string };

export function FaqsManager({ initialRows }: { initialRows: FaqRow[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<FaqRow | null>(null);
  const [open, setOpen] = useState(false);

  return (
    <>
      <ContentList
        table="faqs"
        initialRows={initialRows}
        itemName="a pergunta"
        addLabel="Nova pergunta"
        describe={(row) => `a pergunta “${row.question.length > 40 ? `${row.question.slice(0, 40)}...` : row.question}”`}
        onEdit={(row) => {
          setEditing(row);
          setOpen(true);
        }}
        empty={{
          icon: <CircleHelp />,
          title: "Nenhuma pergunta ainda",
          description: "Responda as dúvidas mais comuns e economize tempo no WhatsApp.",
        }}
        renderRow={(row) => (
          <div className="min-w-0">
            <p className="font-medium">{row.question}</p>
            <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{row.answer}</p>
          </div>
        )}
      />
      <FaqDialog open={open} onOpenChange={setOpen} faq={editing} onSaved={() => router.refresh()} />
    </>
  );
}
