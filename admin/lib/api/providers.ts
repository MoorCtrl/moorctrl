import { api } from "./http";

// Model provider connections configured from the console. API keys are
// write-only: responses only expose has_api_key and a masked hint.
export type ProviderKind = "openai-compatible" | "anthropic";

export type ProviderHealth = "unknown" | "healthy" | "unhealthy";

export interface ProviderConnection {
  id: string;
  name: string;
  kind: ProviderKind;
  base_url: string;
  has_api_key: boolean;
  api_key_hint: string;
  models: string[];
  default_model: string;
  is_default: boolean;
  health_status: ProviderHealth;
  health_error: string;
  last_checked_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface ProviderConnectionInput {
  name?: string;
  kind?: string;
  base_url?: string;
  api_key?: string;
  clear_api_key?: boolean;
  models?: string[];
  default_model?: string;
  is_default?: boolean;
  /** Best-effort: fetch models from the provider when none are supplied. */
  auto_discover?: boolean;
}

export type ChannelProvider = "photon";
export type ChannelStatus = "configured" | "disabled";

export interface ChannelConnection {
  id: string;
  provider: ChannelProvider;
  name: string;
  status: ChannelStatus;
  project_id: string;
  has_api_key: boolean;
  api_key_hint: string;
  has_webhook_secret: boolean;
  webhook_secret_hint: string;
  webhook_url: string;
  default_sender_id: string;
  capabilities: string[];
  is_default: boolean;
  last_event_at: string | null;
  last_error: string;
  created_at: string;
  updated_at: string;
}

export interface ChannelInput {
  provider?: string;
  name?: string;
  project_id?: string;
  api_key?: string;
  webhook_secret?: string;
  clear_webhook_secret?: boolean;
  default_sender_id?: string;
  capabilities?: string[];
  is_default?: boolean;
  status?: string;
}

export interface LocalProviderCandidate {
  preset: string;
  name: string;
  kind: string;
  base_url: string;
  models: string[];
  default_model: string;
  already_connected: boolean;
}

export interface OpenRouterExchangeInput {
  code: string;
  code_verifier: string;
}

export interface EnvFallbackInfo {
  configured: boolean;
  kind: string;
  base_url: string;
  model: string;
  has_api_key: boolean;
}

export interface ProvidersResponse {
  providers: ProviderConnection[];
  env_fallback: EnvFallbackInfo;
}

export interface DiscoverModelsInput {
  provider_id?: string;
  kind?: string;
  base_url?: string;
  api_key?: string;
}

export const providersAPI = {
  // Model providers
  listProviders: () => api.get<ProvidersResponse>("/admin/agent/providers"),
  createProvider: (data: ProviderConnectionInput) =>
    api.post<{ provider: ProviderConnection }>("/admin/agent/providers", data),
  updateProvider: (id: string, data: ProviderConnectionInput) =>
    api.patch<{ provider: ProviderConnection }>(`/admin/agent/providers/${id}`, data),
  deleteProvider: (id: string) =>
    api.delete<{ ok: boolean }>(`/admin/agent/providers/${id}`),
  discoverProviderModels: (data: DiscoverModelsInput) =>
    api.post<{ models: string[] }>("/admin/agent/providers/discover", data),
  discoverLocalProviders: () =>
    api.get<{ candidates: LocalProviderCandidate[] }>("/admin/agent/providers/local"),
  exchangeOpenRouterCode: (data: OpenRouterExchangeInput) =>
    api.post<{ provider: ProviderConnection }>("/admin/agent/providers/oauth/openrouter", data),
};

export const channelsAPI = {
  // Messaging channels (SMS / iMessage via Photon)
  listChannels: () => api.get<{ channels: ChannelConnection[]; managed?: boolean; managed_ready?: boolean }>("/admin/agent/channels"),
  createChannel: (data: ChannelInput) => api.post<{ channel: ChannelConnection }>("/admin/agent/channels", data),
  updateChannel: (id: string, data: ChannelInput) => api.patch<{ channel: ChannelConnection }>(`/admin/agent/channels/${id}`, data),
  deleteChannel: (id: string) => api.delete<{ ok: boolean }>(`/admin/agent/channels/${id}`),
};
