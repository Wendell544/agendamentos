// lib/booking/errors.ts
/** Avisos de erro mostrados ao cliente no agendamento online. */

type RpcError = { code?: string; message?: string } | null | undefined;

/**
 * As mensagens criadas no banco (supabase/schema.sql) já vêm em português e
 * são mostradas como estão. Falhas técnicas (a internet caiu, o servidor não
 * respondeu) viram um aviso simples, sem termos técnicos em inglês.
 */
export function customerErrorMessage(error: RpcError, fallback: string): string {
  if (error?.code === "P0001" && error.message) return error.message;
  return fallback;
}

/**
 * O horário escolhido foi ocupado por outra pessoa, antes ou no mesmo
 * instante (as duas frases vêm da função create_appointment do banco).
 */
export function isSlotTakenMessage(message: string): boolean {
  return /não está mais disponível|acabou de ser reservado/i.test(message);
}
