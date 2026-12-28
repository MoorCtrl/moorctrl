'use client';

import type { ControlPlaneOverview, ControlPlaneWorkflowBlock } from '@/lib/api';
import { WorkflowSequenceCanvas } from '../WorkflowSequenceCanvas';
import { AccordionBlock } from './PanelShell';

type Props = {
	open: boolean;
	onToggle: () => void;
	selectedId: string;
	blocks: ControlPlaneWorkflowBlock[];
	onBlocksChange: (next: ControlPlaneWorkflowBlock[]) => void;
	overview: ControlPlaneOverview;
	editable: boolean;
	coveredCount: number;
	totalStages: number;
};

export function WorkflowSequenceSection({
	open,
	onToggle,
	selectedId,
	blocks,
	onBlocksChange,
	overview,
	editable,
	coveredCount,
	totalStages
}: Props) {
	return (
		<AccordionBlock
			id="sequence"
			title="Sequence"
			subtitle="Compose the pipeline with AI agent actions, human approval actions and pipeline states (stages, conditions, delays, webhooks, human handoff, integrations)."
			right={
				<span className="whitespace-nowrap text-[10px] text-text-muted sm:text-base">
					{blocks.length} blocks · {coveredCount} of {totalStages} stages
				</span>
			}
			open={open}
			onToggle={onToggle}
		>
			<WorkflowSequenceCanvas
				key={selectedId}
				blocks={blocks}
				onChange={onBlocksChange}
				overview={overview}
				editable={editable}
			/>
		</AccordionBlock>
	);
}
