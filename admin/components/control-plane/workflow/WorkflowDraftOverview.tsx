'use client';

import type {
	ControlPlaneWorkflowBlock,
	ControlPlaneWorkflowIssue,
	ControlPlaneWorkflowView
} from '@/lib/api';
import { FormGrid, TextArea, TextInput } from '../shared';
import type { Catalog } from './types';
import { WorkflowField } from './PanelShell';
import { WorkflowStatsGrid } from './WorkflowStatsGrid';
import { COMPACT_FIELD_CLS } from './ui-classes';

type Props = {
	selected: ControlPlaneWorkflowView;
	draftBlocks: ControlPlaneWorkflowBlock[];
	draftName: string;
	onDraftNameChange: (value: string) => void;
	draftDescription: string;
	onDraftDescriptionChange: (value: string) => void;
	editable: boolean;
	dirty: boolean;
	pendingPublish: boolean;
	coveredCount: number;
	catalog: Catalog;
	blockingErrors: ControlPlaneWorkflowIssue[];
	warnings: ControlPlaneWorkflowIssue[];
};

export function WorkflowDraftOverview({
	selected,
	draftBlocks,
	draftName,
	onDraftNameChange,
	draftDescription,
	onDraftDescriptionChange,
	editable,
	dirty,
	pendingPublish,
	coveredCount,
	catalog,
	blockingErrors,
	warnings
}: Props) {
	return (
		<>
			{pendingPublish && !dirty && (
				<div className="mb-1.5 text-xs leading-snug text-[var(--tone-amber-strong)] sm:mb-2 sm:text-base sm:leading-normal">
					This workflow has draft changes at v{selected.version} that are not
					live yet (last published v{selected.published_version}). Publish to
					make this version live.
				</div>
			)}
			{dirty && (
				<div className="mb-1.5 text-xs leading-snug text-text-muted sm:mb-2 sm:text-base sm:leading-normal">
					You are editing a local draft. Save new version stores the blocks,
					layout and names above; published workflows move to draft until you
					publish again.
				</div>
			)}

			<FormGrid cols={2}>
				<WorkflowField label="Workflow name" required>
					<TextInput
						value={draftName}
						maxLength={100}
						disabled={!editable}
						onChange={e => onDraftNameChange(e.target.value)}
						aria-label="Workflow name"
						className={COMPACT_FIELD_CLS}
					/>
				</WorkflowField>
				<WorkflowField label="Key">
					<TextInput
						value={selected.key}
						readOnly
						aria-label="Workflow key"
						className={COMPACT_FIELD_CLS}
					/>
				</WorkflowField>
			</FormGrid>
			<div className="mt-1.5 sm:mt-2">
				<WorkflowField label="Description">
					<TextArea
						value={draftDescription}
						rows={2}
						maxLength={500}
						disabled={!editable}
						onChange={e => onDraftDescriptionChange(e.target.value)}
						aria-label="Workflow description"
						className={COMPACT_FIELD_CLS}
					/>
				</WorkflowField>
			</div>
			<WorkflowStatsGrid
				selected={selected}
				draftBlocks={draftBlocks}
				catalog={catalog}
				coveredCount={coveredCount}
				blockingErrors={blockingErrors}
				warnings={warnings}
			/>
		</>
	);
}
