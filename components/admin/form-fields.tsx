// components/admin/form-fields.tsx
"use client";

/**
 * Campos prontos para os formulários do painel (react-hook-form).
 * Cada campo já vem com rótulo, ajuda e mensagem de erro.
 */
import { useId } from "react";
import { Controller, type Control, type FieldPath, type FieldValues } from "react-hook-form";

import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

type BaseFieldProps<T extends FieldValues> = {
  control: Control<T>;
  name: FieldPath<T>;
  label: React.ReactNode;
  description?: React.ReactNode;
  optional?: boolean;
  disabled?: boolean;
  className?: string;
};

function LabelText({ label, optional }: { label: React.ReactNode; optional?: boolean }) {
  return (
    <>
      {label}
      {optional ? <span className="font-normal text-muted-foreground">(opcional)</span> : null}
    </>
  );
}

function CharCount({ value, max }: { value: unknown; max?: number }) {
  if (!max) return null;
  const length = typeof value === "string" ? value.length : 0;
  return (
    <span
      className={cn(
        "ml-auto text-xs tabular-nums text-muted-foreground",
        length > max && "text-destructive",
      )}
    >
      {length}/{max}
    </span>
  );
}

/* --------------------------------- Texto --------------------------------- */

type TextFieldProps<T extends FieldValues> = BaseFieldProps<T> &
  Omit<React.ComponentProps<"input">, "name" | "value" | "defaultValue" | "onChange" | "onBlur" | "disabled"> & {
    showCount?: boolean;
  };

export function TextField<T extends FieldValues>({
  control,
  name,
  label,
  description,
  optional,
  disabled,
  className,
  showCount,
  maxLength,
  ...inputProps
}: TextFieldProps<T>) {
  const id = useId();
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid} className={className}>
          <div className="flex items-end gap-2">
            <FieldLabel htmlFor={id}>
              <LabelText label={label} optional={optional} />
            </FieldLabel>
            {showCount ? <CharCount value={field.value} max={maxLength} /> : null}
          </div>
          <Input
            {...inputProps}
            id={id}
            name={field.name}
            ref={field.ref}
            value={field.value ?? ""}
            onChange={field.onChange}
            onBlur={field.onBlur}
            maxLength={maxLength}
            disabled={disabled}
            aria-invalid={fieldState.invalid}
          />
          {description ? <FieldDescription>{description}</FieldDescription> : null}
          <FieldError errors={[fieldState.error]} />
        </Field>
      )}
    />
  );
}

/* ------------------------------ Texto longo ------------------------------ */

type TextareaFieldProps<T extends FieldValues> = BaseFieldProps<T> &
  Omit<React.ComponentProps<"textarea">, "name" | "value" | "defaultValue" | "onChange" | "onBlur" | "disabled"> & {
    showCount?: boolean;
  };

export function TextareaField<T extends FieldValues>({
  control,
  name,
  label,
  description,
  optional,
  disabled,
  className,
  showCount,
  maxLength,
  rows = 3,
  ...textareaProps
}: TextareaFieldProps<T>) {
  const id = useId();
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid} className={className}>
          <div className="flex items-end gap-2">
            <FieldLabel htmlFor={id}>
              <LabelText label={label} optional={optional} />
            </FieldLabel>
            {showCount ? <CharCount value={field.value} max={maxLength} /> : null}
          </div>
          <Textarea
            {...textareaProps}
            id={id}
            name={field.name}
            ref={field.ref}
            rows={rows}
            value={field.value ?? ""}
            onChange={field.onChange}
            onBlur={field.onBlur}
            maxLength={maxLength}
            disabled={disabled}
            aria-invalid={fieldState.invalid}
          />
          {description ? <FieldDescription>{description}</FieldDescription> : null}
          <FieldError errors={[fieldState.error]} />
        </Field>
      )}
    />
  );
}

/* --------------------------------- Número -------------------------------- */

