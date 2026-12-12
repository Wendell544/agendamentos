// components/admin/href-input.tsx
"use client";

/**
 * Campo "Destino do link" com atalhos: páginas do site, seções da página
 * inicial e WhatsApp. Também aceita qualquer endereço digitado.
 */
import { ChevronDown, FileText, Hash, MessageCircle } from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { WHATSAPP_HREF, type LinkTarget } from "@/lib/links";

type HrefInputProps = {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  targets: LinkTarget[];
  invalid?: boolean;
  disabled?: boolean;
  placeholder?: string;
  describedBy?: string;
};

export function HrefInput({
  id,
  value,
  onChange,
  onBlur,
  targets,
  invalid,
  disabled,
  placeholder = "/catalogo, /#contato, https://...",
  describedBy,
}: HrefInputProps) {
  const pages = targets.filter((target) => target.group === "page" && target.href !== WHATSAPP_HREF);
  const sections = targets.filter((target) => target.group === "section");
  const hasWhatsapp = targets.some((target) => target.href === WHATSAPP_HREF);

  return (
    <InputGroup data-disabled={disabled ? "true" : undefined}>
      <InputGroupInput
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onBlur={onBlur}
        placeholder={placeholder}
        disabled={disabled}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        spellCheck={false}
        autoCapitalize="none"
        autoCorrect="off"
      />
      <InputGroupAddon align="inline-end">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <InputGroupButton size="xs" disabled={disabled} aria-label="Escolher um destino pronto">
              Escolher
              <ChevronDown />
            </InputGroupButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="max-h-80 w-64 overflow-y-auto">
            {hasWhatsapp ? (
              <>
                <DropdownMenuItem onSelect={() => onChange(WHATSAPP_HREF)}>
                  <MessageCircle />
                  WhatsApp da empresa
                </DropdownMenuItem>
                <DropdownMenuSeparator />
              </>
            ) : null}
            {pages.length > 0 ? (
              <DropdownMenuGroup>
                <DropdownMenuLabel>Páginas</DropdownMenuLabel>
                {pages.map((target) => (
                  <DropdownMenuItem key={target.href} onSelect={() => onChange(target.href)}>
                    <FileText />
                    <span className="truncate">{target.label}</span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuGroup>
            ) : null}
            {sections.length > 0 ? (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  <DropdownMenuLabel>Seções da página inicial</DropdownMenuLabel>
                  {sections.map((target) => (
                    <DropdownMenuItem key={target.href} onSelect={() => onChange(target.href)}>
                      <Hash />
                      <span className="truncate">{target.label}</span>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuGroup>
              </>
            ) : null}
          </DropdownMenuContent>
        </DropdownMenu>
      </InputGroupAddon>
    </InputGroup>
  );
}
