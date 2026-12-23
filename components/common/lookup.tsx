"use client";

import { useMemo } from "react";
import { Combobox } from "@base-ui/react/combobox";
import { Check, ChevronDown, X } from "lucide-react";
import { cn } from "@/lib/utils";

/** Shown whenever a list or a search has nothing to offer. */
export const NO_RECORDS = "No records found";

export interface LookupOption {
  value: string;
  label: string;
  /** Secondary text, e.g. an employee code. It is also searchable. */
  detail?: string;
}

const optionText = (o: LookupOption) => (o.detail ? `${o.label} (${o.detail})` : o.label);

/**
 * A searchable picker: type to filter (label and detail both match), pick with
 * mouse or keyboard, clear with the ×. An empty list or a search with no match
 * says so instead of opening an empty box. `value` is "" when nothing is chosen.
 */
export function Lookup({
  options,
  value,
  onValueChange,
  id,
  placeholder = "Type to search…",
  emptyText = NO_RECORDS,
  loading = false,
  disabled,
  invalid,
  clearable = true,
  onInputChange,
  className,
  "aria-label": ariaLabel,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
}: {
  options: LookupOption[];
  value: string;
  onValueChange: (value: string) => void;
  id?: string;
  placeholder?: string;
  emptyText?: string;
  loading?: boolean;
  disabled?: boolean;
  invalid?: boolean;
  clearable?: boolean;
  /** For server-side search: called with what the user types. */
  onInputChange?: (text: string) => void;
  className?: string;
  "aria-label"?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
}) {
  const items = useMemo(() => Combobox.createItems(options, { getValue: (o) => o.value, getLabel: optionText }), [options]);

  return (
    <Combobox.Root
      items={items}
      value={value || null}
      onValueChange={(v) => onValueChange((v as string | null) ?? "")}
      onInputValueChange={onInputChange ? (text) => onInputChange(text) : undefined}
      disabled={disabled}
    >
      <Combobox.InputGroup className={cn("relative w-full min-w-0", className)}>
        <Combobox.Input
          id={id}
          placeholder={placeholder}
          aria-label={ariaLabel}
          aria-invalid={invalid || ariaInvalid || undefined}
          aria-describedby={ariaDescribedBy}
          maxLength={100}
          className="h-9 w-full min-w-0 truncate rounded-lg border border-input bg-transparent py-1 pr-14 pl-2.5 text-base outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:bg-input/30"
        />
        <div className="absolute inset-y-0 right-1 flex items-center text-muted-foreground">
          {clearable && value && !disabled && (
            <Combobox.Clear aria-label="Clear" className="flex size-6 items-center justify-center rounded hover:text-foreground">
              <X className="size-3.5" />
            </Combobox.Clear>
          )}
          <Combobox.Trigger aria-label="Show options" className="flex size-6 items-center justify-center rounded hover:text-foreground">
            <ChevronDown className="size-4" />
          </Combobox.Trigger>
        </div>
      </Combobox.InputGroup>

      <Combobox.Portal>
        <Combobox.Positioner sideOffset={4} className="isolate z-50 outline-none">
          <Combobox.Popup className="w-(--anchor-width) max-w-(--available-width) min-w-48 origin-(--transform-origin) overflow-hidden rounded-lg bg-popover text-popover-foreground shadow-md ring-1 ring-foreground/10">
            <Combobox.Empty>
              <div className="px-3 py-4 text-center text-sm text-muted-foreground">{loading ? "Searching…" : emptyText}</div>
            </Combobox.Empty>
            <Combobox.List className="max-h-[min(18rem,var(--available-height))] overflow-y-auto overscroll-contain p-1 outline-none data-empty:p-0">
              {(o: LookupOption) => (
                <Combobox.Item
                  key={o.value}
                  value={o.value}
                  className="grid cursor-default grid-cols-[1rem_1fr_auto] items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-none select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground"
                >
                  <Combobox.ItemIndicator className="col-start-1">
                    <Check className="size-3.5" />
                  </Combobox.ItemIndicator>
                  <span className="col-start-2 min-w-0 truncate">{o.label}</span>
                  {o.detail && <span className="col-start-3 max-w-32 truncate text-xs text-muted-foreground">{o.detail}</span>}
                </Combobox.Item>
              )}
            </Combobox.List>
          </Combobox.Popup>
        </Combobox.Positioner>
      </Combobox.Portal>
    </Combobox.Root>
  );
}
