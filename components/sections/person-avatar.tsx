// components/sections/person-avatar.tsx
/** Foto redonda de uma pessoa ou, sem foto, as iniciais do nome. */
import Image from "next/image";

import type { MediaItem } from "@/lib/media";
import { cn } from "@/lib/utils";

export function initials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

type PersonAvatarProps = {
  name: string;
  photo: MediaItem | null;
  className?: string;
  sizes?: string;
};

export function PersonAvatar({ name, photo, className, sizes = "48px" }: PersonAvatarProps) {
  return (
    <div
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-secondary font-semibold text-secondary-foreground",
        className,
      )}
    >
      {photo ? (
        <Image src={photo.url} alt={photo.alt || name} fill sizes={sizes} className="object-cover" />
      ) : (
        <span aria-hidden="true">{initials(name)}</span>
      )}
    </div>
  );
}
