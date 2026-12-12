// lib/whatsapp.ts
/** Links do WhatsApp (wa.me) com mensagem pronta. */

/** Deixa só os números. */
export function onlyDigits(value: string | null | undefined): string {
  return (value ?? "").replace(/\D/g, "");
}

/**
 * Só os números do telefone, sem os zeros do começo: o 0 da operadora
 * (011 99999-9999) ou o 00 de ligação internacional. Nenhum DDD começa com 0.
 */
export function phoneDigits(value: string | null | undefined): string {
  return onlyDigits(value).replace(/^0+/, "");
}

/**
 * DDD + número (até 11 números), mesmo que a pessoa escreva ou cole o número
 * com o código do Brasil: +55 (11) 99999-9999 → 11999999999.
 */
export function nationalPhoneDigits(value: string | null | undefined): string {
  const digits = phoneDigits(value);
  return (digits.length > 11 && digits.startsWith("55") ? digits.slice(2) : digits).slice(0, 11);
}

/**
 * Número no formato internacional usado pelo WhatsApp.
 * Números brasileiros sem o 55 (10 ou 11 dígitos) ganham o 55.
 */
export function toWhatsappNumber(phone: string | null | undefined): string {
  const digits = phoneDigits(phone);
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
