// proxy.ts
/**
 * PORTEIRO DO PAINEL (/admin)
 *
 * Roda antes de qualquer página do /admin:
 * - sem login → vai para /admin/login;
 * - logado, mas fora da tabela "admins" → volta para o login com aviso;
 * - já logado e abrindo /admin/login → vai direto para o painel.
 *
 * O site público não passa por aqui (fica mais rápido).
 * O layout do painel confere tudo de novo no servidor (segunda trava).
 */
import type { NextRequest } from "next/server";

import { redirectWithSession, updateSession } from "@/lib/supabase/proxy";

/** Telas do painel que qualquer pessoa pode abrir. */
const OPEN_ADMIN_PATHS = [
  "/admin/login",
  "/admin/esqueci-senha",
  "/admin/redefinir-senha",
];

function isOpenPath(pathname: string) {
  return OPEN_ADMIN_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );
}

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const { response, supabase, userId } = await updateSession(request);

  if (isOpenPath(pathname)) {
    // Quem já está logado (e é admin) não precisa ver a tela de login.
    if (pathname === "/admin/login" && supabase && userId) {
      const { data: isAdmin } = await supabase.rpc("is_admin");
      if (isAdmin === true) {
        return redirectWithSession(new URL("/admin", request.url), response);
      }
    }
    return response;
  }

  const loginUrl = new URL("/admin/login", request.url);

  if (!supabase || !userId) {
    if (pathname !== "/admin") {
      loginUrl.searchParams.set("voltar", `${pathname}${search}`);
    }
    return redirectWithSession(loginUrl, response);
  }

  const { data: isAdmin, error } = await supabase.rpc("is_admin");
  if (error || isAdmin !== true) {
    loginUrl.searchParams.set("erro", "sem-acesso");
    return redirectWithSession(loginUrl, response);
  }

  return response;
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
