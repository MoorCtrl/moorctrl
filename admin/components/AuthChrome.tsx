import type { ReactNode } from "react";
import Link from "next/link";
import { BrandMark } from "@/components/BrandMark";
import { ThemeToggle } from "@/components/ThemeToggle";

export const AUTH_SHELL_CLS =
  "auth-shell flex min-h-screen flex-col overflow-x-hidden bg-lp-bg [background-image:var(--lp-page-bg)] font-sans text-lp-ink";

export const AUTH_CARD_CLS =
  "w-full min-w-0 border-0 bg-white/[0.92] p-3 text-lp-ink shadow-[0_24px_60px_-30px_rgba(44,32,110,0.25)] backdrop-blur-[14px] dark:border dark:border-white/[0.12] dark:bg-[rgba(9,8,26,0.82)] dark:shadow-[0_28px_70px_-24px_rgba(0,0,0,0.7)] sm:p-4";

export function AuthBrand() {
  return (
    <Link
      href="/"
      className="lp-brand inline-flex min-w-0 items-center gap-2 text-sm font-semibold tracking-tight text-lp-ink sm:gap-[9px] sm:text-xl"
      aria-label="moorCtlr home"
    >
      <span className="lp-brand-mark inline-flex h-7 w-7 shrink-0 items-center justify-center bg-[linear-gradient(140deg,#0891b2_0%,#4f46e5_100%)] text-white shadow-[0_6px_16px_rgba(79,70,229,0.28)] dark:bg-[linear-gradient(140deg,#06b6d4_0%,#6366f1_100%)] dark:shadow-[0_6px_18px_rgba(99,102,241,0.35)] sm:h-8 sm:w-8">
        <BrandMark size={19} />
      </span>
      <span className="truncate">
        <span className="text-lp-iris">moor</span>Ctlr
      </span>
    </Link>
  );
}

// Shared sign-in / callback layout: subtle gradient backdrop, compact brand
// header and a centered translucent card that stays inside phone viewports.
export function AuthShell({
  children,
  cardClassName = "max-w-[460px]",
  showTheme = false,
  footer,
}: {
  children: ReactNode;
  cardClassName?: string;
  showBack?: boolean;
  showTheme?: boolean;
  footer?: ReactNode;
}) {
  return (
    <div className={AUTH_SHELL_CLS}>
      <div className="auth-top mx-auto flex w-full max-w-[1120px] items-center justify-between gap-2 px-3 py-2.5 sm:gap-3 sm:px-4 sm:py-4">
        <AuthBrand />
        {showTheme && (
          <div className="auth-top-right flex shrink-0 items-center gap-1 sm:gap-1.5">
            <ThemeToggle variant="auth" />
          </div>
        )}
      </div>
      <main className="auth-main flex flex-1 items-center justify-center px-3 pb-3 pt-1.5 sm:px-4 sm:pb-4 sm:pt-3">
        <div className={`${AUTH_CARD_CLS} ${cardClassName}`}>{children}</div>
      </main>
      {footer}
    </div>
  );
}
