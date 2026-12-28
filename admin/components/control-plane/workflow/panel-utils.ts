import type {
	ControlPlaneBlockInput,
	ControlPlaneOverview,
	ControlPlaneStage,
	ControlPlaneWorkflowBlock,
	ControlPlaneWorkflowIssue,
	WorkflowSignalsConfig
} from '@/lib/api';

export function cloneBlocks(
	blocks: ControlPlaneWorkflowBlock[]
): ControlPlaneWorkflowBlock[] {
	return blocks.map(b => ({...b}));
}

export function cloneSignals(
	config: WorkflowSignalsConfig
): WorkflowSignalsConfig {
	return {
		daily_quota: config.daily_quota,
		signals: config.signals.map(sig => ({
			...sig,
			tracked: [...sig.tracked]
		}))
	};
}

export function toBlockInput(
	block: ControlPlaneWorkflowBlock
): ControlPlaneBlockInput {
	const out: ControlPlaneBlockInput = {
		id: block.id,
		type: block.type,
		label: block.label,
		stage: block.stage || undefined,
		agent_id: block.agent_id || undefined,
		team_id: block.team_id || undefined,
		approval_gate: block.approval_gate,
		on_failure: block.on_failure,
		note: block.note || undefined,
		integration_id: block.integration_id || undefined,
		integration_method: block.integration_method || undefined,
		integration_path: block.integration_path || undefined
	};
	if (typeof block.x === 'number') out.x = block.x;
	if (typeof block.y === 'number') out.y = block.y;
	return out;
}

export function countCoveredStages(
	blocks: ControlPlaneWorkflowBlock[],
	stages: ControlPlaneStage[]
): number {
	const covered = new Set(
		blocks.map(b => b.stage).filter((s): s is string => Boolean(s))
	);
	return stages.filter(s => covered.has(s.key)).length;
}

export function computeLocalIssues(
	blocks: ControlPlaneWorkflowBlock[],
	overview: ControlPlaneOverview
): ControlPlaneWorkflowIssue[] {
	const issues: ControlPlaneWorkflowIssue[] = [];
	const agents = new Map(overview.agents.map(a => [a.id, a]));
	const teams = new Map(overview.teams.map(t => [t.id, t]));
	const stageByKey = new Map(overview.catalog.stages.map(s => [s.key, s]));
	const skillStage = new Map(overview.skills.map(s => [s.key, s.stage]));
	if (blocks.length === 0)
		issues.push({severity: 'error', message: 'Workflow has no blocks'});
	const seen = new Set<string>();
	for (const block of blocks) {
		if (!block.id)
			issues.push({severity: 'error', message: 'Block is missing an id'});
		else if (seen.has(block.id))
			issues.push({
				block_id: block.id,
				severity: 'error',
				message: `Duplicate block id: ${block.id}`
			});
		seen.add(block.id);
		if (
			block.type === 'stage' ||
			block.type === 'agent' ||
			block.type === 'team'
		) {
			if (!block.stage || !stageByKey.has(block.stage))
				issues.push({
					block_id: block.id,
					severity: 'error',
					message: 'Block needs a valid stage'
				});
		}
		if (block.type === 'agent') {
			const agent = agents.get(block.agent_id || '');
			if (!agent)
				issues.push({
					block_id: block.id,
					severity: 'error',
					message: 'Agent block references an agent that no longer exists'
				});
			else {
				if (agent.status !== 'active')
					issues.push({
						block_id: block.id,
						severity: 'error',
						message: `Agent ${agent.name} is not active (status: ${agent.status})`
					});
				const covered = agent.skill_details.some(
					sd => sd.satisfied && sd.stage === block.stage
				);
				if (!covered)
					issues.push({
						block_id: block.id,
						severity: 'error',
						message: `Agent ${agent.name} has no satisfied skill for stage ${block.stage || '?'}`
					});
				if (agent.autonomy === 'execute_auto')
					issues.push({
						block_id: block.id,
						severity: 'warning',
						message: `Agent ${agent.name} can execute automatically; confirm the guardrail waiver is intended`
					});
			}
		}
		if (block.type === 'team') {
			const team = teams.get(block.team_id || '');
			if (!team)
				issues.push({
					block_id: block.id,
					severity: 'error',
					message: 'Team block references a team that does not exist'
				});
			else {
				if (team.status !== 'active')
					issues.push({
						block_id: block.id,
						severity: 'error',
						message: `Team ${team.name} is not active (status: ${team.status})`
					});
				const covered = team.members.some(
					m =>
						m.agent_status === 'active' &&
						m.effective_skills.some(k => skillStage.get(k) === block.stage)
				);
				if (!covered)
					issues.push({
						block_id: block.id,
						severity: 'error',
						message: `Team ${team.name} has no active member with a satisfied skill for stage ${block.stage || '?'}`
					});
			}
		}
		if (block.type === 'integration') {
			if (!block.integration_id)
				issues.push({
					block_id: block.id,
					severity: 'error',
					message: 'Integration connector needs a connected integration'
				});
			if (!block.integration_path || !block.integration_path.startsWith('/'))
				issues.push({
					block_id: block.id,
					severity: 'error',
					message: 'Integration connector path must start with /'
				});
		}
		if (
			(block.type === 'agent' || block.type === 'team') &&
			block.stage === 'execute' &&
			!block.approval_gate
		) {
			issues.push({
				block_id: block.id,
				severity: 'warning',
				message:
					'Execute block has no approval gate; runtime execution policy still gates external sends'
			});
		}
	}
	return issues;
}
