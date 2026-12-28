"use client";

import { ArrowRight, Bot, Cloud, Database, GitBranch, MessageSquare, ShieldCheck, Users, Wrench } from "lucide-react";
import type {
  ControlPlaneTotals, ProviderConnection, RuntimeConfig, RuntimeIdentity,
} from "@/lib/api";
import { KpiTile } from "@/components/console/kit/kpi";
import { NavChipButton, NavChipLink } from "./NavChips";

const H2_CLS =
  "m-0 font-mono text-[13px] font-semibold uppercase leading-tight tracking-wide text-text-primary sm:text-base sm:leading-normal sm:tracking-widest";
const LEAD_CLS = "mb-1.5 mt-0.5 text-[11px] leading-snug text-text-muted sm:mb-2 sm:text-base sm:leading-relaxed";

function RuntimeItem({ label, value, mono }: { label: string; value: React.ReactNode; mono?: boolean }) {
  return (
    <div className="min-w-0">
      <div className="font-mono text-[9px] uppercase leading-tight tracking-wide text-text-muted sm:text-base sm:leading-normal sm:tracking-widest">{label}</div>
      <div className={`mt-0.5 break-words text-[11px] leading-snug text-text-primary sm:text-base sm:leading-snug ${mono ? "font-mono" : ""}`}>{value}</div>
    </div>
  );
}

export function RuntimeIdentitySection({
  runtime,
  noProvider,
}: {
  runtime: RuntimeIdentity;
  noProvider: boolean;
}) {
  return (
    <section className="mb-2 border-b border-border bg-tint px-2 py-1.5 sm:mb-2.5 sm:px-3 sm:py-2">
      <h3 className={H2_CLS}>One runtime · Any provider</h3>
      <p className={LEAD_CLS}>
        The run console, provider transports, permissioned tools, memory and traces share one runtime identity. Stored provider connections take precedence over the environment fallback.
      </p>
      <div className="mb-1.5 grid grid-cols-2 gap-x-2 gap-y-1.5 sm:mb-2 sm:gap-x-2.5 lg:grid-cols-3 xl:grid-cols-6">
        <RuntimeItem label="Model" value={runtime.model || (noProvider ? "not connected" : "not set")} />
        <RuntimeItem
          label="Provider"
          value={noProvider
            ? "No provider connected"
            : `${runtime.connection_name || "Environment"} · ${runtime.provider === "anthropic" ? "Anthropic" : "OpenAI-compatible"}`}
        />
        <RuntimeItem label="Prompt template" value={runtime.prompt_version} mono />
        <RuntimeItem label="Tools" value={`${runtime.tools.length} registered`} />
        <RuntimeItem label="Memory scopes" value={runtime.memory_scopes.join(" + ")} />
        <RuntimeItem
          label="Connections"
          value={`${runtime.providers_count} stored${runtime.from_environment ? (runtime.llm_configured ? " · env fallback" : " · env fallback not configured") : ""}`}
        />
      </div>
      <div className="grid gap-0.5 text-[10px] leading-snug text-text-muted sm:text-base sm:leading-normal">
        <div><strong className="text-text-primary">Runtime</strong> · {runtime.runtime_capabilities.join(" · ")}</div>
        <div>
          <strong className="text-text-primary">Console</strong> ·{" "}
          {["command_centre", "agent_operations", "providers", "traces", "jobs_events", "memory", "tools", "analytics", "audit", "config"].join(" · ")}
        </div>
      </div>
    </section>
  );
}

