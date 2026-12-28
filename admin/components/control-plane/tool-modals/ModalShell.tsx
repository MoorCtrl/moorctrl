"use client";

import type { ReactNode } from "react";
import { ModalFrame } from "../ModalFrame";
import { X } from "lucide-react";

export function ModalShell({
  label,
  title,
  icon,
  subtitle,
  accentClass = "border-l-[var(--tone-blue-bright)]",
  onClose,
  children,
  maxWidthClass = "max-w-[760px]"
}: {
  label: string;
  title: string;
  icon: ReactNode;
  subtitle?: ReactNode;
  accentClass?: string;
  onClose: () => void;
  children: ReactNode;
  maxWidthClass?: string;
}) {
  return (
    <ModalFrame
      open
      label={label}
      onClose={onClose}
      accentClass={accentClass}
      maxWidthClass={maxWidthClass}
    >
      <div className="flex items-start justify-between gap-1.5 border-b border-border bg-[var(--tint-neutral)] px-2 py-1.5 sm:gap-2 sm:px-2.5 sm:py-2">
        <div className="min-w-0">
          <div className="m-0 flex items-center gap-1 font-mono text-[13px] font-semibold uppercase tracking-wide text-text-primary sm:gap-1.5 sm:text-base sm:tracking-widest">
            {icon} {title}
          </div>
          {subtitle && (
            <p className="mb-0 mt-0.5 text-xs leading-snug text-text-muted sm:text-base sm:leading-normal">
              {subtitle}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="inline-flex shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap bg-bg-secondary px-2 py-1 text-[11px] font-medium leading-normal text-text-primary hover:bg-bg-hover sm:px-2.5 sm:py-1.5 sm:text-base"
        >
          <X size={11} className="sm:h-3 sm:w-3" /> Close
        </button>
      </div>
      <div className="px-2 py-1.5 sm:px-2.5 sm:py-2">{children}</div>
    </ModalFrame>
  );
}
