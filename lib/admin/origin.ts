// lib/admin/origin.ts
/** Endereço do site que a pessoa está usando (para os links enviados por e-mail). */
import "server-only";

import { headers } from "next/headers";

import { getSiteUrl } from "@/lib/env";

export async function currentOrigin(): Promise<string> {
  const origin = (await headers()).get("origin");
  if (origin) {
    try {
      const url = new URL(origin);
      if (url.protocol === "https:" || url.protocol === "http:") return url.origin;
    } catch {
      // usa o endereço configurado
    }
  }
  return getSiteUrl();
}
