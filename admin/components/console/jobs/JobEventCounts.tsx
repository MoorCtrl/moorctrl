"use client";

import type { EventCounts, JobCounts } from "@/lib/api";
import { KpiTile } from "@/components/console/kit/kpi";

const GROUP_TITLE =
  "mb-1 font-mono text-[10px] font-semibold uppercase leading-normal tracking-wider text-text-secondary sm:mb-1.5 sm:text-base sm:tracking-widest";

export function JobEventCounts({
  jobCounts,
  eventCounts,
}: {
  jobCounts: JobCounts | null;
  eventCounts: EventCounts | null;
}) {
  const queued = jobCounts?.queued ?? 0;
  const runningJobs = jobCounts?.running ?? 0;
  const failedJobs = jobCounts?.failed ?? 0;
  const deadJobs = jobCounts?.dead ?? 0;

  const pending = eventCounts?.pending ?? 0;
  const processing = eventCounts?.processing ?? 0;
  const failedEvents = eventCounts?.failed ?? 0;
  const deadEvents = eventCounts?.dead ?? 0;

  return (
    <section className="mb-2 border-b border-border bg-tint px-2 py-1.5 sm:mb-2.5 sm:px-3 sm:py-2">
      <div className="grid grid-cols-1 gap-2 xl:grid-cols-2 xl:gap-3">
        <div>
          <div className={GROUP_TITLE}>Jobs</div>
          <div className="grid grid-cols-3 gap-1 sm:grid-cols-5 sm:gap-1.5">
            <KpiTile label="Queued" value={queued} tone={queued > 0 ? "var(--tone-amber-strong)" : undefined} compact />
            <KpiTile label="Running" value={runningJobs} tone={runningJobs > 0 ? "var(--tone-blue-bright)" : undefined} compact />
            <KpiTile label="Succeeded" value={jobCounts?.succeeded ?? 0} tone="var(--tone-green-strong)" compact />
            <KpiTile label="Failed" value={failedJobs} tone={failedJobs > 0 ? "var(--tone-amber-strong)" : undefined} compact />
            <KpiTile label="Dead" value={deadJobs} tone={deadJobs > 0 ? "var(--tone-red-strong)" : undefined} compact />
          </div>
        </div>
        <div>
          <div className={GROUP_TITLE}>Events</div>
          <div className="grid grid-cols-3 gap-1 sm:grid-cols-5 sm:gap-1.5">
            <KpiTile label="Pending" value={pending} tone={pending > 0 ? "var(--tone-amber-strong)" : undefined} compact />
            <KpiTile label="Processing" value={processing} tone={processing > 0 ? "var(--tone-blue-bright)" : undefined} compact />
            <KpiTile label="Processed" value={eventCounts?.processed ?? 0} tone="var(--tone-green-strong)" compact />
            <KpiTile label="Failed" value={failedEvents} tone={failedEvents > 0 ? "var(--tone-amber-strong)" : undefined} compact />
            <KpiTile label="Dead" value={deadEvents} tone={deadEvents > 0 ? "var(--tone-red-strong)" : undefined} compact />
          </div>
        </div>
      </div>
    </section>
  );
}
