import type {
  ControlPlaneAuthorizationDecision,
  ControlPlaneAuthorizationInput,
  ControlPlaneOverview,
  ControlPlaneStatus,
} from "./control-plane-types";
import type { ControlPlaneAgentInput, ControlPlaneAgentView } from "./agents";
import type { ControlPlaneSkillInput, ControlPlaneSkillView } from "./skills";
import type { ControlPlaneTeamInput, ControlPlaneTeamView } from "./teams";
import type {
  ControlPlaneBlockInput,
  ControlPlaneWorkflowBlock,
  ControlPlaneWorkflowInput,
  ControlPlaneWorkflowView,
  WorkflowSignalsConfig,
} from "./workflows";
import { api } from "./http";

export const controlPlaneAPI = {
  // Control plane
  getAgentControlPlane: () =>
    api.get<ControlPlaneOverview>("/admin/agent/control-plane"),
  createControlPlaneAgent: (data: ControlPlaneAgentInput) =>
    api.post<{ agent: ControlPlaneAgentView; workflow: ControlPlaneWorkflowView | null }>("/admin/agent/control-plane/agents", data),
  updateControlPlaneAgent: (id: string, data: ControlPlaneAgentInput) =>
    api.patch<{ agent: ControlPlaneAgentView }>(`/admin/agent/control-plane/agents/${id}`, data),
  setControlPlaneAgentStatus: (id: string, status: ControlPlaneStatus, reason = "") =>
    api.post<{ agent: ControlPlaneAgentView; unchanged?: boolean }>(`/admin/agent/control-plane/agents/${id}/status`, { status, reason }),
  createControlPlaneSkill: (data: ControlPlaneSkillInput) =>
    api.post<{ skill: ControlPlaneSkillView }>("/admin/agent/control-plane/skills", data),
  updateControlPlaneSkill: (id: string, data: ControlPlaneSkillInput) =>
    api.patch<{ skill: ControlPlaneSkillView }>(`/admin/agent/control-plane/skills/${id}`, data),
  createControlPlaneTeam: (data: ControlPlaneTeamInput) =>
    api.post<{ team: ControlPlaneTeamView; workflow: ControlPlaneWorkflowView | null; block?: ControlPlaneWorkflowBlock }>("/admin/agent/control-plane/teams", data),
  updateControlPlaneTeam: (id: string, data: ControlPlaneTeamInput) =>
    api.patch<{ team: ControlPlaneTeamView }>(`/admin/agent/control-plane/teams/${id}`, data),
  setControlPlaneTeamStatus: (id: string, status: ControlPlaneStatus, reason = "") =>
    api.post<{ team: ControlPlaneTeamView; unchanged?: boolean }>(`/admin/agent/control-plane/teams/${id}/status`, { status, reason }),
  createControlPlaneWorkflow: (data: ControlPlaneWorkflowInput) =>
    api.post<{ workflow: ControlPlaneWorkflowView }>("/admin/agent/control-plane/workflows", data),
  updateControlPlaneWorkflow: (id: string, data: ControlPlaneWorkflowInput) =>
    api.patch<{ workflow: ControlPlaneWorkflowView }>(`/admin/agent/control-plane/workflows/${id}`, data),
  addControlPlaneWorkflowBlock: (id: string, data: ControlPlaneBlockInput) =>
    api.post<{ workflow: ControlPlaneWorkflowView; block: ControlPlaneWorkflowBlock }>(`/admin/agent/control-plane/workflows/${id}/blocks`, data),
  publishControlPlaneWorkflow: (id: string) =>
    api.post<{ workflow: ControlPlaneWorkflowView; unchanged?: boolean }>(`/admin/agent/control-plane/workflows/${id}/publish`),
  updateWorkflowSignals: (id: string, signalsConfig: WorkflowSignalsConfig) =>
    api.patch<{ workflow: ControlPlaneWorkflowView }>(`/admin/agent/control-plane/workflows/${id}/signals`, { signals_config: signalsConfig }),
  getWorkflowSignalTelemetry: (id: string) =>
    api.get<{ telemetry: Record<string, number> }>(`/admin/agent/control-plane/workflows/${id}/signals/telemetry`),
  authorizeControlPlane: (data: ControlPlaneAuthorizationInput) =>
    api.post<ControlPlaneAuthorizationDecision>("/admin/agent/control-plane/authorize", data),
};
