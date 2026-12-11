// components/admin/dashboard/shortcuts.tsx
/** Atalhos para as tarefas mais comuns. */
import Link from "next/link";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export type Shortcut = { label: string; href: string; icon: React.ReactNode; external?: boolean };

export function Shortcuts({ items }: { items: Shortcut[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Atalhos</CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="grid grid-cols-2 gap-2">
          {items.map((item) => {
            const className =
              "flex h-full flex-col items-start gap-2 rounded-lg border p-3 text-sm font-medium transition-colors hover:bg-muted [&_svg]:size-5 [&_svg]:text-muted-foreground";
            return (
              <li key={item.href}>
                {item.external ? (
                  <a href={item.href} target="_blank" rel="noopener noreferrer" className={className}>
                    {item.icon}
                    {item.label}
                  </a>
                ) : (
                  <Link href={item.href} className={className}>
                    {item.icon}
                    {item.label}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      </CardContent>
    </Card>
  );
}
