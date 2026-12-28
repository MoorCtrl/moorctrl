import Link from "next/link";
import { BrandMark } from "@/components/BrandMark";
import { ThemeToggle } from "@/components/ThemeToggle";

export const WELCOME_NAV_LINKS = [
  { href: "#platform", label: "Platform" },
  { href: "#how-it-works", label: "How it works" },
  { href: "#security", label: "Security" },
  { href: "#command-centre", label: "Command Centre" },
];

export function WelcomeBrand({ withTagline = true }: { withTagline?: boolean }) {
  return (
    <Link
      href="/"
      aria-label="moorCtlr home"
      className="inline-flex shrink-0 items-center gap-2.5 text-pg-ink no-underline"
    >
      <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center bg-[image:var(--theme-accent-grad)] text-white shadow-[0_6px_18px_rgba(79,70,229,0.28)] dark:shadow-[0_6px_18px_rgba(99,102,241,0.35)]">
        <BrandMark size={17} />
      </span>
      <span className="flex flex-col leading-none">
        <span className="text-[17px] font-semibold tracking-tight sm:text-lg">
          <span className="text-theme-accent">moor</span>Ctlr
        </span>
        {withTagline && (
          <span className="mt-1 hidden font-mono text-[9px] font-medium uppercase tracking-[0.16em] text-pg-muted sm:block">
            Agent Console
          </span>
        )}
      </span>
    </Link>
  );
}

export function WelcomeHeader() {
  return (
    <header className="relative z-50">
      <div className="mx-auto flex h-16 w-full max-w-[1180px] items-center justify-between gap-3 px-4 sm:px-4 lg:px-4">
        <WelcomeBrand />

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
          <ThemeToggle variant="public" />
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 bg-[var(--btn-primary-bg)] px-3 py-2 text-[13px] font-semibold text-white no-underline shadow-[0_10px_24px_-12px_rgba(79,70,229,0.55)] transition-[background-color,transform] duration-150 hover:-translate-y-px hover:bg-[var(--btn-primary-hover)] sm:px-4 sm:text-sm"
          >
            Sign in
          </Link>
        </div>
      </div>
    </header>
  );
}
