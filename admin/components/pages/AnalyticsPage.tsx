"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { adminAPI, AgentOperationsSummary } from "@/lib/api";
import { useConsole } from "@/contexts/ConsoleContext";
import { PageHeader } from "@/components/PageHeader";
import { extractErr } from "@/components/ui";
import { Badge, Select } from "@/components/control-plane/shared";
import {
  ModelUsagePanel,
  SessionsPanel,
  ToolReliabilityPanel,
  TraceHealthPanel,
  TraceKindsPanel,
} from "@/components/console/AnalyticsPanels";
import { StageTopologyPanel } from "@/components/console/StageTopologyPanel";
import { BarChart3 } from "lucide-react";

const RANGES = [
  { label: "24h", hours: 24 },
  { label: "7d", hours: 168 },
  { label: "30d", hours: 720 },
];

const RANGE_BTN =
  "inline-flex cursor-pointer items-center gap-1 whitespace-nowrap border px-2 py-1 text-[11px] font-medium leading-normal transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-[0.55] sm:px-2.5 sm:py-1.5 sm:text-base";
const RANGE_ON = "border-[var(--btn-primary-bg)] bg-[var(--btn-primary-bg)] text-white";
const RANGE_OFF = "border-border bg-bg-secondary text-text-primary enabled:hover:bg-bg-hover";
const AGENT_OPTIONS = (agents: { id: string; name: string }[]) => (
  <>
    <option value="">All agents</option>
    {agents.map(a => (
      <option key={a.id} value={a.id}>
        {a.name}
      </option>
    ))}
  </>
);

export function AnalyticsPage() {
  const { overview } = useConsole();
  const stages = overview.catalog.stages;
  const [rangeHours, setRangeHours] = useState(24);
  const [agentFilter, setAgentFilter] = useState("");
  const [summary, setSummary] = useState<AgentOperationsSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async (spin = false) => {
    if (spin) setRefreshing(true);
    try {
      const r = await adminAPI.getAgentOperations(rangeHours, agentFilter || undefined);
      setSummary(r.data);
      setError("");
    } catch (e: unknown) {
      setError(extractErr(e));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [rangeHours, agentFilter]);

  useEffect(() => {
    void load();
    const id = setInterval(() => void load(), 30000);
    return () => clearInterval(id);
  }, [load]);

  const selectedAgent = useMemo(
    () => overview.agents.find(a => a.id === agentFilter),
    [overview.agents, agentFilter]
  );
  const rangeLabel = RANGES.find(r => r.hours === rangeHours)?.label || `${rangeHours}h`;

  return (
    <div>
      <PageHeader
        icon={<BarChart3 size={19} />}
        title="Analytics & Outcomes"
        subtitle="Execution health, model usage, tool reliability, session activity and recorded stage coverage — all computed from durable telemetry, never from inferred activity."
        badge={
          <Badge wrap tone="var(--tone-blue-bright)">
            {rangeLabel} · {selectedAgent ? selectedAgent.name : "all agents"}
          </Badge>
        }
        onRefresh={() => load(true)}
        refreshing={refreshing}
        actions={
          <div className="hidden items-center gap-1.5 sm:flex">
            <Select
              value={agentFilter}
              onChange={e => setAgentFilter(e.target.value)}
              className="w-full min-w-0 sm:w-[170px]"
              aria-label="Analytics agent filter"
            >
              {AGENT_OPTIONS(overview.agents)}
            </Select>
            {RANGES.map(r => (
              <button
                key={r.hours}
                type="button"
                onClick={() => setRangeHours(r.hours)}
                className={`${RANGE_BTN} ${rangeHours === r.hours ? RANGE_ON : RANGE_OFF}`}
              >
                {r.label}
              </button>
            ))}
          </div>
        }
      />
      <div className="mb-2 flex items-center gap-1.5 sm:hidden">
        <Select
          value={agentFilter}
          onChange={e => setAgentFilter(e.target.value)}
          className="min-w-0 flex-1 max-sm:py-1 max-sm:text-xs"
          aria-label="Analytics agent filter (mobile)"
        >
          {AGENT_OPTIONS(overview.agents)}
        </Select>
        <div className="flex shrink-0 items-center gap-1">
          {RANGES.map(r => (
            <button
              key={r.hours}
              type="button"
              onClick={() => setRangeHours(r.hours)}
              className={`${RANGE_BTN} ${rangeHours === r.hours ? RANGE_ON : RANGE_OFF}`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>
      {error && <div className="mb-2 text-xs leading-snug text-[var(--tone-error)] sm:mb-2.5 sm:text-base">{error}</div>}
      {loading && !summary ? (
        <div className="text-xs text-text-muted sm:text-base">Loading analytics…</div>
      ) : summary ? (
        <>
          <TraceHealthPanel
            summary={summary}
            rangeLabel={rangeLabel}
            selectedAgentName={selectedAgent?.name}
          />
          <div className="grid grid-cols-1 gap-x-2 gap-y-0 sm:gap-2 lg:grid-cols-2">
            <ModelUsagePanel models={summary.models} />
            <ToolReliabilityPanel tools={summary.tools} />
          </div>
          <div className="grid grid-cols-1 gap-x-2 gap-y-0 sm:gap-2 lg:grid-cols-2">
            <TraceKindsPanel kinds={summary.kinds} />
            <SessionsPanel sessions={summary.sessions} />
          </div>
          <StageTopologyPanel
            stages={summary.stages}
            workflowStages={stages}
            selectedAgentName={selectedAgent?.name}
          />
        </>
      ) : null}
    </div>
  );
}
