// components/admin/form-section.tsx
/** Bloco de um formulário do painel: título, explicação e campos. */
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FieldGroup } from "@/components/ui/field";
import { cn } from "@/lib/utils";

type FormSectionProps = {
  title: string;
  description?: React.ReactNode;
  icon?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  /** Conteúdo livre (sem o espaçamento padrão entre campos). */
  plain?: boolean;
};

export function FormSection({ title, description, icon, children, className, plain }: FormSectionProps) {
  return (
    <Card className={cn("gap-5", className)}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          {icon ? <span className="text-muted-foreground [&_svg]:size-4">{icon}</span> : null}
          {title}
        </CardTitle>
        {description ? <CardDescription>{description}</CardDescription> : null}
      </CardHeader>
      <CardContent>{plain ? children : <FieldGroup>{children}</FieldGroup>}</CardContent>
    </Card>
  );
}
