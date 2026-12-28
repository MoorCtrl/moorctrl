import type { ControlPlaneStage, ControlPlaneWorkflowBlock } from '@/lib/api';
import type { CanvasLookups } from './types';

export function stageLabelFor(
	stageByKey: Map<string, ControlPlaneStage>,
	stage?: string
): string {
	if (!stage) return '';
	return stageByKey.get(stage)?.label || stage;
}

export function approvalBadge(
	block: ControlPlaneWorkflowBlock
): 'approval required' | 'approval optional' | null {
	if (block.type === 'gate') return 'approval required';
	if (
		block.type === 'agent' ||
		block.type === 'team' ||
		block.type === 'integration'
	) {
		return block.approval_gate ? 'approval required' : 'approval optional';
	}
	return null;
}

export function nodeTitle(
	block: ControlPlaneWorkflowBlock,
	lookups: CanvasLookups
): string {
	const st = lookups.stageByKey.get(block.stage || '');
	if (block.type === 'agent') {
		const agent = block.agent_id ? lookups.agentByID.get(block.agent_id) : undefined;
		return agent
			? `AI agent ${agent.name} (${agent.status}) · ${st?.label || block.stage || 'no stage'} · autonomy ${agent.autonomy} · skills: ${agent.effective_skills.join(', ') || 'none'}`
			: 'Agent block referencing a missing agent';
	}
	if (block.type === 'team') {
		const team = block.team_id ? lookups.teamByID.get(block.team_id) : undefined;
		return team
			? `AI team ${team.name} (${team.status}) · ${st?.label || block.stage || 'no stage'} · ${team.members.length} member(s)`
			: 'Team block referencing a missing team';
	}
	if (block.type === 'gate') {
		return `Approval gate · ${st?.label || 'any stage'} · always requires human review`;
	}
	if (block.type === 'integration') {
		const conn = block.integration_id
			? lookups.integrationByID.get(block.integration_id)
			: undefined;
		return conn
			? `Integration connector · ${conn.name} (${conn.category_label}) · ${(block.integration_method || 'GET').toUpperCase()} ${block.integration_path || '/'}`
			: 'Integration connector referencing a missing integration';
	}
	return `Stage ${st?.label || block.stage || ''}${st?.description ? ` · ${st.description}` : ''}`;
}
