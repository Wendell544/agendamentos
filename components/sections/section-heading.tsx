// components/sections/section-heading.tsx
/** Título padrão das seções: texto pequeno acima, título e subtítulo. */
import { cn } from "@/lib/utils";

type SectionHeadingProps = {
  id?: string;
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  align?: "left" | "center";
  className?: string;
};

export function SectionHeading({
  id,
  eyebrow,
  title,
  subtitle,
  align = "center",
  className,
}: SectionHeadingProps) {
  if (!eyebrow && !title && !subtitle) return null;

  return (
    <div
      className={cn(
        "mb-10 flex max-w-2xl flex-col gap-3 sm:mb-12",
        align === "center" ? "mx-auto items-center text-center" : "items-start text-left",
        className,
      )}
    >
      {eyebrow ? (
        <p className="text-sm font-semibold tracking-[0.18em] text-primary uppercase">{eyebrow}</p>
      ) : null}
      {title ? (
        <h2 id={id} className="text-3xl leading-tight font-semibold tracking-tight sm:text-4xl">
          {title}
        </h2>
      ) : null}
      {subtitle ? (
        <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">{subtitle}</p>
      ) : null}
    </div>
  );
}

/** Quebra um texto em parágrafos (linha em branco = novo parágrafo). */
export function Paragraphs({ text, className }: { text: string; className?: string }) {
  const paragraphs = text
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
  return (
    <div className={cn("flex flex-col gap-4", className)}>
      {paragraphs.map((paragraph, index) => (
        <p key={index} className="whitespace-pre-line">
          {paragraph}
        </p>
      ))}
    </div>
  );
}
