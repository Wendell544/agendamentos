// lib/whatsapp.ts
/** Links do WhatsApp (wa.me) com mensagem pronta. */

/** Deixa só os números. */
export function onlyDigits(value: string | null | undefined): string {
  return (value ?? "").replace(/\D/g, "");
}

/**
 * Número no formato internacional usado pelo WhatsApp.
 * Números brasileiros sem o 55 (10 ou 11 dígitos) ganham o 55.
 */
export function toWhatsappNumber(phone: string | null | undefined): string {
  const digits = onlyDigits(phone);
  if (digits.length === 10 || digits.length === 11) return `55${digits}`;
  return digits;
}

/** Link wa.me (ou null se não houver número). */
export function whatsappLink(
  phone: string | null | undefined,
  message?: string | null,
): string | null {
  const number = toWhatsappNumber(phone);
  if (number.length < 10) return null;
  const text = message?.trim();
  return text
    ? `https://wa.me/${number}?text=${encodeURIComponent(text)}`
    : `https://wa.me/${number}`;
}

/**
 * Troca {chave} pelos valores. Ex.:
 * fillTemplate("Olá {nome}", { nome: "Ana" }) → "Olá Ana"
 */
export function fillTemplate(
  template: string,
  values: Record<string, string | number | null | undefined>,
): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => {
    const value = values[key];
    return value === null || value === undefined ? "" : String(value);
  });
}
