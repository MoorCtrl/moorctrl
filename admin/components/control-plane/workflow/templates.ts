import type { ControlPlaneOverview, ControlPlaneWorkflowBlock } from '@/lib/api';
import { clipNote, findAgentForStage, findTeamForStage, newBlockID } from './block-assign';
import { STEP_Y } from './canvas-geometry';
import type { BlockKind, TemplateKey, TemplateStep } from './types';

export const TEMPLATES: Array<{key: TemplateKey; label: string; hint: string}> = [
	{
		key: 'scratch',
		label: 'Start from scratch',
		hint: 'One Listen stage block.'
	},
	{
		key: 'canonical',
		label: 'Canonical 11-stage pipeline',
		hint: 'All canonical stages listen → learn.'
	},
	{
		key: 'inbound',
		label: 'Inbound guest concierge',
		hint: 'Listen → Research → agent Draft → approval gate → agent Execute → Learn.'
	},
	{
		key: 'fulfilment',
		label: 'Order & fulfilment updates',
		hint: 'Listen → Identify → Research → agent Draft → Validate → gate → agent Execute → Learn.'
	},
	{
		key: 'brief',
		label: 'Research brief with human review',
		hint: 'Listen → agent Research → agent Draft → Validate → gate → Learn.'
	},
	{
		key: 'outreach',
		label: 'Approval-gated outreach',
		hint: 'Identify → agent Research → agent Draft → Validate → gate → agent Execute → Learn.'
	}
];

export const TEMPLATE_STEPS: Record<TemplateKey, TemplateStep[]> = {
	scratch: [{kind: 'stage', stage: 'listen'}],
	canonical: [], // resolved from catalog stages
	inbound: [
		{kind: 'stage', stage: 'listen'},
		{kind: 'stage', stage: 'research'},
		{kind: 'agent', stage: 'draft'},
		{kind: 'gate', stage: 'approve', label: 'Human review'},
		{kind: 'agent', stage: 'execute'},
		{kind: 'stage', stage: 'learn'}
	],
	fulfilment: [
		{kind: 'stage', stage: 'listen'},
		{kind: 'stage', stage: 'identify'},
		{kind: 'stage', stage: 'research'},
		{kind: 'agent', stage: 'draft'},
		{kind: 'stage', stage: 'validate'},
		{kind: 'gate', stage: 'approve', label: 'Human review'},
		{kind: 'agent', stage: 'execute'},
		{kind: 'stage', stage: 'learn'}
	],
	brief: [
		{kind: 'stage', stage: 'listen'},
		{kind: 'agent', stage: 'research'},
		{kind: 'agent', stage: 'draft'},
		{kind: 'stage', stage: 'validate'},
		{kind: 'gate', stage: 'approve', label: 'Human review'},
		{kind: 'stage', stage: 'learn'}
	],
	outreach: [
		{kind: 'stage', stage: 'identify'},
		{kind: 'agent', stage: 'research'},
		{kind: 'agent', stage: 'draft'},
		{kind: 'stage', stage: 'validate'},
		{kind: 'gate', stage: 'approve', label: 'Human review'},
		{kind: 'agent', stage: 'execute'},
		{kind: 'stage', stage: 'learn'}
	]
};

export function buildTemplateBlocks(
	key: TemplateKey,
	overview: ControlPlaneOverview
): ControlPlaneWorkflowBlock[] {
	const {catalog, agents, teams, skills} = overview;
	const stageByKey = new Map(catalog.stages.map(s => [s.key, s]));
	const skillStage = new Map(skills.map(s => [s.key, s.stage]));
	const runID = newBlockID('tpl');
	const steps: TemplateStep[] =
		key === 'canonical'
			? catalog.stages.map(s => ({kind: 'stage' as BlockKind, stage: s.key}))
			: TEMPLATE_STEPS[key];
	const out: ControlPlaneWorkflowBlock[] = [];
	steps.forEach((step, index) => {
		const stage = stageByKey.get(step.stage) || catalog.stages[0];
		if (!stage) return;
		const base: ControlPlaneWorkflowBlock = {
			id: `${runID}-${index}`,
			type: 'stage',
			label: stage.label,
			stage: stage.key,
			approval_gate: false,
			on_failure: 'stop',
			note: clipNote(stage.description, 300),
			x: 0,
			y: index * STEP_Y
		};
		if (step.kind === 'agent') {
			const agent = findAgentForStage(agents, stage.key);
			if (agent) {
				out.push({
					...base,
					type: 'agent',
					label: `${agent.name} · ${stage.label}`,
					agent_id: agent.id,
					approval_gate: stage.key === 'execute',
					note: ''
				});
				return;
			}
		} else if (step.kind === 'team') {
			const team = findTeamForStage(teams, stage.key, skillStage);
			if (team) {
				out.push({
					...base,
					type: 'team',
					label: `${team.name} · ${stage.label}`,
					team_id: team.id,
					approval_gate: stage.key === 'execute',
					note: ''
				});
				return;
			}
		} else if (step.kind === 'gate') {
			out.push({
				...base,
				type: 'gate',
				label: step.label || 'Human review',
				approval_gate: true,
				note:
					step.note || 'A human reviews the draft before anything continues.',
				agent_id: undefined,
				team_id: undefined
			});
			return;
		}
		out.push(base);
	});
	return out;
}
