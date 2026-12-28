'use client';

import type {
	ControlPlaneAgentView,
	ControlPlaneTeamView,
	ControlPlaneWorkflowBlock,
	IntegrationConnection
} from '@/lib/api';
import { Select, TextArea, TextInput } from '../shared';
import { InspectorIntegrationFields } from './InspectorIntegrationFields';
import { InspectorLabel } from './InspectorLabel';
import {
	agentChangePatch,
	reviewState,
	stageChangePatch,
	teamChangePatch
} from './inspector-helpers';
import type { Catalog, CanvasLookups } from './types';
import { COMPACT_FIELD_CLS } from './ui-classes';

type Props = {
	selected: ControlPlaneWorkflowBlock;
	catalog: Catalog;
	agents: ControlPlaneAgentView[];
	teams: ControlPlaneTeamView[];
	lookups: CanvasLookups;
	executeReviewAll: boolean;
	editable: boolean;
	selectedAgent?: ControlPlaneAgentView;
	selectedTeam?: ControlPlaneTeamView;
	selectedIntegration?: IntegrationConnection;
	onUpdate: (patch: Partial<ControlPlaneWorkflowBlock>) => void;
};

export function InspectorCoreFields({
	selected,
	catalog,
	agents,
	teams,
	lookups,
	executeReviewAll,
	editable,
	selectedAgent,
	selectedTeam,
	selectedIntegration,
	onUpdate
}: Props) {
	const {agentByID, teamByID, integrations, integrationByID} = lookups;
	const selectedExecute =
		(selected.type === 'agent' || selected.type === 'team') &&
		selected.stage === 'execute';
	const {effectiveReview, effectiveReason} = reviewState(
		selected,
		executeReviewAll,
		selectedExecute
	);

	return (
		<>
			<InspectorLabel label="Block label">
				<TextInput
					value={selected.label}
					disabled={!editable}
					maxLength={120}
					onChange={e => onUpdate({label: e.target.value})}
					aria-label="Block label"
					className={COMPACT_FIELD_CLS}
				/>
			</InspectorLabel>

			<InspectorLabel label="Stage">
				<Select
					value={selected.stage || ''}
					disabled={!editable}
					onChange={e => {
						if (selected.type === 'gate') {
							onUpdate({stage: e.target.value});
							return;
						}
						onUpdate(
							stageChangePatch(
								selected,
								selectedAgent,
								selectedTeam,
								e.target.value,
								lookups
							)
						);
					}}
					aria-label="Block stage"
					className={COMPACT_FIELD_CLS}
				>
					{selected.type === 'gate' ? (
						<option value="">(any stage)</option>
					) : (
						!selected.stage && <option value="">Select stage…</option>
					)}
					{catalog.stages.map(st => (
						<option key={st.key} value={st.key}>
							{st.label} · {st.name}
						</option>
					))}
				</Select>
			</InspectorLabel>

			{selected.type === 'agent' && (
				<InspectorLabel label="AI agent">
					<Select
						value={selected.agent_id || ''}
						disabled={!editable}
						onChange={e =>
							onUpdate(
								agentChangePatch(
									selected,
									selectedAgent,
									agentByID.get(e.target.value),
									e.target.value,
									lookups
								)
							)
						}
						aria-label="Block agent"
						className={COMPACT_FIELD_CLS}
					>
						{!selectedAgent && <option value="">Select agent…</option>}
						{agents
							.filter(a => a.status !== 'archived' || a.id === selected.agent_id)
							.map(a => (
								<option key={a.id} value={a.id}>
									{a.name} · {a.status} · {a.autonomy}
								</option>
							))}
					</Select>
				</InspectorLabel>
			)}

			{selected.type === 'team' && (
				<InspectorLabel label="AI team">
					<Select
						value={selected.team_id || ''}
						disabled={!editable}
						onChange={e =>
							onUpdate(
								teamChangePatch(
									selected,
									selectedTeam,
									teamByID.get(e.target.value),
									e.target.value,
									lookups
								)
							)
						}
						aria-label="Block team"
						className={COMPACT_FIELD_CLS}
					>
						{!selectedTeam && <option value="">Select team…</option>}
						{teams
							.filter(t => t.status !== 'archived' || t.id === selected.team_id)
							.map(t => (
								<option key={t.id} value={t.id}>
									{t.name} · {t.status} · {t.orchestration_mode}
								</option>
							))}
					</Select>
				</InspectorLabel>
			)}

			{selected.type === 'integration' && (
				<InspectorIntegrationFields
					selected={selected}
					editable={editable}
					integrations={integrations}
					integrationByID={integrationByID}
					selectedIntegration={selectedIntegration}
					onUpdate={onUpdate}
				/>
			)}

			{selected.type === 'gate' ? (
				<div className="text-[11px] leading-snug text-text-muted sm:text-base sm:leading-normal">
					Approval gates always require human review. Remove this block or use an
					agent/team block with a custom Human approval setting instead.
				</div>
			) : (
				<>
					<InspectorLabel label="Human approval">
						<Select
							value={selected.approval_gate ? 'require' : 'auto'}
							disabled={!editable}
							onChange={e =>
								onUpdate({approval_gate: e.target.value === 'require'})
							}
							aria-label="Human approval"
							className={COMPACT_FIELD_CLS}
						>
							<option value="require">Human approval required</option>
							<option value="auto">No approval gate</option>
						</Select>
					</InspectorLabel>
					<div className="text-[11px] leading-snug text-text-muted sm:text-base sm:leading-normal">
						Effective now:{' '}
						<strong
							className={effectiveReview ? 'text-text-primary' : 'text-accent'}
						>
							{effectiveReview ? 'Human approval required' : 'No approval gate'}
						</strong>
						. {effectiveReason}
					</div>
				</>
			)}

			<InspectorLabel label="On failure">
				<Select
					value={selected.on_failure || 'stop'}
					disabled={!editable}
					onChange={e => onUpdate({on_failure: e.target.value})}
					aria-label="On failure"
					className={COMPACT_FIELD_CLS}
				>
					{catalog.on_failure_modes.map(mode => (
						<option key={mode} value={mode}>
							{mode}
						</option>
					))}
				</Select>
			</InspectorLabel>

			<InspectorLabel label="Note">
				<TextArea
					value={selected.note || ''}
					disabled={!editable}
					rows={3}
					maxLength={300}
					onChange={e => onUpdate({note: e.target.value})}
					placeholder="Why this block exists (optional)."
					className={`min-h-[50px] ${COMPACT_FIELD_CLS}`}
					aria-label="Block note"
				/>
			</InspectorLabel>
		</>
	);
}
