// components/admin/customers/customers-filters.tsx
"use client";

/** Busca e ordenação da lista de clientes (ficam no endereço da página). */
import { Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type CustomersFiltersProps = {
  busca: string;
  ordem: string;
  sorts: { value: string; label: string }[];
};

function customersHref(busca: string, ordem: string): string {
  const params = new URLSearchParams();
  if (busca.trim()) params.set("busca", busca.trim());
  if (ordem !== "nome") params.set("ordem", ordem);
  const query = params.toString();
  return query ? `/admin/clientes?${query}` : "/admin/clientes";
}

export function CustomersFilters({ busca, ordem, sorts }: CustomersFiltersProps) {
  const router = useRouter();
  const [text, setText] = useState(busca);

  return (
    <form
      role="search"
      className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center"
      onSubmit={(event) => {
        event.preventDefault();
        router.push(customersHref(text, ordem));
      }}
    >
      <InputGroup className="sm:max-w-sm">
        <InputGroupAddon>
          <Search aria-hidden="true" />
        </InputGroupAddon>
        <InputGroupInput
          type="search"
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Buscar por nome, WhatsApp ou e-mail"
          aria-label="Buscar cliente"
          maxLength={60}
        />
        {text ? (
          <InputGroupAddon align="inline-end">
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              aria-label="Limpar busca"
              onClick={() => {
                setText("");
                router.push(customersHref("", ordem));
              }}
            >
              <X />
            </Button>
          </InputGroupAddon>
        ) : null}
      </InputGroup>
      <Button type="submit" variant="secondary">
        Buscar
      </Button>
      <Select value={ordem} onValueChange={(value) => router.push(customersHref(busca, value))}>
        <SelectTrigger aria-label="Ordenar por" className="w-full sm:ml-auto sm:w-auto sm:min-w-52">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {sorts.map((sort) => (
            <SelectItem key={sort.value} value={sort.value}>
              {sort.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </form>
  );
}
