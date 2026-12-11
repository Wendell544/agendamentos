// app/admin/(painel)/[...rota]/page.tsx
/** Qualquer endereço do painel que não existe mostra a tela "não encontrada". */
import { notFound } from "next/navigation";

export default function UnknownPanelPage() {
  notFound();
}
