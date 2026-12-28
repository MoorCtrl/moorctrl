import { api } from "./http";

export interface IntegrationCategory {
  key: string;
  label: string;
  blurb: string;
}

export interface IntegrationConnection {
  id: string;
  category: string;
  category_label: string;
  provider_key: string;
  name: string;
  status: string;
  account_label: string;
  settings: Record<string, unknown>;
  credential_hint: string;
  last_error: string;
  connected_at: string;
  updated_at: string;
}

export interface IntegrationProvider {
  key: string;
  name: string;
  category: string;
  description: string;
  auth_hint: string;
  needs_store_url: boolean;
  connected: boolean;
  connection?: IntegrationConnection | null;
}

export interface IntegrationsResponse {
  categories: IntegrationCategory[];
  providers: IntegrationProvider[];
  connections: IntegrationConnection[];
  counts: { connected: number; by_category: Record<string, number> };
}

export interface IntegrationConnectInput {
  category: string;
  provider_key: string;
  api_key: string;
  account_id?: string;
  store_url?: string;
  base_url?: string;
  label?: string;
}

export interface IntegrationUpdateInput {
  label?: string;
  status?: string;
  api_key?: string;
  base_url?: string;
  account_id?: string;
  store_url?: string;
}

export const integrationsAPI = {
  // Integrations catalog & connections
  listIntegrations: () => api.get<IntegrationsResponse>("/admin/agent/integrations"),
  connectIntegration: (data: IntegrationConnectInput) =>
    api.post<{ integration: IntegrationConnection }>("/admin/agent/integrations", data),
  updateIntegration: (id: string, data: IntegrationUpdateInput) =>
    api.patch<{ integration: IntegrationConnection }>(`/admin/agent/integrations/${id}`, data),
  deleteIntegration: (id: string) => api.delete<{ ok: boolean }>(`/admin/agent/integrations/${id}`),
  testIntegration: (id: string) => api.post<{ ok: boolean; error?: string; response?: { status: number; body?: unknown; text?: string }; integration: IntegrationConnection }>(`/admin/agent/integrations/${id}/test`),
  callIntegration: (id: string, data: { method: string; path: string; query?: Record<string, string>; body?: unknown }) => api.post<{ ok: boolean; error?: string; response?: { status: number; body?: unknown; text?: string } }>(`/admin/agent/integrations/${id}/call`, data),
};
