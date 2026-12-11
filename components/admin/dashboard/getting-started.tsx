// components/admin/dashboard/getting-started.tsx
/** "Primeiros passos": o que ainda falta configurar. Some quando tudo estiver pronto. */
import { ArrowRight, Circle, CircleCheck } from "lucide-react";
import Link from "next/link";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export type ChecklistItem = { label: string; href: string; done: boolean };

export function GettingStarted({ items }: { items: ChecklistItem[] }) {
  const pending = items.filter((item) => !item.done).length;
  if (pending === 0) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Primeiros passos</CardTitle>
        <CardDescription>
          Faltam {pending} {pending === 1 ? "item" : "itens"} para o seu site ficar completo.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="flex flex-col gap-1">
          {items.map((item) => (
            <li key={item.label}>
              <Link
                href={item.href}
                className="flex items-center gap-3 rounded-md px-2 py-2 text-sm hover:bg-muted"
              >
                {item.done ? (
                  <CircleCheck className="size-5 shrink-0 text-success" aria-hidden="true" />
                ) : (
                  <Circle className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
                )}
                <span className={item.done ? "text-muted-foreground line-through" : "font-medium"}>{item.label}</span>
                <span className="sr-only">{item.done ? "(feito)" : "(pendente)"}</span>
                {!item.done ? <ArrowRight className="ml-auto size-4 text-muted-foreground" aria-hidden="true" /> : null}
              </Link>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
