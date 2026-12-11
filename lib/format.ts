// lib/format.ts
/** Formatação de preços, telefones, durações, horários e datas (pt-BR). */
import { formatInTimeZone } from "date-fns-tz";
import { ptBR } from "date-fns/locale";

import { onlyDigits } from "./whatsapp";

const currency = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

/** 120 → "R$ 120,00" */
export function formatPrice(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "";
  return currency.format(value);
}

export type PriceInfo = {
  price: number | null;
  promo_price: number | null;
  price_on_request: boolean;
  price_from: boolean;
};

export type PriceDisplay = {
  /** Texto principal (ex.: "R$ 89,90", "A partir de R$ 50,00", "Sob consulta") */
  current: string;
  /** Preço antigo riscado, quando há promoção */
  original: string | null;
  isPromo: boolean;
};

export function describePrice(item: PriceInfo): PriceDisplay {
  if (item.price_on_request || item.price === null) {
    return { current: "Sob consulta", original: null, isPromo: false };
  }
  const prefix = item.price_from ? "A partir de " : "";
  const hasPromo =
    item.promo_price !== null && item.promo_price < item.price;
  if (hasPromo) {
    return {
      current: `${prefix}${formatPrice(item.promo_price)}`,
      original: formatPrice(item.price),
      isPromo: true,
    };
  }
  return { current: `${prefix}${formatPrice(item.price)}`, original: null, isPromo: false };
}

/** Preço efetivo (promoção, se houver) — usado em ordenação e filtros. */
export function effectivePrice(item: PriceInfo): number | null {
  if (item.price_on_request || item.price === null) return null;
  if (item.promo_price !== null && item.promo_price < item.price) return item.promo_price;
  return item.price;
}

/** 90 → "1h30" · 60 → "1h" · 45 → "45 min" */
export function formatDuration(minutes: number | null | undefined): string {
  if (!minutes || minutes <= 0) return "";
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) return `${rest} min`;
  if (rest === 0) return `${hours}h`;
  return `${hours}h${String(rest).padStart(2, "0")}`;
}

/** "5511999998888" → "(11) 99999-8888" */
export function formatPhone(value: string | null | undefined): string {
  let digits = onlyDigits(value);
  if (digits.length > 11 && digits.startsWith("55")) digits = digits.slice(2);
  if (digits.length === 11) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  }
  if (digits.length === 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return value ?? "";
}

/** Link "tel:" para ligar com um toque. */
export function phoneHref(value: string | null | undefined): string | null {
  const digits = onlyDigits(value);
  if (digits.length < 8) return null;
  return `tel:+${digits.length <= 11 ? `55${digits}` : digits}`;
}

/** "09:00:00" → "09:00" */
export function formatTime(value: string | null | undefined): string {
  return value ? value.slice(0, 5) : "";
}

export const WEEKDAY_NAMES = [
  "Domingo",
  "Segunda-feira",
  "Terça-feira",
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
  "Sábado",
];

export const WEEKDAY_SHORT = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

/** Formata uma data/hora no fuso horário da empresa. */
export function formatInZone(
  date: Date | string,
  timezone: string,
  pattern: string,
): string {
  return formatInTimeZone(date, timezone, pattern, { locale: ptBR });
}

/** Ex.: "quarta-feira, 15 de janeiro" */
export function formatLongDate(date: Date | string, timezone: string): string {
  return formatInZone(date, timezone, "EEEE, d 'de' MMMM");
}

/** Ex.: "15/01/2027" */
export function formatShortDate(date: Date | string, timezone: string): string {
  return formatInZone(date, timezone, "dd/MM/yyyy");
}

/** Ex.: "14:30" */
export function formatClock(date: Date | string, timezone: string): string {
  return formatInZone(date, timezone, "HH:mm");
}

/** Primeira letra maiúscula. */
export function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}
