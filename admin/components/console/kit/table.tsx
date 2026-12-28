"use client";

import type {
  HTMLAttributes,
  ReactNode,
  TdHTMLAttributes,
  ThHTMLAttributes,
} from "react";

const ROW_CLS =
  "align-top odd:bg-transparent even:bg-tint transition-colors duration-150 hover:bg-tint-strong";

/** Horizontal scroll wrapper so wide catalog tables never overflow the page. */
export function TableScroll({
  children,
  className,
  label,
}: {
  children: ReactNode;
  className?: string;
  label?: string;
}) {
  return (
    <div
      className={`w-full overflow-x-auto ${className || ""}`}
      role={label ? "region" : undefined}
      aria-label={label}
      tabIndex={label ? 0 : undefined}
    >
      {children}
    </div>
  );
}

/** Flat, borderless catalog table: tinted header, alternating rows. */
export function Table({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <table className={`w-full border-collapse text-xs sm:text-base ${className || ""}`}>
      {children}
    </table>
  );
}

export function THead({ children }: { children: ReactNode }) {
  return <thead className="bg-tint-strong text-left">{children}</thead>;
}

export function TBody({ children }: { children: ReactNode }) {
  return <tbody>{children}</tbody>;
}

export function Tr({
  children,
  className,
  ...rest
}: HTMLAttributes<HTMLTableRowElement>) {
  return (
    <tr {...rest} className={`${ROW_CLS} ${className || ""}`}>
      {children}
    </tr>
  );
}

export function Th({
  children,
  className,
  ...rest
}: ThHTMLAttributes<HTMLTableCellElement>) {
  return (
    <th
      scope="col"
      {...rest}
      className={`whitespace-nowrap px-2 py-1.5 text-left align-top font-mono text-[10px] font-medium uppercase leading-normal tracking-wide text-text-muted sm:px-3 sm:py-2 sm:text-base sm:tracking-[0.06em] ${className || ""}`}
    >
      {children}
    </th>
  );
}

export function Td({
  children,
  className,
  ...rest
}: TdHTMLAttributes<HTMLTableCellElement>) {
  return (
    <td
      {...rest}
      className={`px-2 py-2 align-top text-xs leading-snug text-text-primary sm:px-3 sm:py-2.5 sm:text-base sm:leading-normal ${className || ""}`}
    >
      {children}
    </td>
  );
}

/** Subtle uppercase label used above grouped values inside detail panels. */
export function DetailLabel({
  children,
  tone = "muted",
  className,
}: {
  children: ReactNode;
  tone?: "muted" | "green" | "amber";
  className?: string;
}) {
  const toneCls =
    tone === "green"
      ? "text-[var(--tone-green-strong)]"
      : tone === "amber"
        ? "text-[var(--tone-amber-strong)]"
        : "text-text-muted";
  return (
    <div
      className={`mb-0.5 font-mono text-xs font-medium leading-normal sm:text-base ${toneCls} ${className || ""}`}
    >
      {children}
    </div>
  );
}
