// lib/timezones.ts
/** Fusos horários mais usados (o padrão é o horário de Brasília). */
export const TIMEZONE_OPTIONS = [
  { value: "America/Sao_Paulo", label: "Horário de Brasília — SP, RJ, MG, ES, Sul, GO e DF (UTC−3)" },
  { value: "America/Bahia", label: "Bahia (UTC−3)" },
  { value: "America/Fortaleza", label: "CE, MA, PI, RN e PB (UTC−3)" },
  { value: "America/Recife", label: "Pernambuco (UTC−3)" },
  { value: "America/Maceio", label: "Alagoas e Sergipe (UTC−3)" },
  { value: "America/Belem", label: "Pará (leste) e Amapá (UTC−3)" },
  { value: "America/Santarem", label: "Pará (oeste) (UTC−3)" },
  { value: "America/Araguaina", label: "Tocantins (UTC−3)" },
  { value: "America/Cuiaba", label: "Mato Grosso (UTC−4)" },
  { value: "America/Campo_Grande", label: "Mato Grosso do Sul (UTC−4)" },
  { value: "America/Manaus", label: "Amazonas (UTC−4)" },
  { value: "America/Boa_Vista", label: "Roraima (UTC−4)" },
  { value: "America/Porto_Velho", label: "Rondônia (UTC−4)" },
  { value: "America/Rio_Branco", label: "Acre (UTC−5)" },
  { value: "America/Noronha", label: "Fernando de Noronha (UTC−2)" },
  { value: "Europe/Lisbon", label: "Portugal — Lisboa" },
  { value: "America/New_York", label: "Estados Unidos — Nova York" },
  { value: "America/Los_Angeles", label: "Estados Unidos — Los Angeles" },
] as const;

/** Lista de opções incluindo o fuso atual, caso ele não esteja na lista. */
export function timezoneOptions(current: string): { value: string; label: string }[] {
  const options: { value: string; label: string }[] = TIMEZONE_OPTIONS.map((option) => ({ ...option }));
  if (current && !options.some((option) => option.value === current)) {
    options.unshift({ value: current, label: current });
  }
  return options;
}
