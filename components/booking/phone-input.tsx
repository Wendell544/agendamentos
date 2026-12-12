// components/booking/phone-input.tsx
"use client";

/**
 * Campo de telefone que formata enquanto digita: (11) 99999-9999.
 * Aceita o número digitado ou colado com +55 ou com o 0 da operadora
 * (+55 11 99999-9999, 011 99999-9999): fica só o DDD + número.
 */
import type { ComponentProps } from "react";

import { Input } from "@/components/ui/input";
import { nationalPhoneDigits } from "@/lib/whatsapp";

export function maskPhone(value: string): string {
  const digits = nationalPhoneDigits(value);
  if (digits.length <= 2) return digits.length ? `(${digits}` : "";
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

type PhoneInputProps = Omit<ComponentProps<typeof Input>, "onChange" | "value"> & {
  value: string;
  onChange: (value: string) => void;
};

export function PhoneInput({ value, onChange, ...props }: PhoneInputProps) {
  return (
    <Input
      type="tel"
      inputMode="tel"
      autoComplete="tel-national"
      placeholder="(11) 99999-9999"
      value={maskPhone(value)}
      onChange={(event) => onChange(maskPhone(event.target.value))}
      {...props}
    />
  );
}
