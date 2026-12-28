"use client";

import type { ReactNode } from "react";

export const TOOL_INPUT_CLS =
  "w-full rounded-none border border-border bg-bg-primary px-2 py-1 font-[inherit] text-xs leading-snug text-text-primary outline-none placeholder:text-text-muted disabled:cursor-not-allowed disabled:opacity-55 sm:px-[9px] sm:py-[7px] sm:text-base sm:leading-normal";

export const TOOL_TEXTAREA_CLS = `${TOOL_INPUT_CLS} min-h-12 resize-y sm:min-h-16`;

export function ToolField({
  label,
  hint,
  required,
  className,
  children
}: {
  label?: string;
  hint?: ReactNode;
  required?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <label className={`grid min-w-0 content-start gap-0.5 text-xs sm:gap-1 sm:text-base ${className || ""}`}>
      {label && (
        <span className="font-mono text-[10px] font-medium uppercase leading-snug tracking-wide text-text-muted sm:text-base sm:tracking-[0.06em]">
          {label}
          {required && <span className="text-[var(--tone-orange)]"> *</span>}
        </span>
      )}
      {children}
      {hint && (
        <span className="text-[11px] leading-snug text-text-secondary sm:text-base sm:leading-normal">
          {hint}
        </span>
      )}
    </label>
  );
}
