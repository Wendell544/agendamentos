// components/sections/section-button.tsx
/** Botão editável das seções ({ label, href }). Some se estiver vazio. */
import { SmartLink } from "@/components/site/smart-link";
import { Button } from "@/components/ui/button";
import { getSettings } from "@/lib/data/site";
import { resolveHref } from "@/lib/links";
import type { LinkValue } from "@/lib/sections/types";
import { cn } from "@/lib/utils";

type SectionButtonProps = {
  link: LinkValue;
  variant?: "theme" | "outline" | "ghost-light" | "outline-light";
  size?: "default" | "lg" | "xl";
  className?: string;
};

const VARIANT_CLASSES: Record<NonNullable<SectionButtonProps["variant"]>, string> = {
  theme: "",
  outline: "border-foreground/25 bg-transparent text-foreground hover:bg-foreground/5 hover:text-foreground dark:bg-transparent",
  "outline-light":
    "border-white/70 bg-transparent text-white hover:bg-white hover:text-neutral-900 dark:bg-transparent",
  "ghost-light": "text-white hover:bg-white/15 hover:text-white",
};

export async function SectionButton({
  link,
  variant = "theme",
  size = "lg",
  className,
}: SectionButtonProps) {
  const label = link.label.trim();
  if (!label) return null;

  const settings = await getSettings();
  const href = resolveHref(link.href, settings);
  if (!href) return null;

  return (
    <Button
      asChild
      size={size}
      variant={variant === "theme" ? "theme" : variant === "ghost-light" ? "ghost" : "outline"}
      className={cn(VARIANT_CLASSES[variant], className)}
    >
      <SmartLink href={href}>{label}</SmartLink>
    </Button>
  );
}
