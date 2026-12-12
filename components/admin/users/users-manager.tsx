// components/admin/users/users-manager.tsx
"use client";

/** Lista de quem entra no painel: papel, senha e remoção de acesso. */
import { zodResolver } from "@hookform/resolvers/zod";
import { KeyRound, Mail, MoreHorizontal, Save, Trash2, UserPlus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";

import {
  changeAdminRole,
  removeAdmin,
  sendPasswordLink,
  setAdminPassword,
} from "@/app/admin/(painel)/usuarios/actions";
import { PasswordInput } from "@/components/admin/password-input";
import { useAction } from "@/components/admin/use-action";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import type { AdminRole } from "@/lib/admin/session-types";
import { setPasswordSchema, type SetPasswordValues } from "@/lib/validations/users";

import { AddUserDialog } from "./add-user-dialog";
import { ROLE_INFO } from "./roles";

export type AdminUserRow = {
  id: string;
  email: string;
  role: AdminRole;
  isSelf: boolean;
  /** Ex.: "Último acesso em 10/12/2026 às 14:30" (só com a chave secreta configurada). */
  status: string | null;
  pendingInvite: boolean;
};

type UsersManagerProps = {
  initialRows: AdminUserRow[];
  /** A chave secreta está configurada (criar, convidar, trocar senha e apagar contas). */
  canManageAccounts: boolean;
};

export function UsersManager({ initialRows, canManageAccounts }: UsersManagerProps) {
  const router = useRouter();
  const [rows, setRows] = useState(initialRows);
  const [synced, setSynced] = useState(initialRows);
  if (synced !== initialRows) {
    setSynced(initialRows);
    setRows(initialRows);
  }

  const [adding, setAdding] = useState(false);
  const [passwordFor, setPasswordFor] = useState<AdminUserRow | null>(null);
  const [removing, setRemoving] = useState<AdminUserRow | null>(null);

  const refresh = () => router.refresh();
  const role = useAction(changeAdminRole, { onSuccess: refresh });
  const link = useAction(sendPasswordLink);

  async function handleRole(row: AdminUserRow, next: AdminRole) {
    const previous = rows;
    setRows((current) => current.map((item) => (item.id === row.id ? { ...item, role: next } : item)));
    const result = await role.run(row.id, next);
    if (!result.ok) setRows(previous);
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {rows.length} {rows.length === 1 ? "pessoa tem" : "pessoas têm"} acesso ao painel.
        </p>
        <Button onClick={() => setAdding(true)} disabled={!canManageAccounts}>
          <UserPlus />
          Adicionar pessoa
        </Button>
      </div>

      <ul className="flex flex-col divide-y rounded-xl border bg-card">
        {rows.map((row) => (
          <li key={row.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
            <span
              className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 font-semibold text-primary uppercase"
              aria-hidden="true"
            >
              {row.email.charAt(0) || "?"}
            </span>
            <div className="min-w-0 flex-1">
              <p className="flex flex-wrap items-center gap-2 font-medium">
                <span className="truncate">{row.email || "E-mail não informado"}</span>
                {row.isSelf ? <Badge variant="secondary">Você</Badge> : null}
                {row.pendingInvite ? <Badge variant="outline">Convite pendente</Badge> : null}
              </p>
              {row.status ? <p className="text-sm text-muted-foreground">{row.status}</p> : null}
            </div>
            <div className="flex items-center gap-2">
              <Select
                value={row.role}
                onValueChange={(value) => handleRole(row, value as AdminRole)}
                disabled={row.isSelf || role.pending}
              >
                <SelectTrigger className="w-32" aria-label={`Papel de ${row.email}`}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="owner">{ROLE_INFO.owner.label}</SelectItem>
                  <SelectItem value="editor">{ROLE_INFO.editor.label}</SelectItem>
                </SelectContent>
              </Select>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" aria-label={`Mais opções para ${row.email}`}>
                    <MoreHorizontal />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem disabled={link.pending} onSelect={() => void link.run(row.id)}>
                    <Mail />
                    Enviar link para criar nova senha
                  </DropdownMenuItem>
                  {canManageAccounts && !row.isSelf ? (
                    <DropdownMenuItem onSelect={() => setPasswordFor(row)}>
                      <KeyRound />
                      Definir nova senha
                    </DropdownMenuItem>
                  ) : null}
                  {!row.isSelf ? (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem variant="destructive" onSelect={() => setRemoving(row)}>
                        <Trash2 />
                        Remover acesso
                      </DropdownMenuItem>
                    </>
                  ) : null}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </li>
        ))}
      </ul>

      <div className="grid gap-3 sm:grid-cols-2">
        {(["owner", "editor"] as const).map((key) => (
          <div key={key} className="rounded-xl border p-4">
            <p className="font-medium">{ROLE_INFO[key].label}</p>
            <p className="text-sm text-muted-foreground">{ROLE_INFO[key].help}</p>
          </div>
        ))}
      </div>

      <AddUserDialog
        open={adding}
        onOpenChange={setAdding}
        onDone={() => {
          setAdding(false);
          refresh();
        }}
      />

      <SetPasswordDialog row={passwordFor} onClose={() => setPasswordFor(null)} />

      <RemoveDialog
        row={removing}
        canDeleteAccount={canManageAccounts}
        onClose={() => setRemoving(null)}
        onDone={() => {
          setRemoving(null);
          refresh();
        }}
      />
    </div>
  );
}

function SetPasswordDialog({ row, onClose }: { row: AdminUserRow | null; onClose: () => void }) {
  return (
    <Dialog open={row !== null} onOpenChange={(open) => (open ? null : onClose())}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Definir nova senha</DialogTitle>
          <DialogDescription>{row?.email}. A senha antiga deixa de funcionar.</DialogDescription>
        </DialogHeader>
        {row ? <SetPasswordForm adminId={row.id} onDone={onClose} onCancel={onClose} /> : null}
      </DialogContent>
    </Dialog>
  );
}

function SetPasswordForm({ adminId, onDone, onCancel }: { adminId: string; onDone: () => void; onCancel: () => void }) {
  const form = useForm<SetPasswordValues>({
    resolver: zodResolver(setPasswordSchema),
    defaultValues: { adminId, password: "" },
  });
  const { pending, run } = useAction(setAdminPassword, { form, onSuccess: onDone });

  return (
    <form noValidate onSubmit={form.handleSubmit((values) => run(values))} className="flex flex-col gap-6">
      <Controller
        control={form.control}
        name="password"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid || undefined}>
            <FieldLabel htmlFor="definir-senha">Nova senha</FieldLabel>
            <PasswordInput
              id="definir-senha"
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              autoComplete="new-password"
              maxLength={72}
              aria-invalid={fieldState.invalid || undefined}
            />
            <FieldDescription>Pelo menos 8 caracteres. Passe a senha para a pessoa por um meio seguro.</FieldDescription>
            <FieldError errors={[fieldState.error]} />
          </Field>
        )}
      />
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel} disabled={pending}>
          Cancelar
        </Button>
        <Button type="submit" disabled={pending}>
          {pending ? <Spinner /> : <Save />}
          Salvar senha
        </Button>
      </DialogFooter>
    </form>
  );
}

