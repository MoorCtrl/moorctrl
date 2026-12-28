"use client";

import type { ReactNode } from "react";
import { Plus } from "lucide-react";

export function PanelHeader({
  title,
  count,
  description,
  actionLabel,
  onAction,
  actionDisabled
}: {
  title: string;
  count: ReactNode;
  description?: ReactNode;
  actionLabel: string;
  onAction: () => void;
  actionDisabled?: boolean;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-2 sm:gap-3">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <h2 className="m-0 text-base sm:text-2xl font-semibold leading-tight text-text-primary">
            {title}
          </h2>
          <span className="bg-[var(--tint-neutral-strong)] px-1.5 py-0.5 font-mono text-[10px] sm:px-2 sm:text-base font-medium leading-normal text-text-muted">
            {count}
          </span>
        </div>
        {description && (
          <p className="m-0 mt-0.5 max-w-[720px] text-xs sm:mt-1 sm:text-base font-medium leading-snug text-text-muted">
            {description}
          </p>
        )}
      </div>
      <button
        type="button"
        onClick={onAction}
        disabled={actionDisabled}
        className="inline-flex shrink-0 cursor-pointer items-center gap-1 bg-[var(--btn-primary-bg)] px-2.5 py-1.5 text-[11px] sm:gap-1.5 sm:px-3.5 sm:py-2 sm:text-base font-semibold leading-normal text-white transition-colors duration-150 hover:bg-[var(--btn-primary-hover)] disabled:cursor-not-allowed disabled:opacity-[0.55]"
      >
        <Plus size={14} aria-hidden="true" className="h-3 w-3 sm:h-3.5 sm:w-3.5" /> {actionLabel}
      </button>
    </div>
  );
}

export function FormCard({
  title,
  subtitle,
  right,
  children
}: {
  title: string;
  subtitle?: string;
  right?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="min-w-0 bg-[var(--tint-neutral)] p-2.5 sm:p-3.5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="m-0 font-mono text-[11px] sm:text-base font-semibold uppercase tracking-[0.1em] sm:tracking-[0.12em] text-text-secondary">
            {title}
          </h3>
          {subtitle && (
            <p className="m-0 mt-0.5 text-xs sm:mt-1 sm:text-base font-medium leading-snug text-text-muted">
              {subtitle}
            </p>
          )}
        </div>
        {right}
      </div>
      <div className="mt-2 sm:mt-3">{children}</div>
    </section>
  );
}

export function FormField({
  label,
  required,
  hint,
  className,
  children
}: {
  label: string;
  required?: boolean;
  hint?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <label className={`grid min-w-0 content-start gap-1 ${className || ""}`}>
      <span className="text-[11px] sm:text-base font-medium leading-snug sm:leading-normal text-text-secondary">
        {label}
        {required && <span className="text-[var(--tone-orange)]"> *</span>}
      </span>
      {children}
      {hint && (
        <span className="text-[10px] sm:text-base font-medium leading-snug text-text-muted">
          {hint}
        </span>
      )}
    </label>
  );
}

export function ErrorLine({
  children,
  className
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`whitespace-pre-wrap text-xs sm:text-base font-medium leading-normal text-[var(--tone-error)] ${className || ""}`}
    >
      {children}
    </div>
  );
}

export function SuccessLine({
  children,
  className
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`whitespace-pre-wrap text-xs sm:text-base font-medium leading-normal text-[var(--tone-green-strong)] ${className || ""}`}
    >
      {children}
    </div>
  );
}
