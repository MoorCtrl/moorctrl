"use client";

import type { ReactNode } from "react";
import { toneTextClass } from "@/components/control-plane/shared";

/**
 * Neutral KPI tile: the background never changes with state; only the value
 * and optional icon pick up the semantic tone.
 */
export function KpiTile({
  label,
  value,
  tone,
  icon,
  className,
  compact,
}: {
  label: string;
  value: ReactNode;
  tone?: string;
  icon?: ReactNode;
  className?: string;
  compact?: boolean;
}) {
  const valueTone = tone ? toneTextClass(tone) : "text-text-primary";
  const iconTone = tone ? toneTextClass(tone) : "text-text-muted";
  return (
    <div
      className={`min-w-0 bg-[var(--tint-neutral)] px-2 sm:px-3 ${
        compact ? "py-1.5" : "py-2"
      } ${className || ""}`}
    >
      <div className="flex items-start justify-between gap-1 sm:gap-2">
        <span className="break-words font-mono text-[9px] font-medium uppercase leading-tight tracking-wide text-text-muted sm:text-base sm:leading-normal sm:tracking-[0.08em]">
          {label}
        </span>
        {icon && (
          <span className={`mt-0.5 hidden shrink-0 sm:inline-flex ${iconTone}`} aria-hidden="true">
            {icon}
          </span>
        )}
      </div>
      <div
        className={`mt-0.5 break-words text-sm sm:text-lg font-bold leading-tight tabular-nums ${valueTone}`}
      >
        {value}
      </div>
    </div>
  );
}
