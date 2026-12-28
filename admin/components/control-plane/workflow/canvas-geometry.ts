import type { ControlPlaneWorkflowBlock } from '@/lib/api';
import type { Pos } from './types';

export const NODE_W = 200;
export const NODE_H = 66;
export const CANVAS_PAD_X = 1400;
export const CANVAS_PAD_Y = 1200;
export const ORIGIN_X = CANVAS_PAD_X;
export const ORIGIN_Y = CANVAS_PAD_Y;
export const STEP_Y = 110;
export const MIN_NODE_X = -ORIGIN_X + 20;
export const MIN_NODE_Y = -ORIGIN_Y + 20;
export const MAX_NODE_COORD = 9500;

// resolvePositions returns the canvas position of every block. Blocks without
// saved x/y are stacked vertically below the previous block (legacy auto
// layout) so workflows created before the visual composer still render cleanly.
export function resolvePositions(blocks: ControlPlaneWorkflowBlock[]): Pos[] {
	const out: Pos[] = [];
	let nextY = 0;
	for (const block of blocks) {
		if (typeof block.x === 'number' && typeof block.y === 'number') {
			out.push({x: block.x, y: block.y});
			nextY = Math.max(nextY, block.y + STEP_Y);
		} else {
			out.push({x: 0, y: nextY});
			nextY += STEP_Y;
		}
	}
	return out;
}

export function nextFreePos(positions: Pos[]): Pos {
	if (positions.length === 0) return {x: 0, y: 0};
	const maxY = Math.max(...positions.map(p => p.y));
	return {x: 0, y: maxY + STEP_Y};
}

export function canvasBounds(positions: Pos[]): {width: number; height: number} {
	const xs = positions.map(p => p.x + ORIGIN_X + NODE_W + CANVAS_PAD_X);
	const ys = positions.map(p => p.y + ORIGIN_Y + NODE_H + CANVAS_PAD_Y);
	return {
		width: Math.max(3200, ...xs),
		height: Math.max(2400, ...ys)
	};
}

export function clampBlockPos(x: number, y: number): Pos {
	return {
		x: Math.min(MAX_NODE_COORD, Math.max(MIN_NODE_X, x)),
		y: Math.min(MAX_NODE_COORD, Math.max(MIN_NODE_Y, y))
	};
}
