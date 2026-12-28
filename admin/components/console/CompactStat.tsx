"use client";

import { toneTextClass } from "@/components/control-plane/tones";

// Same tile as the shared Stat, with denser typography below the sm breakpoint.
export function CompactStat({
  label,
  value,
  tone,
  sub,
}: {
  label: string;
  value: string | number;
  tone?: string;
  sub?: string;
}) {
  const longText = typeof value === "string" && value.length > 9;
  return (
    <div className="min-w-0 bg-tint-strong px-2 py-1 sm:py-1.5">
      <div className="mb-0.5 font-mono text-[9px] uppercase leading-tight tracking-wide text-text-muted sm:text-base sm:leading-relaxed sm:tracking-widest">
        {label}
      </div>
      <div
        className={`font-semibold tabular-nums ${
          longText
            ? "break-words text-[13px] leading-snug sm:text-base"
            : "text-base leading-tight sm:text-2xl sm:leading-snug"
        } ${tone ? toneTextClass(tone) : "text-text-primary"}`}
      >
        {value}
      </div>
      {sub && (
        <div className="mt-0.5 text-[10px] leading-tight text-text-muted sm:text-base sm:leading-snug">
          {sub}
        </div>
      )}
    </div>
  );
}
