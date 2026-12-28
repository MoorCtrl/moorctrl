'use client';

import { useEffect, useRef, type PointerEvent as ReactPointerEvent } from 'react';
import type { ControlPlaneOverview, ControlPlaneWorkflowBlock } from '@/lib/api';
import { RolePill, blockRole } from './block-roles';
import { NodeBadge } from './NodeBadge';
import { approvalBadge } from './node-details';
import { blockTone, stageTone } from './node-tones';

// WorkflowPreview renders a compact, read-only view of a workflow sequence
// using the same node styling and connectors as the Workflows composer.
export function WorkflowPreview({
	blocks,
	overview
}: {
	blocks: ControlPlaneWorkflowBlock[];
	overview: ControlPlaneOverview;
}) {
	const agentByID = new Map(overview.agents.map(a => [a.id, a]));
	const teamByID = new Map(overview.teams.map(t => [t.id, t]));
	const stageByKey = new Map(overview.catalog.stages.map(s => [s.key, s]));
	const canvasRef = useRef<HTMLDivElement>(null);
	const dragRef = useRef<{
		pointerId: number;
		startX: number;
		startY: number;
		scrollLeft: number;
		scrollTop: number;
	} | null>(null);

	useEffect(() => {
		const el = canvasRef.current;
		if (!el) return;
		const frame = requestAnimationFrame(() => {
			el.scrollLeft = Math.max(0, (el.scrollWidth - el.clientWidth) / 2);
		});
		return () => cancelAnimationFrame(frame);
	}, [blocks.length]);

	const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
		if (e.pointerType === 'mouse' && e.button !== 0) return;
		const el = e.currentTarget;
		dragRef.current = {
			pointerId: e.pointerId,
			startX: e.clientX,
			startY: e.clientY,
			scrollLeft: el.scrollLeft,
			scrollTop: el.scrollTop
		};
		el.setPointerCapture(e.pointerId);
	};
	const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
		const drag = dragRef.current;
		if (!drag || drag.pointerId !== e.pointerId) return;
		e.preventDefault();
		const el = e.currentTarget;
		el.scrollLeft = drag.scrollLeft - (e.clientX - drag.startX);
		el.scrollTop = drag.scrollTop - (e.clientY - drag.startY);
	};
	const endDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
		const drag = dragRef.current;
		if (!drag || drag.pointerId !== e.pointerId) return;
		dragRef.current = null;
		if (e.currentTarget.hasPointerCapture(e.pointerId))
			e.currentTarget.releasePointerCapture(e.pointerId);
	};

	if (blocks.length === 0) return null;
	return (
		<div className="relative">
			<div
				ref={canvasRef}
				onPointerDown={onPointerDown}
				onPointerMove={onPointerMove}
				onPointerUp={endDrag}
				onPointerCancel={endDrag}
				onLostPointerCapture={() => {
					dragRef.current = null;
				}}
				className="h-[220px] cursor-grab touch-none select-none overflow-auto overscroll-contain border border-border bg-[var(--bg-primary)] [background-attachment:local] [background-image:radial-gradient(var(--border)_1px,transparent_1px)] [background-size:20px_20px] [scrollbar-width:none] active:cursor-grabbing sm:h-[420px] [&::-webkit-scrollbar]:hidden"
			>
				<div className="flex min-h-full w-max min-w-[760px] flex-col items-center px-2 py-2 sm:min-w-[1600px] sm:px-4 sm:py-4">
					<div className="flex flex-col items-center">
						{blocks.map((block, index) => {
							const stage = stageByKey.get(block.stage || '');
							const agent = block.agent_id
								? agentByID.get(block.agent_id)
								: undefined;
							const team = block.team_id
								? teamByID.get(block.team_id)
								: undefined;
							const approval = approvalBadge(block);
							const role = blockRole(block.type);
							const tone = blockTone(block.type);
							return (
								<div key={block.id} className="flex flex-col items-center">
									<div
										className={`min-h-[46px] w-[180px] border px-1.5 py-1 text-left text-text-primary sm:min-h-[58px] sm:w-[240px] sm:px-2 sm:py-1.5 ${tone.bg} ${tone.border}`}
									>
										<div className="flex items-center justify-between gap-1">
											<strong className="truncate text-xs font-semibold leading-snug sm:text-base">
												{block.label || block.type}
											</strong>
											<RolePill role={role} compact />
										</div>
										<div className="mt-0.5 flex flex-wrap gap-1 sm:mt-1">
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
															: 'var(--tone-green-strong)'
													}
												>
													{agent ? agent.name : 'AI agent'}
												</NodeBadge>
											)}
											{block.type === 'team' && (
												<NodeBadge
													tone={
														team
															? team.status === 'active'
																? 'var(--tone-green-strong)'
																: 'var(--tone-amber-strong)'
															: 'var(--tone-slate)'
													}
												>
													{team ? team.name : 'AI team'}
												</NodeBadge>
											)}
											{block.type === 'gate' && (
												<NodeBadge tone="var(--tone-amber-strong)">
													approval gate
												</NodeBadge>
											)}
											{block.type === 'integration' && (
												<NodeBadge tone="var(--theme-cyan)">
													integration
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
									</div>
									{index < blocks.length - 1 && (
										<svg
											viewBox="0 0 24 30"
											aria-hidden="true"
											className="block h-[20px] w-[16px] text-text-muted sm:h-[30px] sm:w-[24px]"
										>
											<line
												x1="12"
												y1="0"
												x2="12"
												y2="23"
												stroke="currentColor"
												strokeWidth="1.4"
											/>
											<path d="M9 22 L12 28 L15 22 Z" fill="currentColor" />
										</svg>
									)}
								</div>
							);
						})}
					</div>
				</div>
			</div>
			<span className="pointer-events-none absolute bottom-1 right-1 bg-[var(--bg-primary)] px-1 py-0.5 font-mono text-[9px] font-medium leading-none text-text-muted sm:bottom-1.5 sm:right-1.5 sm:px-1.5 sm:text-base">
				Drag to pan
			</span>
		</div>
	);
}
