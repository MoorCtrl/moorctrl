'use client';

import type {
	ControlPlaneAgentView,
	ControlPlaneTeamView,
	ControlPlaneWorkflowBlock,
	IntegrationConnection
} from '@/lib/api';
import { Select } from '../shared';
import { InspectorCoreFields } from './InspectorCoreFields';
import { InspectorLabel } from './InspectorLabel';
import { NodeBadge } from './NodeBadge';
import { RolePill, blockRole, blockTypeLabel } from './block-roles';
import { blockTone } from './node-tones';
import type { Catalog, CanvasLookups } from './types';
import { COMPACT_FIELD_CLS, MINI_BTN_CLS } from './ui-classes';

type Props = {
	selected: ControlPlaneWorkflowBlock | null;
	blocks: ControlPlaneWorkflowBlock[];
	catalog: Catalog;
	agents: ControlPlaneAgentView[];
	teams: ControlPlaneTeamView[];
	lookups: CanvasLookups;
	executeReviewAll: boolean;
	editable: boolean;
	onClose: () => void;
	onUpdate: (patch: Partial<ControlPlaneWorkflowBlock>) => void;
	onRemove: () => void;
	onConnectNext: (nextID: string) => void;
};

export function WorkflowInspector({
	selected,
	blocks,
	catalog,
	agents,
	teams,
	lookups,
	executeReviewAll,
	editable,
	onClose,
	onUpdate,
	onRemove,
	onConnectNext
}: Props) {
	if (!selected) {
		return (
			<div className="border border-dashed border-border p-1.5 text-xs leading-snug text-text-muted sm:p-2 sm:text-base sm:leading-normal">
				Select a block on the canvas (or add one from the library) to edit its
				label, stage, owner, approval gate, note and place in the sequence.
			</div>
		);
	}

	const tone = blockTone(selected.type);
	const role = blockRole(selected.type);
	const selectedIndex = blocks.findIndex(b => b.id === selected.id);
	const nextBlock =
		selectedIndex >= 0 ? blocks[selectedIndex + 1] || null : null;
	const selectedAgent = selected.agent_id
		? lookups.agentByID.get(selected.agent_id)
		: undefined;
	const selectedTeam = selected.team_id
		? lookups.teamByID.get(selected.team_id)
		: undefined;
	const selectedIntegration: IntegrationConnection | undefined =
		selected.integration_id
			? lookups.integrationByID.get(selected.integration_id)
			: undefined;

	return (
		<div className="border border-border bg-bg-primary p-1.5 sm:p-2">
			<div className="mb-1 flex items-center justify-between gap-1.5 sm:mb-1.5">
				<strong className="min-w-0 truncate text-xs font-semibold sm:text-base">
					{selected.label || selected.type}
				</strong>
				<button
					type="button"
					aria-label="Close inspector"
					onClick={onClose}
					className="cursor-pointer border-0 bg-transparent px-1 text-sm leading-tight text-text-muted hover:text-text-primary sm:text-lg"
				>
					×
				</button>
			</div>
			<div className="grid gap-1.5 sm:gap-[7px]">
				<div className="flex flex-wrap items-center gap-1">
					<RolePill role={role} />
					<NodeBadge tone={tone.text}>
						{blockTypeLabel(selected.type)}
					</NodeBadge>
					<span className="min-w-0 break-all font-mono text-[9px] leading-snug text-text-muted sm:text-base sm:leading-normal">
						{selected.id}
					</span>
				</div>

				<InspectorCoreFields
					selected={selected}
					catalog={catalog}
					agents={agents}
					teams={teams}
					lookups={lookups}
					executeReviewAll={executeReviewAll}
					editable={editable}
					selectedAgent={selectedAgent}
					selectedTeam={selectedTeam}
					selectedIntegration={selectedIntegration}
					onUpdate={onUpdate}
				/>

				<InspectorLabel label="Next block in sequence">
					<Select
						value={nextBlock?.id || ''}
						disabled={!editable || blocks.length < 2}
						onChange={e => onConnectNext(e.target.value)}
						aria-label="Next block in sequence"
						className={COMPACT_FIELD_CLS}
					>
						<option value="">End of workflow</option>
						{blocks
							.filter(b => b.id !== selected.id)
							.map(b => (
								<option key={b.id} value={b.id}>
									#{blocks.findIndex(x => x.id === b.id) + 1}{' '}
									{b.label || b.type}
								</option>
							))}
					</Select>
				</InspectorLabel>
				<div className="text-[11px] leading-snug text-text-muted sm:text-base sm:leading-normal">
					{selectedIndex >= 0
						? `Position ${selectedIndex + 1} of ${blocks.length}`
						: 'Position —'}{' '}
					in the linear sequence. Changing the next block reorders the workflow;
					save a new version to persist it.
				</div>

				{nextBlock && (
					<div className="grid gap-1">
						<div className="font-mono text-[9px] uppercase leading-snug tracking-[0.5px] text-text-muted sm:text-base">
							Outgoing connection
						</div>
						<div className="flex items-center gap-1 text-[11px] sm:text-base">
							<span className="min-w-0 flex-1 truncate text-text-muted">
								next → {nextBlock.label || nextBlock.type}
							</span>
							<button
								type="button"
								onClick={() => onConnectNext('')}
								disabled={!editable}
								className={MINI_BTN_CLS}
							>
								Unlink
							</button>
						</div>
					</div>
				)}

				{editable && (
					<button
						type="button"
						onClick={onRemove}
						className="cursor-pointer border border-[#7f1d1d] bg-[rgba(127,29,29,0.25)] px-1.5 py-1 text-left font-[inherit] text-[11px] text-[var(--tone-error)] transition-colors duration-150 hover:bg-[rgba(127,29,29,0.4)] sm:text-base"
					>
						Delete block
					</button>
				)}
			</div>
		</div>
	);
}
