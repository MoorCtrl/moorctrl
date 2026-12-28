import { api, queryString } from "./http";

export interface PlaybookStep {
  id: string;
  type: "agent" | "send_message" | "wait";
  label?: string;
  agent_key?: string;
  agent_id?: string;
  prompt?: string;
  body?: string;
  approval_required?: boolean;
  seconds?: number;
}

export interface Playbook {
  id: string;
  key: string;
  name: string;
  description: string;
  template_key: string;
  vertical: string;
  status: "active" | "paused";
  trigger_type: "inbound_message" | "contact_added" | "manual";
  trigger_config: { keyword?: string; channel_id?: string };
  steps: PlaybookStep[];
  /** Bundle links created with starter templates. */
  workflow_id?: string | null;
  team_id?: string | null;
  agent_keys?: string[];
  skill_keys?: string[];
  created_at: string;
  updated_at: string;
}

export interface PlaybookRun {
  id: string;
  playbook_id: string;
  playbook_name: string;
  trigger_type: string;
  status: "queued" | "running" | "waiting" | "succeeded" | "failed" | "cancelled";
  contact_id: string;
  contact_name: string;
  contact_phone: string;
  conversation_id: string;
  message_id: string;
  steps: PlaybookStep[];
  context: Record<string, unknown>;
  current_step: number;
  step_count: number;
  next_run_at: string | null;
  error: string;
  started_at: string | null;
  finished_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface PlaybookSetupStatus {
  providers: number;
  channels: number;
  contacts: number;
  team: number;
  agents: number;
  playbooks: number;
  active_playbooks: number;
  integrations: number;
}

export interface PlaybookInput {
  key?: string;
  name?: string;
  description?: string;
  status?: string;
  trigger_type?: string;
  trigger_config?: Record<string, unknown>;
  steps?: PlaybookStep[];
}

export const playbooksAPI = {
  listPlaybooks: () => api.get<{ playbooks: Playbook[] }>("/admin/agent/playbooks"),
  createPlaybook: (data: PlaybookInput) => api.post<{ playbook: Playbook }>("/admin/agent/playbooks", data),
  updatePlaybook: (id: string, data: PlaybookInput) => api.patch<{ playbook: Playbook }>(`/admin/agent/playbooks/${id}`, data),
  deletePlaybook: (id: string) => api.delete<{ ok: boolean }>(`/admin/agent/playbooks/${id}`),
  runPlaybook: (id: string, contactId: string) => api.post<{ run: PlaybookRun }>(`/admin/agent/playbooks/${id}/run`, { contact_id: contactId }),
  listPlaybookRuns: (playbookId = "", limit = 50) =>
    api.get<{ runs: PlaybookRun[] }>(`/admin/agent/playbooks/runs${queryString({ playbook_id: playbookId, limit })}`),
};
