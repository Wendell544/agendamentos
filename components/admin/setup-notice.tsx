// components/admin/setup-notice.tsx
/** Aviso mostrado quando o .env.local (ou a Vercel) ainda não tem os dados do Supabase. */
import { TriangleAlert } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export function SetupNotice() {
  return (
    <Alert>
      <TriangleAlert />
      <AlertTitle>Falta configurar o Supabase</AlertTitle>
      <AlertDescription>
        <p>
          Preencha as variáveis <code>NEXT_PUBLIC_SUPABASE_URL</code> e{" "}
          <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> no arquivo <code>.env.local</code> (no seu
          computador) ou em <strong>Settings → Environment Variables</strong> (na Vercel). O passo a
          passo completo está no README.
        </p>
      </AlertDescription>
    </Alert>
  );
}
