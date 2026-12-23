"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

/** A field label; `required` adds the red asterisk used on every mandatory field. */
function Label({ className, required, children, ...props }: React.ComponentProps<"label"> & { required?: boolean }) {
  return (
    <label
      data-slot="label"
      className={cn(
        "flex items-center gap-2 text-sm leading-none font-medium select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
        className
      )}
      {...props}
    >
      {required ? (
        <span>
          {children}
          <RequiredMark />
        </span>
      ) : (
        children
      )}
    </label>
  )
}

/** The red asterisk for a mandatory field. Screen readers get `required` from the input itself. */
function RequiredMark() {
  return (
    <span className="ml-0.5 text-destructive" aria-hidden>
      *
    </span>
  )
}

export { Label, RequiredMark }
