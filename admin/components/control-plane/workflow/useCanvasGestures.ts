'use client';

import {
	useEffect,
	useRef,
	useState,
	type DragEvent,
	type PointerEvent as ReactPointerEvent,
	type RefObject
} from 'react';
import type { ControlPlaneWorkflowBlock } from '@/lib/api';
import {
	clampBlockPos,
	NODE_H,
	NODE_W,
	ORIGIN_X,
	ORIGIN_Y
} from './canvas-geometry';
import { LIBRARY } from './library-data';
import type { LibraryItem, Pos } from './types';

type Params = {
	blocksRef: RefObject<ControlPlaneWorkflowBlock[]>;
	onChangeRef: RefObject<(next: ControlPlaneWorkflowBlock[]) => void>;
	viewportRef: RefObject<HTMLDivElement | null>;
	editable: boolean;
	selectBlock: (id: string) => void;
	onDropItem: (item: LibraryItem, at: Pos) => void;
};

type DragState = {
	id: string;
	pointerId: number;
	startX: number;
	startY: number;
	origX: number;
	origY: number;
};

type PanState = {
	pointerId: number;
	startX: number;
	startY: number;
	scrollLeft: number;
	scrollTop: number;
};

export function useCanvasGestures({
	blocksRef,
	onChangeRef,
	viewportRef,
	editable,
	selectBlock,
	onDropItem
}: Params) {
	const [draggingID, setDraggingID] = useState('');
	const [panning, setPanning] = useState(false);
	const dragRef = useRef<DragState | null>(null);
	const panRef = useRef<PanState | null>(null);
	const cleanupRef = useRef<(() => void) | null>(null);

	useEffect(() => {
		return () => cleanupRef.current?.();
	}, []);

	const startNodeDrag = (
		event: ReactPointerEvent<HTMLButtonElement>,
		block: ControlPlaneWorkflowBlock,
		pos: Pos
	) => {
		if (event.button !== 0) return;
		event.stopPropagation();
		selectBlock(block.id);
		if (!editable) return;
		event.preventDefault();
		try {
			event.currentTarget.setPointerCapture(event.pointerId);
		} catch {
			// Pointer capture is best-effort; window listeners still track the drag.
		}
		const state: DragState = {
			id: block.id,
			pointerId: event.pointerId,
			startX: event.clientX,
			startY: event.clientY,
			origX: pos.x,
			origY: pos.y
		};
		dragRef.current = state;
		setDraggingID(block.id);
		const move = (ev: PointerEvent) => {
			const current = dragRef.current;
			if (!current || ev.pointerId !== current.pointerId) return;
			const next = clampBlockPos(
				current.origX + ev.clientX - current.startX,
				current.origY + ev.clientY - current.startY
			);
			onChangeRef.current(
				blocksRef.current.map(b =>
					b.id === current.id ? {...b, ...next} : b
				)
			);
		};
		const end = (ev: PointerEvent) => {
			if (ev.pointerId !== state.pointerId) return;
			dragRef.current = null;
			setDraggingID('');
			cleanupRef.current = null;
			window.removeEventListener('pointermove', move);
			window.removeEventListener('pointerup', end);
			window.removeEventListener('pointercancel', end);
		};
		cleanupRef.current?.();
		cleanupRef.current = () => {
			window.removeEventListener('pointermove', move);
			window.removeEventListener('pointerup', end);
			window.removeEventListener('pointercancel', end);
		};
		window.addEventListener('pointermove', move);
		window.addEventListener('pointerup', end);
		window.addEventListener('pointercancel', end);
	};

	const startPan = (event: ReactPointerEvent<SVGSVGElement>) => {
		const viewport = viewportRef.current;
		if (event.button !== 0 || !viewport) return;
		if ((event.target as Element).closest('[data-sequence-node]')) return;
		event.preventDefault();
		try {
			event.currentTarget.setPointerCapture(event.pointerId);
		} catch {
			// Pointer capture is best-effort; window listeners still track the pan.
		}
		const state: PanState = {
			pointerId: event.pointerId,
			startX: event.clientX,
			startY: event.clientY,
			scrollLeft: viewport.scrollLeft,
			scrollTop: viewport.scrollTop
		};
		panRef.current = state;
		setPanning(true);
		const move = (ev: PointerEvent) => {
			const current = panRef.current;
			const vp = viewportRef.current;
			if (!current || !vp || ev.pointerId !== current.pointerId) return;
			vp.scrollLeft = current.scrollLeft - (ev.clientX - current.startX);
			vp.scrollTop = current.scrollTop - (ev.clientY - current.startY);
		};
		const end = (ev: PointerEvent) => {
			const current = panRef.current;
			if (current && ev.pointerId !== current.pointerId) return;
			panRef.current = null;
			setPanning(false);
			cleanupRef.current = null;
			window.removeEventListener('pointermove', move);
			window.removeEventListener('pointerup', end);
			window.removeEventListener('pointercancel', end);
		};
		cleanupRef.current?.();
		cleanupRef.current = () => {
			window.removeEventListener('pointermove', move);
			window.removeEventListener('pointerup', end);
			window.removeEventListener('pointercancel', end);
		};
		window.addEventListener('pointermove', move);
		window.addEventListener('pointerup', end);
		window.addEventListener('pointercancel', end);
	};

	const dropBlock = (event: DragEvent<SVGSVGElement>) => {
		event.preventDefault();
		if (!editable) return;
		const key = event.dataTransfer.getData('application/x-moorctl-block');
		const item = LIBRARY.find(
			entry => entry.key === key && entry.status === 'available' && entry.kind
		);
		if (!item) return;
		const rect = event.currentTarget.getBoundingClientRect();
		const at = clampBlockPos(
			event.clientX - rect.left - ORIGIN_X - NODE_W / 2,
			event.clientY - rect.top - ORIGIN_Y - NODE_H / 2
		);
		onDropItem(item, at);
	};

	return {draggingID, panning, startNodeDrag, startPan, dropBlock};
}
