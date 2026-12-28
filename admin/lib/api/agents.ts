import type { ControlPlaneGuardrails, ControlPlaneGuardrailsInput, ControlPlaneStatus } from "./control-plane-types";
import type { ControlPlaneSkillAssessment } from "./skills";

export interface ControlPlaneAgent {
  id: string;
  key: string;
  name: string;
  description: string;
  role: string;
  instructions: string;
  model: string;
  status: ControlPlaneStatus;
  autonomy: string;
  permissions: string[];
  skills: string[];
  guardrails: ControlPlaneGuardrails;
  created_by: string | null;
  updated_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface ControlPlaneAgentView extends ControlPlaneAgent {
  effective_permissions: string[];
  skill_details: ControlPlaneSkillAssessment[];
  effective_skills: string[];
  issues: string[];
}

export interface ControlPlaneAgentInput {
  key?: string;
  name?: string;
  description?: string;
  role?: string;
  instructions?: string;
  model?: string;
  autonomy?: string;
  permissions?: string[];
  skills?: string[];
  guardrails?: ControlPlaneGuardrailsInput;
  workflow_id?: string;
  add_to_workflow?: boolean;
  block_stage?: string;
  block_label?: string;
  change_note?: string;
}
