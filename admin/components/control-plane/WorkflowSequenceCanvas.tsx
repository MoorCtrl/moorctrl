'use client';

import { WorkflowBlockLibrary } from './workflow/WorkflowBlockLibrary';
import { WorkflowCanvasPlane } from './workflow/WorkflowCanvasPlane';
import { WorkflowCanvasToolbar } from './workflow/WorkflowCanvasToolbar';
import { WorkflowInspector } from './workflow/WorkflowInspector';
import type { CanvasProps } from './workflow/types';
import { useWorkflowCanvas, type AsideTab } from './workflow/useWorkflowCanvas';

export {WorkflowPreview} from './workflow/WorkflowPreview';

const TAB_BASE =
	'flex-1 cursor-pointer border-0 px-2 py-1.5 text-[11px] leading-normal transition-colors duration-150 sm:py-[5px] sm:text-base';
const TAB_ACTIVE = 'bg-[var(--btn-primary-bg)] font-semibold text-white';
const TAB_IDLE =
	'bg-transparent font-medium text-text-muted hover:text-text-primary';

export function WorkflowSequenceCanvas(props: CanvasProps) {
	const canvas = useWorkflowCanvas(props);
	const {
		asideTab,
		setAsideTab,
		selected,
		lookups,
		executeReviewAll,
		editable,
		blocks,
		positions,
		bounds,
		viewportRef,
		blockListRef,
		panning,
		draggingID,
		selectBlock,
		startPan,
		dropBlock,
		startNodeDrag,
		updateBlock,
		removeBlock,
		connectToNext,
		addFromLibrary,
		toggleExecuteReview,
		fitCanvas
	} = canvas;

	const tab = (key: AsideTab, label: string) => (
		<button
			type="button"
			role="tab"
			aria-selected={asideTab === key}
			onClick={() => setAsideTab(key)}
			className={`${TAB_BASE} ${asideTab === key ? TAB_ACTIVE : TAB_IDLE}`}
		>
			{label}
		</button>
	);

	return (
		<div className="grid grid-cols-[minmax(0,1fr)_310px] items-start gap-2 max-[960px]:grid-cols-1">
			<div className="grid min-w-0 content-start gap-1.5">
				<WorkflowCanvasToolbar
					editable={editable}
					template={canvas.template}
					onTemplateChange={canvas.setTemplate}
					onApplyTemplate={canvas.applyTemplate}
					executeReviewAll={executeReviewAll}
					onToggleExecuteReview={toggleExecuteReview}
					onFit={fitCanvas}
					templateMsg={canvas.templateMsg}
				/>
				<WorkflowCanvasPlane
					blocks={blocks}
					positions={positions}
					bounds={bounds}
					viewportRef={viewportRef}
					editable={editable}
					panning={panning}
					draggingID={draggingID}
					selectedID={selected?.id || ''}
					lookups={lookups}
					onSelect={selectBlock}
					onNodePointerDown={startNodeDrag}
					onPanStart={startPan}
					onDrop={dropBlock}
				/>
				<div className="text-[11px] leading-snug text-text-muted sm:text-base sm:leading-normal">
					<span className="sm:hidden">
						Tap a block to inspect · drag empty grid to pan · tap a library
						block to add.
					</span>
					<span className="hidden sm:inline">
						Drag blocks to move · drag empty grid to pan · drag a block from the
						library to place it. The canvas expands as nodes move.
					</span>
				</div>
			</div>

			<aside className="sticky top-3 grid min-w-0 content-start gap-1.5 self-start max-[960px]:static max-[960px]:top-auto">
				<div
					className="flex gap-1 bg-tint p-1 sm:gap-[3px] sm:p-[3px]"
					role="tablist"
					aria-label="Sequence composer panels"
				>
					{tab('blocks', 'Blocks')}
					{tab('inspect', 'Inspect')}
				</div>

				{asideTab === 'blocks' ? (
					<WorkflowBlockLibrary
						categories={canvas.categories}
						showUnavailable={canvas.showUnavailable}
						editable={editable}
						error={canvas.libraryError}
						listRef={blockListRef}
						onToggleUnavailable={canvas.toggleUnavailable}
						onPick={item => addFromLibrary(item)}
					/>
				) : (
					<WorkflowInspector
						selected={selected}
						blocks={blocks}
						catalog={canvas.catalog}
						agents={canvas.agents}
						teams={canvas.teams}
						lookups={lookups}
						executeReviewAll={executeReviewAll}
						editable={editable}
						onClose={() => selectBlock('')}
						onUpdate={patch => {
							if (selected) updateBlock(selected.id, patch);
						}}
						onRemove={() => {
							if (selected) removeBlock(selected.id);
						}}
						onConnectNext={nextID => {
							if (selected) connectToNext(selected.id, nextID);
						}}
					/>
				)}
			</aside>
		</div>
	);
}
