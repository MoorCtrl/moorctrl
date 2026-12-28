"use client";

import type { AgentTraceSpan, ControlPlaneStage } from "@/lib/api";
import { Empty, Status, fmtCost, fmtDuration } from "@/components/ui";
import { Badge } from "@/components/control-plane/shared";

export function JsonMini({ value, max = 600 }: { value: unknown; max?: number }) {
  let text = "";
  try {
    text = typeof value === "string" ? value : JSON.stringify(value);
  } catch {
    text = String(value);
  }
  if (text.length > max) text = text.slice(0, max) + "…";
  return (
    <pre className="m-0 max-h-[140px] overflow-x-auto whitespace-pre-wrap break-words border-0 border-l border-border bg-[var(--tint-neutral)] px-1.5 py-1 text-[10px] leading-snug sm:py-[5px] sm:text-base sm:leading-relaxed">
      {text || "—"}
    </pre>
  );
}

export function TraceStageStrip({
  stages,
  spans,
  selectedStage,
  onSelectStage,
}: {
  stages: ControlPlaneStage[];
  spans: AgentTraceSpan[];
  selectedStage: string;
  onSelectStage: (key: string) => void;
}) {
  return (
    <div className="flex gap-1 overflow-x-auto pb-1 sm:pb-[3px]">
      {stages.map(stage => {
        const matched = spans.filter(s => stage.span_match.includes(s.stage));
        const failed = matched.some(s => s.status === "failed");
        const running = matched.some(s => s.status === "running");
        const status = failed ? "failed" : running ? "running" : matched.length ? "succeeded" : "skipped";
        const duration = matched.reduce((sum, s) => sum + s.duration_ms, 0);
        const tokens = matched.reduce((sum, s) => sum + s.tokens_in + s.tokens_out, 0);
        const cost = matched.reduce((sum, s) => sum + Number(s.cost_usd || 0), 0);
        const selected = selectedStage === stage.key;
        return (
          <button
            key={stage.key}
            type="button"
            onClick={() => onSelectStage(stage.key)}
            className={`min-w-[92px] shrink-0 cursor-pointer border px-1.5 py-1 text-left text-text-primary transition-colors duration-150 sm:min-w-[122px] sm:px-[7px] sm:py-1.5 ${
              selected ? "border-accent bg-accent/10" : "border-border bg-[var(--tint-neutral)] hover:bg-[var(--tint-neutral-strong)]"
            }`}
          >
            <div className="font-mono text-[9px] uppercase leading-tight tracking-wide text-text-muted sm:text-base sm:leading-relaxed sm:tracking-[0.08em]">
              {stage.label}
            </div>
            <div className="mt-0.5 sm:mt-1">
              <Status value={status} />
            </div>
            <div className="mt-0.5 text-[10px] leading-snug text-text-muted sm:mt-1 sm:text-base sm:leading-relaxed">
              {matched.length ? `${fmtDuration(duration)} · ${tokens} tok` : "no spans"}
            </div>
            <div className="text-[10px] leading-snug text-text-muted sm:text-base sm:leading-relaxed">
              {cost ? fmtCost(cost) : "no cost"}
            </div>
          </button>
        );
      })}
    </div>
  );
}

export function StageDetail({ stage, spans }: { stage?: ControlPlaneStage; spans: AgentTraceSpan[] }) {
  if (!stage) return null;
  const matched = spans.filter(s => stage.span_match.includes(s.stage));
  return (
    <div className="border border-border bg-tint-strong px-2 py-1.5 sm:px-[7px]">
      <div className="mb-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 sm:gap-2">
        <strong className="text-xs leading-snug sm:text-base sm:leading-relaxed">
          {stage.label} · {stage.name}
        </strong>
        <span className="text-[10px] leading-snug text-text-muted sm:text-base sm:leading-relaxed">
          {matched.length} span{matched.length === 1 ? "" : "s"}
        </span>
        <span className="text-[10px] leading-snug text-text-muted sm:text-base sm:leading-relaxed">
          recorded stages: {stage.span_match.join(", ")}
        </span>
      </div>
      <div className="mb-1.5 text-[11px] leading-snug text-text-muted sm:mb-2 sm:text-base sm:leading-normal">
        {stage.description}
      </div>
      {matched.length === 0 ? (
        <Empty>No recorded span for this stage in the selected trace. It was skipped or not reached.</Empty>
      ) : (
        <div className="grid gap-1.5 sm:gap-2">
          {matched.map(span => (
            <div key={span.id} className="border-t border-border pt-1.5">
              <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] leading-snug sm:gap-2 sm:text-base sm:leading-relaxed">
                <strong>{span.name}</strong>
                <Status value={span.status} />
                <span className="text-text-muted">{fmtDuration(span.duration_ms)}</span>
                {span.tool_name && <Badge tone="var(--tone-slate)">tool · {span.tool_name}</Badge>}
                {span.model && (
                  <span className="text-text-muted">
                    {span.model} · {span.prompt_version}
                  </span>
                )}
                {(span.tokens_in > 0 || span.tokens_out > 0) && (
                  <span className="text-text-muted">
                    {span.tokens_in} in / {span.tokens_out} out · {fmtCost(span.cost_usd)}
                  </span>
                )}
              </div>
              {span.error && (
                <div className="mt-[3px] text-[11px] leading-snug text-[var(--tone-error)] sm:text-base sm:leading-relaxed">
                  {span.error}
                </div>
              )}
              <div className="mt-1.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                <div>
                  <div className="mb-[3px] text-[10px] leading-snug text-text-muted sm:text-base sm:leading-relaxed">
                    Input
                  </div>
                  <JsonMini value={span.input} />
                </div>
                <div>
                  <div className="mb-[3px] text-[10px] leading-snug text-text-muted sm:text-base sm:leading-relaxed">
                    Output
                  </div>
                  <JsonMini value={span.output} />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
