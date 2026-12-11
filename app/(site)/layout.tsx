import type { Metadata } from "next";
import "../globals.css";

/*
 * LAYOUT PROVISÓRIO (Etapa 1).
 * Na Etapa 3 ele passa a carregar o tema do banco (cores e fontes),
 * o cabeçalho, o rodapé e o botão flutuante de WhatsApp.
 */

export const metadata: Metadata = {
  title: "Site em configuração",
  robots: { index: false, follow: false },
};

export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
