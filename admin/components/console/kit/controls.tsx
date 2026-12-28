"use client";

import type { ButtonHTMLAttributes } from "react";
import { RefreshCw } from "lucide-react";

type SoftTone = "amber" | "green" | "red" | "neutral";

const SOFT_TONE: Record<SoftTone, string> = {
  amber:
    "bg-[color-mix(in_srgb,var(--tone-amber-strong)_14%,transparent)] text-[var(--tone-amber-strong)] hover:bg-[color-mix(in_srgb,var(--tone-amber-strong)_22%,transparent)]",
  green:
    "bg-[color-mix(in_srgb,var(--tone-green-strong)_14%,transparent)] text-[var(--tone-green-strong)] hover:bg-[color-mix(in_srgb,var(--tone-green-strong)_22%,transparent)]",
  red:
    "bg-[color-mix(in_srgb,var(--tone-red-strong)_12%,transparent)] text-[var(--tone-red-strong)] hover:bg-[color-mix(in_srgb,var(--tone-red-strong)_20%,transparent)]",
  neutral:
    "bg-[var(--tint-neutral-strong)] text-text-primary hover:bg-[var(--bg-hover)]",
};

/** Compact tinted action button used inside flat tables and cards. */
export function SoftBtn({
  tone = "neutral",
  className,
  type = "button",
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { tone?: SoftTone }) {
  return (
    <button
      type={type}
      {...rest}
      className={`inline-flex cursor-pointer items-center gap-1 whitespace-nowrap px-2 py-1 text-xs font-medium leading-normal sm:gap-1.5 sm:px-2.5 sm:text-base transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-[0.55] ${SOFT_TONE[tone]} ${className || ""}`}
    />
  );
}

/** Neutral tinted refresh button matching the console toolbars. */
export function RefreshButton({
  onClick,
  busy,
  disabled,
  label = "Refresh",
  busyLabel = "Refreshing…",
  className,
}: {
  onClick?: () => void;
  busy?: boolean;
  disabled?: boolean;
  label?: string;
  busyLabel?: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={Boolean(busy) || Boolean(disabled)}
      className={`inline-flex shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap bg-[var(--tint-neutral-strong)] px-2 py-1 text-xs font-medium leading-normal sm:gap-1.5 sm:px-3 sm:py-1.5 sm:text-base text-text-primary transition-colors duration-150 hover:bg-[var(--bg-hover)] disabled:cursor-not-allowed disabled:opacity-[0.55] ${className || ""}`}
    >
      <RefreshCw size={13} aria-hidden="true" />{" "}
      {busy ? busyLabel : label}
    </button>
  );
}
