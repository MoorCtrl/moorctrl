'use client';

import type { ReactNode } from 'react';
import type {
	ControlPlaneWorkflowBlock,
	ControlPlaneWorkflowIssue,
	ControlPlaneWorkflowView
} from '@/lib/api';
import { fmtDate } from '@/components/ui';
import { Badge, statusTone } from '../shared';
import type { Catalog } from './types';

function StatCard({label, children}: {label: string; children: ReactNode}) {
	return (
		<div className="min-w-0 bg-tint-strong px-1.5 py-1.5 sm:px-2.5 sm:py-2">
			<div className="font-mono text-[10px] font-medium uppercase leading-snug tracking-wide text-[var(--copper-text)] sm:text-base sm:tracking-wider">
				{label}
			</div>
			{children}
		</div>
	);
}

type Props = {
	selected: ControlPlaneWorkflowView;
	draftBlocks: ControlPlaneWorkflowBlock[];
	catalog: Catalog;
	coveredCount: number;
	blockingErrors: ControlPlaneWorkflowIssue[];
	warnings: ControlPlaneWorkflowIssue[];
};

export function WorkflowStatsGrid({
	selected,
	draftBlocks,
	catalog,
	coveredCount,
	blockingErrors,
	warnings
}: Props) {
	return (
		<div className="mt-1.5 grid grid-cols-3 gap-1.5 sm:mt-2 sm:grid-cols-[repeat(auto-fit,minmax(min(150px,100%),1fr))] sm:gap-[7px]">
			<StatCard label="Status">
				<div className="mt-0.5 sm:mt-1">
					<Badge tone={statusTone(selected.status)}>
						{selected.status === 'published' &&
						selected.published_version !== null
							? `Published v${selected.published_version}`
							: selected.status}
					</Badge>
				</div>
				<div className="mt-0.5 text-[10px] font-medium leading-snug text-text-muted sm:mt-1 sm:text-base sm:leading-normal">
					{selected.builtin
						? 'Canonical version'
						: `Version v${selected.version}`}
				</div>
			</StatCard>
			<StatCard label="Stage coverage">
				<div
					className={`mt-0.5 text-sm font-semibold leading-tight sm:mt-1 sm:text-base sm:leading-snug ${
						coveredCount === catalog.stages.length
							? 'text-[var(--tone-green-strong)]'
							: 'text-text-primary'
					}`}
				>
					{coveredCount} of {catalog.stages.length} stages
				</div>
			</StatCard>
			<StatCard label="Blocks">
				<div className="mt-0.5 text-sm font-semibold leading-tight text-text-primary sm:mt-1 sm:text-base sm:leading-snug">
					{draftBlocks.length} / {catalog.limits.max_workflow_blocks}
				</div>
				<div className="mt-0.5 text-[10px] font-medium leading-snug text-text-muted sm:text-base sm:leading-normal">
					Configured blocks
				</div>
			</StatCard>
			<StatCard label="Health checks">
				<div className="mt-0.5 text-sm font-semibold leading-tight sm:mt-1 sm:text-base sm:leading-snug">
					<span
						className={
							blockingErrors.length
								? 'text-[var(--tone-red-strong)]'
								: 'text-[var(--tone-green-strong)]'
						}
					>
						{blockingErrors.length} error(s)
					</span>
					<span className="hidden text-text-muted sm:inline"> · </span>
					<span
						className={`block sm:inline ${
							warnings.length
								? 'text-[var(--tone-amber-strong)]'
								: 'text-text-muted'
						}`}
					>
						{warnings.length} warning(s)
					</span>
				</div>
			</StatCard>
			<StatCard label="Key">
				<div className="mt-0.5 break-all font-mono text-[10px] font-medium leading-snug text-text-primary sm:mt-1 sm:break-words sm:text-base sm:leading-normal">
					{selected.key}
				</div>
			</StatCard>
			<StatCard label="Last updated">
				<div className="mt-0.5 break-words text-[11px] font-semibold leading-snug text-text-primary sm:mt-1 sm:text-base">
					{fmtDate(selected.updated_at)}
				</div>
			</StatCard>
		</div>
	);
}
