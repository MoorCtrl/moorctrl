"use client";

import type { ReactNode } from "react";
import type { ControlPlaneAIPermission } from "@/lib/api";
import { riskTextClass, toneTextClass } from "./tones";
import { permissionTitle, riskTone } from "./shared-utils";

export function RiskPill({
  risk,
  external,
  className,
}: {
  risk: string;
  external?: boolean;
  className?: string;
}) {
  const base = risk ? risk.charAt(0).toUpperCase() + risk.slice(1) : "Unknown";
  const label = external
    ? risk === "high"
      ? "High External"
      : risk === "medium"
        ? "Medium External"
        : risk === "low"
          ? "Low External"
          : `${base} External`
    : base;
  return (
    <span
      className={`inline-flex shrink-0 items-center whitespace-nowrap bg-current/15 px-1 py-0.5 font-mono text-[10px] font-semibold leading-none sm:px-1.5 sm:text-base ${riskTextClass(risk)} ${className || ""}`}
    >
      {label}
    </span>
  );
}

export function TonePill({
  tone,
  children,
  className,
  dot,
}: {
  tone?: string;
  children: ReactNode;
  className?: string;
  dot?: boolean;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 whitespace-nowrap bg-current/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold leading-normal sm:gap-1.5 sm:px-2 sm:text-base ${toneTextClass(tone)} ${className || ""}`}
    >
      {dot && <span className="h-1.5 w-1.5 shrink-0 bg-current" aria-hidden="true" />}
      {children}
    </span>
  );
}

export function Badge({
  children,
  tone,
  title,
  className,
  wrap,
}: {
  children: ReactNode;
  tone?: string;
  title?: string;
  className?: string;
  wrap?: boolean;
}) {
  return (
    <span
      title={title}
      className={`inline-flex items-center gap-1 font-mono text-[11px] font-semibold leading-normal tracking-[0.02em] sm:text-base ${wrap ? "max-w-full flex-wrap whitespace-normal break-words" : "whitespace-nowrap"} ${toneTextClass(tone)} ${className || ""}`}
    >
      {children}
    </span>
  );
}

export function PermissionChips({
  keys,
  catalog,
  max,
}: {
  keys: string[];
  catalog: ControlPlaneAIPermission[];
  max?: number;
}) {
  if (!keys || keys.length === 0) {
    return <span className="text-sm sm:text-base text-text-muted">none</span>;
  }
  const byKey = new Map(catalog.map(p => [p.key, p]));
  const shown = max ? keys.slice(0, max) : keys;
  return (
    <span className="inline-flex flex-wrap gap-1">
      {shown.map(key => {
        const perm = byKey.get(key);
        return (
          <Badge
            key={key}
            tone={perm ? riskTone(perm.risk) : "var(--tone-red-strong)"}
            title={permissionTitle(perm)}
          >
            {perm ? perm.label : key}
            {perm?.external ? " · external" : ""}
          </Badge>
        );
      })}
      {max && keys.length > max && <Badge>+{keys.length - max} more</Badge>}
    </span>
  );
}
