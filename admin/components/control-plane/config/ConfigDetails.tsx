"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import type { RuntimeConfig } from "@/lib/api";
import { Panel, fmtDuration } from "@/components/ui";
import { Badge, Toolbar } from "../shared";
import { Cpu, Gauge, ShieldCheck } from "lucide-react";

const KEY_SOURCE_TEXT: Record<string, string> = {
  dedicated:
    "MOORCTL_SECRET_KEY is set. Provider API keys saved from the console are encrypted with this dedicated key.",
  "jwt-secret-fallback":
    "MOORCTL_SECRET_KEY is not set; provider keys are encrypted with a key derived from MOORCTL_JWT_SECRET. Changing the JWT secret makes previously saved provider keys undecryptable — re-save them in Model Providers.",
  "local-generated":
    "MOORCTL_SECRET_KEY is not set (ephemeral development mode). A random encryption key was generated and stored in agent_meta so saved provider keys survive restarts. Set MOORCTL_SECRET_KEY for production deployments."
};

const LIMIT_LABELS: Record<string, string> = {
  max_workflow_blocks: "Max blocks per workflow",
  max_team_members: "Max members per team",
  max_actions_per_day: "Max guardrail actions per day",
  max_instructions_len: "Max agent instructions length",
  max_provider_models: "Max saved models per connection",
  max_prompt_chars: "Max run prompt length",
  max_agent_iterations: "Max agent iterations"
};

const LINK_CLS =
  "inline-flex items-center gap-0.5 text-[11px] font-medium text-accent no-underline hover:underline sm:text-base";

export function Row({
  label,
  value,
  hint
}: {
  label: string;
  value: ReactNode;
  hint?: string;
}) {
  return (
    <div className="border-b border-border py-1 sm:py-[5px]">
      <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
        <span className="min-w-0 font-mono text-[9px] uppercase leading-snug tracking-wide text-text-muted sm:min-w-[180px] sm:font-sans sm:text-base sm:normal-case sm:tracking-normal sm:leading-normal">
          {label}
        </span>
        <span className="min-w-0 break-words text-right font-mono text-xs leading-snug text-text-primary sm:text-base sm:leading-normal">
          {value}
        </span>
      </div>
      {hint && (
        <div className="mt-0.5 text-[11px] leading-snug text-text-muted sm:text-base sm:leading-normal">
          {hint}
        </div>
      )}
    </div>
  );
}

