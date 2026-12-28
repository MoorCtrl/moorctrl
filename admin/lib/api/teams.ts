import type { ControlPlaneGuardrails, ControlPlaneGuardrailsInput, ControlPlaneStatus } from "./control-plane-types";

export interface ControlPlaneTeamMemberInput {
  agent_id: string;
  role?: string;
  stage: string;
  handoff_rule?: string;
}

export interface ControlPlaneTeamMemberView {
  agent_id: string;
  agent_key: string;
  agent_name: string;
  agent_status: string;
  agent_autonomy: string;
  role: string;
  stage: string;
  handoff_rule: string;
  position: number;
  scoped_permissions: string[];
  effective_skills: string[];
  issues: string[];
}

export interface ControlPlaneTeamView {
  id: string;
  key: string;
  name: string;
  description: string;
  goal: string;
  orchestration_mode: string;
  status: ControlPlaneStatus;
  permissions: string[];
  guardrails: ControlPlaneGuardrails;
  members: ControlPlaneTeamMemberView[];
  effective_permissions: string[];
  issues: string[];
  created_by: string | null;
  updated_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface ControlPlaneTeamInput {
  key?: string;
  name?: string;
  description?: string;
  goal?: string;
  orchestration_mode?: string;
  permissions?: string[];
  guardrails?: ControlPlaneGuardrailsInput;
  members?: ControlPlaneTeamMemberInput[];
  workflow_id?: string;
  add_to_workflow?: boolean;
  block_stage?: string;
  block_label?: string;
  change_note?: string;
}
