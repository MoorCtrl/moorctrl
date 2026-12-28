"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";
import { cn } from "@/lib/cn";

// Sun/moon theme toggle. Both icons are always in the DOM and switched by CSS
// from the html.dark / html.light class so the pre-hydration script never
// causes an icon flash or hydration mismatch.
export function ThemeToggle({ labelMode = false, variant = "public", className = "" }: {
  labelMode?: boolean;
  variant?: "public" | "auth" | "nav";
  className?: string;
}) {
  const { resolved, toggle } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const next = resolved === "dark" ? "light" : "dark";

  const base = "theme-toggle inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 border border-transparent bg-transparent p-0 transition-colors duration-150";
  const variantCls = variant === "nav"
    ? "nav-item h-auto w-full justify-start gap-2.5 px-2.5 py-1.5 text-sm sm:text-base font-medium leading-normal text-[var(--nav-item-color)] hover:border-transparent hover:bg-tint-strong hover:text-text-primary"
    : variant === "auth"
      ? "h-[34px] w-[34px] text-[#3a3a3a] hover:border-black/[0.08] hover:bg-black/[0.05] dark:text-[#b0aecb] dark:hover:border-white/[0.12] dark:hover:bg-white/[0.07] dark:hover:text-white"
      : "h-[34px] w-[34px] text-[var(--pg-ink,var(--theme-text))] hover:border-[var(--pg-line,var(--theme-border))] hover:bg-[var(--pg-line,var(--tint-neutral-strong))]";
  const labelCls = labelMode && variant !== "nav" ? "w-auto gap-1.5 px-2 text-sm sm:text-base font-medium" : "";
  const iconCls = `theme-icon h-4 w-4 ${variant === "nav" ? "text-[var(--nav-item-icon)]" : ""}`;

  return (
    <button
      type="button"
      className={cn(base, variantCls, labelMode && "label", labelCls, className)}
      onClick={toggle}
      aria-label={mounted ? `Switch to ${next} mode` : "Toggle color theme"}
      title={mounted ? `Switch to ${next} mode` : "Toggle color theme"}
    >
      <Sun size={16} strokeWidth={1.8} className={cn(iconCls, "theme-sun hidden dark:block")} aria-hidden="true" />
      <Moon size={16} strokeWidth={1.8} className={cn(iconCls, "theme-moon block dark:hidden")} aria-hidden="true" />
      {labelMode && (
        <span className="theme-toggle-label" aria-hidden="true">
          <span className="theme-label-to-light hidden dark:inline">Light mode</span>
          <span className="theme-label-to-dark inline dark:hidden">Dark mode</span>
        </span>
      )}
    </button>
  );
}
