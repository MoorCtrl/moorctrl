import type { PlaybookSetupStatus } from "./playbooks";
import type { PlaybookTemplate } from "./playbook-templates";
import type { IntegrationsResponse } from "./integrations";
import type { ChannelConnection, ProviderConnection } from "./providers";
import type { Contact } from "./contacts";
import { api } from "./http";

export interface OnboardingStepView {
  key: string;
  n: number;
  title: string;
  done: boolean;
  done_label?: string;
  optional?: boolean;
}

export interface OnboardingStepsView {
  playbooks: OnboardingStepView;
  model: OnboardingStepView;
  sms: OnboardingStepView;
  stack: OnboardingStepView;
  team: OnboardingStepView;
  contacts: OnboardingStepView;
  run: OnboardingStepView;
  claim: OnboardingStepView;
}

export interface OrgPermissionSet {
  key: string;
  label: string;
  description: string;
  permissions: string[];
}

export interface TeamPersonView {
  id?: string;
  user_id?: string;
  first_name: string;
  last_name: string;
  name: string;
  email: string;
  phone: string;
  title: string;
  permission_set: string;
  permission_set_label: string;
  permissions: string[];
  is_self: boolean;
  is_saved: boolean;
}

export interface OnboardingCustomWorkflowsView {
  published: boolean;
  names: string[];
}

export interface OnboardingTeamView {
  done: boolean;
  org_name: string;
  profile: TeamPersonView;
  people: TeamPersonView[];
  permission_sets: OrgPermissionSet[];
  member_count: number;
}

export interface TeamProfileInput {
  first_name: string;
  last_name: string;
  phone: string;
  title: string;
  permission_set: string;
}

export interface TeamPersonInput {
  first_name: string;
  last_name: string;
  email?: string;
  phone: string;
  title?: string;
  permission_set: string;
}

export interface OnboardingProgressView {
  setup_done: number;
  setup_total: number;
  steps_done: number;
  steps_total: number;
}

export interface OnboardingChecklistItem {
  key: string;
  label: string;
  icon: string;
  value: number;
  ok: boolean;
  optional?: boolean;
}

export interface OnboardingConnectionStepView {
  summary: string;
  count_label: string;
  detail: string;
  action_label: string;
  shared_number?: string;
}

export interface OnboardingRunAgentView {
  id: string;
  label: string;
  tone: string;
}

export interface OnboardingRunStepView {
  agents: OnboardingRunAgentView[];
  active_label: string;
  hint: string;
  tested_keys?: string[];
}

export interface OnboardingPhoneTestMessage {
  id: string;
  direction: "inbound" | "outbound";
  body: string;
  status: string;
  platform: string;
  agent_name?: string;
  created_at: string;
}

export interface OnboardingPhoneTestRun {
  id: string;
  playbook_name: string;
  template_key?: string;
  status: string;
  error?: string;
  created_at: string;
  finished_at?: string | null;
}

export interface OnboardingPhoneTestApproval {
  id: string;
  kind: string;
  status: "pending" | "approved" | "executed" | "rejected" | "sent" | "failed" | "cancelled";
  action_tool?: string;
  action_summary?: string;
  action_args?: Record<string, unknown>;
  action_result?: string;
  execution_error?: string;
  reason?: string;
  contact_name?: string;
  contact_phone?: string;
  created_at: string;
  executed_at?: string | null;
  decided_at?: string | null;
}

export interface OnboardingPhoneTestView {
  linked: boolean;
  phone: string;
  active_templates: string[];
  conversation: OnboardingPhoneTestMessage[];
  runs: OnboardingPhoneTestRun[];
  approvals: OnboardingPhoneTestApproval[];
  tested_keys: string[];
}

export interface OnboardingConfigItem {
  key: string;
  title: string;
  ready: boolean;
  detail: string;
  names: string[];
  optional?: boolean;
}

export interface OnboardingClaimView {
  can_claim: boolean;
  suggested_org_name: string;
  suggested_link: string;
  ready_areas: number;
  total_areas: number;
  playbook_ready: boolean;
  playbook_summary: string;
  installed_playbooks: string[];
  playbook_parts: OnboardingConfigItem[];
  supporting: OnboardingConfigItem[];
}

export interface OnboardingResponse {
  operator: { can_mutate: boolean; is_super_admin: boolean };
  setup: PlaybookSetupStatus;
  steps: OnboardingStepsView;
  progress: OnboardingProgressView;
  templates: PlaybookTemplate[];
  integrations: IntegrationsResponse;
  providers: ProviderConnection[];
  channels: ChannelConnection[];
  channels_managed?: boolean;
  channels_managed_ready?: boolean;
  contacts: Contact[];
  runtime: { connection_name: string; model: string; llm_configured?: boolean };
  checklist: OnboardingChecklistItem[];
  model_step: OnboardingConnectionStepView;
  channel_step: OnboardingConnectionStepView;
  team: OnboardingTeamView;
  custom_workflows: OnboardingCustomWorkflowsView;
  run_step: OnboardingRunStepView;
  phone_test: OnboardingPhoneTestView;
  claim: OnboardingClaimView;
}

export const onboardingAPI = {
  getTeam: () => api.get<{ team: OnboardingTeamView }>("/admin/agent/onboarding/team"),
  getOnboarding: () => api.get<OnboardingResponse>("/admin/agent/onboarding"),
  saveTeamProfile: (data: TeamProfileInput) =>
    api.put<{ profile: TeamPersonView; team: OnboardingTeamView }>("/admin/agent/onboarding/team/profile", data),
  addTeamPerson: (data: TeamPersonInput) =>
    api.post<{ person: TeamPersonView; team: OnboardingTeamView }>("/admin/agent/onboarding/team/people", data),
  updateTeamPerson: (id: string, data: TeamPersonInput) =>
    api.patch<{ person: TeamPersonView; team: OnboardingTeamView }>(`/admin/agent/onboarding/team/people/${id}`, data),
  removeTeamPerson: (id: string) =>
    api.delete<{ ok: boolean; team: OnboardingTeamView }>(`/admin/agent/onboarding/team/people/${id}`),
  startOnboardingPhoneTest: (reset = false) =>
    api.post<{ ok: boolean; phone_test: OnboardingPhoneTestView }>("/admin/agent/onboarding/phone-test", { reset }),
  approveOnboardingPhoneTestApproval: (id: string) =>
    api.post<{ approval: OnboardingPhoneTestApproval; result?: string; error?: string }>(`/admin/agent/onboarding/phone-test/approvals/${id}/approve`, {}),
  rejectOnboardingPhoneTestApproval: (id: string, reason = "") =>
    api.post<{ approval: OnboardingPhoneTestApproval }>(`/admin/agent/onboarding/phone-test/approvals/${id}/reject`, { reason }),
};
