'use client';

import type { ControlPlaneWorkflowView } from '@/lib/api';
import { Rocket, Save } from 'lucide-react';
import { Badge, Btn } from '../shared';

type Props = {
	workflows: ControlPlaneWorkflowView[];
	selected: ControlPlaneWorkflowView | null;
	dirty: boolean;
	editable: boolean;
	canMutate: boolean;
	busy: string;
	blockingCount: number;
	onSelect: (id: string) => void;
	onSave: () => void;
	onPublish: () => void;
	onDiscard: () => void;
};

export function WorkflowSelectorRow({
	workflows,
	selected,
	dirty,
	editable,
	canMutate,
	busy,
	blockingCount,
	onSelect,
	onSave,
	onPublish,
	onDiscard
}: Props) {
	return (
		<div className="mb-1.5 flex flex-col gap-1.5 sm:mb-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-2">
			<select
				value={selected?.id || ''}
				onChange={e => onSelect(e.target.value)}
				aria-label="Workflow"
				className="w-full min-w-0 max-w-none border border-border bg-bg-secondary px-2 py-1.5 text-xs text-text-primary outline-none disabled:opacity-[0.55] sm:w-auto sm:max-w-[380px] sm:flex-[1_1_260px] sm:px-2.5 sm:text-base"
				disabled={workflows.length === 0}
			>
				{workflows.length === 0 && <option value="">No workflows yet</option>}
				{workflows.map(wf => (
					<option key={wf.id} value={wf.id}>
						{wf.name} · {wf.status} · v{wf.version}
					</option>
				))}
			</select>
			{selected && (
				<div className="flex flex-wrap items-center gap-1 sm:gap-1.5">
					{dirty && (
						<Badge tone="var(--tone-amber-strong)">unsaved changes</Badge>
					)}
					{selected.status === 'archived' && (
						<Badge tone="var(--tone-slate)">archived · read-only</Badge>
					)}
					{editable && (
						<div className="grid w-full grid-cols-2 gap-1.5 [&>button]:justify-center sm:flex sm:w-auto sm:flex-wrap sm:items-center sm:[&>button]:justify-start">
							<Btn onClick={onSave} disabled={!canMutate || busy !== '' || !dirty}>
								<Save size={12} /> {busy === 'save' ? 'Saving…' : 'Save new version'}
							</Btn>
							<Btn
								variant="primary"
								onClick={onPublish}
								disabled={
									!canMutate ||
									busy !== '' ||
									dirty ||
									(selected.status === 'published' &&
										selected.published_version === selected.version)
								}
								title={
									dirty
										? 'Save your draft edits before publishing'
										: blockingCount
											? 'Resolve blocking issues first'
											: 'Publish the current version'
								}
							>
								<Rocket size={12} />{' '}
								{busy === 'publish' ? 'Publishing…' : 'Publish changes'}
							</Btn>
							{dirty && (
								<Btn variant="ghost" onClick={onDiscard} disabled={busy !== ''}>
									Discard
								</Btn>
							)}
						</div>
					)}
				</div>
			)}
		</div>
	);
}
