"use client";

import type { ReactNode } from "react";
import type {
  AgentOperationsSummary, ChannelConnection, ControlPlaneTotals, JobCounts,
  ProviderConnection, RuntimeConfig, RuntimeIdentity,
} from "@/lib/api";
import { Panel, fmtDuration } from "@/components/ui";
import { Badge, toneTextClass } from "@/components/control-plane/shared";
import { Table, TableScroll, TBody, Td, Th, THead, Tr } from "@/components/console/kit/table";
import { channelCapLabel, timeAgo } from "./format";

function StateText({ tone, children }: { tone: string; children: ReactNode }) {
  return (
    <span className={`whitespace-nowrap font-mono text-[10px] font-semibold uppercase tracking-[0.08em] sm:text-base ${toneTextClass(tone)}`}>
      {children}
    </span>
  );
}

const GREEN = "var(--tone-green-strong)";
const AMBER = "var(--tone-amber-strong)";

interface RuntimeRow {
  name: string;
  role: ReactNode;
  mode: string;
  state: string;
  tone: string;
  evidence: ReactNode;
}

export function RuntimeTable({
  cfg,
  ops,
  jobCounts,
  counts,
  runtime,
  noProvider,
  defaultProvider,
  connectedChannel,
  stageCount,
  permissionCount,
  policyVersion,
  serviceUptime,
}: {
  cfg: RuntimeConfig | null;
  ops: AgentOperationsSummary | null;
  jobCounts: JobCounts | null;
  counts: ControlPlaneTotals;
  runtime: RuntimeIdentity;
  noProvider: boolean;
  defaultProvider?: ProviderConnection;
  connectedChannel?: ChannelConnection;
  stageCount: number;
  permissionCount: number;
  policyVersion: string;
  serviceUptime: number;
}) {
  const rows: RuntimeRow[] = [
    {
      name: "Agent API",
      role: "REST JSON API",
      mode: "deterministic",
      state: "running",
      tone: GREEN,
      evidence: <>v{cfg?.service.version || ops?.service.version || "0.1.0"} · uptime {fmtDuration(serviceUptime * 1000)}</>,
    },
    {
      name: "Embedded worker",
      role: "Events → jobs · provider probes",
      mode: "at-least-once",
      state: cfg?.worker.enabled ? "running" : "disabled",
      tone: cfg?.worker.enabled ? GREEN : AMBER,
      evidence: <>tick {cfg?.worker.interval_seconds ?? "n/a"}s · probe every {cfg ? Math.round(cfg.worker.provider_probe_interval_seconds / 60) : "n/a"}m · {jobCounts?.succeeded ?? 0} jobs succeeded</>,
    },
    {
      name: "PostgreSQL",
      role: "Control plane, traces, memory, queues",
      mode: "durable",
      state: "running",
      tone: GREEN,
      evidence: <>{ops?.traces.total ?? 0} traces · {ops?.sessions.turns ?? 0} turns · {counts.agents} agents · {counts.workflows} workflows</>,
    },
    {
      name: "Default provider",
      role: noProvider
        ? "Not connected"
        : `${runtime.connection_name || "Environment"} · ${runtime.provider === "anthropic" ? "Anthropic Messages API" : "OpenAI-compatible"}`,
      mode: "per run",
      state: runtime.llm_configured ? "ready" : "incomplete",
      tone: runtime.llm_configured ? GREEN : AMBER,
      evidence: noProvider
        ? "Click Connect a model above, or set MOORCTL_LLM_API_KEY on the server"
        : <>{runtime.model || "no default model"}{defaultProvider ? ` · probe ${defaultProvider.health_status} (${timeAgo(defaultProvider.last_checked_at)})` : " · environment fallback"}</>,
    },
    {
      name: "Messaging channel",
      role: connectedChannel ? `${connectedChannel.name} · Photon` : "Not connected",
      mode: "webhook + API",
      state: connectedChannel ? (connectedChannel.status === "configured" ? "ready" : "disabled") : "not connected",
      tone: connectedChannel && connectedChannel.status === "configured" ? GREEN : AMBER,
      evidence: connectedChannel
        ? <>{connectedChannel.capabilities.map(channelCapLabel).join(" · ")}{connectedChannel.is_default ? " · default" : " · not default"} · {connectedChannel.last_event_at ? `last webhook ${timeAgo(connectedChannel.last_event_at)}` : "no webhook events yet"}</>
        : "Click Connect SMS / iMessage above. A webhook URL is ready as soon as Photon is connected.",
    },
    {
      name: "Control plane",
      role: "Catalog + policy engine",
      mode: "deterministic",
      state: "running",
      tone: GREEN,
      evidence: <span className="font-mono">{stageCount} stages · {permissionCount} AI permissions · policy {policyVersion}</span>,
    },
  ];

  return (
    <Panel
      title="Agent runtime"
      subtitle="Configured components and recorded evidence. A component is not marked ready unless there is evidence."
    >
      {/* Mobile: compact component list */}
      <div className="grid gap-1 md:hidden">
        {rows.map(row => (
          <div key={row.name} className="min-w-0 border-l-2 border-l-[var(--tone-slate)] bg-tint-strong px-2 py-1.5">
            <div className="flex items-center justify-between gap-2">
              <strong className="min-w-0 break-words text-xs font-semibold leading-tight text-text-primary">{row.name}</strong>
              <StateText tone={row.tone}>{row.state}</StateText>
            </div>
            <div className="mt-0.5 break-words text-[11px] leading-snug text-text-secondary">{row.role}</div>
            <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
              <Badge tone="var(--tone-slate)">{row.mode}</Badge>
              <span className="min-w-0 break-words text-[10px] leading-snug text-text-muted">{row.evidence}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop: unchanged table */}
      <div className="hidden md:block">
        <TableScroll label="Agent runtime components">
          <Table className="min-w-[860px]">
            <THead>
              <tr>
                <Th>Component</Th>
                <Th>Role</Th>
                <Th>Mode</Th>
                <Th>State</Th>
                <Th>Recorded evidence</Th>
              </tr>
            </THead>
            <TBody>
              {rows.map(row => (
                <Tr key={row.name}>
                  <Td><strong>{row.name}</strong></Td>
                  <Td>{row.role}</Td>
                  <Td><Badge tone="var(--tone-slate)">{row.mode}</Badge></Td>
                  <Td><StateText tone={row.tone}>{row.state}</StateText></Td>
                  <Td className="text-text-muted">{row.evidence}</Td>
                </Tr>
              ))}
            </TBody>
          </Table>
        </TableScroll>
      </div>
    </Panel>
  );
}
