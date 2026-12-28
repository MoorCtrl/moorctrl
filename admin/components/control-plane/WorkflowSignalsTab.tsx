"use client";

import { useEffect, useMemo, useState } from "react";
import { WorkflowSignal, WorkflowSignalsConfig } from "@/lib/api";
import { Empty } from "@/components/ui";
import { ChevronDown } from "lucide-react";
import { SignalTagInput } from "./workflow/SignalTagInput";

// Signals with recorded telemetry (last 7 days). Planned signals are stored in
// the configuration but grouped separately as not yet instrumented.
const INSTRUMENTED_SIGNALS = new Set([
  "inbound_message", "contact_added", "playbook_run", "manual_run", "agent_run", "connected_tool", "web_research",
]);

type Props = {
  config: WorkflowSignalsConfig;
  telemetry: Record<string, number> | null;
  editable: boolean;
  onChange: (next: WorkflowSignalsConfig) => void;
};

export function WorkflowSignalsTab({ config, telemetry, editable, onChange }: Props) {
  const [selectedKey, setSelectedKey] = useState(config.signals[0]?.key || "");
  const [plannedOpen, setPlannedOpen] = useState(false);

  useEffect(() => {
    if (!config.signals.some(s => s.key === selectedKey)) setSelectedKey(config.signals[0]?.key || "");
  }, [config.signals, selectedKey]);

  const activeGroups = useMemo(() => {
    const map = new Map<string, WorkflowSignal[]>();
    for (const signal of config.signals) {
      if (!INSTRUMENTED_SIGNALS.has(signal.key)) continue;
      const list = map.get(signal.category) || [];
      list.push(signal);
      map.set(signal.category, list);
    }
    return Array.from(map.entries());
  }, [config.signals]);

  const plannedSignals = useMemo(
    () => config.signals.filter(signal => !INSTRUMENTED_SIGNALS.has(signal.key)),
    [config.signals]
  );

  const selected = config.signals.find(s => s.key === selectedKey) || config.signals[0] || null;

  const setQuota = (value: number) => {
    const quota = Math.max(1, Math.min(2000, Math.round(value) || 1));
    onChange({ ...config, daily_quota: quota });
  };
  const setSignal = (key: string, patch: Partial<WorkflowSignal>) => {
    onChange({ ...config, signals: config.signals.map(s => (s.key === key ? { ...s, ...patch } : s)) });
  };

  const signalRow = (signal: WorkflowSignal) => (
    <div
      key={signal.key}
      data-signal-key={signal.key}
      className={`flex items-center gap-1.5 border-b border-border px-2 py-1.5 last:border-b-0 sm:gap-2 sm:px-3 sm:py-2 ${selected?.key === signal.key ? "bg-tint-strong" : "hover:bg-tint"}`}
    >
      <input
        type="checkbox"
        checked={signal.enabled}
        disabled={!editable}
        aria-label={`Enable ${signal.label}`}
        onChange={e => setSignal(signal.key, { enabled: e.target.checked })}
        className="accent-[var(--accent)]"
      />
      <button
        type="button"
        onClick={() => setSelectedKey(signal.key)}
        className="flex min-w-0 flex-1 cursor-pointer items-center justify-between gap-2 border-0 bg-transparent p-0 text-left"
      >
        <span className="min-w-0 flex-1 truncate text-xs font-medium text-text-primary sm:text-base">{signal.label}</span>
        <span className="shrink-0 font-mono text-[10px] text-text-muted sm:text-base">{signal.tracked.length}</span>
      </button>
    </div>
  );

  return (
    <div className="grid gap-1.5 sm:gap-2">
      <section className="border border-border bg-bg-primary px-2 py-1.5 sm:px-3 sm:py-2.5">
        <div className="font-mono text-[10px] font-semibold uppercase leading-snug tracking-[0.08em] text-[var(--copper-text)] sm:text-base">
          Daily check budget
        </div>
        <div className="mt-1.5 flex flex-wrap items-center gap-1.5 sm:mt-2 sm:gap-2.5">
          <input
            type="range"
            min={1}
            max={2000}
            value={config.daily_quota}
            disabled={!editable}
            onChange={e => setQuota(Number(e.target.value))}
            aria-label="Daily signal checks slider"
            className="min-w-0 flex-1 accent-[var(--accent)] sm:min-w-[180px]"
          />
          <input
            type="number"
            min={1}
            max={2000}
            value={config.daily_quota}
            disabled={!editable}
            onChange={e => setQuota(Number(e.target.value))}
            aria-label="Daily signal checks number"
            className="w-[68px] border border-border bg-bg-secondary px-1.5 py-1 font-[inherit] text-xs text-text-primary outline-none disabled:opacity-60 sm:w-[90px] sm:px-2.5 sm:py-1.5 sm:text-base"
          />
          <span className="text-[11px] text-text-muted sm:text-base">checks / day</span>
        </div>
        <div className="mt-0.5 text-[11px] leading-snug text-text-muted sm:mt-1 sm:text-base sm:leading-normal">
          Auto-split across signals based on useful results.{!editable && " Read-only."}
        </div>
      </section>

      <div className="grid gap-1.5 sm:gap-2 md:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] md:items-start">
        <section className="overflow-hidden border border-border bg-bg-primary">
          {activeGroups.map(([category, signals], groupIndex) => (
            <div key={category}>
              <div className={`bg-bg-secondary px-2 py-1 font-mono text-[10px] font-medium uppercase leading-snug tracking-[0.08em] text-[var(--copper-text)] sm:px-3 sm:py-1.5 sm:text-base ${groupIndex > 0 ? "border-t border-border" : ""}`}>
                {category}
              </div>
              {signals.map(signalRow)}
            </div>
          ))}
          {plannedSignals.length > 0 && (
            <div>
              <button
                type="button"
                onClick={() => setPlannedOpen(v => !v)}
                aria-expanded={plannedOpen}
                className="flex w-full cursor-pointer items-center gap-1.5 border-0 border-t border-border bg-bg-secondary px-2 py-1 text-left font-mono text-[10px] font-medium uppercase leading-snug tracking-[0.08em] text-text-muted hover:text-text-primary sm:px-3 sm:py-1.5 sm:text-base"
              >
                <ChevronDown
                  size={12}
                  aria-hidden="true"
                  className={`shrink-0 transition-transform duration-150 sm:h-[13px] sm:w-[13px] ${plannedOpen ? "rotate-0" : "-rotate-90"}`}
                />
                Planned ({plannedSignals.length})
              </button>
              {plannedOpen && plannedSignals.map(signalRow)}
            </div>
          )}
          {activeGroups.length === 0 && plannedSignals.length === 0 && (
            <Empty>No signals are available for this workflow.</Empty>
          )}
        </section>

        <section className="border border-border bg-bg-primary p-2 sm:p-3">
          {!selected ? <Empty>Select a signal to inspect it.</Empty> : (
            <div className="grid gap-1.5 sm:gap-2.5">
              <div className="flex flex-wrap items-center justify-between gap-1.5 sm:gap-2">
                <strong className="text-xs font-semibold leading-snug text-[var(--copper-text)] sm:text-base">{selected.label}</strong>
                <button
                  type="button"
                  role="switch"
                  aria-checked={selected.enabled}
                  aria-label={`${selected.enabled ? "Disable" : "Enable"} ${selected.label}`}
                  disabled={!editable}
                  onClick={() => setSignal(selected.key, { enabled: !selected.enabled })}
                  className={`inline-flex cursor-pointer items-center gap-1.5 border border-border px-1.5 py-0.5 text-[11px] font-semibold leading-normal disabled:cursor-not-allowed disabled:opacity-55 sm:px-2 sm:py-1 sm:text-base ${selected.enabled ? "text-[var(--tone-green-strong)]" : "text-[var(--tone-red-strong)]"}`}
                >
                  <span
                    aria-hidden="true"
                    className={`inline-block h-2 w-2 ${selected.enabled ? "bg-[var(--tone-green-strong)]" : "bg-[var(--tone-slate)]"}`}
                  />
                  {selected.enabled ? "On" : "Off"}
                </button>
              </div>
              <p className="m-0 text-xs leading-snug text-text-secondary sm:text-base sm:leading-relaxed">{selected.description}</p>
              {!INSTRUMENTED_SIGNALS.has(selected.key) && (
                <div className="border border-border border-l-2 border-l-[var(--tone-amber-strong)] bg-tint px-2 py-1.5 text-[11px] leading-snug text-text-secondary sm:px-2.5 sm:py-2 sm:text-base sm:leading-normal">
                  This signal is not implemented by the workflow runtime yet. Enabling it saves a planned rule for this workflow instead of silently ignoring the trigger.
                </div>
              )}
              <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
                <div className="bg-tint-strong px-2 py-1.5 sm:px-3 sm:py-2">
                  <div className="font-mono text-[9px] font-medium uppercase leading-snug tracking-[0.08em] text-text-muted sm:text-base">Tracked sources</div>
                  <div className="mt-0.5 text-sm font-semibold leading-snug text-text-primary sm:mt-1 sm:text-base">{selected.tracked.length}</div>
                </div>
                <div className="bg-tint-strong px-2 py-1.5 sm:px-3 sm:py-2">
                  <div className="font-mono text-[9px] font-medium uppercase leading-snug tracking-[0.08em] text-text-muted sm:text-base">Checks (7d)</div>
                  <div className="mt-0.5 text-sm font-semibold leading-snug text-text-primary sm:mt-1 sm:text-base">
                    {telemetry && telemetry[selected.key] !== undefined ? String(telemetry[selected.key]) : "—"}
                  </div>
                </div>
              </div>
              <SignalTagInput
                label="Tracked accounts / keywords"
                values={selected.tracked}
                disabled={!editable}
                placeholder="Add source (Enter or comma)"
                onChange={values => setSignal(selected.key, { tracked: values })}
              />
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
