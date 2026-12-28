"use client";

import Link from "next/link";
import type { ReactNode } from "react";

const CHIP_CLS =
  "inline-flex items-center gap-1 bg-[var(--tint-neutral-strong)] px-1.5 py-0.5 text-[11px] sm:gap-1.5 sm:px-2 sm:py-1 sm:text-base font-normal leading-tight sm:leading-normal text-text-primary no-underline transition-colors duration-150 hover:bg-[var(--bg-hover)]";

/** Neutral workspace shortcut chip used across Command Centre sections. */
export function NavChipLink({
  href,
  children,
  className,
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Link href={href} className={`${CHIP_CLS} ${className || ""}`}>
      {children}
    </Link>
  );
}

export function NavChipButton({
  onClick,
  children,
  className,
  title,
}: {
  onClick: () => void;
  children: ReactNode;
  className?: string;
  title?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className={`cursor-pointer ${CHIP_CLS} ${className || ""}`}
    >
      {children}
    </button>
  );
}
