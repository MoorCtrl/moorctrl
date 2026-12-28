"use client";

import { useEffect, useState } from "react";
import { adminAPI, RuntimeConfig } from "@/lib/api";
import { useConsole } from "@/contexts/ConsoleContext";
import { PageHeader } from "@/components/PageHeader";
import { AuditPanel } from "@/components/AuditPanel";
import { Badge, toneTextClass } from "@/components/control-plane/shared";
import { fmtDuration } from "@/components/ui";
import { ScrollText } from "lucide-react";

export function AuditPage() {
  const { overview } = useConsole();
  const { runtime, policy_version } = overview;
  const [cfg, setCfg] = useState<RuntimeConfig | null>(null);

  useEffect(() => {
    let cancelled = false;
    adminAPI
      .getConfig()
      .then(r => {
        if (!cancelled) setCfg(r.data);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  const providerConnected = runtime.providers_count > 0 || runtime.llm_configured;
  const rows: Array<{ label: string; value: string; tone: string }> = [
    { label: "Runtime", value: runtime.name, tone: "var(--tone-teal)" },
    {
      label: "Default provider",
      value: providerConnected
        ? `${runtime.connection_name || "Environment"} · ${runtime.provider === "anthropic" ? "Anthropic Messages API" : "OpenAI-compatible"}`
        : "Not connected",
      tone: providerConnected ? "var(--tone-blue-bright)" : "var(--tone-amber-strong)",
    },
    {
      label: "Default model",
      value: runtime.model || "not set",
      tone: runtime.model ? "var(--tone-iris)" : "var(--tone-amber-strong)",
    },
    {
      label: "Provider ready",
      value: runtime.llm_configured ? "yes" : "no",
      tone: runtime.llm_configured ? "var(--tone-green-strong)" : "var(--tone-red-strong)",
    },
    { label: "Prompt template", value: runtime.prompt_version, tone: "var(--tone-teal)" },
    { label: "Policy version", value: policy_version, tone: "var(--accent)" },
    { label: "Tools registered", value: `${runtime.tools.length}`, tone: "var(--tone-sky)" },
    { label: "Memory scopes", value: runtime.memory_scopes.join(", "), tone: "var(--text-secondary)" },
    {
      label: "Service",
      value: cfg
        ? `v${cfg.service.version} · ${cfg.service.app_env} · uptime ${fmtDuration(cfg.service.uptime_seconds * 1000)}`
        : "not loaded",
      tone: cfg ? "var(--copper-text)" : "var(--text-muted)",
    },
    {
      label: "Worker",
      value: cfg
        ? cfg.worker.enabled
          ? `running · tick ${cfg.worker.interval_seconds}s · probe every ${Math.round(cfg.worker.provider_probe_interval_seconds / 60)}m`
          : "disabled"
        : "not loaded",
      tone: cfg
        ? cfg.worker.enabled
          ? "var(--tone-green-strong)"
          : "var(--tone-amber-strong)"
        : "var(--text-muted)",
    },
  ];

  return (
    <div>
      <PageHeader
        icon={<ScrollText size={19} />}
        title="Audit & Debug"
        subtitle="The debug panel shows the runtime identity and wiring evidence operators usually need when investigating a run."
        badge={
          <Badge tone="var(--tone-blue-bright)">
            {overview.agents.length} agents · {runtime.providers_count} providers
          </Badge>
        }
      />

      <section className="mb-2 border-b border-border bg-tint px-2 py-1.5 sm:mb-2.5 sm:px-3 sm:py-2">
        <h2 className="m-0 mb-1.5 font-mono text-[15px] font-bold uppercase leading-tight tracking-wide text-[var(--tone-iris)] sm:mb-2.5 sm:text-2xl">
          Runtime debug
        </h2>
        <div className="grid grid-cols-1 gap-0 sm:grid-cols-[repeat(auto-fit,minmax(260px,1fr))] sm:gap-x-3.5 sm:gap-y-1">
          {rows.map(row => (
            <div
              key={row.label}
              className="flex items-start justify-between gap-2 border-b border-border py-1 text-[11px] leading-snug sm:flex-wrap sm:justify-start sm:gap-2 sm:py-0.5 sm:text-base sm:leading-normal"
            >
              <span className="shrink-0 text-text-muted sm:min-w-[120px]">{row.label}</span>
              <span className={`min-w-0 break-words text-right font-medium sm:text-left ${toneTextClass(row.tone)}`}>
                {row.value}
              </span>
            </div>
          ))}
        </div>
      </section>

      <AuditPanel />
    </div>
  );
}
