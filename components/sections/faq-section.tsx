// components/sections/faq-section.tsx
/** Seção "Perguntas frequentes": perguntas que abrem e fecham. */
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { getFaqs } from "@/lib/data/content";

import { SectionHeading } from "./section-heading";
import { SectionShell } from "./section-shell";
import type { SectionComponentProps } from "./types";

export type FaqContent = {
  title: string;
  subtitle: string;
};

export async function FaqSection({ id, content, style }: SectionComponentProps<FaqContent>) {
  const faqs = await getFaqs();
  if (faqs.length === 0) return null;
  const titleId = `secao-${id}-titulo`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };

  return (
    <SectionShell sectionStyle={style} labelledBy={content.title ? titleId : undefined}>
      <div className="site-container max-w-3xl">
        <SectionHeading id={titleId} title={content.title} subtitle={content.subtitle} />
        <Accordion type="single" collapsible className="rounded-xl border bg-card px-5 text-card-foreground sm:px-6">
          {faqs.map((faq) => (
            <AccordionItem key={faq.id} value={faq.id}>
              <AccordionTrigger className="py-5 text-base font-medium hover:no-underline">
                {faq.question}
              </AccordionTrigger>
              <AccordionContent className="text-base leading-relaxed whitespace-pre-line text-muted-foreground">
                {faq.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
    </SectionShell>
  );
}
