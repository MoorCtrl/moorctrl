import { API_BASE, api } from "./http";

export interface User {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  is_active: boolean;
  is_super_admin: boolean;
  has_password: boolean;
  console_permissions: string[];
}

export interface OrgInfo {
  id: string;
  name: string;
  slug: string;
}

export interface OrgMembership {
  id: string;
  name: string;
  slug: string;
  is_super_admin: boolean;
  is_active: boolean;
}

export interface LoginResponse {
  token: string;
  expires_at: string;
  user: User;
  org: OrgInfo | null;
  orgs: OrgMembership[];
  new_account?: boolean;
  get_started_complete?: boolean;
}

export interface ProvisionSummary {
  playbooks: number;
  agents: number;
  skills: number;
  teams: number;
  workflows: number;
  integrations: number;
  providers: number;
  channels: number;
  contacts: number;
  team: number;
  tools: number;
}

export interface ProvisionReadyItem {
  key: string;
  label: string;
}

export interface ProvisionOrgResponse {
  org: OrgInfo;
  link: string;
  cloned: ProvisionSummary;
  launched_items: ProvisionReadyItem[];
  get_started_complete: boolean;
}

export interface OperatorInput {
  email?: string;
  first_name?: string;
  last_name?: string;
  password?: string;
  is_super_admin?: boolean;
  console_permissions?: string[];
}

export interface OperatorUpdateInput {
  first_name?: string;
  last_name?: string;
  password?: string;
  is_active?: boolean;
  console_permissions?: string[];
}

export interface OAuthProviders {
  google: boolean;
  apple: boolean;
}

export function oauthStartURL(provider: "google" | "apple", redirectOrigin?: string): string {
  const origin = redirectOrigin || (typeof window !== "undefined" ? window.location.origin : "");
  const suffix = origin ? `?redirect=${encodeURIComponent(origin)}` : "";
  return `${API_BASE}/auth/${provider}${suffix}`;
}

export const authAPI = {
  providers: () => api.get<OAuthProviders>("/auth/providers"),
  exchangeOAuthCode: (code: string) => api.post<LoginResponse>("/auth/oauth/exchange", { code }),
  login: (email: string, password: string, orgId?: string) =>
    api.post<LoginResponse>("/auth/login", orgId ? { email, password, org_id: orgId } : { email, password }),
  me: () => api.get<{ user: User; org: OrgInfo | null; orgs: OrgMembership[]; get_started_complete?: boolean }>("/auth/me"),
  setPassword: (password: string, currentPassword?: string) =>
    api.post<{ ok: boolean; user: User }>("/auth/password", currentPassword ? { password, current_password: currentPassword } : { password }),
  refreshSession: () => api.post<LoginResponse>("/auth/refresh"),
  logout: () => api.post<{ ok: boolean }>("/auth/logout"),
  switchOrg: (orgId: string) => api.post<LoginResponse>("/auth/switch-org", { org_id: orgId }),
  listOrgs: () => api.get<{ orgs: OrgMembership[]; current_id: string }>("/orgs"),
  createOrg: (name: string) => api.post<LoginResponse>("/orgs", { name }),
  updateOrg: (id: string, name: string) => api.patch<{ org: OrgInfo }>(`/orgs/${id}`, { name }),
  provisionOrg: (name: string) => api.post<ProvisionOrgResponse>("/orgs/provision", { name }),
};

export const operatorsAPI = {
  listOperators: () => api.get<{ operators: User[] }>("/admin/operators"),
  createOperator: (data: OperatorInput) => api.post<{ operator: User }>("/admin/operators", data),
  updateOperator: (id: string, data: OperatorUpdateInput) => api.patch<{ operator: User }>(`/admin/operators/${id}`, data),
  deleteOperator: (id: string) => api.delete<{ ok: boolean }>(`/admin/operators/${id}`),
};
