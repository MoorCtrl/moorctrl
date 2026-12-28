'use client';

import type { RefObject } from 'react';
import { LIBRARY } from './library-data';
import { BLOCK_ROLES, ROLE_ORDER, RolePill, blockRole } from './block-roles';
import type { LibraryItem } from './types';
import { SMALL_BTN_CLS } from './ui-classes';

type Props = {
	categories: string[];
	showUnavailable: boolean;
	editable: boolean;
	error: string;
	listRef: RefObject<HTMLDivElement | null>;
	onToggleUnavailable: () => void;
	onPick: (item: LibraryItem) => void;
};

export function WorkflowBlockLibrary({
	categories,
	showUnavailable,
	editable,
	error,
	listRef,
	onToggleUnavailable,
	onPick
}: Props) {
	return (
		<div className="flex max-h-[calc(100vh-130px)] min-h-0 flex-col border border-border bg-bg-primary p-1.5 sm:p-2 max-[960px]:max-h-none">
			<div className="flex shrink-0 items-center justify-between gap-1.5">
				<strong className="text-xs font-semibold sm:text-base">Block library</strong>
				<button
					type="button"
					onClick={onToggleUnavailable}
					title="Planned blocks are catalogued for reference and cannot be placed yet. This only changes the library."
					className={SMALL_BTN_CLS}
				>
					{showUnavailable ? 'Hide planned blocks' : 'Show planned blocks'}
				</button>
			</div>
			<div className="mb-1 mt-0.5 shrink-0 text-[11px] leading-snug text-text-muted sm:mb-1.5 sm:text-base sm:leading-normal">
				Drag a block onto the grid, or click it to place it. Each block shows
				its role: AI agent action, human approval action, or pipeline state /
				action. Planned blocks are previews only.
			</div>
			<div className="mb-1.5 shrink-0 border border-border bg-tint px-1.5 py-1 sm:mb-2 sm:px-2 sm:py-1.5">
				<div className="mb-1 font-mono text-[9px] font-semibold uppercase leading-normal tracking-wider text-text-muted sm:text-[10px]">
					Block roles
				</div>
				<div className="grid gap-1 sm:gap-1.5">
					{ROLE_ORDER.map(role => {
						const meta = BLOCK_ROLES[role];
						const Icon = meta.icon;
						return (
							<div key={role} className="flex items-start gap-1.5">
								<span
									className={`mt-px inline-flex h-4 w-4 shrink-0 items-center justify-center sm:h-5 sm:w-5 ${meta.bgCls} ${meta.textCls}`}
								>
									<Icon size={11} aria-hidden="true" />
								</span>
								<div className="min-w-0">
									<div className={`text-[10px] font-semibold leading-tight sm:text-xs ${meta.textCls}`}>
										{meta.label}
									</div>
									<div className="text-[9px] leading-snug text-text-muted sm:text-[11px]">
										{meta.description}
									</div>
								</div>
							</div>
						);
					})}
				</div>
			</div>
			{error && (
				<div className="mb-1 shrink-0 text-[11px] leading-snug text-[var(--tone-error)] sm:mb-1.5 sm:text-base sm:leading-normal">
					{error}
				</div>
			)}
			<div
				className="grid min-h-0 gap-1 overflow-y-auto pr-0.5 [overscroll-behavior:contain] [-webkit-overflow-scrolling:touch] sm:gap-1.5 max-[960px]:overflow-y-visible max-[960px]:pr-0"
				ref={listRef}
			>
				{categories.map(category => {
					const items = LIBRARY.filter(
						item =>
							item.category === category &&
							(item.status === 'available' || showUnavailable)
					);
					if (items.length === 0) return null;
					return (
						<div key={category} className="grid gap-1 sm:gap-[3px]">
							<div className="font-mono text-[9px] uppercase leading-snug tracking-[0.5px] text-text-muted sm:text-base">
								{category}
							</div>
							<div className="grid grid-cols-2 gap-1 sm:gap-[3px]">
								{items.map(item => {
									const draggable = item.status === 'available' && editable;
									const role = blockRole(item.kind || item.key);
									const roleMeta = BLOCK_ROLES[role];
									const itemCls = `flex min-h-0 flex-col gap-0.5 border-l-2 ${roleMeta.borderCls} bg-tint-strong px-1.5 py-1 text-left sm:min-h-12 sm:py-[5px] ${
										draggable
											? 'cursor-grab opacity-100'
											: item.status === 'unavailable'
												? 'cursor-not-allowed opacity-60'
												: 'cursor-default opacity-70'
									}`;
									return (
										<div
											key={item.key}
											data-block-type={item.key}
											data-block-status={item.status}
											draggable={draggable}
											onDragStart={event => {
												if (!draggable) {
													event.preventDefault();
													return;
												}
												event.dataTransfer.setData(
													'application/x-moorctl-block',
													item.key
												);
												event.dataTransfer.effectAllowed = 'copy';
											}}
											onClick={() => {
												if (item.status === 'available') onPick(item);
											}}
											title={
												item.status === 'unavailable'
													? `Not available yet — ${item.description}`
													: `${item.description}${editable ? '' : ' (read-only)'}`
											}
											className={itemCls}
										>
											<span className="flex flex-wrap items-center justify-between gap-1">
												<strong className="min-w-0 text-[11px] font-semibold leading-snug sm:text-base">
													{item.label}
												</strong>
												<RolePill
													role={role}
													compact
													title={`${roleMeta.label} · ${roleMeta.description}`}
												/>
											</span>
											{item.status === 'unavailable' && (
												<span className="text-[10px] leading-snug text-[var(--tone-amber-strong)] sm:text-base">
													Not available yet
												</span>
											)}
											<span className="line-clamp-2 text-[10px] leading-snug text-text-muted sm:line-clamp-none sm:text-base">
												{item.description}
											</span>
										</div>
									);
								})}
							</div>
						</div>
					);
				})}
			</div>
			<div className="mt-1 shrink-0 text-[10px] leading-snug text-text-muted sm:mt-1.5 sm:text-base sm:leading-normal">
				{showUnavailable
					? 'Planned block types are shown for preview only. They cannot be added until the runtime supports them; this does not change the canvas.'
					: 'Planned block types are hidden. Use “Show planned blocks” to preview them.'}
			</div>
		</div>
	);
}
