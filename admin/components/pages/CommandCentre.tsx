"use client";

import { useCallback, useState } from "react";
import { LayoutDashboard } from "lucide-react";
import { useConsole } from "@/contexts/ConsoleContext";
import { PageHeader } from "@/components/PageHeader";
import { Panel, Stat, fmtCost } from "@/components/ui";
import { ConnectModelModal } from "@/components/control-plane/ConnectModelModal";
import { ConnectChannelModal } from "@/components/control-plane/ConnectChannelModal";
import { ActionCards } from "@/components/console/command-centre/ActionCards";
import { PriorityWorkspaces, RuntimeIdentitySection } from "@/components/console/command-centre/RuntimeSections";
import { RuntimeTable } from "@/components/console/command-centre/RuntimeTable";
import { RecentActivity } from "@/components/console/command-centre/RecentActivity";
import { useCommandCentre } from "@/components/console/command-centre/useCommandCentre";

export function CommandCentre() {
  const { notify } = useConsole();
  const cc = useCommandCentre();
  const {
    operator, runtime, catalog, ops, traces, jobs, jobCounts, events,
    providers, channels, pendingApprovals, cfg,
    loading, refreshing, error, load, handleProvidersChanged,
    counts, pendingJobs, pendingEvents, deadJobs, deadEvents,
    unhealthyProviders, healthyProviders, failed24h, running, degraded,
    defaultProvider, connectedChannel, toolCalls24h, serviceUptime, noProvider,
  } = cc;

  const [connectOpen, setConnectOpen] = useState(false);
  const [channelOpen, setChannelOpen] = useState(false);
  const closeConnect = useCallback(() => setConnectOpen(false), []);
  const closeChannel = useCallback(() => setChannelOpen(false), []);

  return (
    <div>
      <PageHeader
        icon={<LayoutDashboard size={19} />}
        title="Command Centre"
        subtitle="Live operational state for moorctrl: runtime, model providers, agents, workflow sequences, memory, jobs and events."
        badge={
          <span
            className={`inline-flex items-center gap-1 border px-1.5 py-0.5 text-[11px] font-bold leading-none sm:px-2 sm:py-1 sm:text-sm ${
              degraded
                ? "border-[color-mix(in_srgb,var(--tone-red-strong)_40%,transparent)] bg-[color-mix(in_srgb,var(--tone-red-strong)_8%,transparent)] text-[var(--tone-red-strong)]"
                : "border-[color-mix(in_srgb,var(--tone-green-strong)_40%,transparent)] bg-[color-mix(in_srgb,var(--tone-green-strong)_8%,transparent)] text-[var(--tone-green-strong)]"
            }`}
          >
            <span className="h-1.5 w-1.5 bg-current sm:h-[7px] sm:w-[7px]" aria-hidden="true" />
            {degraded ? "degraded" : "operational"}
          </span>
        }
        onRefresh={() => load(true)}
        refreshing={refreshing}
      />

      {error && <div className="mb-2 text-xs leading-normal text-[var(--tone-error)] sm:text-base">{error}</div>}
      {loading && !ops ? (
        <div className="text-xs leading-normal text-text-muted sm:text-base">Loading command centre…</div>
      ) : (
        <>
          <div className="mb-2 text-[11px] leading-snug text-text-muted sm:text-base sm:leading-normal">
            {degraded
              ? `${failed24h} failed trace${failed24h === 1 ? "" : "s"} · ${deadJobs} dead job${deadJobs === 1 ? "" : "s"} · ${deadEvents} dead event${deadEvents === 1 ? "" : "s"} · ${unhealthyProviders} unhealthy provider${unhealthyProviders === 1 ? "" : "s"} in the last 24 hours.`
              : "No failed traces, dead queues or unhealthy providers in the last 24 hours."}
          </div>

          {/* Action cards: hairline + 2px rail, no fills, no gradients. The
              model card comes first and doubles as connection status + the
              quick connect entry point (no separate page needed). */}
          <ActionCards
            canMutate={operator.can_mutate}
            providers={providers}
            channels={channels}
            connectedProvider={defaultProvider}
            connectedChannel={connectedChannel}
            onConnectModel={() => setConnectOpen(true)}
            onConnectChannel={() => setChannelOpen(true)}
          />

          <ConnectModelModal
            open={connectOpen}
            canMutate={operator.can_mutate}
            initialProviders={providers}
            onClose={closeConnect}
            onChanged={handleProvidersChanged}
            notify={notify}
          />
          <ConnectChannelModal
            open={channelOpen}
            canMutate={operator.can_mutate}
            initialChannels={channels}
            onClose={closeChannel}
            onChanged={handleProvidersChanged}
            notify={notify}
          />

          <RuntimeIdentitySection runtime={runtime} noProvider={noProvider} />

          <PriorityWorkspaces
            counts={counts}
            providers={providers}
            healthyProviders={healthyProviders}
            unhealthyProviders={unhealthyProviders}
            defaultProvider={defaultProvider}
            runtime={runtime}
            cfg={cfg}
            onConnectChannel={() => setChannelOpen(true)}
          />

          {/* Today */}
          <Panel title="Today" subtitle="Rolling 24 hours · zero means no matching records">
            <div className="grid grid-cols-3 gap-1 sm:grid-cols-4 xl:grid-cols-8">
              <Stat label="Runs" value={ops?.traces.total ?? 0} />
              <Stat label="Succeeded" value={ops?.traces.succeeded ?? 0} tone="var(--tone-green-strong)" />
              <Stat label="Failed" value={ops?.traces.failed ?? 0} tone={(ops?.traces.failed || 0) > 0 ? "var(--tone-red-strong)" : undefined} />
              <Stat label="Tokens" value={ops?.traces.total_tokens ?? 0} />
              <Stat label="Est. cost" value={fmtCost(ops?.traces.total_cost_usd || 0)} />
              <Stat label="Tool calls" value={toolCalls24h} />
              <Stat label="Turns stored" value={ops?.sessions.turns ?? 0} />
              <Stat label="Audit entries" value={ops?.audit_24h ?? 0} />
            </div>
          </Panel>

          {/* Operational state */}
          <Panel tint="accent" title="Operational state" subtitle="Durable counts from traces, jobs, events, provider probes and the audit log">
            <div className="grid grid-cols-3 gap-1 sm:grid-cols-3 lg:grid-cols-5">
              <Stat label="Running traces" value={running} tone={running > 0 ? "var(--tone-blue-bright)" : undefined} />
              <Stat label="Failed traces · 24h" value={failed24h} tone={failed24h > 0 ? "var(--tone-red-strong)" : undefined} />
              <Stat label="Pending jobs" value={pendingJobs} tone={pendingJobs > 0 ? "var(--tone-amber-strong)" : undefined} />
              <Stat label="Dead jobs" value={deadJobs} tone={deadJobs > 0 ? "var(--tone-red-strong)" : undefined} />
              <Stat label="Pending events" value={pendingEvents} tone={pendingEvents > 0 ? "var(--tone-amber-strong)" : undefined} />
              <Stat label="Dead events" value={deadEvents} tone={deadEvents > 0 ? "var(--tone-red-strong)" : undefined} />
              <Stat label="Unhealthy providers" value={unhealthyProviders} tone={unhealthyProviders > 0 ? "var(--tone-red-strong)" : undefined} />
              <Stat label="Pending approvals" value={pendingApprovals} tone={pendingApprovals > 0 ? "var(--tone-amber-strong)" : undefined} />
              <Stat label="Audit · 24h" value={ops?.audit_24h ?? 0} />
            </div>
          </Panel>

          <RuntimeTable
            cfg={cfg}
            ops={ops}
            jobCounts={jobCounts}
            counts={counts}
            runtime={runtime}
            noProvider={noProvider}
            defaultProvider={defaultProvider}
            connectedChannel={connectedChannel}
            stageCount={catalog.stages.length}
            permissionCount={catalog.ai_permissions.length}
            policyVersion={cc.overview.policy_version}
            serviceUptime={serviceUptime}
          />

          <RecentActivity traces={traces} jobs={jobs} events={events} />

          {!operator.can_mutate && (
            <div className="mt-2 text-[11px] leading-snug text-text-muted sm:text-base sm:leading-normal">
              You are signed in with read-only console tabs. Mutations and agent runs require Agent Operations.
            </div>
          )}
        </>
      )}
    </div>
  );
}
