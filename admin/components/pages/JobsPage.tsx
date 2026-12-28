"use client";

import { useCallback, useEffect, useState } from "react";
import {
  adminAPI, EventCounts, EventRecord, Job, JobCounts, ProviderConnection,
} from "@/lib/api";
import { useConsole } from "@/contexts/ConsoleContext";
import { PageHeader } from "@/components/PageHeader";
import { extractErr } from "@/components/ui";
import { Badge, Btn } from "@/components/control-plane/shared";
import { Database, Play } from "lucide-react";
import { JobEventCounts } from "@/components/console/jobs/JobEventCounts";
import { JobsTableSection } from "@/components/console/jobs/JobsTableSection";
import { EventsPanel } from "@/components/console/jobs/EventsPanel";

export function JobsPage() {
  const { overview, notify } = useConsole();
  const canMutate = overview.operator.can_mutate;

  const [jobs, setJobs] = useState<Job[]>([]);
  const [jobCounts, setJobCounts] = useState<JobCounts | null>(null);
  const [events, setEvents] = useState<EventRecord[]>([]);
  const [eventCounts, setEventCounts] = useState<EventCounts | null>(null);
  const [providers, setProviders] = useState<ProviderConnection[]>([]);
  const [jobFilter, setJobFilter] = useState("");
  const [eventFilter, setEventFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async (spin = false) => {
    if (spin) setRefreshing(true);
    try {
      const [jobsRes, evRes, provRes] = await Promise.all([
        adminAPI.listJobs({ limit: 60, status: jobFilter || undefined }),
        adminAPI.listEvents({ limit: 60, status: eventFilter || undefined }),
        adminAPI.listProviders(),
      ]);
      setJobs(jobsRes.data.jobs || []);
      setJobCounts(jobsRes.data.counts);
      setEvents(evRes.data.events || []);
      setEventCounts(evRes.data.counts);
      setProviders(provRes.data.providers || []);
      setError("");
    } catch (e: unknown) {
      setError(extractErr(e));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [jobFilter, eventFilter]);

  useEffect(() => {
    void load();
    const id = setInterval(() => void load(), 5000);
    return () => clearInterval(id);
  }, [load]);

  const retryJob = async (id: string) => {
    setBusy(`${id}:retry`);
    setError("");
    try {
      await adminAPI.retryJob(id);
      notify("Job queued for another attempt.");
      await load();
    } catch (e: unknown) {
      setError(extractErr(e));
    } finally {
      setBusy("");
    }
  };

  const replayEvent = async (id: string) => {
    setBusy(`${id}:replay`);
    setError("");
    try {
      await adminAPI.replayEvent(id);
      notify("Event queued for replay.");
      await load();
    } catch (e: unknown) {
      setError(extractErr(e));
    } finally {
      setBusy("");
    }
  };

  const probeAll = async () => {
    if (providers.length === 0) return;
    setBusy("probe-all");
    setError("");
    try {
      let queued = 0;
      for (const p of providers) {
        const r = await adminAPI.probeProvider(p.id);
        if (!r.data.deduplicated) queued++;
      }
      notify(
        queued > 0
          ? `Queued ${queued} provider probe${queued === 1 ? "" : "s"}.`
          : "Provider probes are already queued.",
      );
      await load();
    } catch (e: unknown) {
      setError(extractErr(e));
    } finally {
      setBusy("");
    }
  };

  return (
    <div>
      <PageHeader
        icon={<Database size={19} />}
        title="Jobs & Events"
        subtitle="background jobs and domain events"
        badge={
          <Badge
            tone={(jobCounts?.dead || 0) + (eventCounts?.dead || 0) > 0
              ? "var(--tone-red-strong)"
              : "var(--tone-green-strong)"}
          >
            {(jobCounts?.queued || 0) + (jobCounts?.running || 0)} active jobs ·{" "}
            {(eventCounts?.pending || 0) + (eventCounts?.processing || 0)} pending events
          </Badge>
        }
        onRefresh={() => load(true)}
        refreshing={refreshing}
        actions={
          canMutate && providers.length > 0 ? (
            <Btn variant="primary" onClick={() => void probeAll()} disabled={busy !== ""}>
              <Play size={12} />{" "}
              {busy === "probe-all"
                ? "Queueing…"
                : `Probe ${providers.length} provider${providers.length === 1 ? "" : "s"}`}
            </Btn>
          ) : undefined
        }
      />
      {error && <div className="mb-2 text-xs leading-snug text-[var(--tone-error)] sm:mb-2.5 sm:text-base sm:leading-normal">{error}</div>}
      {!canMutate && (
        <div className="mb-2 bg-[var(--tint-neutral)] px-2 py-1.5 text-[11px] leading-snug text-text-muted sm:mb-2.5 sm:px-3 sm:py-2 sm:text-base sm:leading-normal">
          Read-only: retrying jobs, replaying events and queueing provider probes require the
          Agent Operations console permission.
        </div>
      )}

      <JobEventCounts jobCounts={jobCounts} eventCounts={eventCounts} />

      <JobsTableSection
        jobs={jobs}
        loading={loading}
        refreshing={refreshing}
        canMutate={canMutate}
        busy={busy}
        jobFilter={jobFilter}
        onJobFilter={setJobFilter}
        onRefresh={() => { void load(true); }}
        onRetry={id => { void retryJob(id); }}
      />

      <EventsPanel
        events={events}
        loading={loading}
        canMutate={canMutate}
        busy={busy}
        eventFilter={eventFilter}
        onEventFilter={setEventFilter}
        onReplay={id => { void replayEvent(id); }}
      />
    </div>
  );
}
