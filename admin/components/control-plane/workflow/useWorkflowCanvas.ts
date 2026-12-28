'use client';

import {
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState
} from 'react';
import type { ControlPlaneWorkflowBlock } from '@/lib/api';
import { createLibraryBlock } from './block-builders';
import {
	canvasBounds,
	NODE_H,
	NODE_W,
	ORIGIN_X,
	ORIGIN_Y,
	resolvePositions,
	nextFreePos
} from './canvas-geometry';
import { LIBRARY } from './library-data';
import { buildTemplateBlocks } from './templates';
import { useCanvasGestures } from './useCanvasGestures';
import { useCanvasLookups } from './useCanvasLookups';
import type { CanvasProps, LibraryItem, Pos, TemplateKey } from './types';

export type AsideTab = 'blocks' | 'inspect';

export function useWorkflowCanvas({
	blocks,
	onChange,
	overview,
	editable
}: CanvasProps) {
	const {catalog, agents, teams} = overview;
	const lookups = useCanvasLookups(overview);

	const blocksRef = useRef(blocks);
	blocksRef.current = blocks;
	const onChangeRef = useRef(onChange);
	onChangeRef.current = onChange;

	const [selectedID, setSelectedID] = useState('');
	const [asideTab, setAsideTab] = useState<AsideTab>('blocks');
	const [showUnavailable, setShowUnavailable] = useState(true);
	const [template, setTemplate] = useState<TemplateKey | ''>('');
	const [templateMsg, setTemplateMsg] = useState('');
	const [libraryError, setLibraryError] = useState('');
	const viewportRef = useRef<HTMLDivElement>(null);
	const blockListRef = useRef<HTMLDivElement>(null);

	const positions = useMemo(() => resolvePositions(blocks), [blocks]);
	const bounds = useMemo(() => canvasBounds(positions), [positions]);
	const selected = blocks.find(b => b.id === selectedID) || null;
	const executeBlocks = blocks.filter(
		b => (b.type === 'agent' || b.type === 'team') && b.stage === 'execute'
	);
	const executeReviewAll = executeBlocks.every(b => b.approval_gate);

	useEffect(() => {
		if (selectedID && !blocks.some(b => b.id === selectedID)) setSelectedID('');
	}, [blocks, selectedID]);

	const fitCanvas = useCallback(() => {
		const viewport = viewportRef.current;
		if (!viewport) return;
		const current = blocksRef.current;
		if (current.length === 0) {
			viewport.scrollLeft = Math.max(0, ORIGIN_X - viewport.clientWidth / 2);
			viewport.scrollTop = Math.max(0, ORIGIN_Y - viewport.clientHeight / 2);
			return;
		}
		const ps = resolvePositions(current);
		const minX = Math.min(...ps.map(p => p.x + ORIGIN_X));
		const maxX = Math.max(...ps.map(p => p.x + ORIGIN_X + NODE_W));
		const minY = Math.min(...ps.map(p => p.y + ORIGIN_Y));
		const maxY = Math.max(...ps.map(p => p.y + ORIGIN_Y + NODE_H));
		// Center small sequences; when the sequence is larger than the viewport,
		// align its start near the top-left so the first blocks are visible.
		viewport.scrollLeft =
			maxX - minX <= viewport.clientWidth
				? Math.max(0, (minX + maxX) / 2 - viewport.clientWidth / 2)
				: Math.max(0, minX - 24);
		viewport.scrollTop =
			maxY - minY <= viewport.clientHeight
				? Math.max(0, (minY + maxY) / 2 - viewport.clientHeight / 2)
				: Math.max(0, minY - 24);
	}, []);

	useEffect(() => {
		const id = requestAnimationFrame(fitCanvas);
		return () => cancelAnimationFrame(id);
	}, [fitCanvas]);

	const updateBlock = (
		id: string,
		patch: Partial<ControlPlaneWorkflowBlock>
	) => {
		onChange(blocks.map(b => (b.id === id ? {...b, ...patch} : b)));
	};

	const selectBlock = useCallback((id: string) => {
		setSelectedID(id);
		setAsideTab('inspect');
	}, []);

	const addFromLibrary = (item: LibraryItem, at?: Pos) => {
		if (!editable || item.status !== 'available' || !item.kind) return;
		if (blocks.length >= catalog.limits.max_workflow_blocks) {
			setLibraryError(
				`A workflow can have at most ${catalog.limits.max_workflow_blocks} blocks.`
			);
			return;
		}
		const block = createLibraryBlock(item.kind, at ?? nextFreePos(positions), {
			blocks,
			catalog,
			agents,
			teams,
			lookups,
			onError: setLibraryError
		});
		if (!block) return;
		onChange([...blocks, block]);
		setSelectedID(block.id);
		setAsideTab('inspect');
		setTemplateMsg('');
		setLibraryError('');
	};

	const gestures = useCanvasGestures({
		blocksRef,
		onChangeRef,
		viewportRef,
		editable,
		selectBlock,
		onDropItem: addFromLibrary
	});

	const removeBlock = (id: string) => {
		if (!editable) return;
		onChange(blocks.filter(b => b.id !== id));
		if (selectedID === id) setSelectedID('');
	};

	// Reorder the linear workflow so `id` immediately precedes `nextID`
	// (empty nextID moves it to the end).
	const connectToNext = (id: string, nextID: string) => {
		if (!editable) return;
		const current = blocks.find(b => b.id === id);
		if (!current) return;
		const rest = blocks.filter(b => b.id !== id);
		if (!nextID) {
			onChange([...rest, current]);
			return;
		}
		const at = rest.findIndex(b => b.id === nextID);
		if (at === -1) return;
		rest.splice(at, 0, current);
		onChange(rest);
	};

	const toggleExecuteReview = (checked: boolean) => {
		if (!editable) return;
		onChange(
			blocks.map(b =>
				(b.type === 'agent' || b.type === 'team') && b.stage === 'execute'
					? {...b, approval_gate: checked}
					: b
			)
		);
	};

	const applyTemplate = () => {
		if (!template || !editable) return;
		if (
			blocks.length > 0 &&
			!window.confirm(
				'Replace the draft blocks with this template? Unsaved blocks and positions will be replaced.'
			)
		)
			return;
		const built = buildTemplateBlocks(template, overview);
		onChange(built);
		setSelectedID(built[0]?.id || '');
		setAsideTab('inspect');
		setLibraryError('');
		setTemplateMsg(
			`Template applied (${built.length} block${built.length === 1 ? '' : 's'}) to the local draft — save a new version to persist it.`
		);
		window.setTimeout(fitCanvas, 30);
	};

	const categories = useMemo(() => {
		const out: string[] = [];
		for (const item of LIBRARY) {
			if (item.status === 'unavailable' && !showUnavailable) continue;
			if (!out.includes(item.category)) out.push(item.category);
		}
		return out;
	}, [showUnavailable]);

	const toggleUnavailable = () => {
		setShowUnavailable(v => !v);
		blockListRef.current?.scrollTo({top: 0});
	};

	return {
		catalog,
		agents,
		teams,
		lookups,
		editable,
		blocks,
		positions,
		bounds,
		selected,
		selectBlock,
		asideTab,
		setAsideTab,
		showUnavailable,
		toggleUnavailable,
		template,
		setTemplate,
		templateMsg,
		libraryError,
		executeReviewAll,
		toggleExecuteReview,
		viewportRef,
		blockListRef,
		fitCanvas,
		draggingID: gestures.draggingID,
		panning: gestures.panning,
		startNodeDrag: gestures.startNodeDrag,
		startPan: gestures.startPan,
		dropBlock: gestures.dropBlock,
		updateBlock,
		addFromLibrary,
		removeBlock,
		connectToNext,
		applyTemplate,
		categories
	};
}
