"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { adminAPI, AgentTraceRun } from "@/lib/api";
import { useConsole } from "@/contexts/ConsoleContext";
import { PageHeader } from "@/components/PageHeader";
import { RunConsole } from "@/components/RunConsole";
import { Empty, Panel, Status, extractErr, fmtCost, fmtDate, fmtDuration } from "@/components/ui";
import { Badge } from "@/components/control-plane/shared";
import { DataTable, TableRow, Td, Th } from "@/components/console/Table";
import { Play } from "lucide-react";

const LINK_CLS =
  "soft-link inline-flex items-center gap-[3px] text-xs font-medium text-accent no-underline hover:underline sm:text-base";

export function RunPage() {
  const { overview } = useConsole();
  const [traces, setTraces] = useState<AgentTraceRun[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadTraces = useCallback(async (spin = false) => {
    if (spin) setRefreshing(true);
    try {
      const r = await adminAPI.listAgentTraces({ limit: 12 });
      setTraces(r.data.traces || []);
      setError("");
    } catch (e: unknown) {
      setError(extractErr(e));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadTraces();
    const id = setInterval(() => void loadTraces(), 15000);
    return () => clearInterval(id);
  }, [loadTraces]);

  const activeCount = overview.agents.filter(a => a.status === "active").length;
  const providersCount = overview.runtime.providers_count;

  return (
    <div>
      <PageHeader
        icon={<Play size={19} />}
        title="Run Console"
        subtitle="Invoke an active agent through the built-in runtime with a selected provider connection and model. Runs are authorized again on every execution, tools are filtered by effective permissions, and every run is recorded as a durable trace."
        badge={
          <Badge tone="var(--tone-blue-bright)">
            {activeCount} active agents · {providersCount} provider connection{providersCount === 1 ? "" : "s"}
          </Badge>
        }
        onRefresh={() => loadTraces(true)}
        refreshing={refreshing}
      />

      <RunConsole onRunComplete={() => void loadTraces()} />

      <Panel
        title="Recent runs"
        subtitle="Root traces created by runs, newest first. Open one in Execution Traces to inspect its workflow path and spans."
        right={
          <Link href="/traces" className={LINK_CLS}>
            Execution Traces →
          </Link>
        }
      >
        {error && <div className="mb-2 text-xs leading-snug text-[var(--tone-error)] sm:text-base">{error}</div>}
        {loading ? (
          <Empty>Loading recent runs…</Empty>
        ) : traces.length === 0 ? (
          <Empty>No runs recorded yet. Use the run console above to invoke an agent.</Empty>
        ) : (
          <>
            <div className="grid gap-1.5 md:hidden">
              {traces.map(t => (
                <div key={t.trace_id} className="border border-border bg-[var(--tint-neutral)] px-2 py-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <Link
                      href={`/traces?trace=${encodeURIComponent(t.trace_id)}`}
                      className={`${LINK_CLS} min-w-0 truncate font-mono`}
                    >
                      {t.trace_id.slice(0, 10)}…
                    </Link>
                    <Status value={t.status} />
                  </div>
                  <div className="mt-0.5 flex items-center gap-1.5 font-mono leading-snug text-text-muted">
                    <span className="shrink-0 text-xs font-semibold text-text-primary">
                      {fmtDuration(t.duration_ms)}
                    </span>
                    <span className="min-w-0 truncate text-[10px]">
                      {t.total_tokens} tok · {fmtCost(t.total_cost_usd)}
                    </span>
                    <span className="ml-auto shrink-0 whitespace-nowrap text-[9px]">{fmtDate(t.started_at)}</span>
                  </div>
                  <div className="mt-0.5 truncate text-[11px] leading-snug text-text-secondary">
                    {t.agent_name || "—"}
                    {t.team_name ? ` · ${t.team_name}` : ""}
                    <span className="font-mono text-[10px] text-text-muted"> · {t.model || "unknown"}</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="hidden md:block">
              <DataTable
                head={
                  <>
                    <Th>Trace</Th>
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
                  <TableRow key={t.trace_id}>
                    <Td>
                      <Link
                        href={`/traces?trace=${encodeURIComponent(t.trace_id)}`}
                        className={`${LINK_CLS} font-mono`}
                      >
                        {t.trace_id.slice(0, 10)}…
                      </Link>
                    </Td>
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
          </>
        )}
      </Panel>
    </div>
  );
}
