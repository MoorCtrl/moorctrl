"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { AgentTraceRun, EventRecord, Job } from "@/lib/api";
import { fmtDate, fmtDuration } from "@/components/ui";
import { Badge } from "@/components/control-plane/shared";
import { Table, TableScroll, TBody, Td, Th, THead, Tr } from "@/components/console/kit/table";
import { timeAgo } from "./format";

const PANEL_CLS = "mb-2.5 min-w-0 border-b border-border bg-tint px-2 py-1.5 sm:px-3 sm:py-2";
const TITLE_CLS = "m-0 font-mono text-xs font-semibold uppercase leading-tight tracking-wide text-text-secondary sm:text-base sm:leading-normal sm:tracking-widest";
const LINK_CLS = "inline-flex items-center gap-1 text-[11px] font-medium text-accent no-underline hover:underline sm:text-base";
const MONO_STATUS = "whitespace-nowrap font-mono text-[10px] font-semibold uppercase tracking-[0.08em] sm:text-base";

/** Colored status text matching the console status palette. */
function statusTextClass(status: string): string {
  switch (status) {
    case "succeeded":
    case "active":
    case "published":
      return "text-[var(--success)]";
    case "failed":
    case "archived":
    case "disabled":
      return "text-[var(--danger)]";
    case "running":
    case "paused":
      return "text-[var(--warning)]";
    default:
      return "text-text-muted";
  }
}

export function RecentActivity({
  traces,
  jobs,
  events,
}: {
  traces: AgentTraceRun[];
  jobs: Job[];
  events: EventRecord[];
}) {
  return (
    <div className="grid grid-cols-1 gap-1.5 sm:gap-2 lg:grid-cols-2">
      <section className={PANEL_CLS}>
        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-1.5 sm:gap-2">
          <span className={TITLE_CLS}>Recent traces</span>
          <Link href="/traces" className={LINK_CLS}>
            Execution Traces <ArrowRight size={10} aria-hidden="true" className="sm:h-[11px] sm:w-[11px]" />
          </Link>
        </div>
        {traces.length === 0 ? (
          <p className="my-1 text-[11px] leading-snug text-text-muted sm:text-base sm:leading-normal">
            No traces recorded yet. Run an agent to create one.
          </p>
        ) : (
          <>
            {/* Mobile: compact trace rows */}
            <div className="md:hidden">
              {traces.map(t => (
                <Link
                  key={t.trace_id}
                  href={`/traces?trace=${encodeURIComponent(t.trace_id)}`}
                  className="flex items-center gap-2 border-b border-border py-1.5 text-inherit no-underline last:border-b-0"
                >
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-x-1.5">
                      <span className="font-mono text-[11px] font-semibold leading-tight text-accent">{t.trace_id.slice(0, 8)}…</span>
                      <span className="min-w-0 truncate text-[11px] font-medium leading-tight text-text-primary">{t.agent_name || "-"}</span>
                    </span>
                    <span className="mt-0.5 block truncate font-mono text-[10px] leading-tight text-text-muted">{t.model || "-"}</span>
                  </span>
                  <span className={`${MONO_STATUS} ${statusTextClass(t.status)}`}>{t.status}</span>
                  <span className="whitespace-nowrap font-mono text-[10px] tabular-nums text-text-muted sm:text-base">{fmtDuration(t.duration_ms)}</span>
                </Link>
              ))}
            </div>
            {/* Desktop: unchanged table */}
            <div className="hidden md:block">
              <TableScroll label="Recent traces">
                <Table className="min-w-[560px]">
                  <THead>
                    <tr>
                      <Th>Trace</Th>
                      <Th>Agent</Th>
                      <Th>Model</Th>
                      <Th>Status</Th>
                      <Th>Duration</Th>
                    </tr>
                  </THead>
                  <TBody>
                    {traces.map(t => (
                      <Tr key={t.trace_id}>
                        <Td>
                          <Link
                            href={`/traces?trace=${encodeURIComponent(t.trace_id)}`}
                            className="inline-flex items-center gap-1 font-mono text-sm sm:text-base font-medium text-accent no-underline hover:underline"
                          >
                            {t.trace_id.slice(0, 8)}…
                          </Link>
                        </Td>
                        <Td>{t.agent_name || "-"}</Td>
                        <Td className="font-mono text-text-muted">{t.model || "-"}</Td>
                        <Td>
                          <span className={`font-mono text-sm sm:text-base font-semibold uppercase tracking-[0.08em] ${statusTextClass(t.status)}`}>
                            {t.status}
                          </span>
                        </Td>
                        <Td>{fmtDuration(t.duration_ms)}</Td>
                      </Tr>
                    ))}
                  </TBody>
                </Table>
              </TableScroll>
            </div>
          </>
        )}
      </section>

      <section className={PANEL_CLS}>
        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-1.5 sm:gap-2">
          <span className={TITLE_CLS}>Recent jobs &amp; events</span>
          <Link href="/jobs" className={LINK_CLS}>
            Jobs &amp; Events <ArrowRight size={10} aria-hidden="true" className="sm:h-[11px] sm:w-[11px]" />
          </Link>
        </div>
        {jobs.length === 0 && events.length === 0 ? (
          <p className="my-1 text-[11px] leading-snug text-text-muted sm:text-base sm:leading-normal">No jobs or events recorded yet.</p>
        ) : (
          <div className="grid gap-0">
            {jobs.slice(0, 3).map(j => (
              <div key={j.id} className="flex items-center gap-1.5 border-b border-border py-1 text-[11px] sm:gap-2 sm:text-base">
                <Badge tone="var(--tone-blue-bright)">job</Badge>
                <span className="min-w-0 flex-1 truncate font-mono">{j.kind}</span>
                <span className={`${MONO_STATUS} ${statusTextClass(j.status)}`}>{j.status}</span>
                <span className="whitespace-nowrap text-[10px] text-text-muted sm:hidden">{timeAgo(j.created_at)}</span>
                <span className="hidden whitespace-nowrap text-text-muted sm:inline">{fmtDate(j.created_at)}</span>
              </div>
            ))}
            {events.slice(0, 4).map(ev => (
              <div key={ev.id} className="flex items-center gap-1.5 border-b border-border py-1 text-[11px] sm:gap-2 sm:text-base">
                <Badge tone="#c084fc">event</Badge>
                <span className="min-w-0 flex-1 truncate font-mono">{ev.topic}</span>
                <span className={`${MONO_STATUS} ${statusTextClass(ev.status)}`}>{ev.status}</span>
                <span className="whitespace-nowrap text-[10px] text-text-muted sm:hidden">{timeAgo(ev.created_at)}</span>
                <span className="hidden whitespace-nowrap text-text-muted sm:inline">{fmtDate(ev.created_at)}</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
