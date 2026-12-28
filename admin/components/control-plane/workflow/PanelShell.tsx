'use client';

import type { ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';

export function WorkflowField({
	label,
	required,
	children
}: {
	label: string;
	required?: boolean;
	children: ReactNode;
}) {
	return (
		<label className="grid gap-1 text-xs sm:gap-1.5 sm:text-base">
			<span className="font-mono text-[10px] font-medium uppercase leading-snug tracking-wide text-[var(--copper-text)] sm:text-base sm:leading-normal sm:tracking-[0.06em]">
				{label}
				{required && <span className="text-[var(--tone-orange)]"> *</span>}
			</span>
			{children}
		</label>
	);
}

export function Section({
	title,
	subtitle,
	right,
	children
}: {
	title: string;
	subtitle?: string;
	right?: ReactNode;
	children: ReactNode;
}) {
	return (
		<section className="border border-border border-l-2 border-l-[var(--accent)] bg-tint px-2 py-1.5 sm:px-[9px] sm:py-[7px]">
			<div className="mb-1.5 flex flex-wrap items-start justify-between gap-1.5 sm:gap-2">
				<div className="min-w-0">
					<h4 className="font-mono text-[11px] font-bold uppercase leading-snug tracking-wide text-[var(--accent)] sm:text-base sm:leading-normal sm:tracking-[0.12em]">
						{title}
					</h4>
					{subtitle && (
						<p className="mt-0.5 text-xs leading-snug text-text-muted sm:text-base sm:leading-normal">
							{subtitle}
						</p>
					)}
				</div>
				{right}
			</div>
			{children}
		</section>
	);
}

export function AccordionBlock({
	id,
	title,
	subtitle,
	right,
	actions,
	open,
	onToggle,
	children
}: {
	id: string;
	title: string;
	subtitle?: string;
	right?: ReactNode;
	actions?: ReactNode;
	open: boolean;
	onToggle: () => void;
	children: ReactNode;
}) {
	const sectionCls = `border border-border border-l-2 bg-tint ${
		open ? 'border-l-[var(--accent)]' : 'border-l-[var(--border)]'
	}`;
	const heading = (
		<div className="min-w-0">
			<h4 className="font-mono text-[15px] font-bold uppercase leading-snug tracking-[0.04em] text-accent sm:text-base sm:leading-normal sm:tracking-[0.12em]">
				{title}
			</h4>
			{subtitle && (
				<p className="mt-0.5 text-xs leading-snug text-text-muted sm:text-base sm:leading-normal">
					{subtitle}
				</p>
			)}
		</div>
	);
	const chevron = (
		<ChevronDown
			size={14}
			aria-hidden="true"
			className={`shrink-0 text-text-muted transition-transform duration-150 ${
				open ? 'rotate-180' : 'rotate-0'
			}`}
		/>
	);
	return (
		<section className={sectionCls}>
			{actions ? (
				<div className="flex flex-wrap items-start justify-between gap-1.5 px-2 py-1.5 sm:gap-2 sm:px-[9px] sm:py-2">
					<button
						type="button"
						onClick={onToggle}
						aria-expanded={open}
						aria-controls={`workflow-accordion-${id}`}
						className="flex w-full min-w-0 cursor-pointer items-start justify-between gap-1.5 border-0 bg-transparent p-0 text-left text-inherit sm:w-auto sm:flex-[1_1_320px] sm:gap-2"
					>
						{heading}
						{right && (
							<div className="flex shrink-0 items-center gap-1.5 sm:gap-2">{right}</div>
						)}
					</button>
					<div className="flex w-full shrink-0 flex-wrap items-center gap-1.5 sm:w-auto">
						{actions}
						<button
							type="button"
							onClick={onToggle}
							aria-label={open ? `Collapse ${title}` : `Expand ${title}`}
							aria-expanded={open}
							aria-controls={`workflow-accordion-${id}`}
							className="ml-auto inline-flex h-7 w-6 shrink-0 cursor-pointer items-center justify-center border-0 bg-transparent p-0 sm:ml-0 sm:h-9 sm:w-[26px]"
						>
							{chevron}
						</button>
					</div>
				</div>
			) : (
				<button
					type="button"
					onClick={onToggle}
					aria-expanded={open}
					aria-controls={`workflow-accordion-${id}`}
					className="flex w-full cursor-pointer items-start justify-between gap-1.5 border-0 bg-transparent px-2 py-1.5 text-left text-inherit sm:gap-2 sm:px-[9px] sm:py-2"
				>
					{heading}
					<div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
						{right}
						{chevron}
					</div>
				</button>
			)}
			{open && (
				<div id={`workflow-accordion-${id}`} className="px-2 pb-2 sm:px-[9px] sm:pb-[9px]">
					{children}
				</div>
			)}
		</section>
	);
}
