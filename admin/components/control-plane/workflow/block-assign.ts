import type {
	ControlPlaneAgentView,
	ControlPlaneTeamView,
	ControlPlaneWorkflowBlock
} from '@/lib/api';

export function clipNote(value: string, max = 300): string {
	const trimmed = value.trim();
	return trimmed.length > max ? `${trimmed.slice(0, max - 1)}…` : trimmed;
}

export function newBlockID(prefix = 'blk'): string {
	try {
		if (
			typeof crypto !== 'undefined' &&
			typeof crypto.randomUUID === 'function'
		)
			return `${prefix}-${crypto.randomUUID()}`;
	} catch {
		/* fall through */
	}
	return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function agentCoversStage(
	agent: ControlPlaneAgentView,
	stage: string
): boolean {
	return agent.skill_details.some(sd => sd.satisfied && sd.stage === stage);
}

export function teamStages(
	team: ControlPlaneTeamView,
	skillStage: Map<string, string>
): string[] {
	const out = new Set<string>();
	for (const member of team.members) {
		if (member.agent_status !== 'active') continue;
		for (const skillKey of member.effective_skills) {
			const stage = skillStage.get(skillKey);
			if (stage) out.add(stage);
		}
	}
	return Array.from(out);
}

export function teamCoversStage(
	team: ControlPlaneTeamView,
	stage: string,
	skillStage: Map<string, string>
): boolean {
	return teamStages(team, skillStage).includes(stage);
}

export function findAgentForStage(
	agents: ControlPlaneAgentView[],
	stage: string
): ControlPlaneAgentView | undefined {
	const candidates = agents.filter(a => a.status !== 'archived');
	return (
		candidates.find(a => a.status === 'active' && agentCoversStage(a, stage)) ||
		candidates.find(a => agentCoversStage(a, stage))
	);
}

export function findTeamForStage(
	teams: ControlPlaneTeamView[],
	stage: string,
	skillStage: Map<string, string>
): ControlPlaneTeamView | undefined {
	const candidates = teams.filter(t => t.status !== 'archived');
	return (
		candidates.find(
			t => t.status === 'active' && teamCoversStage(t, stage, skillStage)
		) || candidates.find(t => teamCoversStage(t, stage, skillStage))
	);
}

export function pickAgentAssignment(
	agents: ControlPlaneAgentView[],
	stages: Array<{key: string}>,
	blocks: ControlPlaneWorkflowBlock[]
): {agent: ControlPlaneAgentView; stage: string} | null {
	const candidates = agents.filter(a => a.status !== 'archived');
	if (candidates.length === 0) return null;
	for (const stage of stages) {
		if (blocks.some(b => b.type === 'agent' && b.stage === stage.key)) continue;
		const agent = candidates.find(
			a => a.status === 'active' && agentCoversStage(a, stage.key)
		);
		if (agent) return {agent, stage: stage.key};
	}
	const agent = candidates.find(a => a.status === 'active') || candidates[0];
	const covered = agent.skill_details.find(sd => sd.satisfied)?.stage;
	return {agent, stage: covered || stages[0]?.key || 'listen'};
}

export function pickTeamAssignment(
	teams: ControlPlaneTeamView[],
	stages: Array<{key: string}>,
	blocks: ControlPlaneWorkflowBlock[],
	skillStage: Map<string, string>
): {team: ControlPlaneTeamView; stage: string} | null {
	const candidates = teams.filter(t => t.status !== 'archived');
	if (candidates.length === 0) return null;
	for (const stage of stages) {
		if (blocks.some(b => b.type === 'team' && b.stage === stage.key)) continue;
		const team = candidates.find(
			t => t.status === 'active' && teamCoversStage(t, stage.key, skillStage)
		);
		if (team) return {team, stage: stage.key};
	}
	const team = candidates.find(t => t.status === 'active') || candidates[0];
	return {
		team,
		stage: teamStages(team, skillStage)[0] || stages[0]?.key || 'listen'
	};
}
