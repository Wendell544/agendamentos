// components/admin/content/testimonials-manager.tsx
"use client";

/** Depoimentos: lista + janela de edição. */
import { MessageSquareQuote, Star } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { MediaImage } from "@/components/admin/media/media-image";

import { ContentList } from "./content-list";
import { TestimonialDialog, type TestimonialDraft } from "./testimonial-dialog";

export type TestimonialRow = TestimonialDraft & { id: string };

export function TestimonialsManager({ initialRows }: { initialRows: TestimonialRow[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<TestimonialRow | null>(null);
  const [open, setOpen] = useState(false);

  return (
    <>
      <ContentList
        table="testimonials"
        initialRows={initialRows}
        itemName="o depoimento"
        addLabel="Novo depoimento"
        describe={(row) => `o depoimento de ${row.name}`}
        onEdit={(row) => {
          setEditing(row);
          setOpen(true);
        }}
        empty={{
          icon: <MessageSquareQuote />,
          title: "Nenhum depoimento ainda",
          description: "Depoimentos de clientes passam confiança para quem visita o site.",
        }}
        renderRow={(row) => (
          <div className="flex gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted text-sm font-semibold text-muted-foreground">
              {row.photo ? (
                <MediaImage src={row.photo.url} alt={row.photo.alt || row.name} className="size-full object-cover" />
              ) : (
                row.name.slice(0, 1).toUpperCase()
              )}
            </div>
            <div className="min-w-0">
              <p className="font-medium">
                {row.name}
                {row.subtitle ? <span className="font-normal text-muted-foreground"> · {row.subtitle}</span> : null}
              </p>
              <p className="flex items-center gap-0.5" aria-label={`${row.rating} de 5 estrelas`}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={star <= row.rating ? "size-3.5 fill-amber-400 text-amber-500" : "size-3.5 text-muted-foreground/40"}
                    aria-hidden="true"
                  />
                ))}
              </p>
              <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">“{row.text}”</p>
            </div>
          </div>
        )}
      />
      <TestimonialDialog open={open} onOpenChange={setOpen} testimonial={editing} onSaved={() => router.refresh()} />
    </>
  );
}
