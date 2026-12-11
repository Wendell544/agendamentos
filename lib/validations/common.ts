// lib/validations/common.ts
/** Regras reaproveitadas em vários formulários do painel. */
import { z } from "zod";

import { onlyDigits } from "@/lib/whatsapp";

/** Completa endereços digitados sem "https://". */
export function normalizeUrl(value: string): string {
  const text = value.trim();
  if (!text) return "";
  if (/^https?:\/\//i.test(text)) return text;
  return `https://${text.replace(/^\/+/, "")}`;
}

export function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return (url.protocol === "https:" || url.protocol === "http:") && url.hostname.includes(".");
  } catch {
    return false;
  }
}

/** Endereço de site opcional (vazio é permitido). */
export const optionalUrlSchema = z
  .string()
  .max(500, "Endereço muito longo.")
  .transform(normalizeUrl)
  .refine((value) => value === "" || isHttpUrl(value), "Endereço inválido. Ex.: https://seusite.com.br");

/** E-mail opcional. */
export const optionalEmailSchema = z
  .string()
  .trim()
  .max(150, "E-mail muito longo.")
  .refine((value) => value === "" || z.email().safeParse(value).success, "E-mail inválido.");

/** Telefone/WhatsApp opcional, com DDD. */
export const optionalPhoneSchema = z
  .string()
  .trim()
  .max(30, "Número muito longo.")
  .refine((value) => {
    if (value === "") return true;
    const digits = onlyDigits(value);
    return digits.length >= 10 && digits.length <= 13;
  }, "Número inválido. Use DDD + número. Ex.: (11) 99999-9999");

/** Texto simples com limite de tamanho. */
export function text(max: number, label = "Texto") {
  return z.string().trim().max(max, `${label} muito longo (máximo ${max} caracteres).`);
}

/** Texto obrigatório. */
export function requiredText(max: number, message: string) {
  return z.string().trim().min(1, message).max(max, `Use no máximo ${max} caracteres.`);
}

/** Identificador (uuid) opcional, como o de uma foto. */
export const optionalIdSchema = z.uuid().nullable();
