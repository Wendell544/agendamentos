import { CircleCheck, CircleDashed } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

/*
 * PÁGINA PROVISÓRIA (Etapa 1).
 * Só confirma que o projeto está funcionando. Na Etapa 4 ela é substituída
 * pela página inicial montada com as seções escolhidas no painel.
 */

const steps = [
  { label: "Next.js, Tailwind e shadcn/ui configurados", done: true },
  {
    label: "Variáveis do Supabase preenchidas",
    done: Boolean(
      process.env.NEXT_PUBLIC_SUPABASE_URL &&
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    ),
  },
  { label: "Banco de dados criado (Etapa 2)", done: false },
];

export default function HomePage() {
  return (
    <main className="site-container flex min-h-dvh items-center justify-center py-10">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <Badge variant="secondary" className="mb-2">
            Etapa 1
          </Badge>
          <CardTitle className="text-2xl">Projeto configurado</CardTitle>
          <CardDescription>
            Esta página é provisória. O site de verdade aparece aqui a partir
            da Etapa 4.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="space-y-3">
            {steps.map((step) => (
              <li key={step.label} className="flex items-center gap-3">
                {step.done ? (
                  <CircleCheck className="size-5 text-success" aria-hidden />
                ) : (
                  <CircleDashed
                    className="size-5 text-muted-foreground"
                    aria-hidden
                  />
                )}
                <span className={step.done ? "" : "text-muted-foreground"}>
                  {step.label}
                </span>
                <span className="sr-only">
                  {step.done ? "(concluído)" : "(pendente)"}
                </span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </main>
  );
}
