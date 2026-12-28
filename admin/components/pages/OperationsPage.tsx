"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useConsole } from "@/contexts/ConsoleContext";
import { AgentsPanel } from "@/components/control-plane/AgentsPanel";
import { SkillsPanel } from "@/components/control-plane/SkillsPanel";
import { TeamsPanel } from "@/components/control-plane/TeamsPanel";
import { WorkflowsPanel } from "@/components/control-plane/WorkflowsPanel";
import { toneTextClass } from "@/components/control-plane/shared";
import { OperationsKpis } from "@/components/console/OperationsKpis";
import { OperationsPermissionCatalog } from "@/components/console/OperationsPermissionCatalog";
import { Bot, GitBranch, Users, Wrench } from "lucide-react";

type TabKey = "agents" | "skills" | "teams" | "workflows";

const TABS: Array<{ key: TabKey; label: string; icon: typeof Bot; tone: string }> = [
  { key: "agents", label: "AI agents", icon: Bot, tone: "var(--tone-green-strong)" },
  { key: "skills", label: "Skills", icon: Wrench, tone: "var(--tone-iris)" },
  { key: "teams", label: "AI teams", icon: Users, tone: "var(--tone-teal)" },
  { key: "workflows", label: "Workflows & sequences", icon: GitBranch, tone: "var(--tone-orange)" },
];

export function OperationsPage() {
  const { overview, reload, notify } = useConsole();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const requested = searchParams.get("tab") || "";

  const initial: TabKey = (TABS.some(t => t.key === requested) ? requested : "agents") as TabKey;
  const [tab, setTab] = useState<TabKey>(initial);

  // Legacy deep links: ?tab=security now lives on /policies.
  useEffect(() => {
    if (requested === "security") {
      router.replace("/policies");
      return;
    }
    if (!requested) {
      if (tab !== "agents") setTab("agents");
      return;
    }
    if (TABS.some(t => t.key === requested) && requested !== tab) {
      setTab(requested as TabKey);
    }
  }, [requested, router, tab]);

  const selectTab = (next: TabKey) => {
    setTab(next);
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", next);
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const counts: Record<TabKey, number> = {
    agents: overview.agents.length,
    skills: overview.skills.length,
    teams: overview.teams.length,
    workflows: overview.workflows.length,
  };

  return (
    <div>
      <div className="mb-2.5 flex flex-wrap items-start justify-between gap-x-3 gap-y-1.5 sm:mb-3 sm:gap-3">
        <div className="min-w-0">
          <h1 className="m-0 text-[17px] font-semibold leading-tight tracking-tight text-text-primary sm:text-4xl">
            Agent Operations
          </h1>
          <p className="m-0 mt-0.5 text-xs font-medium leading-snug text-text-muted sm:mt-1 sm:text-base">
            Govern and compose AI agents, capabilities, teams, and execution workflows.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-medium leading-normal text-text-muted sm:gap-2 sm:pt-1 sm:text-base">
          <span className="bg-[var(--tint-neutral-strong)] px-1.5 py-0.5 font-mono text-[10px] leading-normal text-text-secondary sm:px-2.5 sm:py-1 sm:text-base">
            {overview.policy_version}
          </span>
          <span>
            {overview.catalog.ai_permissions.length} AI permissions · {overview.catalog.stages.length} stages
          </span>
        </div>
      </div>

      <div
        className="mb-3 flex flex-wrap items-center gap-1.5 sm:gap-1"
        role="tablist"
        aria-label="Agent Operations sections"
      >
        {TABS.map(t => {
          const Icon = t.icon;
          const active = tab === t.key;
          return (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => selectTab(t.key)}
              className={`relative inline-flex cursor-pointer items-center gap-1 px-2 pb-1.5 pt-1 text-[11px] leading-normal transition-[color,opacity] duration-150 sm:gap-1.5 sm:px-3 sm:pb-2 sm:pt-1.5 sm:text-base ${
                active
                  ? "bg-[var(--tint-neutral-strong)] font-semibold sm:bg-transparent"
                  : "bg-[var(--tint-neutral)] font-medium opacity-75 hover:opacity-100 sm:bg-transparent"
              } ${toneTextClass(t.tone)}`}
            >
              <Icon size={14} aria-hidden="true" className="h-3 w-3 shrink-0 sm:h-3.5 sm:w-3.5" />{" "}
              <span className="whitespace-nowrap">{t.label}</span>
              <span className="bg-bg-primary/70 px-1 font-mono text-[10px] leading-normal sm:bg-[var(--tint-neutral-strong)] sm:px-1.5 sm:text-base">
                {counts[t.key]}
              </span>
              {active && (
                <span className="absolute inset-x-2 bottom-0 h-0.5 bg-current" aria-hidden="true" />
              )}
            </button>
          );
        })}
      </div>

      <OperationsKpis overview={overview} />

      {tab === "agents" && <AgentsPanel overview={overview} reload={reload} notify={notify} />}
      {tab === "skills" && <SkillsPanel overview={overview} reload={reload} notify={notify} />}
      {tab === "teams" && <TeamsPanel overview={overview} reload={reload} notify={notify} />}
      {tab === "workflows" && <WorkflowsPanel overview={overview} reload={reload} notify={notify} />}

      {tab === "agents" && <OperationsPermissionCatalog overview={overview} />}
    </div>
  );
}
