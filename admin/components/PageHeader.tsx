"use client";

import type { ReactNode } from "react";
import { RefreshCw } from "lucide-react";

export function PageHeader({
  icon,
  title,
  subtitle,
  badge,
  onRefresh,
  refreshing,
  actions,
}: {
  icon?: ReactNode;
  title: string;
  subtitle?: ReactNode;
  badge?: ReactNode;
  onRefresh?: () => void | Promise<void>;
  refreshing?: boolean;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-2 flex flex-wrap items-start justify-between gap-x-2 gap-y-1.5 sm:mb-2.5 sm:gap-x-3 sm:gap-y-2">
      <div className="min-w-0 flex-1 basis-[200px] sm:basis-[260px]">
        <h1 className="m-0 flex min-w-0 flex-wrap items-center gap-1.5 text-base font-semibold leading-tight tracking-tight sm:gap-2 sm:text-3xl lg:text-4xl [&>svg]:h-4 [&>svg]:w-4 sm:[&>svg]:h-5 sm:[&>svg]:w-5">
          {icon}
          <span className="min-w-0 break-words">{title}</span>
        </h1>
        {subtitle && (
          <p className="mb-0 mt-1 line-clamp-2 max-w-[900px] text-xs leading-snug text-[var(--copper-text-strong)] sm:mt-1.5 sm:line-clamp-none sm:text-base sm:leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>
      {(badge || onRefresh || actions) && (
        <div className="flex max-w-full flex-wrap items-center gap-1 sm:gap-1.5 [&_button]:text-xs sm:[&_button]:text-sm [&>span]:text-[11px] sm:[&>span]:text-sm">
          {badge}
          {onRefresh && (
            <button
              type="button"
              className="inline-flex cursor-pointer items-center gap-1 whitespace-nowrap bg-bg-secondary px-2 py-1 text-xs font-medium leading-normal text-text-primary enabled:hover:bg-bg-hover disabled:cursor-not-allowed disabled:opacity-[0.55] sm:gap-1.5 sm:px-3 sm:py-1.5 sm:text-sm"
              onClick={() => void onRefresh()}
              disabled={refreshing}
            >
              <RefreshCw size={12} /> {refreshing ? "Refreshing…" : "Refresh"}
            </button>
          )}
          {actions}
        </div>
      )}
    </div>
  );
}
