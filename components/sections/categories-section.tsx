// components/sections/categories-section.tsx
/** Seção "Categorias": atalhos para o catálogo filtrado. */
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { getCategories } from "@/lib/data/catalog";

import { SectionHeading } from "./section-heading";
import { SectionShell } from "./section-shell";
import type { SectionComponentProps } from "./types";

export type CategoriesContent = {
  eyebrow: string;
  title: string;
  subtitle: string;
  limit: number;
};

export async function CategoriesSection({ id, content, style }: SectionComponentProps<CategoriesContent>) {
  const categories = (await getCategories()).slice(0, content.limit);
  if (categories.length === 0) return null;
  const titleId = `secao-${id}-titulo`;

  return (
    <SectionShell sectionStyle={style} labelledBy={content.title ? titleId : undefined}>
      <div className="site-container">
        <SectionHeading id={titleId} eyebrow={content.eyebrow} title={content.title} subtitle={content.subtitle} />
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <li key={category.id}>
              <Link
                href={`/catalogo?categoria=${category.slug}`}
                className="group relative flex h-full min-h-44 flex-col justify-end overflow-hidden rounded-xl border bg-card p-6 shadow-xs transition-shadow hover:shadow-md focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                {category.image ? (
                  <>
                    <Image
                      src={category.image.url}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent" />
                  </>
                ) : null}
                <div className={category.image ? "relative text-white" : "relative"}>
                  <h3 className="text-xl font-semibold">{category.name}</h3>
                  {category.description ? (
                    <p
                      className={
                        category.image
                          ? "mt-1 line-clamp-2 text-sm text-white/85"
                          : "mt-1 line-clamp-2 text-sm text-muted-foreground"
                      }
                    >
                      {category.description}
                    </p>
                  ) : null}
                  <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium">
                    Ver opções
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </SectionShell>
  );
}
