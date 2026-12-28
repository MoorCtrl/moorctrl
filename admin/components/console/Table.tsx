"use client";

import type { ReactNode } from "react";

export function DataTable({
  head,
  children,
  className,
}: {
  head: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`overflow-x-auto ${className || ""}`}>
      <table className="w-full border-collapse text-sm sm:text-base">
        <thead>
          <tr className="text-left text-text-muted">{head}</tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

export function Th({
  children,
  className,
}: {
  children?: ReactNode;
  className?: string;
}) {
  return (
    <th
      className={`whitespace-nowrap border-b border-border px-1.5 py-1 text-left font-semibold ${className || ""}`}
    >
      {children}
    </th>
  );
}

export function Td({
  children,
  className,
  colSpan,
}: {
  children?: ReactNode;
  className?: string;
  colSpan?: number;
}) {
  return (
    <td colSpan={colSpan} className={`px-1.5 py-1 align-top ${className || ""}`}>
      {children}
    </td>
  );
}

export function TableRow({
  children,
  className,
  onClick,
}: {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
}) {
  return (
    <tr onClick={onClick} className={`border-t border-border ${className || ""}`}>
      {children}
    </tr>
  );
}
