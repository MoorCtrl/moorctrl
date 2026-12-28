import type { RuntimeIdentity } from "./runtime";
import type { ConnectedTools } from "./tools";
import type { ControlPlaneAgentView } from "./agents";
import type { ControlPlaneSkillView } from "./skills";
import type { ControlPlaneTeamView } from "./teams";
import type { ControlPlaneWorkflowView } from "./workflows";

export interface ControlPlaneStage {
  key: string;
  index: number;
  name: string;
  label: string;
  description: string;
  span_match: string[];
}

export interface ControlPlaneAIPermission {
  key: string;
  label: string;
  description: string;
  group: string;
  risk: "low" | "medium" | "high" | "critical";
  external: boolean;
  requires: string[];
}

export interface ControlPlaneAutonomyLevel {
  key: string;
  label: string;
  description: string;
  requirement: string;
  super_admin_only: boolean;
}

export interface ControlPlaneOrchestrationMode { key: string; label: string; description: string; }
export interface ControlPlaneBlockType { key: string; label: string; description: string; }
export interface ControlPlaneConsoleTab { key: string; label: string; description: string; }

export interface ControlPlaneGuardrails {
  require_human_approval: boolean;
  allowed_channels: string[];
  max_actions_per_day: number;
}

export interface ControlPlaneGuardrailsInput {
  require_human_approval?: boolean;
  allowed_channels?: string[];
  max_actions_per_day?: number;
}

export type ControlPlaneStatus = "draft" | "active" | "paused" | "archived";

export interface ControlPlaneOperator {
  user_id: string;
  email: string;
  org_id: string;
  org_name: string;
  org_slug: string;
  is_super_admin: boolean;
  can_mutate: boolean;
  console_permissions: string[];
  grantable_ai_permissions: string[];
}

export interface ControlPlaneTotals {
  agents: number;
  agents_active: number;
  agents_draft: number;
  agents_paused: number;
  agents_archived: number;
  skills: number;
  custom_skills: number;
  disabled_skills: number;
  teams: number;
  teams_active: number;
  workflows: number;
  workflows_published: number;
  workflows_draft: number;
  sensitive_grants: number;
  external_grants: number;
  auto_execution_agents: number;
  waived_approval_agents: number;
  waived_approval_teams?: number;
}

export interface ControlPlaneOverview {
  generated_at: string;
  policy_version: string;
  binding_note: string;
  runtime: RuntimeIdentity;
  operator: ControlPlaneOperator;
  catalog: {
    stages: ControlPlaneStage[];
    ai_permissions: ControlPlaneAIPermission[];
    autonomy_levels: ControlPlaneAutonomyLevel[];
    orchestration_modes: ControlPlaneOrchestrationMode[];
    block_types: ControlPlaneBlockType[];
    on_failure_modes: string[];
    channels: string[];
    action_types: string[];
    tool_names: string[];
    console_tabs: ControlPlaneConsoleTab[];
    limits: {
      max_workflow_blocks: number;
      max_team_members: number;
      max_actions_per_day: number;
      max_instructions_len: number;
    };
  };
  agents: ControlPlaneAgentView[];
  skills: ControlPlaneSkillView[];
  teams: ControlPlaneTeamView[];
  workflows: ControlPlaneWorkflowView[];
  connected_tools: ConnectedTools;
  security: { rules: string[]; totals: ControlPlaneTotals };
}

export interface ControlPlaneAuthCheck { name: string; passed: boolean; detail: string; }

export interface ControlPlaneAuthorizationDecision {
  allowed: boolean;
  decision: "allow" | "deny";
  reasons: string[];
  checks: ControlPlaneAuthCheck[];
  agent_id: string | null;
  agent_name: string;
  team_id: string | null;
  team_name: string;
  effective_permissions: string[];
  effective_skills: string[];
  approval_required: boolean;
  autonomy: string;
  guardrails?: ControlPlaneGuardrails;
  policy_version: string;
  note: string;
}

export interface ControlPlaneAuthorizationInput {
  agent_id?: string;
  team_id?: string;
  skill_key?: string;
  permission?: string;
  stage?: string;
  channel?: string;
  action_type?: string;
}
