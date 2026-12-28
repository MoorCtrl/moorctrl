import type { ControlPlaneWorkflowBlock } from '@/lib/api';
import {
	clipNote,
	newBlockID,
	pickAgentAssignment,
	pickTeamAssignment
} from './block-assign';
import type {
	BlockKind,
	CanvasLookups,
	Catalog,
	Pos
} from './types';
import type {
	ControlPlaneAgentView,
	ControlPlaneTeamView
} from '@/lib/api';

export type BlockBuilderContext = {
	blocks: ControlPlaneWorkflowBlock[];
	catalog: Catalog;
	agents: ControlPlaneAgentView[];
	teams: ControlPlaneTeamView[];
	lookups: CanvasLookups;
	onError: (message: string) => void;
};

export function createLibraryBlock(
	kind: BlockKind,
	pos: Pos,
	ctx: BlockBuilderContext
): ControlPlaneWorkflowBlock | null {
	const {blocks, catalog, agents, teams, lookups, onError} = ctx;
	const {stageByKey, skillStage, integrations} = lookups;
	onError('');
	if (kind === 'stage') {
		const nextStage =
			catalog.stages.find(
				st => !blocks.some(b => b.type === 'stage' && b.stage === st.key)
			) || catalog.stages[0];
		if (!nextStage) return null;
		return {
			id: newBlockID('stage'),
			type: 'stage',
			label: nextStage.label,
			stage: nextStage.key,
			approval_gate: false,
			on_failure: 'stop',
			note: clipNote(nextStage.description, 300),
			x: pos.x,
			y: pos.y
		};
	}
	if (kind === 'agent') {
		const picked = pickAgentAssignment(agents, catalog.stages, blocks);
		if (!picked) {
			onError(
				'No AI agent exists yet. Create one first under Orchestration → AI Agents.'
			);
			return null;
		}
		const {agent, stage} = picked;
		const label = stageByKey.get(stage)?.label || stage;
		return {
			id: newBlockID('agent'),
			type: 'agent',
			stage,
			agent_id: agent.id,
			label: `${agent.name} · ${label}`,
			approval_gate: stage === 'execute',
			on_failure: 'stop',
			note: '',
			x: pos.x,
			y: pos.y
		};
	}
	if (kind === 'team') {
		const picked = pickTeamAssignment(
			teams,
			catalog.stages,
			blocks,
			skillStage
		);
		if (!picked) {
			onError(
				'No AI team exists yet. Create one first under Orchestration → AI Teams.'
			);
			return null;
		}
		const {team, stage} = picked;
		const label = stageByKey.get(stage)?.label || stage;
		return {
			id: newBlockID('team'),
			type: 'team',
			stage,
			team_id: team.id,
			label: `${team.name} · ${label}`,
			approval_gate: stage === 'execute',
			on_failure: 'stop',
			note: '',
			x: pos.x,
			y: pos.y
		};
	}
	if (kind === 'integration') {
		const connected = integrations.find(i => i.status === 'connected');
		if (!connected) {
			onError(
				'No connected integrations yet. Connect a carrier, store or tool first under Fulfilment & integrations → Integrations.'
			);
			return null;
		}
		return {
			id: newBlockID('integration'),
			type: 'integration',
			stage: 'execute',
			label: `${connected.name} connector`,
			approval_gate: false,
			on_failure: 'stop',
			integration_id: connected.id,
			integration_method: 'GET',
			integration_path: '/',
			note: 'Calls the connected provider API with server-side credentials.',
			x: pos.x,
			y: pos.y
		};
	}
	return {
		id: newBlockID('gate'),
		type: 'gate',
		stage: 'approve',
		label: 'Approval gate',
		approval_gate: true,
		on_failure: 'stop',
		note: 'Human approval checkpoint before the workflow proceeds.',
		x: pos.x,
		y: pos.y
	};
}
