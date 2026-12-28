import type {
	ControlPlaneAgentView,
	ControlPlaneTeamView,
	ControlPlaneWorkflowBlock
} from '@/lib/api';
import { stageLabelFor } from './node-details';
import type { CanvasLookups } from './types';

export function stageChangePatch(
	selected: ControlPlaneWorkflowBlock,
	agent: ControlPlaneAgentView | undefined,
	team: ControlPlaneTeamView | undefined,
	stage: string,
	lookups: CanvasLookups
): Partial<ControlPlaneWorkflowBlock> {
	const stageObj = lookups.stageByKey.get(stage);
	const patch: Partial<ControlPlaneWorkflowBlock> = {stage};
	const ownerName =
		selected.type === 'agent'
			? agent?.name
			: selected.type === 'team'
				? team?.name
				: undefined;
	if (
		ownerName &&
		selected.label ===
			`${ownerName} · ${stageLabelFor(lookups.stageByKey, selected.stage)}`
	) {
		patch.label = `${ownerName} · ${stageObj?.label || stage}`;
	}
	return patch;
}

export function agentChangePatch(
	selected: ControlPlaneWorkflowBlock,
	current: ControlPlaneAgentView | undefined,
	next: ControlPlaneAgentView | undefined,
	agentID: string,
	lookups: CanvasLookups
): Partial<ControlPlaneWorkflowBlock> {
	const patch: Partial<ControlPlaneWorkflowBlock> = {agent_id: agentID};
	if (
		next &&
		(!selected.label ||
			selected.label ===
				`${current?.name || ''} · ${stageLabelFor(lookups.stageByKey, selected.stage)}`)
	) {
		patch.label = `${next.name} · ${stageLabelFor(lookups.stageByKey, selected.stage)}`;
	}
	return patch;
}

export function teamChangePatch(
	selected: ControlPlaneWorkflowBlock,
	current: ControlPlaneTeamView | undefined,
	next: ControlPlaneTeamView | undefined,
	teamID: string,
	lookups: CanvasLookups
): Partial<ControlPlaneWorkflowBlock> {
	const patch: Partial<ControlPlaneWorkflowBlock> = {team_id: teamID};
	if (
		next &&
		(!selected.label ||
			selected.label ===
				`${current?.name || ''} · ${stageLabelFor(lookups.stageByKey, selected.stage)}`)
	) {
		patch.label = `${next.name} · ${stageLabelFor(lookups.stageByKey, selected.stage)}`;
	}
	return patch;
}

export function reviewState(
	selected: ControlPlaneWorkflowBlock,
	executeReviewAll: boolean,
	selectedExecute: boolean
): {effectiveReview: boolean; effectiveReason: string} {
	const effectiveReview =
		selected.type === 'gate'
			? true
			: selected.approval_gate || (selectedExecute && executeReviewAll);
	const effectiveReason =
		selected.type === 'gate'
			? 'Approval gates always require human review.'
			: selectedExecute
				? executeReviewAll
					? 'Every Execute block requires human approval while “Require human approval on every Execute block” is on.'
					: selected.approval_gate
						? 'This block requires human approval.'
						: 'Human approval is optional for this block; publish checks still warn if the gate is waived.'
				: selected.approval_gate
					? 'This block requires human approval.'
					: 'This block does not set an approval gate of its own.';
	return {effectiveReview, effectiveReason};
}
