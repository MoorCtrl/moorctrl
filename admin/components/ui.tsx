"use client";

import type { ReactNode } from "react";
import { toneTextClass } from "@/components/control-plane/tones";

export function Panel({
  title,
  subtitle,
  right,
  children,
  tint,
  sideBySide,
}: {
  title: string;
  subtitle?: string;
  right?: ReactNode;
  children: ReactNode;
  tint?: "accent";
  sideBySide?: boolean;
}) {
  return (
    <section
      className={`mb-2 border-b border-border bg-tint px-2 py-1.5 sm:mb-2.5 sm:px-2.5 sm:py-2 ${tint ? "border-l-2 border-l-accent" : ""}`}
    >
      <div className="mb-1 flex flex-wrap items-start justify-between gap-1.5 sm:mb-1.5 sm:gap-2">
        <div className={`min-w-0 ${sideBySide ? "flex-[1_1_260px]" : ""}`}>
          <h3 className="m-0 font-mono text-[11px] font-semibold uppercase tracking-wider text-text-secondary sm:text-base sm:tracking-widest">
            {title}
          </h3>
          {subtitle && (
            <p className="mt-0.5 text-xs leading-snug text-text-muted sm:text-base sm:leading-normal">{subtitle}</p>
          )}
        </div>
        {right}
      </div>
      {children}
    </section>
  );
}

export function Stat({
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
      <div className="mb-0.5 font-mono text-[10px] uppercase tracking-wider text-text-muted sm:text-base sm:tracking-widest">
        {label}
      </div>
      <div
        className={`font-semibold tabular-nums ${longText ? "break-words text-sm leading-snug sm:text-base" : "text-base leading-snug sm:text-2xl"} ${tone ? toneTextClass(tone) : "text-text-primary"}`}
      >
        {value}
      </div>
      {sub && <div className="mt-0.5 text-sm sm:text-base leading-snug text-text-muted">{sub}</div>}
    </div>
  );
}

export function statusTone(status: string) {
  switch (status) {
    case "succeeded":
    case "active":
    case "published":
      return "var(--success, var(--tone-green-strong))";
    case "failed":
    case "archived":
    case "disabled":
      return "var(--danger, var(--tone-red-strong))";
    case "running":
    case "paused":
      return "var(--warning, var(--tone-amber-strong))";
    default:
      return "var(--text-muted)";
  }
}

export function Status({ value }: { value: string }) {
  return (
    <span
      className={`font-mono text-xs font-semibold uppercase tracking-[0.08em] sm:text-base ${toneTextClass(statusTone(value))}`}
    >
      {value}
    </span>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="m-0 py-1.5 text-xs leading-normal text-text-muted sm:text-base">{children}</p>;
}

export function JsonBlock({ value, max = 6000 }: { value: unknown; max?: number }) {
  if (value === null || value === undefined || value === "") {
    return <span className="text-text-muted">—</span>;
  }
  let text = "";
  try {
    text = typeof value === "string" ? value : JSON.stringify(value, null, 2);
  } catch {
    text = String(value);
  }
  if (text.length > max) text = text.slice(0, max) + "\n…";
  return (
    <pre className="m-0 max-h-[220px] overflow-x-auto whitespace-pre-wrap break-words bg-tint px-2 py-1.5 text-xs sm:max-h-[260px] sm:text-base">
      {text}
    </pre>
  );
}

export function fmtDate(value?: string | null) {
  if (!value) return "—";
  const d = new Date(value);
  return isNaN(d.getTime()) ? "—" : d.toLocaleString();
}

export function fmtDuration(ms?: number) {
  if (!ms) return "0ms";
  if (ms < 1000) return `${ms}ms`;
  return `${(ms / 1000).toFixed(2)}s`;
}

export function fmtCost(value?: string | number) {
  return `$${Number(value || 0).toFixed(6)}`;
}

export function fmtEpoch(value?: string | null) {
  if (!value) return "—";
  const d = new Date(value);
  return d.getTime() < 86400000 ? "—" : d.toLocaleString();
}

export function extractErr(e: unknown): string {
  if (typeof e === "object" && e !== null && "response" in e) {
    const r = (e as { response?: { data?: { error?: string; message?: string } } }).response;
    return r?.data?.error || r?.data?.message || "Request failed";
  }
  return e instanceof Error ? e.message : "Request failed";
}
