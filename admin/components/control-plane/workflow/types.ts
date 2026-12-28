import type {
	ControlPlaneAgentView,
	ControlPlaneOverview,
	ControlPlaneStage,
	ControlPlaneTeamView,
	ControlPlaneWorkflowBlock,
	IntegrationConnection
} from '@/lib/api';

export type BlockKind = 'stage' | 'agent' | 'team' | 'gate' | 'integration';

export type TemplateKey =
	| 'scratch'
	| 'canonical'
	| 'inbound'
	| 'fulfilment'
	| 'brief'
	| 'outreach';

export type Pos = {x: number; y: number};

export type TemplateStep = {
	kind: BlockKind;
	stage: string;
	label?: string;
	note?: string;
};

export type LibraryItem = {
	key: string;
	label: string;
	description: string;
	category: string;
	status: 'available' | 'unavailable';
	kind?: BlockKind;
};

export type CanvasProps = {
	blocks: ControlPlaneWorkflowBlock[];
	onChange: (next: ControlPlaneWorkflowBlock[]) => void;
	overview: ControlPlaneOverview;
	editable: boolean;
};

export type Catalog = ControlPlaneOverview['catalog'];

export type CanvasLookups = {
	stageByKey: Map<string, ControlPlaneStage>;
	agentByID: Map<string, ControlPlaneAgentView>;
	teamByID: Map<string, ControlPlaneTeamView>;
	skillStage: Map<string, string>;
	integrations: IntegrationConnection[];
	integrationByID: Map<string, IntegrationConnection>;
};
