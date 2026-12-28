"use client";

import { Suspense, useCallback, useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { Menu } from "lucide-react";
import { Sidebar } from "@/components/Sidebar";
import { BrandMark } from "@/components/BrandMark";

// Authenticated console shell. Desktop keeps the sticky sidebar from Sidebar;
// phones get a compact top bar whose hamburger opens the sidebar as a slide-over
// drawer (state lives here, the drawer itself renders inside Sidebar).
export function ConsoleShell({
  notice,
  children,
}: {
  notice?: ReactNode;
  children: ReactNode;
}) {
  const [navOpen, setNavOpen] = useState(false);
  const closeNav = useCallback(() => setNavOpen(false), []);

  useEffect(() => {
    if (!navOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [navOpen]);

  return (
    <div className="console-shell flex min-h-screen w-full items-start overflow-x-clip bg-bg-primary font-sans text-text-primary [background-image:var(--console-page-bg)]">
      <Suspense fallback={null}>
        <Sidebar open={navOpen} onClose={closeNav} />
      </Suspense>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 flex h-11 items-center gap-2 border-b border-border bg-bg-primary/95 px-2.5 backdrop-blur-md lg:hidden">
          <button
            type="button"
            onClick={() => setNavOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={navOpen}
            aria-controls="console-mobile-nav"
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center border border-border bg-bg-secondary text-text-primary transition-colors hover:bg-bg-hover"
          >
            <Menu size={18} />
          </button>
          <Link href="/" className="inline-flex min-w-0 items-center gap-2 text-inherit no-underline">
            <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center border border-border bg-[image:var(--theme-accent-grad)] text-white">
              <BrandMark size={15} />
            </span>
            <span className="truncate font-mono text-sm font-bold uppercase leading-none tracking-[0.1em] sm:text-base">
              <span className="text-accent">moor</span>Ctlr
            </span>
          </Link>
        </header>

        <main className="min-w-0 flex-1 px-3 pb-4 pt-3 sm:px-4 sm:pb-4 sm:pt-4">
          {notice && <div className="max-w-[1100px]">{notice}</div>}
          {children}
        </main>
      </div>
    </div>
  );
}
