'use client';

import { X } from 'lucide-react';
import { Btn, CheckChip, FormGrid, InlineNote, TextInput } from '../shared';
import { Section, WorkflowField } from './PanelShell';
import { COMPACT_FIELD_CLS } from './ui-classes';

const CLOSE_BTN_CLS =
	'inline-flex cursor-pointer items-center gap-1 whitespace-nowrap bg-bg-secondary px-2 py-1 text-[11px] font-medium leading-normal text-text-primary transition-colors duration-150 enabled:hover:bg-bg-hover disabled:cursor-not-allowed disabled:opacity-[0.55] sm:px-2.5 sm:py-1.5 sm:text-base';

type Props = {
	busy: boolean;
	name: string;
	onNameChange: (value: string) => void;
	description: string;
	onDescriptionChange: (value: string) => void;
	startCanonical: boolean;
	onToggleStartCanonical: () => void;
	onCreate: () => void;
	onClose: () => void;
};

export function WorkflowCreateForm({
	busy,
	name,
	onNameChange,
	description,
	onDescriptionChange,
	startCanonical,
	onToggleStartCanonical,
	onCreate,
	onClose
}: Props) {
	return (
		<div className="mb-1.5 sm:mb-2">
			<Section
				title="New workflow"
				subtitle="Start blank or from the canonical 11-stage pipeline; add stage, agent, team and approval-gate blocks once it exists."
				right={
					<button type="button" className={CLOSE_BTN_CLS} onClick={onClose}>
						<X size={12} /> Close
					</button>
				}
			>
				<FormGrid cols={2}>
					<WorkflowField label="Name" required>
						<TextInput
							value={name}
							maxLength={100}
							onChange={e => onNameChange(e.target.value)}
							placeholder="e.g. Inbound partnership qualification"
							aria-label="New workflow name"
							className={COMPACT_FIELD_CLS}
						/>
					</WorkflowField>
					<WorkflowField label="Description">
						<TextInput
							value={description}
							maxLength={500}
							onChange={e => onDescriptionChange(e.target.value)}
							placeholder="What this workflow achieves."
							aria-label="New workflow description"
							className={COMPACT_FIELD_CLS}
						/>
					</WorkflowField>
				</FormGrid>
				<div className="mt-1.5 sm:mt-2">
					<CheckChip checked={startCanonical} onChange={onToggleStartCanonical}>
						Start from the canonical 11-stage pipeline (listen → learn)
					</CheckChip>
					{!startCanonical && (
						<InlineNote>
							Starts blank. Add stage, agent, team and approval-gate blocks from
							the Sequence library, then publish when ready.
						</InlineNote>
					)}
				</div>
				<div className="mt-2 flex flex-wrap gap-1.5 sm:mt-2.5 sm:gap-2">
					<Btn variant="primary" onClick={onCreate} disabled={busy}>
						{busy ? 'Creating…' : 'Create workflow'}
					</Btn>
					<Btn onClick={onClose}>Cancel</Btn>
				</div>
			</Section>
		</div>
	);
}
