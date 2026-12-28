"use client";

import { useCallback, useEffect, useState } from "react";
import { adminAPI, RuntimeConfig } from "@/lib/api";
import { useConsole } from "@/contexts/ConsoleContext";
import { PageHeader } from "@/components/PageHeader";
import { Empty, extractErr } from "@/components/ui";
import { Badge, Btn } from "@/components/control-plane/shared";
import { ConfigDetails } from "@/components/control-plane/config/ConfigDetails";
import { Cloud, Database, Settings } from "lucide-react";

export function ConfigPage() {
  const { overview } = useConsole();
  const [cfg, setCfg] = useState<RuntimeConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async (spin = false) => {
    if (spin) setRefreshing(true);
    try {
      const r = await adminAPI.getConfig();
      setCfg(r.data);
      setError("");
    } catch (e: unknown) {
      setError(extractErr(e));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div>
      <PageHeader
        icon={<Settings size={19} />}
        title="Configuration"
        subtitle="Read-only runtime configuration resolved from environment variables and stored connections. Secrets are never shown — only presence flags and the source of the encryption key."
        badge={
          <Badge tone="var(--tone-blue-bright)">
            {cfg
              ? `v${cfg.service.version} · ${cfg.service.app_env}`
              : overview.policy_version}
          </Badge>
        }
        onRefresh={() => load(true)}
        refreshing={refreshing}
      />
      {error && (
        <div className="mb-2 text-xs font-medium leading-snug text-[var(--tone-error)] sm:mb-2.5 sm:text-base sm:leading-normal">
          {error}
        </div>
      )}
      {loading && !cfg ? (
        <Empty>Loading configuration…</Empty>
      ) : (
        cfg && (
          <>
            <ConfigDetails cfg={cfg} />

            <div className="mt-1.5 flex flex-col gap-1 text-[11px] leading-snug text-text-muted sm:mt-2 sm:flex-row sm:flex-wrap sm:gap-2 sm:text-base sm:leading-normal">
              <span>
                <Cloud size={11} className="inline align-[-1px]" aria-hidden="true" />{" "}
                Model providers and fallback are documented in{" "}
                <code>docs/api.md</code>.
              </span>
              <span>
                <Database size={11} className="inline align-[-1px]" aria-hidden="true" />{" "}
                Durable queues are managed from Jobs &amp; Events.
              </span>
              <span>
                <Btn variant="ghost" onClick={() => load(true)} disabled={refreshing}>
                  Reload config
                </Btn>
              </span>
            </div>
          </>
        )
      )}
    </div>
  );
}
