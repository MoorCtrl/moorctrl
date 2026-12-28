"use client";

import type { ReactNode } from "react";
import type {
  AgentOperationsSummary,
  OperationsKindStat,
  OperationsModelStat,
  OperationsSessions,
  OperationsToolStat,
} from "@/lib/api";
import { Empty, Panel, fmtCost, fmtDuration, fmtEpoch } from "@/components/ui";
import { CompactStat } from "@/components/console/CompactStat";
import { DataTable, TableRow, Td, Th } from "@/components/console/Table";

function MobileRow({
  title,
  metaTitle,
  mono,
  children,
}: {
  title: string;
  metaTitle: string;
  mono?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="border border-border bg-tint-strong px-2 py-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <strong
          className={`min-w-0 break-words text-xs font-semibold leading-snug text-text-primary ${
            mono ? "break-all font-mono" : ""
          }`}
        >
          {title}
        </strong>
        <span className="shrink-0 font-mono text-[11px] leading-snug text-text-primary">{metaTitle}</span>
      </div>
      <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[10px] leading-snug text-text-muted">
        {children}
      </div>
    </div>
  );
}

export function TraceHealthPanel({
  summary,
  rangeLabel,
  selectedAgentName,
}: {
  summary: AgentOperationsSummary;
  rangeLabel: string;
  selectedAgentName?: string;
}) {
  const health = summary.traces;
  return (
    <Panel
      title={`Trace health · ${rangeLabel}`}
      subtitle={
        selectedAgentName
          ? `Durable root traces attributed to ${selectedAgentName}`
          : "Durable root traces in the selected window"
      }
    >
      <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-[repeat(auto-fit,minmax(140px,1fr))] sm:gap-2">
        <CompactStat label="Total traces" value={health.total} />
        <CompactStat label="Succeeded" value={health.succeeded} tone="var(--tone-green-strong)" />
        <CompactStat
          label="Failed"
          value={health.failed}
          tone={health.failed ? "var(--tone-red-strong)" : undefined}
        />
        <CompactStat
          label="Running"
          value={health.running}
          tone={health.running ? "var(--tone-amber-strong)" : undefined}
        />
        <CompactStat label="Avg duration" value={health.total ? fmtDuration(health.avg_duration_ms) : "—"} />
        <CompactStat label="Tokens" value={health.total_tokens} />
        <CompactStat label="Estimated cost" value={health.total ? fmtCost(health.total_cost_usd) : "—"} />
        <CompactStat label="Audit entries · 24h" value={summary.audit_24h ?? 0} />
      </div>
      <p className="mb-0 mt-2 text-[11px] leading-snug text-text-muted sm:mt-2.5 sm:text-base sm:leading-normal">
        {summary.cost_note}
      </p>
      <p className="mb-0 mt-1 text-[10px] leading-snug text-text-muted sm:text-base">
        Service {summary.service.name} v{summary.service.version} · uptime{" "}
        {fmtDuration(summary.service.uptime_seconds * 1000)} · prompt template{" "}
        {summary.runtime.prompt_version}
        {health.total > 0
          ? ` · success rate ${((health.succeeded / health.total) * 100).toFixed(1)}%`
          : ""}
      </p>
    </Panel>
  );
}

export function ModelUsagePanel({ models }: { models: OperationsModelStat[] }) {
  return (
    <Panel title="Model usage" subtitle="Recorded provider calls with parsed usage metadata">
      {models.length === 0 ? (
        <Empty>No model calls recorded in this window.</Empty>
      ) : (
        <>
          <div className="grid gap-1.5 md:hidden">
            {models.map(m => (
              <MobileRow
                key={`${m.provider}/${m.model}`}
                title={m.model || "unknown"}
                metaTitle={fmtCost(m.cost_usd)}
              >
                <span className="break-all">{m.provider}</span>
                <span>{m.calls} calls</span>
                {m.failed > 0 && (
                  <span className="font-semibold text-[var(--tone-red-strong)]">{m.failed} failed</span>
                )}
                <span>{m.tokens_in} in / {m.tokens_out} out</span>
                <span>{fmtDuration(m.avg_duration_ms)}</span>
              </MobileRow>
            ))}
          </div>
          <div className="hidden md:block">
            <DataTable
              head={
                <>
                  <Th>Provider / model</Th>
                  <Th>Calls</Th>
                  <Th>Failed</Th>
                  <Th>Tokens in</Th>
                  <Th>Tokens out</Th>
                  <Th>Est. cost</Th>
                  <Th>Avg duration</Th>
                </>
              }
            >
              {models.map(m => (
                <TableRow key={`${m.provider}/${m.model}`}>
                  <Td>
                    <strong>{m.model || "unknown"}</strong>
                    <div className="text-sm sm:text-base text-text-muted">{m.provider}</div>
                  </Td>
                  <Td>{m.calls}</Td>
                  <Td>
                    {m.failed > 0 ? (
                      <span className="font-semibold text-[var(--tone-red-strong)]">{m.failed} failed</span>
                    ) : (
                      <span className="text-text-muted">0</span>
                    )}
                  </Td>
                  <Td>{m.tokens_in}</Td>
                  <Td>{m.tokens_out}</Td>
                  <Td>{fmtCost(m.cost_usd)}</Td>
                  <Td>{fmtDuration(m.avg_duration_ms)}</Td>
                </TableRow>
              ))}
            </DataTable>
          </div>
        </>
      )}
    </Panel>
  );
}

