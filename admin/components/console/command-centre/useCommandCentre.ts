"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  adminAPI,
  AgentOperationsSummary,
  AgentTraceRun,
  ChannelConnection,
  EventCounts,
  EventRecord,
  Job,
  JobCounts,
  ProviderConnection,
  RuntimeConfig,
} from "@/lib/api";
import { useConsole } from "@/contexts/ConsoleContext";
import { extractErr } from "@/components/ui";

export function useCommandCentre() {
  const { overview, notify, reload } = useConsole();
  const { operator, runtime, catalog } = overview;

  const [ops, setOps] = useState<AgentOperationsSummary | null>(null);
  const [traces, setTraces] = useState<AgentTraceRun[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [jobCounts, setJobCounts] = useState<JobCounts | null>(null);
  const [events, setEvents] = useState<EventRecord[]>([]);
  const [eventCounts, setEventCounts] = useState<EventCounts | null>(null);
  const [providers, setProviders] = useState<ProviderConnection[]>([]);
  const [channels, setChannels] = useState<ChannelConnection[]>([]);
  const [pendingApprovals, setPendingApprovals] = useState(0);
  const [cfg, setCfg] = useState<RuntimeConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async (spin = false) => {
    if (spin) setRefreshing(true);
    try {
      const [opsRes, trRes, jobsRes, evRes, provRes, chanRes, apprRes, cfgRes] = await Promise.all([
        adminAPI.getAgentOperations(24),
        adminAPI.listAgentTraces({ limit: 6 }),
        adminAPI.listJobs({ limit: 6 }),
        adminAPI.listEvents({ limit: 6 }),
        adminAPI.listProviders(),
        adminAPI.listChannels(),
        adminAPI.listApprovals("pending", 100),
        adminAPI.getConfig(),
      ]);
      setOps(opsRes.data);
      setTraces(trRes.data.traces || []);
      setJobs(jobsRes.data.jobs || []);
      setJobCounts(jobsRes.data.counts);
      setEvents(evRes.data.events || []);
      setEventCounts(evRes.data.counts);
      setProviders(provRes.data.providers || []);
      setChannels(chanRes.data.channels || []);
      setPendingApprovals((apprRes.data.approvals || []).length);
      setCfg(cfgRes.data);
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
    const id = setInterval(() => void load(), 30000);
    return () => clearInterval(id);
  }, [load]);

  // Light provider + channel poll so health badges, default changes and
  // inbound webhook evidence show up without a full dashboard reload.
  useEffect(() => {
    const id = setInterval(() => {
      adminAPI.listProviders().then(r => setProviders(r.data.providers || [])).catch(() => undefined);
      adminAPI.listChannels().then(r => setChannels(r.data.channels || [])).catch(() => undefined);
      adminAPI.listApprovals("pending", 100)
        .then(r => setPendingApprovals((r.data.approvals || []).length))
        .catch(() => undefined);
    }, 8000);
    return () => clearInterval(id);
  }, []);

  const handleProvidersChanged = useCallback(async () => {
    await Promise.all([load(), reload()]);
    // The worker probe usually lands a couple of seconds after the event.
    setTimeout(() => { void load(); }, 4000);
  }, [load, reload]);

  const counts = overview.security.totals;
  const pendingJobs = (jobCounts?.queued || 0) + (jobCounts?.running || 0);
  const pendingEvents = (eventCounts?.pending || 0) + (eventCounts?.processing || 0);
  const deadJobs = jobCounts?.dead || 0;
  const deadEvents = eventCounts?.dead || 0;
  const unhealthyProviders = providers.filter(p => p.health_status === "unhealthy").length;
  const healthyProviders = providers.filter(p => p.health_status === "healthy").length;
  const failed24h = ops?.traces.failed || 0;
  const running = ops?.traces.running || 0;
  const degraded = failed24h > 0 || deadJobs > 0 || deadEvents > 0 || unhealthyProviders > 0;
  const defaultProvider = useMemo(
    () => providers.find(p => p.is_default) || providers[0],
    [providers],
  );
  const connectedChannel = useMemo(
    () => channels.find(c => c.is_default) || channels[0],
    [channels],
  );
  const toolCalls24h = (ops?.tools || []).reduce((sum, t) => sum + t.calls, 0);
  const serviceUptime = ops?.service.uptime_seconds ?? cfg?.service.uptime_seconds ?? 0;
  const noProvider = !runtime.llm_configured && runtime.providers_count === 0;

  return {
    overview, operator, runtime, catalog, notify,
    ops, traces, jobs, jobCounts, events, eventCounts, providers, channels,
    pendingApprovals, cfg, loading, refreshing, error, load, handleProvidersChanged,
    counts, pendingJobs, pendingEvents, deadJobs, deadEvents,
    unhealthyProviders, healthyProviders, failed24h, running, degraded,
    defaultProvider, connectedChannel, toolCalls24h, serviceUptime, noProvider,
  };
}
