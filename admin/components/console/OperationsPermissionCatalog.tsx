"use client";

import { useMemo } from "react";
import type { ControlPlaneOverview } from "@/lib/api";
import { RiskPill } from "@/components/control-plane/shared";

const CONSOLE_TAB_LABELS: Record<string, string> = {
  "agent:/operations": "Agent Operations",
  "agent:/policies": "Policies & Permissions",
};

const CATALOG_COLS =
  "grid grid-cols-[minmax(0,1.9fr)_minmax(0,1.4fr)_minmax(0,0.8fr)_minmax(0,0.7fr)_minmax(0,0.75fr)_minmax(0,1.65fr)_minmax(0,0.9fr)] items-start gap-x-4";

const MOBILE_EXTERNAL =
  "inline-flex items-center whitespace-nowrap bg-[color-mix(in_srgb,#c084fc_16%,transparent)] px-1 py-0.5 font-mono text-[9px] font-semibold uppercase leading-none text-[#c084fc]";

export function OperationsPermissionCatalog({ overview }: { overview: ControlPlaneOverview }) {
  const { catalog, agents } = overview;
  const grantCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const agent of agents) {
      for (const key of agent.effective_permissions) {
        counts.set(key, (counts.get(key) || 0) + 1);
      }
    }
    return counts;
  }, [agents]);

  const requirementFor = (requires: string[]) =>
    requires.length === 0
      ? "Agent Operations (or super admin)"
      : `${requires.map(r => CONSOLE_TAB_LABELS[r] || r).join(" + ")} (or super admin)`;

  return (
    <section className="mt-3 sm:mt-4" aria-labelledby="ai-permission-catalog-title">
      <h2
        id="ai-permission-catalog-title"
        className="m-0 text-base sm:text-2xl font-semibold leading-tight text-text-primary"
      >
        AI Permission Catalog
      </h2>
      <p className="m-0 mt-0.5 text-xs sm:mt-1 sm:text-base font-medium leading-snug text-text-muted">
        Explicit capability grants for AI agents and required operator permissions.
      </p>

      {/* Mobile: compact catalog cards */}
      <div className="mt-2 grid gap-1.5 sm:hidden">
        {catalog.ai_permissions.map(perm => {
          const held = grantCounts.get(perm.key) || 0;
          const requirement = requirementFor(perm.requires);
          return (
            <article key={perm.key} className="min-w-0 bg-[var(--tint-neutral)] px-2.5 py-2">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[13px] font-semibold leading-snug text-text-primary">{perm.label}</div>
                  <div className="break-all font-mono text-[10px] leading-snug text-text-secondary">{perm.key}</div>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <RiskPill risk={perm.risk} />
                  {perm.external && <span className={MOBILE_EXTERNAL}>External</span>}
                </div>
              </div>
              <p className="m-0 mt-1 text-xs font-medium leading-snug text-text-muted">{perm.description}</p>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[10px] leading-snug text-text-muted">
                <span className="bg-[var(--tint-neutral-strong)] px-1 py-0.5 text-text-secondary">{perm.group}</span>
                <span>
                  {held} {held === 1 ? "agent" : "agents"}
                </span>
                <span className="min-w-0">Console: <span className="text-text-secondary">{requirement}</span></span>
              </div>
            </article>
          );
        })}
      </div>

      {/* Desktop: original catalog table */}
      <div className="mt-3 hidden overflow-x-auto sm:block">
        <div className="min-w-[980px]">
          <div
            className={`${CATALOG_COLS} bg-[var(--tint-neutral-strong)] px-3 py-2 font-mono text-sm sm:text-base font-medium uppercase leading-normal tracking-wider text-text-muted`}
          >
            <span>Capability</span>
            <span>Key</span>
            <span>Group</span>
            <span>Risk</span>
            <span>Side Effect</span>
            <span>Console Access Required</span>
            <span>Held By Agents</span>
          </div>
          {catalog.ai_permissions.map((perm, index) => {
            const held = grantCounts.get(perm.key) || 0;
            const requirement = requirementFor(perm.requires);
            return (
              <div
                key={perm.key}
                className={`${CATALOG_COLS} px-3 py-2.5 text-sm sm:text-base leading-normal text-text-primary ${
                  index % 2 === 1 ? "bg-[var(--tint-neutral)]" : "bg-transparent"
                }`}
              >
                <div>
                  <div className="font-semibold leading-snug text-text-primary">{perm.label}</div>
                  <div className="mt-0.5 max-w-[360px] text-sm sm:text-base font-medium leading-snug text-text-muted">
                    {perm.description}
                  </div>
                </div>
                <div className="font-mono text-sm sm:text-base text-text-secondary">{perm.key}</div>
                <div className="text-text-secondary">{perm.group}</div>
                <div>
                  <RiskPill risk={perm.risk} />
                </div>
                <div>
                  {perm.external ? (
                    <span className="bg-[color-mix(in_srgb,#c084fc_16%,transparent)] px-2 py-0.5 font-mono text-sm sm:text-base font-semibold text-[#c084fc]">
                      External
                    </span>
                  ) : (
                    <span className="font-mono text-sm sm:text-base text-text-muted">None</span>
                  )}
                </div>
                <div className="text-text-secondary">{requirement}</div>
                <div>
                  <span className="inline-flex items-center whitespace-nowrap bg-[var(--tint-neutral-strong)] px-2 py-0.5 font-mono text-sm sm:text-base font-medium leading-normal text-text-primary">
                    {held} {held === 1 ? "agent" : "agents"}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
