// Public barrel for the admin API client. Every export that previously lived
// in lib/api.ts is re-exported here with the same name and signature.

export { api, clearToken, getToken, setToken } from "./api/http";

export { oauthStartURL } from "./api/auth";
export type {
  User,
  OrgInfo,
  OrgMembership,
  LoginResponse,
  ProvisionSummary,
  ProvisionReadyItem,
  ProvisionOrgResponse,
  OperatorInput,
  OperatorUpdateInput,
  OAuthProviders,
} from "./api/auth";

export type {
  RuntimeToolSummary,
  CustomTool,
  CustomToolInput,
  CustomToolTestResult,
  MCPTool,
  MCPServer,
  MCPServerInput,
  ConnectedTools,
} from "./api/tools";

export type {
  ControlPlaneStage,
  ControlPlaneAIPermission,
  ControlPlaneAutonomyLevel,
  ControlPlaneOrchestrationMode,
  ControlPlaneBlockType,
  ControlPlaneConsoleTab,
  ControlPlaneGuardrails,
  ControlPlaneGuardrailsInput,
  ControlPlaneStatus,
  ControlPlaneOperator,
  ControlPlaneTotals,
  ControlPlaneOverview,
  ControlPlaneAuthCheck,
  ControlPlaneAuthorizationDecision,
  ControlPlaneAuthorizationInput,
} from "./api/control-plane-types";

export type {
  ControlPlaneSkill,
  ControlPlaneSkillView,
  ControlPlaneSkillInput,
  ControlPlaneSkillAssessment,
} from "./api/skills";

export type {
  ControlPlaneAgent,
  ControlPlaneAgentView,
  ControlPlaneAgentInput,
} from "./api/agents";

export type {
  ControlPlaneTeamMemberInput,
  ControlPlaneTeamMemberView,
  ControlPlaneTeamView,
  ControlPlaneTeamInput,
} from "./api/teams";

export type {
  ControlPlaneWorkflowBlock,
  WorkflowSignal,
  WorkflowSignalsConfig,
  ControlPlaneWorkflowVersion,
  ControlPlaneWorkflowIssue,
  ControlPlaneWorkflowView,
  ControlPlaneBlockInput,
  ControlPlaneWorkflowInput,
} from "./api/workflows";

export type {
  ProviderKind,
  ProviderHealth,
  ProviderConnection,
  ProviderConnectionInput,
  ChannelProvider,
  ChannelStatus,
  ChannelConnection,
  ChannelInput,
  LocalProviderCandidate,
  OpenRouterExchangeInput,
  EnvFallbackInfo,
  ProvidersResponse,
  DiscoverModelsInput,
} from "./api/providers";

export type {
  PlaybookStep,
  Playbook,
  PlaybookRun,
  PlaybookSetupStatus,
  PlaybookInput,
} from "./api/playbooks";

export type {
  TemplateAgentDetail,
  TemplateSkillDetail,
  TemplateTeamMemberDetail,
  TemplateTeamDetail,
  TemplateWorkflowBlock,
  TemplateIncludedIntegration,
  TemplateIncludedAgent,
  TemplateIncludedTeam,
  TemplateIncludedSkill,
  TemplateIncludedWorkflowStep,
  TemplateIncludedChip,
  TemplateIncluded,
  PlaybookTemplate,
} from "./api/playbook-templates";

export type {
  OnboardingStepView,
  OnboardingStepsView,
  OrgPermissionSet,
  TeamPersonView,
  OnboardingCustomWorkflowsView,
  OnboardingTeamView,
  TeamProfileInput,
  TeamPersonInput,
  OnboardingProgressView,
  OnboardingChecklistItem,
  OnboardingConnectionStepView,
  OnboardingRunAgentView,
  OnboardingRunStepView,
  OnboardingPhoneTestMessage,
  OnboardingPhoneTestRun,
  OnboardingPhoneTestApproval,
  OnboardingPhoneTestView,
  OnboardingConfigItem,
  OnboardingClaimView,
  OnboardingResponse,
} from "./api/onboarding";

export type {
  ConsentStatus,
  MessagePlatform,
  Contact,
  ContactInput,
  Conversation,
  Message,
  ApprovalKind,
  MessageApproval,
} from "./api/contacts";

export type {
  RuntimeIdentity,
  RunAgentInput,
  RunToolCall,
  RunAgentResult,
  OperationsTraceHealth,
  OperationsKindStat,
  OperationsStageStat,
  OperationsModelStat,
  OperationsToolStat,
  OperationsSessions,
  OperationsTurn,
  AgentOperationsSummary,
  AgentTraceRun,
  AgentTraceDetail,
  AgentTraceSpan,
  AuditEntry,
  MemoryFact,
} from "./api/runtime";

export type { Job, JobCounts, EventRecord, EventCounts, RuntimeConfig } from "./api/jobs";

export { ORDER_STATUSES, RETURN_STATUSES, RETURN_RESOLUTIONS } from "./api/orders";
export type {
  Order,
  OrderEvent,
  OrderSummary,
  OrderInput,
  OrderUpdateInput,
  OrderEventInput,
  ReturnRequest,
  ReturnSummary,
  ReturnInput,
  ReturnUpdateInput,
} from "./api/orders";

export { INVENTORY_STATUSES, PROMISE_STATES } from "./api/inventory";
export type {
  InventoryItem,
  InventorySummary,
  InventoryInput,
  InventoryReorderDraft,
  DeliveryPromiseItem,
  DeliveryPromiseSummary,
} from "./api/inventory";

export { SHIPMENT_STATUSES, PACKAGE_TYPES, PICK_PACK_STATUSES } from "./api/shipments";
export type {
  Shipment,
  ShipmentEvent,
  ShipmentSummary,
  ShipmentInput,
  ShipmentUpdateInput,
  ShipmentEventInput,
  PickPackTask,
  PickPackSummary,
  PickPackTaskInput,
  PickPackTaskUpdateInput,
  PackagingSuggestion,
} from "./api/shipments";

export type {
  IntegrationCategory,
  IntegrationConnection,
  IntegrationProvider,
  IntegrationsResponse,
  IntegrationConnectInput,
  IntegrationUpdateInput,
} from "./api/integrations";

export { adminAPI } from "./api/admin";
