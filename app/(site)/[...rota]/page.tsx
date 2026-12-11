// app/(site)/[...rota]/page.tsx
/**
 * Qualquer endereço que não existe cai aqui e mostra a página 404
 * do site (com o tema, cabeçalho e rodapé).
 */
import { notFound } from "next/navigation";

export default function UnknownPage() {
  notFound();
}
