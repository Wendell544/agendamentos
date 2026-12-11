// components/sections/testimonials-section.tsx
/** Seção "Depoimentos": opiniões de clientes cadastradas no painel. */
import { Quote } from "lucide-react";

import { getTestimonials } from "@/lib/data/content";

import { PersonAvatar } from "./person-avatar";
import { SectionHeading } from "./section-heading";
import { SectionShell } from "./section-shell";
import { StarRating } from "./star-rating";
import type { SectionComponentProps } from "./types";

export type TestimonialsContent = {
  title: string;
  subtitle: string;
};

export async function TestimonialsSection({ id, content, style }: SectionComponentProps<TestimonialsContent>) {
  const testimonials = await getTestimonials();
  if (testimonials.length === 0) return null;
  const titleId = `secao-${id}-titulo`;

  return (
    <SectionShell sectionStyle={style} labelledBy={content.title ? titleId : undefined}>
      <div className="site-container">
        <SectionHeading id={titleId} title={content.title} subtitle={content.subtitle} />
        <ul className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:grid-cols-2 md:overflow-visible md:px-0 lg:grid-cols-3">
          {testimonials.map((testimonial) => (
            <li
              key={testimonial.id}
              className="w-[85%] shrink-0 snap-center sm:w-[60%] md:w-auto"
            >
              <figure className="flex h-full flex-col gap-5 rounded-xl border bg-card p-6 text-card-foreground shadow-xs">
                <div className="flex items-center justify-between">
                  <StarRating rating={testimonial.rating} />
                  <Quote className="size-6 text-primary/30" aria-hidden="true" />
                </div>
                <blockquote className="flex-1 text-base leading-relaxed">
                  “{testimonial.text}”
                </blockquote>
                <figcaption className="flex items-center gap-3">
                  <PersonAvatar name={testimonial.name} photo={testimonial.photo} className="size-11 text-sm" />
                  <div>
                    <p className="font-semibold">{testimonial.name}</p>
                    {testimonial.subtitle ? (
                      <p className="text-sm text-muted-foreground">{testimonial.subtitle}</p>
                    ) : null}
                  </div>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </SectionShell>
  );
}
