'use client';

import type { PointerEvent as ReactPointerEvent } from 'react';
import type {
	ControlPlaneAgentView,
	ControlPlaneStage,
	ControlPlaneTeamView,
	ControlPlaneWorkflowBlock,
	IntegrationConnection
} from '@/lib/api';
import { RolePill, blockRole } from './block-roles';
import { NodeBadge } from './NodeBadge';
import { approvalBadge } from './node-details';
import { blockTone, stageTone } from './node-tones';

type Props = {
	block: ControlPlaneWorkflowBlock;
	stage?: ControlPlaneStage;
	agent?: ControlPlaneAgentView;
	team?: ControlPlaneTeamView;
	integration?: IntegrationConnection;
	active: boolean;
	editable: boolean;
	dragging: boolean;
	title: string;
	onSelect: () => void;
	onPointerDown: (event: ReactPointerEvent<HTMLButtonElement>) => void;
};

export function WorkflowNode({
	block,
	stage,
	agent,
	team,
	integration,
	active,
	editable,
	dragging,
	title,
	onSelect,
	onPointerDown
}: Props) {
	const tone = blockTone(block.type);
	const role = blockRole(block.type);
	const approval = approvalBadge(block);
	const cursor = editable
		? dragging
			? 'cursor-grabbing'
			: 'cursor-grab'
		: 'cursor-pointer';

	return (
		<button
			type="button"
			title={title}
			data-sequence-node
			data-node-id={block.id}
			data-node-type={block.type}
			onClick={onSelect}
			onPointerDown={onPointerDown}
			className={`flex min-h-[66px] w-full touch-none select-none flex-col border px-1.5 py-1 text-left text-text-primary sm:px-[7px] sm:py-1.5 ${tone.bg} ${cursor} ${
				active
					? 'border-accent shadow-[0_0_0_1px_var(--accent)]'
					: tone.border
			}`}
		>
			<div className="flex items-center justify-between gap-1">
				<strong className="min-w-0 truncate text-[13px] font-semibold leading-snug sm:text-base sm:leading-normal">
					{block.label || block.type}
				</strong>
				<RolePill role={role} compact />
			</div>
			<div className="mt-0.5 flex flex-wrap gap-1 sm:mt-1 sm:gap-[3px]">
				{stage && (
					<NodeBadge
						tone={
							stage.key === 'execute'
								? 'var(--tone-amber-strong)'
								: stageTone(stage.index - 1)
						}
					>
						{stage.label}
					</NodeBadge>
				)}
				{block.type === 'agent' && (
					<NodeBadge
						tone={
							agent
								? agent.status === 'active'
									? 'var(--tone-green-strong)'
									: 'var(--tone-amber-strong)'
								: 'var(--tone-red-strong)'
						}
					>
						{agent ? agent.name : 'missing agent'}
					</NodeBadge>
				)}
				{block.type === 'team' && (
					<NodeBadge
						tone={
							team
								? team.status === 'active'
									? 'var(--tone-green-strong)'
									: 'var(--tone-amber-strong)'
								: 'var(--tone-red-strong)'
						}
					>
						{team ? team.name : 'missing team'}
					</NodeBadge>
				)}
				{block.type === 'gate' && (
					<NodeBadge tone="var(--tone-amber-strong)">
						approval gate
					</NodeBadge>
				)}
				{block.type === 'integration' && (
					<NodeBadge
						tone={integration ? 'var(--theme-cyan)' : 'var(--tone-red-strong)'}
					>
						{integration
							? `${(block.integration_method || 'GET').toUpperCase()} ${block.integration_path || '/'}`
							: 'missing integration'}
					</NodeBadge>
				)}
				{approval && block.type !== 'gate' && (
					<NodeBadge
						tone={
							approval === 'approval required'
								? 'var(--tone-amber-strong)'
								: 'var(--tone-slate)'
						}
					>
						{approval}
					</NodeBadge>
				)}
			</div>
		</button>
	);
}