export function ConfigDetails({ cfg }: { cfg: RuntimeConfig }) {
  return (
    <>
      <div className="grid grid-cols-1 gap-1.5 sm:gap-2 lg:grid-cols-2">
        <Panel
          title="Service & policy"
          subtitle="Runtime identity and catalog sizes"
          right={
            <Badge>
              <Cpu size={11} /> {cfg.service.name}
            </Badge>
          }
        >
          <Row label="Version" value={cfg.service.version} />
          <Row label="Environment" value={cfg.service.app_env} hint="MOORCTL_APP_ENV" />
          <Row label="Uptime" value={fmtDuration(cfg.service.uptime_seconds * 1000)} />
          <Row
            label="Policy version"
            value={cfg.policy_version}
            hint="Shared by the control plane and runtime authorization."
          />
          <Row
            label="Runtime identity"
            value={`${cfg.runtime.name} · ${cfg.runtime.prompt_version}`}
          />
          <Row
            label="Catalogs"
            value={`${cfg.catalogs.stages} stages · ${cfg.catalogs.ai_permissions} AI permissions · ${cfg.catalogs.builtin_skills} built-in skills · ${cfg.catalogs.tools} tools · ${cfg.catalogs.console_tabs} console tabs`}
          />
          <Row
            label="Provider connections"
            value={`${cfg.catalogs.provider_connections} stored`}
          />
        </Panel>

        <Panel
          title="Model provider fallback (environment)"
          subtitle="Used only when no provider connection is stored"
          right={
            <Toolbar>
              <Link href="/providers" className={LINK_CLS}>
                Model Providers →
              </Link>
            </Toolbar>
          }
        >
          <Row label="MOORCTL_LLM_BASE_URL" value={cfg.model_fallback.base_url || "—"} />
          <Row label="MOORCTL_LLM_MODEL" value={cfg.model_fallback.model || "—"} />
          <Row
            label="MOORCTL_LLM_API_KEY"
            value={cfg.model_fallback.has_api_key ? "set (hidden)" : "not set"}
          />
          <Row
            label="Fallback usable"
            value={cfg.model_fallback.configured ? "yes" : "no"}
            hint="Keyless local OpenAI-compatible servers count as usable; api.openai.com requires a key."
          />
          <Row
            label="MOORCTL_LLM_TIMEOUT_SECONDS"
            value={`${cfg.model_fallback.timeout_seconds}s`}
          />
          <Row
            label="MOORCTL_MAX_AGENT_ITERATIONS"
            value={`${cfg.model_fallback.max_agent_iterations}`}
          />
          <Row
            label="Active provider"
            value={`${cfg.runtime.connection_name || "Environment"} · ${
              cfg.runtime.provider === "anthropic" ? "Anthropic" : "OpenAI-compatible"
            } · ${cfg.runtime.model || "no default model"}`}
            hint={
              cfg.runtime.from_environment
                ? "No stored connection exists; the environment fallback is active."
                : "A stored provider connection takes precedence over the environment fallback."
            }
          />
        </Panel>

        <Panel
          title="Provider key encryption"
          subtitle="How API keys saved in Model Providers are protected at rest"
          right={
            <Badge
              tone={
                cfg.secret_encryption.key_source === "dedicated"
                  ? "var(--tone-green-strong)"
                  : "var(--tone-amber-strong)"
              }
            >
              <ShieldCheck size={11} /> {cfg.secret_encryption.key_source}
            </Badge>
          }
        >
          <Row
            label="Algorithm"
            value={cfg.secret_encryption.algorithm}
            hint="Keys are sealed before storage, never returned by the API, and never written to audit entries or traces."
          />
          <Row
            label="Key source"
            value={cfg.secret_encryption.key_source}
            hint={KEY_SOURCE_TEXT[cfg.secret_encryption.key_source] || "Unknown key source."}
          />
          <Row
            label="MOORCTL_SECRET_KEY"
            value={
              cfg.secret_encryption.key_source === "dedicated"
                ? "set (hidden)"
                : "not set"
            }
            hint="Generate with: openssl rand -hex 32"
          />
        </Panel>

        <Panel
          title="Background worker & queues"
          subtitle="Embedded event and job processor"
          right={
            <Toolbar>
              <Link href="/jobs" className={LINK_CLS}>
                Jobs & Events →
              </Link>
            </Toolbar>
          }
        >
          <Row
            label="MOORCTL_WORKER_ENABLED"
            value={cfg.worker.enabled ? "true" : "false"}
          />
          <Row
            label="MOORCTL_WORKER_INTERVAL_SECONDS"
            value={`${cfg.worker.interval_seconds}s`}
            hint="How often due events and jobs are claimed."
          />
          <Row
            label="MOORCTL_PROVIDER_PROBE_INTERVAL_SECONDS"
            value={`${cfg.worker.provider_probe_interval_seconds}s (${Math.round(
              cfg.worker.provider_probe_interval_seconds / 60
            )}m)`}
            hint="How often provider connections are re-probed for health."
          />
          <Row
            label="Job kinds"
            value="provider.probe"
            hint="Provider probes list models using the stored connection and record health (healthy / unhealthy)."
          />
          <Row
            label="Event topics"
            value="provider.created · provider.updated · provider.deleted · agent.run.completed · agent.run.failed"
            hint="Events are recorded before side effects; the worker turns provider changes and failed runs into probe jobs with bounded retries."
          />
        </Panel>
      </div>

      <Panel
        title="Limits"
        subtitle="Server-side bounds applied to requests and stored definitions"
        right={
          <Badge>
            <Gauge size={11} /> enforced server-side
          </Badge>
        }
      >
        <div className="grid grid-cols-2 gap-x-2 sm:gap-x-4 xl:grid-cols-3">
          {Object.entries(cfg.limits).map(([key, value]) => (
            <div
              key={key}
              className="flex flex-col gap-0.5 border-b border-border py-1 sm:flex-row sm:justify-between sm:gap-2 sm:py-[7px]"
            >
              <span
                className="min-w-0 text-[11px] leading-snug text-text-muted sm:text-base sm:leading-normal"
                title={key}
              >
                {LIMIT_LABELS[key] || key}
              </span>
              <span className="shrink-0 font-mono text-xs text-text-primary sm:text-base">
                {value}
              </span>
            </div>
          ))}
        </div>
      </Panel>
    </>
  );
}
