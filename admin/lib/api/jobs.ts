import type { RuntimeIdentity } from "./runtime";
import { api, queryString } from "./http";

export interface Job {
  id: string;
  kind: string;
  status: "queued" | "running" | "succeeded" | "failed" | "dead" | string;
  payload: unknown;
  result: unknown;
  error: string;
  attempts: number;
  max_attempts: number;
  run_at: string;
  started_at: string | null;
  finished_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface JobCounts {
  queued: number;
  running: number;
  succeeded: number;
  failed: number;
  dead: number;
}

export interface EventRecord {
  id: string;
  topic: string;
  status: "pending" | "processing" | "processed" | "failed" | "dead" | string;
  payload: unknown;
  attempts: number;
  max_attempts: number;
  error: string;
  available_at: string;
  processed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface EventCounts {
  pending: number;
  processing: number;
  processed: number;
  failed: number;
  dead: number;
}

export interface RuntimeConfig {
  service: { name: string; version: string; app_env: string; uptime_seconds: number };
  policy_version: string;
  runtime: RuntimeIdentity;
  model_fallback: {
    kind: string;
    base_url: string;
    model: string;
    has_api_key: boolean;
    configured: boolean;
    timeout_seconds: number;
    max_agent_iterations: number;
  };
  secret_encryption: { algorithm: string; key_source: "dedicated" | "jwt-secret-fallback" | "local-generated" | string };
  worker: { enabled: boolean; interval_seconds: number; provider_probe_interval_seconds: number };
  limits: Record<string, number>;
  catalogs: Record<string, number>;
}

export const jobsAPI = {
  // Jobs, events & configuration
  listJobs: (params?: { limit?: number; status?: string; kind?: string }) =>
    api.get<{ jobs: Job[]; counts: JobCounts }>(`/admin/agent/jobs${queryString({
      limit: params?.limit, status: params?.status, kind: params?.kind,
    })}`),
  retryJob: (id: string) => api.post<{ job: Job }>(`/admin/agent/jobs/${id}/retry`),
  listEvents: (params?: { limit?: number; status?: string; topic?: string }) =>
    api.get<{ events: EventRecord[]; counts: EventCounts }>(`/admin/agent/events${queryString({
      limit: params?.limit, status: params?.status, topic: params?.topic,
    })}`),
  replayEvent: (id: string) => api.post<{ event: EventRecord }>(`/admin/agent/events/${id}/replay`),
  probeProvider: (id: string) => api.post<{ job: Job; deduplicated: boolean }>(`/admin/agent/providers/${id}/probe`),
  getConfig: () => api.get<RuntimeConfig>("/admin/agent/config"),
};
