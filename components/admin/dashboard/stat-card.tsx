// components/admin/dashboard/stat-card.tsx
/** Número de destaque do painel (ex.: agendamentos de hoje). */
import Link from "next/link";

import { Card } from "@/components/ui/card";

type StatCardProps = {
  label: string;
  value: number | string;
  hint?: string;
  icon: React.ReactNode;
  href?: string;
};

export function StatCard({ label, value, hint, icon, href }: StatCardProps) {
  const card = (
    <Card className="h-full gap-3 px-5 py-5 transition-shadow">
      <div className="flex items-center justify-between gap-3 text-sm text-muted-foreground">
        <span>{label}</span>
        <span className="[&_svg]:size-4" aria-hidden="true">
          {icon}
        </span>
      </div>
      <p className="text-3xl font-semibold tabular-nums">{value}</p>
      {hint ? <p className="-mt-1 text-xs text-muted-foreground">{hint}</p> : null}
    </Card>
  );

  if (!href) return card;
  return (
    <Link
      href={href}
      className="rounded-xl outline-none hover:[&>[data-slot=card]]:shadow-md focus-visible:ring-[3px] focus-visible:ring-ring/50"
    >
      {card}
    </Link>
  );
}
