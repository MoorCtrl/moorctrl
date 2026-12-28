export interface ControlPlaneWorkflowBlock {
  id: string;
  type: "stage" | "agent" | "team" | "gate" | string;
  label: string;
  stage?: string;
  agent_id?: string;
  team_id?: string;
  approval_gate: boolean;
  on_failure: string;
  note?: string;
  integration_id?: string;
  integration_method?: string;
  integration_path?: string;
  /** Optional canvas coordinates for the visual sequence composer. */
  x?: number;
  y?: number;
}

export interface WorkflowSignal {
  key: string;
  label: string;
  category: string;
  description: string;
  enabled: boolean;
  tracked: string[];
}

export interface WorkflowSignalsConfig {
  daily_quota: number;
  signals: WorkflowSignal[];
}

export interface ControlPlaneWorkflowVersion {
  version: number;
  name: string;
  description: string;
  status: string;
  change_note: string;
  created_by: string | null;
  created_by_email: string;
  created_at: string;
}

export interface ControlPlaneWorkflowIssue {
  block_id?: string;
  severity: "error" | "warning";
  message: string;
}

export interface ControlPlaneWorkflowView {
  id: string;
  key: string;
  name: string;
  description: string;
  status: "draft" | "published" | "archived";
  builtin: boolean;
  version: number;
  published_version: number | null;
  blocks: ControlPlaneWorkflowBlock[];
  signals_config: WorkflowSignalsConfig;
  versions: ControlPlaneWorkflowVersion[];
  issues: ControlPlaneWorkflowIssue[];
  block_count: number;
  created_at: string;
  updated_at: string;
}

export interface ControlPlaneBlockInput {
  id?: string;
  type: string;
  stage?: string;
  agent_id?: string;
  team_id?: string;
  label?: string;
  approval_gate?: boolean;
  on_failure?: string;
  note?: string;
  integration_id?: string;
  integration_method?: string;
  integration_path?: string;
  x?: number;
  y?: number;
  position?: number;
  change_note?: string;
}

export interface ControlPlaneWorkflowInput {
  key?: string;
  name?: string;
  description?: string;
  start_canonical?: boolean;
  blocks?: ControlPlaneBlockInput[];
  change_note?: string;
}
