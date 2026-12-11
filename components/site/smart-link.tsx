// components/site/smart-link.tsx
/**
 * Link que decide sozinho como abrir:
 * - páginas do próprio site → navegação rápida do Next.js;
 * - outros sites → nova aba;
 * - e-mail e telefone → link normal.
 */
import Link from "next/link";
import type { ComponentProps } from "react";

import { isExternalHref, opensInNewTab } from "@/lib/links";

type SmartLinkProps = Omit<ComponentProps<"a">, "href"> & {
  href: string;
  /** Força abrir em nova aba (opção do menu no painel). */
  newTab?: boolean;
};

export function SmartLink({ href, newTab, children, ...props }: SmartLinkProps) {
  if (isExternalHref(href) || newTab) {
    const blank = newTab || opensInNewTab(href);
    return (
      <a
        href={href}
        target={blank ? "_blank" : undefined}
        rel={blank ? "noopener noreferrer" : undefined}
        {...props}
      >
        {children}
      </a>
    );
  }

  return (
    <Link href={href} {...props}>
      {children}
    </Link>
  );
}