export function ToolReliabilityPanel({ tools }: { tools: OperationsToolStat[] }) {
  return (
    <Panel title="Tool reliability" subtitle="Tool spans recorded during agent runs">
      {tools.length === 0 ? (
        <Empty>No tool spans recorded in this window.</Empty>
      ) : (
        <>
          <div className="grid gap-1.5 md:hidden">
            {tools.map(t => (
              <MobileRow
                key={t.tool_name}
                title={t.tool_name}
                metaTitle={fmtDuration(t.avg_duration_ms)}
                mono
              >
                <span>{t.calls} calls</span>
                <span>{t.failed} failed</span>
                <span>{t.calls ? `${((t.failed / t.calls) * 100).toFixed(1)}% failure rate` : "no calls"}</span>
              </MobileRow>
            ))}
          </div>
          <div className="hidden md:block">
            <DataTable
              head={
                <>
                  <Th>Tool</Th>
                  <Th>Calls</Th>
                  <Th>Failed</Th>
                  <Th>Failure rate</Th>
                  <Th>Avg duration</Th>
                </>
              }
            >
              {tools.map(t => (
                <TableRow key={t.tool_name}>
                  <Td>
                    <strong className="font-mono text-sm sm:text-base">{t.tool_name}</strong>
                  </Td>
                  <Td>{t.calls}</Td>
                  <Td>{t.failed}</Td>
                  <Td>{t.calls ? `${((t.failed / t.calls) * 100).toFixed(1)}%` : "—"}</Td>
                  <Td>{fmtDuration(t.avg_duration_ms)}</Td>
                </TableRow>
              ))}
            </DataTable>
          </div>
        </>
      )}
    </Panel>
  );
}

export function TraceKindsPanel({ kinds }: { kinds: OperationsKindStat[] }) {
  return (
    <Panel title="Trace kinds" subtitle="Root operation categories recorded in this window">
      {kinds.length === 0 ? (
        <Empty>No traces in this window.</Empty>
      ) : (
        <>
          <div className="grid gap-1.5 md:hidden">
            {kinds.map(k => (
              <MobileRow key={k.kind} title={k.kind} metaTitle={`${k.total} total`}>
                <span>{k.failed} failed</span>
                <span>{k.running} running</span>
                <span>avg {fmtDuration(k.avg_duration_ms)}</span>
              </MobileRow>
            ))}
          </div>
          <div className="hidden md:block">
            <DataTable
              head={
                <>
                  <Th>Kind</Th>
                  <Th>Total</Th>
                  <Th>Failed</Th>
                  <Th>Running</Th>
                  <Th>Avg</Th>
                </>
              }
            >
              {kinds.map(k => (
                <TableRow key={k.kind}>
                  <Td>
                    <strong>{k.kind}</strong>
                  </Td>
                  <Td>{k.total}</Td>
                  <Td>{k.failed}</Td>
                  <Td>{k.running}</Td>
                  <Td>{fmtDuration(k.avg_duration_ms)}</Td>
                </TableRow>
              ))}
            </DataTable>
          </div>
        </>
      )}
    </Panel>
  );
}

export function SessionsPanel({ sessions }: { sessions: OperationsSessions }) {
  return (
    <Panel title="Conversation sessions" subtitle="Recorded conversation memory">
      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-[repeat(auto-fit,minmax(110px,1fr))] sm:gap-2">
        <CompactStat label="Sessions" value={sessions.sessions} />
        <CompactStat label="Turns" value={sessions.turns} />
        <CompactStat label="Tokens" value={sessions.tokens} />
        <CompactStat label="Last turn" value={fmtEpoch(sessions.last_turn_at)} />
      </div>
      <p className="mb-0 mt-2 text-[11px] leading-snug text-text-muted sm:mt-2.5 sm:text-base sm:leading-normal">
        Session counts come from durable conversation turns stored per agent + session. Explore them in
        Memory Explorer.
      </p>
    </Panel>
  );
}
