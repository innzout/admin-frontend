"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useSetLoginRole } from "@/hooks/use-logins";
import { useCustomRoles } from "@/hooks/use-custom-roles";
import { ROLES, displayRole, parseRoleChoice, roleChoice, roleLabel } from "@/lib/access";
import { ApiError } from "@/lib/api";
import type { CustomRole, Role } from "@/lib/types";

/** What a change grants or removes, shown before it is applied. */
export function changeImpact(from: Role, to: Role): string {
  if (to === "admin" && from !== "admin") return "Admins can do everything, including changing company settings, reading the activity log and changing other people's roles.";
  if (from === "admin" && to !== "admin") return "They lose company settings, the activity log and role management.";
  const summary = ROLES.find((r) => r.role === to)?.summary ?? "";
  return `${summary} The change applies on their next click; they don't need to sign in again.`;
}

export interface RoleTarget {
  userId: string;
  name: string;
  role: Role;
  customRoleId?: string;
  customRoleName?: string;
}

/** Pick a built-in or custom role for one login and confirm what it changes. Admin only (the API enforces it). */
export function ChangeRoleDialog({ target, onOpenChange }: { target: RoleTarget | null; onOpenChange: (open: boolean) => void }) {
  return (
    <Dialog open={!!target} onOpenChange={onOpenChange}>
      {/* Keyed so each opening starts from the person's current role. */}
      {target && <ChangeRoleForm key={target.userId} target={target} onDone={() => onOpenChange(false)} />}
    </Dialog>
  );
}

/** Label for a picker value, built-in or custom. */
function choiceLabel(choice: string, custom: CustomRole[]): string {
  const { role, customRoleId } = parseRoleChoice(choice);
  if (customRoleId) return custom.find((c) => c.id === customRoleId)?.name ?? "Custom role";
  return roleLabel(role ?? "");
}

function ChangeRoleForm({ target, onDone }: { target: RoleTarget; onDone: () => void }) {
  const setRole = useSetLoginRole();
  const { data: custom = [] } = useCustomRoles();
  const current = roleChoice(target.role, target.customRoleId);
  const [choice, setChoice] = useState(current);
  const changed = choice !== current;
  const picked = parseRoleChoice(choice);
  const newBase: Role = picked.customRoleId ? (custom.find((c) => c.id === picked.customRoleId)?.baseRole ?? target.role) : (picked.role ?? target.role);
  const touchesAdmin = newBase === "admin" || target.role === "admin";

  const save = () => {
    if (!changed || setRole.isPending) return;
    setRole.mutate(
      { id: target.userId, ...picked },
      {
        onSuccess: () => {
          toast.success(`${target.name} is now ${choiceLabel(choice, custom)}`);
          onDone();
        },
        onError: (err) => toast.error(err instanceof ApiError ? err.message : "Could not change the role"),
      },
    );
  };

  return (
    <DialogContent className="sm:max-w-md">
      <DialogHeader>
        <DialogTitle className="break-words">Change role for {target.name}</DialogTitle>
        <DialogDescription>Currently {displayRole(target.role, target.customRoleName)}.</DialogDescription>
      </DialogHeader>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="change-role" required>
          New role
        </Label>
        <Select value={choice} onValueChange={(v) => v && setChoice(v)} disabled={setRole.isPending}>
          <SelectTrigger id="change-role" className="w-full">
            <SelectValue>{choiceLabel(choice, custom)}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectLabel>Built-in roles</SelectLabel>
              {ROLES.map((r) => (
                <SelectItem key={r.role} value={r.role}>
                  {r.label}
                </SelectItem>
              ))}
            </SelectGroup>
            {custom.length > 0 && (
              <SelectGroup>
                <SelectLabel>Custom roles</SelectLabel>
                {custom.map((c) => (
                  <SelectItem key={c.id} value={roleChoice(c.baseRole, c.id)}>
                    {c.name} <span className="text-muted-foreground">· {roleLabel(c.baseRole)} access</span>
                  </SelectItem>
                ))}
              </SelectGroup>
            )}
          </SelectContent>
        </Select>
        {changed && (
          <p className="text-xs text-muted-foreground">
            {picked.customRoleId && `Shown as "${choiceLabel(choice, custom)}", with ${roleLabel(newBase)} access. `}
            {changeImpact(target.role, newBase)}
          </p>
        )}
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={onDone} disabled={setRole.isPending}>
          Cancel
        </Button>
        <Button variant={touchesAdmin ? "destructive" : "default"} onClick={save} disabled={!changed || setRole.isPending}>
          {setRole.isPending ? "Saving…" : "Change role"}
        </Button>
      </DialogFooter>
    </DialogContent>
  );
}
