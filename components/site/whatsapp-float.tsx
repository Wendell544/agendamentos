// components/site/whatsapp-float.tsx
/** Botão flutuante do WhatsApp (canto inferior direito). */
import { WhatsappIcon } from "@/components/icons/social";
import { getSettings } from "@/lib/data/site";
import { whatsappLink } from "@/lib/whatsapp";

export async function WhatsappFloat() {
  const settings = await getSettings();
  if (!settings.show_whatsapp_button) return null;

  const href = whatsappLink(settings.whatsapp, settings.whatsapp_message);
  if (!href) return null;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Fale conosco pelo WhatsApp"
      title="Fale conosco pelo WhatsApp"
      className="fixed right-4 bottom-4 z-30 flex size-14 items-center justify-center rounded-full bg-[#25d366] text-white shadow-lg ring-1 ring-black/5 transition-transform hover:scale-105 focus-visible:ring-4 focus-visible:ring-[#25d366]/40 focus-visible:outline-none sm:right-6 sm:bottom-6 print:hidden"
    >
      <WhatsappIcon className="size-7" />
    </a>
  );
}
