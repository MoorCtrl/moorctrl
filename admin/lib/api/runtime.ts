import type { RuntimeToolSummary } from "./tools";
import { api, queryString } from "./http";

export interface RuntimeIdentity {
  name: string;
  provider: string;
  model: string;
  prompt_version: string;
  tools: RuntimeToolSummary[];
  runtime_capabilities: string[];
  memory_scopes: string[];
  llm_configured: boolean;
  connection_id?: string;
  connection_name?: string;
  providers_count: number;
  from_environment: boolean;
}

export interface RunAgentInput {
  agent_id: string;
  team_id?: string;
  connection_id?: string;
  model?: string;
  prompt: string;
  session_id?: string;
  max_iterations?: number;
}

export interface RunToolCall {
  name: string;
  arguments: string;
  result_preview: string;
  ok: boolean;
  duration_ms: number;
}

export interface RunAgentResult {
  trace_id: string;
  status: string;
  agent_id: string;
  agent_key: string;
  agent_name: string;
  team_id?: string;
  team_name?: string;
  connection_id?: string;
  connection_name?: string;
  session_id: string;
  response: string;
  model: string;
  provider: string;
  autonomy: string;
  approval_required: boolean;
  effective_permissions: string[];
  effective_skills: string[];
  iterations: number;
  tool_calls: RunToolCall[];
  tokens_in: number;
  tokens_out: number;
  cost_usd: number;
  duration_ms: number;
}

export interface OperationsTraceHealth {
  total: number;
  succeeded: number;
  failed: number;
  running: number;
  avg_duration_ms: number;
  total_tokens: number;
  total_cost_usd: number;
}

export interface OperationsKindStat { kind: string; total: number; failed: number; running: number; avg_duration_ms: number; }
export interface OperationsStageStat { stage: string; spans: number; failed: number; avg_duration_ms: number; }
export interface OperationsModelStat {
  provider: string; model: string; calls: number; failed: number;
  tokens_in: number; tokens_out: number; cost_usd: number; avg_duration_ms: number;
}
export interface OperationsToolStat { tool_name: string; calls: number; failed: number; avg_duration_ms: number; }
export interface OperationsSessions { sessions: number; turns: number; tokens: number; last_turn_at: string | null; }

export interface OperationsTurn {
  id: string; agent_id: string; agent_name: string; session_id: string;
  role: string; content_preview: string; token_count: number; created_at: string;
}

export interface AgentOperationsSummary {
  generated_at: string;
  hours: number;
  agent_id?: string;
  service: { name: string; version: string; uptime_seconds: number };
  runtime: RuntimeIdentity;
  traces: OperationsTraceHealth;
  kinds: OperationsKindStat[];
  stages: OperationsStageStat[];
  models: OperationsModelStat[];
  tools: OperationsToolStat[];
  sessions: OperationsSessions;
  recent_turns: OperationsTurn[];
  audit_24h?: number;
  cost_note: string;
}

export interface AgentTraceRun {
  trace_id: string;
  kind: string;
  status: string;
  agent_id: string;
  agent_name: string;
  team_id: string;
  team_name: string;
  model: string;
  prompt_version: string;
  started_at: string;
  finished_at: string | null;
  duration_ms: number;
  total_tokens: number;
  total_cost_usd: number;
  error: string;
}

export interface AgentTraceDetail extends AgentTraceRun {
  input: unknown;
  output: unknown;
}

export interface AgentTraceSpan {
  id: string;
  stage: string;
  name: string;
  status: string;
  started_at: string;
  duration_ms: number;
  model: string;
  prompt_version: string;
  tool_name: string;
  tool_args: unknown;
  input: unknown;
  output: unknown;
  tokens_in: number;
  tokens_out: number;
  cost_usd: number;
  error: string;
}

export interface AuditEntry {
  id: string;
  actor_user_id: string | null;
  actor_email: string;
  action: string;
  target_type: string;
  target_id: string;
  before: unknown;
  after: unknown;
  reason: string;
  created_at: string;
}

export interface MemoryFact {
  id: string;
  agent_id: string;
  key: string;
  content: string;
  created_at: string;
  updated_at: string;
}

export const runtimeAPI = {
  // Runtime & telemetry
  runAgent: (data: RunAgentInput) =>
    api.post<RunAgentResult>("/admin/agent/run", data),
  getAgentOperations: (hours: number, agentID?: string) =>
    api.get<AgentOperationsSummary>(`/admin/agent/operations${queryString({ hours, agent_id: agentID })}`),
  listAgentTraces: (params?: { limit?: number; status?: string; kind?: string; agent_id?: string }) =>
    api.get<{ traces: AgentTraceRun[] }>(`/admin/agent/traces${queryString({
      limit: params?.limit, status: params?.status, kind: params?.kind, agent_id: params?.agent_id,
    })}`),
  getAgentTrace: (traceId: string) =>
    api.get<{ trace: AgentTraceDetail; spans: AgentTraceSpan[] }>(`/admin/agent/traces/${encodeURIComponent(traceId)}`),
  listAudit: (limit = 50) =>
    api.get<{ entries: AuditEntry[] }>(`/admin/agent/audit${queryString({ limit })}`),
  listMemories: (agentID: string, q = "", limit = 50) =>
    api.get<{ facts: MemoryFact[] }>(`/admin/agent/memories${queryString({ agent_id: agentID, q, limit })}`),
  listTurns: (params?: { agent_id?: string; limit?: number }) =>
    api.get<{ turns: OperationsTurn[] }>(`/admin/agent/turns${queryString({ agent_id: params?.agent_id, limit: params?.limit })}`),
};
