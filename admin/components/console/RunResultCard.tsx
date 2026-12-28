"use client";

import Link from "next/link";
import type { RunAgentResult } from "@/lib/api";
import { Badge, autonomyLabel, autonomyTone, statusTone } from "@/components/control-plane/shared";
import { fmtCost, fmtDuration } from "@/components/ui";

export function RunResultCard({ result }: { result: RunAgentResult }) {
  return (
    <div className="mt-2 border border-border border-l-2 border-l-accent bg-[var(--tint-neutral)] px-2 py-2 sm:px-2.5">
      <div className="mb-1.5 flex flex-wrap items-center gap-1 sm:mb-2 sm:gap-1.5">
        <Badge tone={statusTone("active")}>{result.status}</Badge>
        <Badge wrap>{result.model}</Badge>
        <Badge wrap tone="var(--tone-blue-bright)">
          {result.connection_name || "Environment"} ·{" "}
          {result.provider === "anthropic" ? "Anthropic" : "OpenAI-compatible"}
        </Badge>
        {result.team_name && <Badge wrap tone="#c084fc">team · {result.team_name}</Badge>}
        <Badge tone={autonomyTone(result.autonomy)}>{autonomyLabel(result.autonomy)}</Badge>
        {result.approval_required && (
          <Badge wrap tone="var(--tone-amber-strong)">important operations require human approval</Badge>
        )}
        <Link
          href={`/traces?trace=${encodeURIComponent(result.trace_id)}`}
          className="soft-link inline-flex items-center gap-[3px] font-mono text-xs font-medium text-accent no-underline hover:underline sm:text-base"
        >
          trace {result.trace_id.slice(0, 8)}… →
        </Link>
      </div>
      <div className="mb-1.5 flex flex-wrap gap-x-2 gap-y-0.5 text-[10px] leading-snug text-text-muted sm:mb-2 sm:gap-2 sm:text-base sm:leading-relaxed">
        <span>steps: {result.iterations}</span>
        <span>
          tokens: {result.tokens_in} in / {result.tokens_out} out
        </span>
        <span>est. cost: {fmtCost(result.cost_usd)}</span>
        <span>duration: {fmtDuration(result.duration_ms)}</span>
        <span className="break-all">session: {result.session_id}</span>
      </div>
      <div className="whitespace-pre-wrap break-words text-[13px] leading-relaxed text-text-primary sm:text-base">
        {result.response}
      </div>
      {result.tool_calls.length > 0 && (
        <div className="mt-2 border-t border-border pt-1.5">
          <div className="mb-1 font-mono text-[9px] uppercase tracking-wider text-text-muted sm:mb-1.5 sm:text-base sm:tracking-[0.5px]">
            Tool calls
          </div>
          <div className="grid gap-1 sm:gap-1.5">
            {result.tool_calls.map((tc, i) => (
              <div
                key={i}
                className="border border-border bg-[var(--tint-neutral-strong)] px-2 py-1 text-[11px] leading-snug sm:border-0 sm:bg-transparent sm:px-0 sm:py-0 sm:text-base sm:leading-normal"
              >
                <span
                  className={tc.ok ? "text-[var(--tone-green-strong)]" : "text-[var(--tone-red-strong)]"}
                >
                  {tc.ok ? "✓" : "✕"}
                </span>{" "}
                <strong className="font-mono">{tc.name}</strong>
                <span className="text-text-muted"> ({fmtDuration(tc.duration_ms)})</span>{" "}
                <span className="break-all font-mono text-[10px] text-text-secondary sm:text-base">{tc.arguments}</span>
                <div
                  className={`ml-3.5 whitespace-pre-wrap text-[10px] leading-snug sm:text-base sm:leading-normal ${
                    tc.ok ? "text-text-secondary" : "text-[var(--tone-error)]"
                  }`}
                >
                  {tc.result_preview}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
