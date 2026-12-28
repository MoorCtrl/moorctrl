'use client';

import type { ControlPlaneWorkflowView } from '@/lib/api';
import { Plus, RefreshCw } from 'lucide-react';
import { Badge, Btn } from '../shared';

type Props = {
	selected: ControlPlaneWorkflowView | null;
	refreshing: boolean;
	canMutate: boolean;
	onRefresh: () => void;
	onToggleCreate: () => void;
};

export function WorkflowTopActions({
	selected,
	refreshing,
	canMutate,
	onRefresh,
	onToggleCreate
}: Props) {
	return (
		<div className="grid min-w-0 flex-1 grid-cols-2 items-center gap-1.5 sm:contents">
			{(selected?.builtin ||
				(selected?.published_version !== null && selected)) && (
				<div className="col-span-2 flex flex-wrap items-center gap-1 sm:contents">
					{selected?.published_version !== null && selected && (
						<Badge tone="var(--tone-green-strong)">
							Published v{selected.published_version}
						</Badge>
					)}
					{selected?.builtin && (
						<Badge tone="var(--tone-blue-bright)">Canonical</Badge>
					)}
				</div>
			)}
			<Btn
				onClick={onRefresh}
				disabled={refreshing}
				aria-label="Refresh workflows"
				className="justify-center"
			>
				<RefreshCw size={12} /> {refreshing ? 'Refreshing…' : 'Refresh'}
			</Btn>
			<Btn
				variant="primary"
				onClick={onToggleCreate}
				disabled={!canMutate}
				className="justify-center"
			>
				<Plus size={12} /> New workflow
			</Btn>
		</div>
	);
}
