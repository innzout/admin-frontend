"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { CustomRole, Role } from "@/lib/types";

const KEY = ["custom-roles"];

export interface CustomRoleInput {
  name: string;
  baseRole: Role;
  description?: string;
}

/** Company-named roles, for the admin Roles & Access screen and role pickers. */
export function useCustomRoles(enabled = true) {
  return useQuery({
    queryKey: KEY,
    queryFn: () => api<{ roles: CustomRole[] }>("/api/v1/roles").then((r) => r.roles),
    enabled,
  });
}

/** A change to a role can rename or re-base the people holding it. */
function useInvalidateRoleViews() {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: KEY });
    queryClient.invalidateQueries({ queryKey: ["logins"] });
    queryClient.invalidateQueries({ queryKey: ["employees"] });
    queryClient.invalidateQueries({ queryKey: ["me"] });
  };
}

export function useSaveCustomRole() {
  const invalidate = useInvalidateRoleViews();
  return useMutation({
    mutationFn: ({ id, input }: { id?: string; input: CustomRoleInput }) =>
      api<{ role: CustomRole }>(id ? `/api/v1/roles/${id}` : "/api/v1/roles", {
        method: id ? "PATCH" : "POST",
        body: JSON.stringify(input),
      }).then((r) => r.role),
    onSuccess: invalidate,
  });
}

export function useDeleteCustomRole() {
  const invalidate = useInvalidateRoleViews();
  return useMutation({
    mutationFn: (id: string) => api(`/api/v1/roles/${id}`, { method: "DELETE" }),
    onSuccess: invalidate,
  });
}