function RemoveDialog({
  row,
  canDeleteAccount,
  onClose,
  onDone,
}: {
  row: AdminUserRow | null;
  canDeleteAccount: boolean;
  onClose: () => void;
  onDone: () => void;
}) {
  const [deleteAccount, setDeleteAccount] = useState(false);
  const remove = useAction(removeAdmin, { onSuccess: onDone });

  return (
    <Dialog
      open={row !== null}
      onOpenChange={(open) => {
        if (!open) {
          setDeleteAccount(false);
          onClose();
        }
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Remover o acesso de {row?.email}?</DialogTitle>
          <DialogDescription>A pessoa não vai mais conseguir entrar no painel. Dá para liberar de novo depois.</DialogDescription>
        </DialogHeader>
        {canDeleteAccount ? (
          <label className="flex items-start gap-3 rounded-lg border p-3 text-sm">
            <Checkbox
              checked={deleteAccount}
              onCheckedChange={(value) => setDeleteAccount(value === true)}
              className="mt-0.5"
            />
            <span>
              <span className="block font-medium">Apagar também a conta de login</span>
              <span className="block text-muted-foreground">Remove o e-mail e a senha do Supabase.</span>
            </span>
          </label>
        ) : null}
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={remove.pending}>
            Voltar
          </Button>
          <Button
            variant="destructive"
            disabled={remove.pending || !row}
            onClick={() => row && remove.run(row.id, deleteAccount)}
          >
            {remove.pending ? <Spinner /> : <Trash2 />}
            Remover acesso
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
