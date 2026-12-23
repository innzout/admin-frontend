"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { Pencil, Plus, Tags, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { EmptyState } from "@/components/common/empty-state";
import { FormField } from "@/components/common/form-field";
import { QueryError } from "@/components/common/query-error";
import { StatusBadge } from "@/components/common/status-badge";
import { useConfirm } from "@/components/common/use-confirm";
import { useCustomRoles, useDeleteCustomRole, useSaveCustomRole } from "@/hooks/use-custom-roles";
import { ROLES, roleLabel } from "@/lib/access";
import { ApiError } from "@/lib/api";
import type { CustomRole, Role } from "@/lib/types";
import { optionalText, requiredText, showApiError } from "@/lib/validation";

/** Same limits as the API and the database. */
const NAME_MAX = 50;
const DESCRIPTION_MAX = 300;
const BUILT_IN_NAMES = new Set(["admin", "hr", "manager", "team lead", "team_lead", "employee", "intern"]);

const schema = z.object({
  name: requiredText("Role name", NAME_MAX).refine((v) => !BUILT_IN_NAMES.has(v.toLowerCase()), "That name belongs to a built-in role"),
  baseRole: z.enum(["admin", "hr", "manager", "team_lead", "employee", "intern"], { error: "Choose what this role can access" }),
  description: optionalText(DESCRIPTION_MAX),
});
type FormInput = z.input<typeof schema>;
type FormValues = z.output<typeof schema>;

/**
 * Company-named roles ("QA Lead", "Accountant"). Each grants exactly the
 * access of one built-in role, so it can never give more than that role.
 */
export function CustomRoles() {
  const { data: roles, isLoading, isError, refetch, isFetching } = useCustomRoles();
  const remove = useDeleteCustomRole();
  const { confirm, confirmDialog } = useConfirm();
  const [editing, setEditing] = useState<CustomRole | "new" | null>(null);

  const askDelete = (r: CustomRole) =>
    confirm({
      title: `Delete "${r.name}"?`,
      description:
        r.people > 0
          ? `${r.people} ${r.people === 1 ? "person keeps" : "people keep"} the same access and will show as ${roleLabel(r.baseRole)}.`
          : "Nobody holds this role.",
      confirmLabel: "Delete role",
      destructive: true,
      onConfirm: () =>
        remove.mutate(r.id, {
          onSuccess: () => toast.success(`"${r.name}" deleted`),
          onError: (err) => toast.error(err instanceof ApiError ? err.message : "Could not delete the role"),
        }),
    });

  return (
    <Card className="gap-0 py-0">
      {confirmDialog}
      <div className="flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h2 className="font-heading font-semibold">Custom roles</h2>
          <p className="text-xs text-muted-foreground">Your own role names. Each one gets the access of the built-in role it is based on.</p>
        </div>
        <Button className="shrink-0" onClick={() => setEditing("new")}>
          <Plus className="size-4" /> Create role
        </Button>
      </div>

      {isLoading ? (
        <div className="flex flex-col gap-2 p-4">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      ) : isError ? (
        <QueryError what="custom roles" onRetry={() => refetch()} retrying={isFetching} />
      ) : !roles || roles.length === 0 ? (
        <EmptyState icon={Tags} title="No custom roles yet" hint='Create one, e.g. "QA Lead" based on Team Lead, then assign it to people.' />
      ) : (
        <ul className="divide-y">
          {roles.map((r) => (
            <li key={r.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
              <div className="min-w-0 flex-1 basis-48">
                <p className="truncate text-sm font-medium">{r.name}</p>
                <p className="line-clamp-2 text-xs break-words text-muted-foreground">{r.description || `Same access as ${roleLabel(r.baseRole)}`}</p>
              </div>
              <StatusBadge tone={r.baseRole === "admin" ? "accent" : "info"}>{roleLabel(r.baseRole)} access</StatusBadge>
              <span className="w-20 text-xs text-muted-foreground tabular-nums">
                {r.people} {r.people === 1 ? "person" : "people"}
              </span>
              <div className="flex gap-1">
                <Button variant="ghost" size="icon" className="size-8" aria-label={`Edit ${r.name}`} onClick={() => setEditing(r)}>
                  <Pencil className="size-4" />
                </Button>
                <Button variant="ghost" size="icon" className="size-8 text-destructive" aria-label={`Delete ${r.name}`} disabled={remove.isPending} onClick={() => askDelete(r)}>
                  <Trash2 className="size-4" />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Dialog open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
        {editing !== null && <RoleForm key={editing === "new" ? "new" : editing.id} role={editing === "new" ? null : editing} onDone={() => setEditing(null)} />}
      </Dialog>
    </Card>
  );
}

function RoleForm({ role, onDone }: { role: CustomRole | null; onDone: () => void }) {
  const save = useSaveCustomRole();
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<FormInput, unknown, FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: role?.name ?? "", baseRole: role?.baseRole, description: role?.description ?? "" },
  });
  const base = useWatch({ control, name: "baseRole" }) as Role | undefined;
  const rebasing = !!role && !!base && base !== role.baseRole && role.people > 0;

  const onSubmit = (values: FormValues) => {
    if (save.isPending) return;
    save.mutate(
      { id: role?.id, input: { name: values.name, baseRole: values.baseRole, description: values.description || undefined } },
      {
        onSuccess: (saved) => {
          toast.success(role ? `"${saved.name}" updated` : `"${saved.name}" created`);
          onDone();
        },
        onError: (err) => showApiError(err, role ? "Could not update the role" : "Could not create the role", setError),
      },
    );
  };

  return (
    <DialogContent className="sm:max-w-md">
      <DialogHeader>
        <DialogTitle>{role ? `Edit ${role.name}` : "Create role"}</DialogTitle>
        <DialogDescription>People with this role see its name and get the access of the role it is based on.</DialogDescription>
      </DialogHeader>
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
        <FormField label="Role name" required error={errors.name?.message}>
          <Input maxLength={NAME_MAX} placeholder="e.g. QA Lead" autoComplete="off" {...register("name")} />
        </FormField>
        <FormField
          label="Access based on"
          required
          error={errors.baseRole?.message}
          hint={base ? ROLES.find((r) => r.role === base)?.summary : "It can never have more access than this role."}
        >
          <Controller
            control={control}
            name="baseRole"
            render={({ field }) => (
              <Select value={field.value ?? null} onValueChange={(v) => v && field.onChange(v)}>
                <SelectTrigger className="w-full" aria-label="Access based on">
                  <SelectValue placeholder="Choose a built-in role">{field.value ? roleLabel(field.value) : undefined}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {ROLES.map((r) => (
                    <SelectItem key={r.role} value={r.role}>
                      {r.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </FormField>
        {rebasing && (
          <p role="alert" className="rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
            {role.people} {role.people === 1 ? "person" : "people"} with this role will move to {roleLabel(base!)} access straight away.
          </p>
        )}
        <FormField label="Description" error={errors.description?.message}>
          <Textarea rows={2} maxLength={DESCRIPTION_MAX} placeholder="What this role is for (optional)" {...register("description")} />
        </FormField>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onDone} disabled={save.isPending}>
            Cancel
          </Button>
          <Button type="submit" disabled={save.isPending}>
            {save.isPending ? "Saving…" : role ? "Save" : "Create role"}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  );
}
