"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { adminAPI, AgentTraceDetail, AgentTraceRun, AgentTraceSpan } from "@/lib/api";
import { useConsole } from "@/contexts/ConsoleContext";
import { PageHeader } from "@/components/PageHeader";
import { Empty, Panel, Status, extractErr, fmtCost, fmtDate, fmtDuration } from "@/components/ui";
import { Badge, Select } from "@/components/control-plane/shared";
import { TraceDetailPanel } from "@/components/console/TraceDetailPanel";
import { DataTable, TableRow, Td, Th } from "@/components/console/Table";
import { Activity } from "lucide-react";

export function TracesPage() {
  const { overview } = useConsole();
  const searchParams = useSearchParams();
  const stages = overview.catalog.stages;
  const stageByKey = useMemo(() => new Map(stages.map(s => [s.key, s])), [stages]);
  const agentByID = useMemo(() => new Map(overview.agents.map(a => [a.id, a])), [overview.agents]);

  const [statusFilter, setStatusFilter] = useState("");
  const [agentFilter, setAgentFilter] = useState("");
  const [traces, setTraces] = useState<AgentTraceRun[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [selectedTraceID, setSelectedTraceID] = useState(searchParams.get("trace") || "");
  const [detail, setDetail] = useState<AgentTraceDetail | null>(null);
  const [spans, setSpans] = useState<AgentTraceSpan[]>([]);
  const [detailLoading, setDetailLoading] = useState(false);
  const [selectedStage, setSelectedStage] = useState("");

  const loadTraces = useCallback(async (spin = false) => {
    if (spin) setRefreshing(true);
    try {
      const r = await adminAPI.listAgentTraces({
        limit: 50,
        status: statusFilter || undefined,
        agent_id: agentFilter || undefined,
      });
      setTraces(r.data.traces || []);
      setError("");
    } catch (e: unknown) {
      setError(extractErr(e));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [statusFilter, agentFilter]);

  useEffect(() => {
    void loadTraces();
  }, [loadTraces]);

  // Keep a valid selected trace (honouring ?trace=<id> deep links).
  useEffect(() => {
    if (selectedTraceID && traces.some(t => t.trace_id === selectedTraceID)) return;
    if (traces.length > 0) setSelectedTraceID(traces[0].trace_id);
    else if (!loading) {
      setDetail(null);
      setSpans([]);
    }
  }, [traces, selectedTraceID, loading]);

  useEffect(() => {
    if (!selectedTraceID) return;
    let cancelled = false;
    setDetailLoading(true);
    (async () => {
      try {
        const r = await adminAPI.getAgentTrace(selectedTraceID);
        if (cancelled) return;
        setDetail(r.data.trace);
        setSpans(r.data.spans || []);
      } catch {
        if (!cancelled) {
          setDetail(null);
          setSpans([]);
        }
      } finally {
        if (!cancelled) setDetailLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [selectedTraceID]);

  // Focus the first workflow stage that has recorded spans for this trace.
  useEffect(() => {
    if (spans.length === 0) return;
    setSelectedStage(prev => {
      const prevDefinition = stages.find(s => s.key === prev);
      if (prevDefinition && spans.some(sp => prevDefinition.span_match.includes(sp.stage))) return prev;
      const firstMatched = stages.find(s => spans.some(sp => s.span_match.includes(sp.stage)));
      return firstMatched ? firstMatched.key : prev || stages[0]?.key || "";
    });
  }, [spans, stages]);

  const selectTrace = (id: string) => {
    setSelectedTraceID(id);
    setDetail(null);
    setSpans([]);
    window.history.replaceState(null, "", id ? `/traces?trace=${encodeURIComponent(id)}` : "/traces");
  };

  return (
    <div>
      <PageHeader
        icon={<Activity size={19} />}
        title="Execution Traces"
        subtitle="Every run records a durable root trace with spans, model calls, token usage, estimated cost and stage detail. Select a trace to inspect its workflow path; stages without recorded spans are shown as skipped, never inferred."
        badge={
          <Badge tone="var(--tone-blue-bright)">
            <Activity size={11} /> {traces.length} traces
          </Badge>
        }
        onRefresh={() => loadTraces(true)}
        refreshing={refreshing}
      />
      {error && <div className="mb-2 text-xs leading-snug text-[var(--tone-error)] sm:mb-2.5 sm:text-base">{error}</div>}

      <Panel
        title="Trace archive"
        subtitle="Newest root traces first. Filters apply to the archive query."
        right={
          <div className="grid w-full grid-cols-2 gap-1.5 sm:flex sm:w-auto sm:flex-row sm:flex-wrap sm:items-center">
            <Select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="w-full min-w-0 max-sm:py-1 max-sm:text-xs sm:w-[140px]"
              aria-label="Filter by status"
            >
              <option value="">All statuses</option>
              <option value="succeeded">succeeded</option>
              <option value="failed">failed</option>
              <option value="running">running</option>
              <option value="cancelled">cancelled</option>
            </Select>
            <Select
              value={agentFilter}
              onChange={e => setAgentFilter(e.target.value)}
              className="w-full min-w-0 max-sm:py-1 max-sm:text-xs sm:w-[180px]"
              aria-label="Filter by agent"
            >
              <option value="">All agents</option>
              {overview.agents.map(a => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </Select>
          </div>
        }
      >
        {loading ? (
          <Empty>Loading traces…</Empty>
        ) : traces.length === 0 ? (
          <Empty>No traces match this query. Run an agent from the Run Console to record one.</Empty>
        ) : (
          <>
            <div className="hidden md:block">
              <DataTable
                head={
                  <>
                    <Th>Trace</Th>
                    <Th>Kind</Th>
                    <Th>Agent</Th>
                    <Th>Provider / model</Th>
                    <Th>Status</Th>
                    <Th>Duration</Th>
                    <Th>Tokens</Th>
                    <Th>Est. cost</Th>
                    <Th>Started</Th>
                  </>
                }
              >
                {traces.map(t => (
                  <TableRow
                    key={t.trace_id}
                    onClick={() => selectTrace(t.trace_id)}
                    className={`cursor-pointer ${
                      selectedTraceID === t.trace_id
                        ? "bg-bg-tertiary"
                        : "bg-transparent hover:bg-[var(--tint-neutral)]"
                    }`}
                  >
                    <Td className="font-mono text-accent">{t.trace_id.slice(0, 12)}…</Td>
                    <Td>{t.kind}</Td>
                    <Td>
                      {t.agent_name || "—"}
                      {t.team_name ? ` · ${t.team_name}` : ""}
                    </Td>
                    <Td className="font-mono text-sm sm:text-base">{t.model || "unknown"}</Td>
                    <Td>
                      <Status value={t.status} />
                    </Td>
                    <Td>{fmtDuration(t.duration_ms)}</Td>
                    <Td>{t.total_tokens}</Td>
                    <Td>{fmtCost(t.total_cost_usd)}</Td>
                    <Td className="whitespace-nowrap">{fmtDate(t.started_at)}</Td>
                  </TableRow>
                ))}
              </DataTable>
            </div>

            <div className="grid gap-1.5 md:hidden">
              {traces.map(t => (
                <button
                  key={t.trace_id}
                  type="button"
                  onClick={() => selectTrace(t.trace_id)}
                  className={`w-full cursor-pointer border px-2 py-1.5 text-left transition-colors duration-150 ${
                    selectedTraceID === t.trace_id
                      ? "border-accent bg-bg-tertiary"
                      : "border-border bg-[var(--tint-neutral)] hover:bg-[var(--tint-neutral-strong)]"
                  }`}
                >
                  <span className="flex items-center justify-between gap-2">
                    <span className="min-w-0 truncate font-mono text-xs font-semibold text-accent">
                      {t.trace_id.slice(0, 12)}…
                    </span>
                    <Status value={t.status} />
                  </span>
                  <span className="mt-0.5 flex items-center gap-1.5 font-mono leading-snug text-text-muted">
                    <span className="shrink-0 text-xs font-semibold text-text-primary">
                      {fmtDuration(t.duration_ms)}
                    </span>
                    <span className="min-w-0 truncate text-[10px]">
                      {t.total_tokens} tok · {fmtCost(t.total_cost_usd)}
                    </span>
                    <span className="ml-auto shrink-0 text-[9px] uppercase tracking-wide">{t.kind}</span>
                  </span>
                  <span className="mt-0.5 flex items-center gap-2 leading-snug">
                    <span className="min-w-0 truncate text-[11px] text-text-secondary">
                      {t.agent_name || "—"}
                      {t.team_name ? ` · ${t.team_name}` : ""}
                      <span className="font-mono text-[10px] text-text-muted"> · {t.model || "unknown"}</span>
                    </span>
                    <span className="ml-auto shrink-0 whitespace-nowrap font-mono text-[9px] text-text-muted">
                      {fmtDate(t.started_at)}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          </>
        )}
      </Panel>

      {selectedTraceID && (
        <TraceDetailPanel
          selectedTraceID={selectedTraceID}
          detail={detail}
          spans={spans}
          detailLoading={detailLoading}
          stages={stages}
          stageByKey={stageByKey}
          agentByID={agentByID}
          selectedStage={selectedStage}
          onSelectStage={setSelectedStage}
        />
      )}
    </div>
  );
}
