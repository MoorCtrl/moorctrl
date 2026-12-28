'use client';

import { TEMPLATES } from './templates';
import type { TemplateKey } from './types';
import { SMALL_BTN_CLS } from './ui-classes';

type Props = {
	editable: boolean;
	template: TemplateKey | '';
	onTemplateChange: (value: TemplateKey | '') => void;
	onApplyTemplate: () => void;
	executeReviewAll: boolean;
	onToggleExecuteReview: (checked: boolean) => void;
	onFit: () => void;
	templateMsg: string;
};

export function WorkflowCanvasToolbar({
	editable,
	template,
	onTemplateChange,
	onApplyTemplate,
	executeReviewAll,
	onToggleExecuteReview,
	onFit,
	templateMsg
}: Props) {
	return (
		<>
			<div className="flex flex-col gap-1.5 border border-border bg-bg-primary px-2 py-1.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-2">
				<div className="flex min-w-0 flex-wrap items-center gap-1 sm:flex-none">
					<span className="font-mono text-[9px] uppercase leading-snug tracking-[0.5px] text-text-muted sm:text-base">
						Template
					</span>
					<select
						value={template}
						onChange={e => onTemplateChange(e.target.value as TemplateKey | '')}
						aria-label="Sequence template"
						disabled={!editable}
						className="min-w-0 max-w-none flex-1 border border-border bg-bg-secondary px-1.5 py-1 font-[inherit] text-[11px] leading-snug text-text-primary outline-none disabled:cursor-not-allowed disabled:opacity-60 sm:max-w-[230px] sm:flex-none sm:text-base sm:leading-normal sm:max-[720px]:max-w-[180px]"
					>
						<option value="">Choose a template...</option>
						{TEMPLATES.map(tpl => (
							<option key={tpl.key} value={tpl.key}>
								{tpl.label}
							</option>
						))}
					</select>
					<button
						type="button"
						onClick={onApplyTemplate}
						disabled={!editable || !template}
						aria-label="Apply sequence template"
						className={SMALL_BTN_CLS}
					>
						Apply
					</button>
				</div>
				<div className="flex min-w-0 flex-wrap items-center justify-between gap-1 sm:contents">
					<div className="flex min-w-0 flex-1 items-center gap-1 sm:flex-none">
						<span className="shrink-0 font-mono text-[9px] uppercase leading-snug tracking-[0.5px] text-text-muted sm:text-base">
							Human approval
						</span>
						<label
							className={`flex min-w-0 items-center gap-1 text-[11px] leading-snug text-text-primary sm:text-base sm:leading-normal ${
								editable ? 'cursor-pointer' : 'cursor-not-allowed opacity-60'
							}`}
						>
							<input
								type="checkbox"
								checked={executeReviewAll}
								disabled={!editable}
								onChange={e => onToggleExecuteReview(e.target.checked)}
								aria-label="Require human approval on every Execute block"
								className="shrink-0 accent-[var(--accent)]"
							/>
							Require human approval on every Execute block
						</label>
					</div>
					<div className="flex items-center gap-1 sm:ml-auto">
						<button
							type="button"
							onClick={onFit}
							className={SMALL_BTN_CLS}
							aria-label="Fit sequence canvas"
						>
							Fit
						</button>
					</div>
				</div>
			</div>
			{templateMsg && (
				<div className="text-[11px] leading-snug text-[var(--tone-green-strong)] sm:text-base sm:leading-normal">
					{templateMsg}
				</div>
			)}
			{!editable && (
				<div className="text-[11px] leading-snug text-text-muted sm:text-base sm:leading-normal">
					Read-only: inspect blocks and pan the canvas, but saving, dragging,
					templates and library changes require Agent Operations on an active
					workflow.
				</div>
			)}
		</>
	);
}
