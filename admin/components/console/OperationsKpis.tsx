"use client";

import type { ReactNode } from "react";
import { Bot, GitBranch, Globe, ShieldAlert, TriangleAlert, Users } from "lucide-react";
import type { ControlPlaneOverview } from "@/lib/api";

type KpiTone = "green" | "amber" | "blue" | "rose" | "teal" | "copper";

const KPI_TONE: Record<KpiTone, string> = {
  green: "text-[var(--tone-green-strong)]",
  amber: "text-[var(--tone-amber-strong)]",
  blue: "text-[var(--tone-blue-bright)]",
  rose: "text-[var(--tone-red-strong)]",
  teal: "text-[var(--tone-teal)]",
  copper: "text-[var(--tone-orange)]",
};

type Kpi = {
  label: string;
  value: string | number;
  sub: string;
  tone: KpiTone;
  icon: ReactNode;
};

export function OperationsKpis({ overview }: { overview: ControlPlaneOverview }) {
  const totals = overview.security.totals;
  const waived = totals.waived_approval_agents ?? 0;
  const approvalPct = totals.agents > 0 ? Math.round(((totals.agents - waived) / totals.agents) * 100) : 100;

  const cards: Kpi[] = [
    {
      label: "Active Agents",
      value: `${totals.agents_active} / ${totals.agents}`,
      sub: `${totals.agents_draft} draft · ${totals.agents_paused} paused`,
      tone: "green",
      icon: <Bot size={14} aria-hidden="true" />,
    },
    {
      label: "Sensitive Grants",
      value: totals.sensitive_grants ?? 0,
      sub: "High/critical permissions",
      tone: "amber",
      icon: <TriangleAlert size={14} aria-hidden="true" />,
    },
    {
      label: "External Grants",
      value: totals.external_grants ?? 0,
      sub: "Reaches external providers",
      tone: "blue",
      icon: <Globe size={14} aria-hidden="true" />,
    },
    {
      label: "Waived Approvals",
      value: waived,
      sub: `Require human approval: ${approvalPct}%`,
      tone: "rose",
      icon: <ShieldAlert size={14} aria-hidden="true" />,
    },
    {
      label: "Active Teams",
      value: `${totals.teams_active} / ${totals.teams}`,
      sub: "Authorized teams",
      tone: "teal",
      icon: <Users size={14} aria-hidden="true" />,
    },
    {
      label: "Published Workflows",
      value: `${totals.workflows_published} / ${totals.workflows}`,
      sub: "Active sequences",
      tone: "copper",
      icon: <GitBranch size={14} aria-hidden="true" />,
    },
  ];

  return (
    <div className="mb-3 grid grid-cols-3 gap-1.5 sm:mb-4 sm:grid-cols-3 sm:gap-2 xl:grid-cols-6">
      {cards.map(card => (
        <div
          key={card.label}
          className={`min-w-0 bg-[var(--tint-neutral)] px-2 py-1.5 sm:px-3 sm:py-2.5 ${KPI_TONE[card.tone]}`}
        >
          <div className="flex items-start justify-between gap-1 sm:gap-2">
            <span className="line-clamp-2 min-w-0 flex-1 text-[9px] font-semibold uppercase leading-[1.15] text-text-secondary sm:line-clamp-none sm:block sm:text-base sm:font-medium sm:normal-case sm:leading-normal">
              {card.label}
            </span>
            <span className="mt-0.5 hidden shrink-0 text-current sm:inline">{card.icon}</span>
          </div>
          <div className="mt-0.5 text-[15px] font-semibold leading-tight tabular-nums text-current sm:mt-1 sm:text-3xl">
            {card.value}
          </div>
          <div className="mt-0.5 line-clamp-1 text-[9px] font-medium leading-tight text-text-muted sm:mt-1 sm:line-clamp-none sm:block sm:text-base sm:leading-snug">
            {card.sub}
          </div>
        </div>
      ))}
    </div>
  );
}
