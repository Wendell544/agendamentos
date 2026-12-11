// components/admin/shell/admin-shell.tsx
/** Estrutura do painel: menu lateral + conteúdo. */
import { AdminMobileBar } from "./admin-mobile-bar";
import { AdminSidebarContent, type AdminSidebarProps } from "./admin-sidebar-content";

export function AdminShell({ children, ...sidebar }: AdminSidebarProps & { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh">
      <a
        href="#conteudo"
        className="sr-only z-50 rounded-md bg-background px-4 py-2 shadow focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Pular para o conteúdo
      </a>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r bg-background lg:block">
        <AdminSidebarContent {...sidebar} />
      </aside>
      <AdminMobileBar {...sidebar} />
      <div className="lg:pl-64">
        <main id="conteudo" className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
