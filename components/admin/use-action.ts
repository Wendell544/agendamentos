// components/admin/use-action.ts
"use client";

/**
 * Executa uma Server Action do painel e mostra o aviso (toast) de
 * sucesso ou erro. Se o servidor apontar erros em campos, eles aparecem
 * no formulário.
 */
import { useCallback, useTransition } from "react";
import type { FieldValues, Path, UseFormReturn } from "react-hook-form";
import { toast } from "sonner";

import type { ActionResult } from "@/lib/admin/action";

type Options<TData, TForm extends FieldValues> = {
  /** Formulário para receber os erros de cada campo. */
  form?: UseFormReturn<TForm>;
  /** Mensagem de sucesso se a ação não mandar uma. */
  successMessage?: string;
  /** Não mostrar aviso de sucesso. */
  silent?: boolean;
  onSuccess?: (data: TData | undefined) => void;
};

export function useAction<TArgs extends unknown[], TData = undefined, TForm extends FieldValues = FieldValues>(
  action: (...args: TArgs) => Promise<ActionResult<TData>>,
  options: Options<TData, TForm> = {},
) {
  const [pending, startTransition] = useTransition();
  const { form, successMessage, silent, onSuccess } = options;

  const run = useCallback(
    (...args: TArgs) =>
      new Promise<ActionResult<TData>>((resolve) => {
        startTransition(async () => {
          let result: ActionResult<TData>;
          try {
            result = await action(...args);
          } catch {
            result = {
              ok: false,
              error: "Não foi possível falar com o servidor. Verifique a internet e tente de novo.",
            };
          }

          if (result.ok) {
            const message = result.message ?? successMessage;
            if (!silent && message) toast.success(message);
            onSuccess?.(result.data);
          } else {
            toast.error(result.error);
            if (form && result.fieldErrors) {
              for (const [field, message] of Object.entries(result.fieldErrors)) {
                form.setError(field as Path<TForm>, { type: "server", message });
              }
            }
          }
          resolve(result);
        });
      }),
    [action, form, successMessage, silent, onSuccess],
  );

  return { pending, run };
}
