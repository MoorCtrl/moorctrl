'use client';

import type {ReactNode} from 'react';
import Link from 'next/link';
import {ArrowRight, Check, ChevronDown} from 'lucide-react';

export function StepCard({
	n,
	title,
	done,
	doneLabel,
	optional,
	description,
	children,
	links,
	open,
	onToggle
}: {
	n: number;
	title: string;
	done: boolean;
	doneLabel?: string;
	optional?: boolean;
	description: string;
	children?: ReactNode;
	links?: Array<{href: string; label: string}>;
	open: boolean;
	onToggle: () => void;
}) {
	const accent = open
		? 'border-l-accent'
		: done
			? 'border-l-[var(--tone-green-strong)]'
			: 'border-l-border';
	const statusLabel = done ? doneLabel || 'done' : optional ? 'optional' : 'to do';
	const statusTone = done
		? 'text-[var(--tone-green-strong)]'
		: optional
			? 'text-[var(--tone-slate)]'
			: 'text-[var(--tone-amber-strong)]';
	return (
		<section
			className={`mb-1.5 min-w-0 border-l-2 bg-tint px-2 transition-colors duration-150 hover:bg-bg-hover sm:mb-2.5 sm:px-3 ${accent} ${open ? 'pb-2 pt-1.5 sm:pb-3 sm:pt-2.5' : 'py-1.5 sm:py-2'}`}
		>
			<button
				type="button"
				onClick={onToggle}
				aria-expanded={open}
				aria-controls={`get-started-step-${n}`}
				className="flex w-full cursor-pointer flex-wrap items-center gap-x-1.5 gap-y-0.5 border-0 bg-transparent p-0 text-left text-inherit sm:gap-x-2 sm:gap-y-1.5"
			>
				<span
					className={`inline-flex h-4 w-4 shrink-0 items-center justify-center font-mono text-[10px] font-bold sm:h-[22px] sm:w-[22px] sm:text-base ${
						done
							? 'bg-[color-mix(in_srgb,var(--tone-green-strong)_12%,transparent)] text-[var(--tone-green-strong)]'
							: 'bg-tint-strong text-accent'
					}`}
				>
					{done ? <Check size={11} /> : n}
				</span>
				<strong className="min-w-0 text-[13px] font-semibold leading-snug text-text-primary sm:text-base sm:leading-normal">
					{title}
				</strong>
				<span
					className={`inline-flex shrink-0 items-center gap-1 font-mono text-[9px] font-semibold leading-normal tracking-[0.02em] sm:text-base ${statusTone}`}
				>
					{statusLabel}
				</span>
				<ChevronDown
					size={15}
					aria-hidden="true"
					className={`ml-auto shrink-0 text-text-muted transition-transform duration-150 ${open ? 'rotate-180' : 'rotate-0'}`}
				/>
			</button>
			{open && (
				<div id={`get-started-step-${n}`} className="mt-1.5 min-w-0 sm:mt-2">
					<p className="mb-1.5 mt-0 text-xs leading-snug text-text-secondary sm:mb-2 sm:text-base sm:leading-relaxed">
						{description}
					</p>
					{children}
					{links && links.length > 0 && (
						<div
							className={`flex flex-wrap items-center gap-1 sm:gap-1.5 ${children ? 'mt-1.5 sm:mt-2' : ''}`}
						>
							{links.map(l => (
								<Link
									key={l.href + l.label}
									href={l.href}
									className="inline-flex max-w-full items-center gap-1 bg-tint-strong px-2 py-1 text-[11px] font-medium leading-normal text-text-primary no-underline transition-colors duration-150 hover:bg-bg-hover sm:gap-1.5 sm:px-2.5 sm:py-1.5 sm:text-base"
								>
									{l.label} <ArrowRight size={11} className="shrink-0" />
								</Link>
							))}
						</div>
					)}
				</div>
			)}
		</section>
	);
}
