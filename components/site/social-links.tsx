// components/site/social-links.tsx
/** Ícones das redes sociais preenchidas em Configurações. */
import { SOCIAL_ICONS } from "@/components/icons/social";
import { SOCIAL_NETWORKS, type SocialLinks as SocialLinksData } from "@/lib/settings";
import { cn } from "@/lib/utils";

type SocialLinksProps = {
  social: SocialLinksData;
  className?: string;
  linkClassName?: string;
};

export function hasSocialLinks(social: SocialLinksData): boolean {
  return SOCIAL_NETWORKS.some((network) => social[network.key]?.trim());
}

export function SocialLinks({ social, className, linkClassName }: SocialLinksProps) {
  const networks = SOCIAL_NETWORKS.filter((network) => social[network.key]?.trim());
  if (networks.length === 0) return null;

  return (
    <ul className={cn("flex flex-wrap items-center gap-2", className)}>
      {networks.map((network) => {
        const Icon = SOCIAL_ICONS[network.key];
        return (
          <li key={network.key}>
            <a
              href={social[network.key]}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={network.label}
              title={network.label}
              className={cn(
                "flex size-10 items-center justify-center rounded-full border border-current/20 transition-colors hover:bg-current/10",
                linkClassName,
              )}
            >
              <Icon className="size-[18px]" />
            </a>
          </li>
        );
      })}
    </ul>
  );
}
