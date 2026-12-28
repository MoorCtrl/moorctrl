export interface ControlPlaneSkill {
  id: string;
  key: string;
  name: string;
  description: string;
  category: string;
  stage: string;
  risk_level: "low" | "medium" | "high" | "critical";
  required_permissions: string[];
  tool_names: string[];
  external_side_effect: boolean;
  requires_approval: boolean;
  builtin: boolean;
  status: "active" | "disabled";
  created_at: string;
  updated_at: string;
}

export interface ControlPlaneSkillView extends ControlPlaneSkill {
  stage_label: string;
  agent_count: number;
}

export interface ControlPlaneSkillInput {
  key?: string;
  name?: string;
  description?: string;
  category?: string;
  stage?: string;
  risk_level?: string;
  required_permissions?: string[];
  tool_names?: string[];
  external_side_effect?: boolean;
  requires_approval?: boolean;
  status?: string;
}

export interface ControlPlaneSkillAssessment {
  key: string;
  name: string;
  stage: string;
  risk_level: string;
  status: string;
  attached: boolean;
  satisfied: boolean;
  missing_permissions: string[];
  external_side_effect: boolean;
  requires_approval: boolean;
}
