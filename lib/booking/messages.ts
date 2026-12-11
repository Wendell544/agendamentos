// lib/booking/messages.ts
/** Link do WhatsApp para o painel chamar um cliente sobre um agendamento. */
import { formatClock, formatInZone } from "@/lib/format";
import { fillTemplate, whatsappLink } from "@/lib/whatsapp";

type ContactInput = {
  template: string;
  customerName: string;
  customerPhone: string;
  itemName: string;
  startsAt: string;
  timezone: string;
};

export function customerContactLink({
  template,
  customerName,
  customerPhone,
  itemName,
  startsAt,
  timezone,
}: ContactInput): string | null {
  const firstName = customerName.trim().split(/\s+/)[0] ?? "";
  const message = fillTemplate(template, {
    nome: firstName,
    servico: itemName,
    data: formatInZone(startsAt, timezone, "dd/MM"),
    hora: formatClock(startsAt, timezone),
  });
  return whatsappLink(customerPhone, message);
}
