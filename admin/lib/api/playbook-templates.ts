import type { Playbook, PlaybookSetupStatus } from "./playbooks";
import type { ControlPlaneWorkflowBlock } from "./workflows";
import { api } from "./http";

export interface TemplateAgentDetail {
  key: string;
  name: string;
  role: string;
  description: string;
  autonomy: string;
  permissions: string[];
  skills: string[];
  requires_human_review: boolean;
  max_actions_per_day: number;
}

export interface TemplateSkillDetail {
  key: string;
  name: string;
  description: string;
  category: string;
  stage: string;
  risk_level: string;
  required_permissions: string[];
  tool_names: string[];
}

export interface TemplateTeamMemberDetail {
  agent_key: string;
  agent_name: string;
  role: string;
  stage: string;
  handoff_rule: string;
}

export interface TemplateTeamDetail {
  key: string;
  name: string;
  description: string;
  goal: string;
  orchestration_mode: string;
  members: TemplateTeamMemberDetail[];
}

export interface TemplateWorkflowBlock {
  id: string;
  type: string;
  label: string;
  stage?: string;
  agent_key?: string;
  team_key?: string;
  approval_gate: boolean;
}

export interface TemplateIncludedIntegration {
  key: string;
  name: string;
  category: string;
  tone: string;
}

export interface TemplateIncludedAgent {
  key: string;
  name: string;
  role: string;
  autonomy_label: string;
  approval_label: string;
  approval_tone: string;
  actions_label: string;
  skills: string[];
  permissions: string[];
}

export interface TemplateIncludedTeam {
  name: string;
  member_count: number;
  member_label: string;
  members: string;
  description: string;
}

export interface TemplateIncludedSkill {
  name: string;
  stage_label: string;
  category: string;
  description: string;
}

export interface TemplateIncludedWorkflowStep {
  id: string;
  index: string;
  head: string;
  detail: string;
  tone: string;
}

export interface TemplateIncludedChip {
  label: string;
  tone: string;
}

export interface TemplateIncluded {
  integrations: TemplateIncludedIntegration[];
  agents: TemplateIncludedAgent[];
  agent_title: string;
  team?: TemplateIncludedTeam;
  custom_skills: TemplateIncludedSkill[];
  custom_skill_title: string;
  trigger: string;
  workflow: TemplateIncludedWorkflowStep[];
  guardrails: TemplateIncludedChip[];
}

export interface PlaybookTemplate {
  key: string;
  name: string;
  description: string;
  vertical: string;
  trigger_type: string;
  trigger_label?: string;
  trigger_channel?: string;
  trigger_command?: string;
  agents: string[];
  agent_details?: TemplateAgentDetail[];
  custom_skills?: TemplateSkillDetail[];
  team?: TemplateTeamDetail;
  steps: string[];
  workflow?: string[];
  workflow_blocks?: TemplateWorkflowBlock[];
  suggested_integrations?: string[];
  approval_required?: boolean;
  installed: boolean;
  selected?: boolean;
  category_tone?: string;
  included?: TemplateIncluded;
  preview_blocks?: ControlPlaneWorkflowBlock[];
}

export const playbookTemplatesAPI = {
  listPlaybookTemplates: () => api.get<{ templates: PlaybookTemplate[]; setup: PlaybookSetupStatus }>("/admin/agent/playbook-templates"),
  installPlaybookTemplates: (keys: string[] = []) =>
    api.post<{ installed: Playbook[]; playbooks: Playbook[] }>("/admin/agent/playbook-templates/install", { keys }),
  setPlaybookTemplateSelection: (key: string, selected: boolean) =>
    api.post<{ key: string; selected: boolean; selected_keys: string[] }>("/admin/agent/playbook-templates/selection", { key, selected }),
  uninstallPlaybookTemplate: (key: string) =>
    api.post<{ uninstalled: string; deleted: string[]; playbooks: Playbook[] }>("/admin/agent/playbook-templates/uninstall", { key }),
};
