"use client";

import { EmployeeLookup } from "@/components/common/employee-lookup";
import { Lookup } from "@/components/common/lookup";
import { useEmployees } from "@/hooks/use-employees";

/** "Everyone I may see" — the API applies the caller's scope. */
export const ALL_PEOPLE = "";

/**
 * Whose attendance to show. Admin/HR search the whole company by name or
 * code; anyone else chooses between themselves and their direct reports.
 * Clearing the choice goes back to everyone.
 */
export function HistoryEmployeePicker({
  privileged,
  meEmployeeId,
  value,
  onChange,
}: {
  privileged: boolean;
  meEmployeeId?: string;
  value: string;
  onChange: (employeeId: string) => void;
}) {
  // Only needed for the team view; admin/HR search the server instead.
  const { data } = useEmployees({ limit: 100 }, { enabled: !privileged });
  const team = (data?.employees ?? []).filter((e) => e.id === meEmployeeId || e.reportingManagerId === meEmployeeId);

  if (privileged) {
    return (
      <div className="w-full sm:w-72">
        <EmployeeLookup
          aria-label="Employee"
          value={value}
          onValueChange={onChange}
          describe={(e) => (e.id === meEmployeeId ? "me" : undefined)}
          placeholder="Everyone — search name or code"
        />
      </div>
    );
  }
  if (!team.some((e) => e.id !== meEmployeeId)) return null; // only their own history: nothing to choose
  return (
    <div className="w-full sm:w-72">
      <Lookup
        aria-label="Employee"
        options={team.map((e) => ({ value: e.id, label: e.fullName, detail: e.id === meEmployeeId ? `${e.employeeCode} · me` : e.employeeCode }))}
        value={value}
        onValueChange={onChange}
        placeholder="Me and my team — search"
      />
    </div>
  );
}
