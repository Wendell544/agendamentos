// app/admin/(painel)/layout.tsx
/**
 * Layout das telas internas do painel.
 * Confere no servidor se a pessoa está logada e é admin (segunda trava,
 * além do proxy.ts) e monta o menu conforme o papel (dono ou editor).
 */
import { AdminShell } from "@/components/admin/shell/admin-shell";
import { getAdminSettings } from "@/lib/admin/data";
import { requireAdminPage } from "@/lib/admin/session";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const session = await requireAdminPage();
  const settings = await getAdminSettings();

  return (
    <AdminShell
      role={session.role}
      email={session.email}
      businessName={settings.business_name}
      businessType={settings.business_type}
    >
      {children}
    </AdminShell>
  );
}
