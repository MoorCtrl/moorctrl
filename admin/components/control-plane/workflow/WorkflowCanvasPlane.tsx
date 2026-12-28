'use client';

import type {
	DragEvent,
	PointerEvent as ReactPointerEvent,
	RefObject
} from 'react';
import type { ControlPlaneWorkflowBlock } from '@/lib/api';
import { NODE_H, NODE_W, ORIGIN_X, ORIGIN_Y } from './canvas-geometry';
import { nodeTitle } from './node-details';
import type { CanvasLookups, Pos } from './types';
import { WorkflowNode } from './WorkflowNode';

type Props = {
	blocks: ControlPlaneWorkflowBlock[];
	positions: Pos[];
	bounds: {width: number; height: number};
	viewportRef: RefObject<HTMLDivElement | null>;
	editable: boolean;
	panning: boolean;
	draggingID: string;
	selectedID: string;
	lookups: CanvasLookups;
	onSelect: (id: string) => void;
	onNodePointerDown: (
		event: ReactPointerEvent<HTMLButtonElement>,
		block: ControlPlaneWorkflowBlock,
		pos: Pos
	) => void;
	onPanStart: (event: ReactPointerEvent<SVGSVGElement>) => void;
	onDrop: (event: DragEvent<SVGSVGElement>) => void;
};

export function WorkflowCanvasPlane({
	blocks,
	positions,
	bounds,
	viewportRef,
	editable,
	panning,
	draggingID,
	selectedID,
	lookups,
	onSelect,
	onNodePointerDown,
	onPanStart,
	onDrop
}: Props) {
	return (
		<div
			ref={viewportRef}
			data-sequence-viewport
			className="h-[300px] min-h-0 overflow-auto overscroll-contain border border-border bg-bg-primary sm:h-[min(70vh,760px)] sm:min-h-[400px] sm:max-[720px]:h-[min(60vh,560px)] sm:max-[720px]:min-h-[340px]"
		>
			<svg
				width={bounds.width}
				height={bounds.height}
				onPointerDown={onPanStart}
				onDragOver={event => event.preventDefault()}
				onDrop={onDrop}
				data-sequence-plane
				className={`block touch-none select-none ${
					panning ? 'cursor-grabbing' : 'cursor-grab'
				}`}
			>
				<defs>
					<pattern
						id="wf-seq-dots"
						width="20"
						height="20"
						patternUnits="userSpaceOnUse"
						x={ORIGIN_X}
						y={ORIGIN_Y}
					>
						<circle cx="10" cy="10" r="1" fill="var(--border)" />
					</pattern>
					<marker
						id="wf-seq-arrow"
						markerWidth="8"
						markerHeight="8"
						refX="7"
						refY="3"
						orient="auto"
					>
						<path d="M0,0 L0,6 L7,3 z" fill="var(--text-muted)" />
					</marker>
				</defs>
				<rect
					width={bounds.width}
					height={bounds.height}
					fill="url(#wf-seq-dots)"
				/>

				{blocks.slice(0, -1).map((fromBlock, index) => {
					const toBlock = blocks[index + 1];
					const fromPos = positions[index];
					const toPos = positions[index + 1];
					if (!fromPos || !toPos) return null;
					const x1 = fromPos.x + ORIGIN_X + NODE_W / 2;
					const y1 = fromPos.y + ORIGIN_Y + NODE_H;
					const x2 = toPos.x + ORIGIN_X + NODE_W / 2;
					const y2 = toPos.y + ORIGIN_Y;
					const mx = (x1 + x2) / 2;
					const my = (y1 + y2) / 2;
					const label =
						fromBlock.type === 'gate'
							? 'approved'
							: (fromBlock.type === 'agent' || fromBlock.type === 'team') &&
								  fromBlock.stage === 'execute' &&
								  fromBlock.approval_gate
								? 'reviewed'
								: '';
					return (
						<g key={`${fromBlock.id}-${toBlock.id}`}>
							<path
								d={`M ${x1} ${y1} C ${x1} ${y1 + 30}, ${x2} ${y2 - 30}, ${x2} ${y2}`}
								fill="none"
								stroke="var(--border)"
								strokeWidth={1.4}
								markerEnd="url(#wf-seq-arrow)"
							/>
							{label && (
								<text
									x={mx}
									y={my}
									textAnchor="middle"
									fontSize={9}
									fill="var(--text-muted)"
									stroke="var(--bg-primary)"
									strokeWidth={4}
									paintOrder="stroke"
								>
									{label}
								</text>
							)}
						</g>
					);
				})}

				{blocks.length === 0 && (
					<foreignObject
						x={ORIGIN_X - 140}
						y={ORIGIN_Y - 24}
						width={280}
						height={72}
						className="pointer-events-none"
					>
						<div className="text-center text-[11px] leading-snug text-text-muted sm:text-base sm:leading-normal">
							No blocks yet — apply a template or drag a block from the
							library.
						</div>
					</foreignObject>
				)}

				{blocks.map((block, index) => {
					const pos = positions[index];
					if (!pos) return null;
					return (
						<foreignObject
							key={block.id}
							x={pos.x + ORIGIN_X}
							y={pos.y + ORIGIN_Y}
							width={NODE_W}
							height={NODE_H * 2}
							data-node-x={pos.x}
							data-node-y={pos.y}
							className="overflow-visible"
						>
							<WorkflowNode
								block={block}
								stage={lookups.stageByKey.get(block.stage || '')}
								agent={
									block.agent_id
										? lookups.agentByID.get(block.agent_id)
										: undefined
								}
								team={
									block.team_id ? lookups.teamByID.get(block.team_id) : undefined
								}
								integration={
									block.integration_id
										? lookups.integrationByID.get(block.integration_id)
										: undefined
								}
								active={block.id === selectedID}
								editable={editable}
								dragging={block.id === draggingID}
								title={nodeTitle(block, lookups)}
								onSelect={() => onSelect(block.id)}
								onPointerDown={event => onNodePointerDown(event, block, pos)}
							/>
						</foreignObject>
					);
				})}
			</svg>
		</div>
	);
}
