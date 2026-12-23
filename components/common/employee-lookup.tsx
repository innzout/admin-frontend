"use client";

import { useMemo, useState } from "react";
import { Lookup, type LookupOption } from "@/components/common/lookup";
import { useEmployee, useEmployees } from "@/hooks/use-employees";
import { useDebouncedCallback } from "@/hooks/use-debounced-callback";
import type { Employee } from "@/lib/types";

/** First page loaded up front; typing searches the whole directory beyond it. */
const BASE_LIMIT = 100;
const SEARCH_LIMIT = 20;
const MIN_SEARCH = 2;
const SEARCH_DELAY_MS = 250;

/**
 * Pick an employee by name or employee code. Starts with the first 100 people
 * and asks the server as you type, so nobody beyond that page is out of reach.
 * `include` narrows who may be chosen (e.g. active only, not themselves);
 * `describe` adds a note after the code (e.g. "not on team").
 */
export function EmployeeLookup({
  value,
  onValueChange,
  include,
  describe,
  sortFirst,
  enabled = true,
  ...rest
}: {
  value: string;
  onValueChange: (id: string) => void;
  include?: (e: Employee) => boolean;
  describe?: (e: Employee) => string | undefined;
  /** People listed before everyone else, e.g. the project team. */
  sortFirst?: (e: Employee) => boolean;
  enabled?: boolean;
  id?: string;
  placeholder?: string;
  disabled?: boolean;
  invalid?: boolean;
  clearable?: boolean;
  emptyText?: string;
  "aria-label"?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
}) {
  const [search, setSearch] = useState("");
  const onInput = useDebouncedCallback((text: string) => setSearch(text.trim()), SEARCH_DELAY_MS);
  const base = useEmployees({ limit: BASE_LIMIT }, { enabled });
  const searching = search.length >= MIN_SEARCH;
  const found = useEmployees({ search, limit: SEARCH_LIMIT }, { enabled: enabled && searching });
  const known = (id: string) => base.data?.employees.some((e) => e.id === id) || found.data?.employees.some((e) => e.id === id);
  // Keep the chosen person's name visible even when they're outside both lists.
  const chosen = useEmployee(value && enabled && base.data && !known(value) ? value : undefined);

  const options = useMemo<LookupOption[]>(() => {
    const byId = new Map<string, Employee>();
    for (const e of [...(base.data?.employees ?? []), ...(found.data?.employees ?? []), ...(chosen.data ? [chosen.data] : [])]) byId.set(e.id, e);
    let people = [...byId.values()].filter((e) => e.id === value || !include || include(e));
    if (sortFirst) people = [...people.filter(sortFirst), ...people.filter((e) => !sortFirst(e))];
    return people.map((e) => {
      const note = describe?.(e);
      return { value: e.id, label: e.fullName, detail: note ? `${e.employeeCode} · ${note}` : e.employeeCode };
    });
  }, [base.data, found.data, chosen.data, include, describe, sortFirst, value]);

  return (
    <Lookup
      options={options}
      value={value}
      onValueChange={onValueChange}
      onInputChange={onInput}
      loading={base.isLoading || (searching && found.isFetching)}
      placeholder="Search name or employee code…"
      {...rest}
    />
  );
}