type NumberFieldProps<T extends FieldValues> = BaseFieldProps<T> & {
  min?: number;
  max?: number;
  step?: number;
  placeholder?: string;
  /** Texto ao lado do campo. Ex.: "minutos", "R$" */
  suffix?: string;
  prefix?: string;
  /** Campo vazio vira null (em vez de 0). */
  nullable?: boolean;
};

export function NumberField<T extends FieldValues>({
  control,
  name,
  label,
  description,
  optional,
  disabled,
  className,
  min,
  max,
  step = 1,
  placeholder,
  suffix,
  prefix,
  nullable,
}: NumberFieldProps<T>) {
  const id = useId();
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid} className={className}>
          <FieldLabel htmlFor={id}>
            <LabelText label={label} optional={optional} />
          </FieldLabel>
          <div className="flex items-center gap-2">
            {prefix ? <span className="text-sm text-muted-foreground">{prefix}</span> : null}
            <Input
              id={id}
              name={field.name}
              ref={field.ref}
              type="number"
              inputMode={step < 1 ? "decimal" : "numeric"}
              min={min}
              max={max}
              step={step}
              placeholder={placeholder}
              value={field.value === null || field.value === undefined ? "" : String(field.value)}
              onChange={(event) => {
                const raw = event.target.value;
                if (raw === "") {
                  field.onChange(nullable ? null : "");
                  return;
                }
                const parsed = Number(raw);
                field.onChange(Number.isNaN(parsed) ? raw : parsed);
              }}
              onBlur={field.onBlur}
              disabled={disabled}
              aria-invalid={fieldState.invalid}
              className="max-w-40"
            />
            {suffix ? <span className="text-sm text-muted-foreground">{suffix}</span> : null}
          </div>
          {description ? <FieldDescription>{description}</FieldDescription> : null}
          <FieldError errors={[fieldState.error]} />
        </Field>
      )}
    />
  );
}

/* --------------------------------- Liga/desliga -------------------------- */

export function SwitchField<T extends FieldValues>({
  control,
  name,
  label,
  description,
  disabled,
  className,
}: BaseFieldProps<T>) {
  const id = useId();
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Field
          orientation="horizontal"
          data-invalid={fieldState.invalid}
          className={cn("items-start justify-between gap-4 rounded-lg border p-4", className)}
        >
          <FieldContent>
            <FieldLabel htmlFor={id}>{label}</FieldLabel>
            {description ? <FieldDescription>{description}</FieldDescription> : null}
            <FieldError errors={[fieldState.error]} />
          </FieldContent>
          <Switch
            id={id}
            name={field.name}
            ref={field.ref}
            checked={Boolean(field.value)}
            onCheckedChange={field.onChange}
            onBlur={field.onBlur}
            disabled={disabled}
            aria-invalid={fieldState.invalid}
          />
        </Field>
      )}
    />
  );
}

/* --------------------------------- Lista de opções ------------------------ */

export type SelectOption = { value: string; label: string };

type SelectFieldProps<T extends FieldValues> = BaseFieldProps<T> & {
  options: SelectOption[];
  placeholder?: string;
  /** Converte o valor salvo (ex.: número) para texto e de volta. */
  numeric?: boolean;
};

export function SelectField<T extends FieldValues>({
  control,
  name,
  label,
  description,
  optional,
  disabled,
  className,
  options,
  placeholder = "Escolha...",
  numeric,
}: SelectFieldProps<T>) {
  const id = useId();
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid} className={className}>
          <FieldLabel htmlFor={id}>
            <LabelText label={label} optional={optional} />
          </FieldLabel>
          <Select
            name={field.name}
            value={field.value === null || field.value === undefined ? "" : String(field.value)}
            onValueChange={(value) => field.onChange(numeric ? Number(value) : value)}
            disabled={disabled}
          >
            <SelectTrigger id={id} ref={field.ref} onBlur={field.onBlur} aria-invalid={fieldState.invalid} className="w-full">
              <SelectValue placeholder={placeholder} />
            </SelectTrigger>
            <SelectContent>
              {options.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {description ? <FieldDescription>{description}</FieldDescription> : null}
          <FieldError errors={[fieldState.error]} />
        </Field>
      )}
    />
  );
}
