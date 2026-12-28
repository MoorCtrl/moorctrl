"use client";

import type {
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";

export const INPUT_CLS =
  "w-full rounded-none border border-border bg-bg-primary px-2 py-1.5 font-[inherit] text-sm leading-snug text-text-primary outline-none disabled:cursor-not-allowed disabled:opacity-55 sm:px-[9px] sm:py-[7px] sm:text-base sm:leading-normal";

export function Field({
  label,
  hint,
  children,
  required,
  className,
}: {
  label?: string;
  hint?: ReactNode;
  children: ReactNode;
  required?: boolean;
  className?: string;
}) {
  return (
    <label className={`grid gap-1 text-sm sm:text-base ${className || ""}`}>
      {label && (
        <span className="font-mono text-[11px] font-medium uppercase tracking-wide text-text-muted sm:text-base sm:tracking-[0.06em]">
          {label}
          {required && <span className="text-[var(--tone-orange)]"> *</span>}
        </span>
      )}
      {children}
      {hint && <span className="text-xs leading-snug text-text-secondary sm:text-base sm:leading-normal">{hint}</span>}
    </label>
  );
}

export function TextInput({
  className,
  ...rest
}: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...rest} className={`${INPUT_CLS} ${className || ""}`} />;
}

export function TextArea({
  className,
  ...rest
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...rest}
      className={`${INPUT_CLS} min-h-14 resize-y sm:min-h-16 ${className || ""}`}
    />
  );
}

export function Select({
  className,
  children,
  ...rest
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select {...rest} className={`${INPUT_CLS} ${className || ""}`}>
      {children}
    </select>
  );
}

type BtnVariant = "primary" | "secondary" | "danger" | "success" | "ghost";

const BTN_PALETTE: Record<BtnVariant, string> = {
  primary: "bg-[var(--btn-primary-bg)] text-white hover:bg-[var(--btn-primary-hover)]",
  secondary: "bg-bg-secondary text-text-primary hover:bg-bg-hover",
  danger: "bg-transparent text-[var(--tone-red-strong)] hover:bg-tint-strong",
  success: "bg-transparent text-[var(--tone-green-strong)] hover:bg-tint-strong",
  ghost: "bg-transparent text-text-muted hover:bg-tint-strong hover:text-text-primary",
};

export function Btn({
  variant = "secondary",
  className,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: BtnVariant }) {
  return (
    <button
      type="button"
      {...rest}
      className={`inline-flex cursor-pointer items-center gap-1 whitespace-nowrap px-2 py-1 font-[inherit] text-xs font-semibold leading-normal transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-55 sm:gap-1.5 sm:px-2.5 sm:py-1.5 sm:text-sm lg:text-base ${BTN_PALETTE[variant]} ${className || ""}`}
    />
  );
}

const NOTICE_TONE: Record<string, string> = {
  error: "text-[var(--tone-error)] border-l-[var(--tone-red-strong)]",
  success: "text-[var(--tone-green-strong)] border-l-[var(--tone-green-strong)]",
  warning: "text-[var(--tone-amber-strong)] border-l-[var(--tone-amber-strong)]",
  info: "text-text-secondary border-l-border",
};

export function Notice({
  tone = "error",
  children,
}: {
  tone?: "error" | "success" | "warning" | "info";
  children: ReactNode;
}) {
  return (
    <div
      className={`mb-2 whitespace-pre-wrap rounded-none border-l-2 bg-tint px-2 py-1.5 text-xs leading-snug sm:px-2.5 sm:text-base sm:leading-normal ${NOTICE_TONE[tone]}`}
    >
      {children}
    </div>
  );
}

export function InlineNote({ children }: { children: ReactNode }) {
  return <p className="m-0 text-xs leading-snug text-text-muted sm:text-base sm:leading-normal">{children}</p>;
}

export function CheckChip({
  checked,
  onChange,
  children,
  title,
  disabled,
}: {
  checked: boolean;
  onChange: () => void;
  children: ReactNode;
  title?: string;
  disabled?: boolean;
}) {
  return (
    <label
      title={title}
      className={`inline-flex items-center gap-2 rounded-none px-2.5 py-1.5 text-sm sm:text-base font-medium leading-normal text-text-primary transition-colors duration-150 ${checked ? "bg-tint-strong" : "bg-transparent"} ${disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer hover:bg-tint-strong"}`}
    >
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={onChange}
        className="m-0 accent-[var(--btn-primary-bg)]"
      />
      {children}
    </label>
  );
}

export function Toolbar({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-center gap-1.5">{children}</div>;
}

export function FormGrid({
  children,
  cols = 2,
}: {
  children: ReactNode;
  cols?: number;
}) {
  return (
    <div
      className={`grid grid-cols-1 gap-2 ${
        cols === 1 ? "" : cols === 2 ? "sm:grid-cols-2" : "sm:grid-cols-2 xl:grid-cols-3"
      }`}
    >
      {children}
    </div>
  );
}