export function PriorityWorkspaces({
  counts,
  providers,
  healthyProviders,
  unhealthyProviders,
  defaultProvider,
  runtime,
  cfg,
  onConnectChannel,
}: {
  counts: ControlPlaneTotals;
  providers: ProviderConnection[];
  healthyProviders: number;
  unhealthyProviders: number;
  defaultProvider?: ProviderConnection;
  runtime: RuntimeIdentity;
  cfg: RuntimeConfig | null;
  onConnectChannel: () => void;
}) {
  return (
    <div className="mb-2 sm:mb-2.5">
      <div className="mb-1 flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5 sm:mb-1.5">
        <h2 className={H2_CLS}>Priority workspaces</h2>
        <span className="text-[10px] text-text-muted sm:text-base">Live summaries from recorded state</span>
      </div>
      <div className="grid grid-cols-1 gap-1.5 sm:gap-2 lg:grid-cols-2">
        <section className="min-w-0 border-b border-l-2 border-border border-l-[var(--tone-orange)] bg-tint px-2 py-1.5 sm:px-2.5 sm:py-2">
          <div className="mb-1 flex flex-wrap items-center justify-between gap-1.5 sm:gap-2">
            <h3 className="m-0 font-mono text-xs font-semibold uppercase leading-tight tracking-wide text-[#fdba74] sm:text-base sm:leading-normal sm:tracking-widest">
              AI agents &amp; orchestration
            </h3>
            <NavChipLink href="/operations" className="text-[#fdba74]">
              Open workspace <ArrowRight size={10} aria-hidden="true" className="sm:h-[11px] sm:w-[11px]" />
            </NavChipLink>
          </div>
          <p className="mb-1 mt-0 text-[11px] leading-snug text-text-muted sm:mb-1.5 sm:text-base sm:leading-normal">
            Agents, skills, AI teams and workflow sequences. Open one directly.
          </p>
          <div className="mb-1.5 grid grid-cols-2 gap-1 sm:mb-2 sm:grid-cols-4">
            <KpiTile label="Agents" value={`${counts.agents_active}/${counts.agents}`} compact />
            <KpiTile label="Skills" value={counts.skills} compact />
            <KpiTile label="Teams" value={`${counts.teams_active}/${counts.teams}`} compact />
            <KpiTile label="Workflows" value={`${counts.workflows_published}/${counts.workflows}`} compact />
          </div>
          <div className="flex flex-wrap gap-1">
            <NavChipLink href="/operations?tab=agents"><Bot size={11} aria-hidden="true" className="sm:h-3 sm:w-3" /> AI Agents</NavChipLink>
            <NavChipLink href="/operations?tab=teams"><Users size={11} aria-hidden="true" className="sm:h-3 sm:w-3" /> AI Teams</NavChipLink>
            <NavChipLink href="/operations?tab=workflows"><GitBranch size={11} aria-hidden="true" className="sm:h-3 sm:w-3" /> Workflows &amp; Sequences</NavChipLink>
            <NavChipLink href="/operations?tab=skills"><Wrench size={11} aria-hidden="true" className="sm:h-3 sm:w-3" /> Skills Registry</NavChipLink>
          </div>
          {counts.sensitive_grants > 0 && (
            <div className="mt-1 text-[10px] leading-snug text-text-muted sm:mt-1.5 sm:text-base sm:leading-normal">
              {counts.sensitive_grants} sensitive AI grant{counts.sensitive_grants === 1 ? "" : "s"} held by agents · {counts.external_grants} external · {counts.auto_execution_agents} auto-execution
            </div>
          )}
        </section>

        <section className="min-w-0 border-b border-l-2 border-border border-l-[#2dd4bf] bg-tint px-2 py-1.5 sm:px-2.5 sm:py-2">
          <div className="mb-1 flex flex-wrap items-center justify-between gap-1.5 sm:gap-2">
            <h3 className="m-0 font-mono text-xs font-semibold uppercase leading-tight tracking-wide text-[#5eead4] sm:text-base sm:leading-normal sm:tracking-widest">
              Model providers &amp; health
            </h3>
            <NavChipLink href="/providers" className="text-[#5eead4]">
              Open providers <ArrowRight size={10} aria-hidden="true" className="sm:h-[11px] sm:w-[11px]" />
            </NavChipLink>
          </div>
          <p className="mb-1 mt-0 text-[11px] leading-snug text-text-muted sm:mb-1.5 sm:text-base sm:leading-normal">
            Stored connections, default model and background probe results.{" "}
            {providers.length === 0 && (cfg?.model_fallback.configured ? "Environment fallback is active." : "No provider configured yet.")}
          </p>
          <div className="mb-1.5 grid grid-cols-2 gap-1 sm:mb-2 sm:grid-cols-4">
            <KpiTile label="Connections" value={providers.length} compact />
            <KpiTile label="Healthy" value={healthyProviders} tone="var(--tone-green-strong)" compact />
            <KpiTile label="Unhealthy" value={unhealthyProviders} tone={unhealthyProviders > 0 ? "var(--tone-red-strong)" : undefined} compact />
            <KpiTile label="Default model" value={defaultProvider?.default_model || runtime.model || "-"} compact />
          </div>
          <div className="flex flex-wrap gap-1">
            <NavChipLink href="/providers"><Cloud size={11} aria-hidden="true" className="sm:h-3 sm:w-3" /> Model Providers</NavChipLink>
            <NavChipLink href="/jobs"><Database size={11} aria-hidden="true" className="sm:h-3 sm:w-3" /> Jobs &amp; Events</NavChipLink>
            <NavChipLink href="/policies"><ShieldCheck size={11} aria-hidden="true" className="sm:h-3 sm:w-3" /> Policies &amp; Permissions</NavChipLink>
            <NavChipButton onClick={onConnectChannel}><MessageSquare size={11} aria-hidden="true" className="sm:h-3 sm:w-3" /> SMS / iMessage</NavChipButton>
          </div>
        </section>
      </div>
    </div>
  );
}
