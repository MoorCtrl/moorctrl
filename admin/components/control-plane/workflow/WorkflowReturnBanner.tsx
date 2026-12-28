'use client';

import Link from 'next/link';
import { ArrowLeft, GitBranch } from 'lucide-react';

export function WorkflowReturnBanner() {
	return (
		<div className="mb-1.5 flex flex-wrap items-center justify-between gap-1.5 border border-border border-l-2 border-l-[var(--accent)] bg-tint px-2 py-1.5 text-xs leading-snug text-text-secondary sm:mb-2 sm:gap-2 sm:px-[9px] sm:py-[7px] sm:text-base sm:leading-normal">
			<span className="inline-flex min-w-0 items-center gap-1.5">
				<GitBranch size={13} aria-hidden="true" className="shrink-0 text-accent sm:h-[14px] sm:w-[14px]" />
				<span>
					You came from <strong className="text-text-primary">Get started</strong>{' '}
					to build your own workflow. Publish it here and you&apos;ll return to
					Get started automatically — only for this visit.
				</span>
			</span>
			<Link
				href="/onboarding"
				className="inline-flex items-center gap-1 bg-[var(--tint-neutral-strong)] px-2 py-1 text-xs leading-normal text-accent no-underline hover:bg-bg-hover sm:px-2.5 sm:py-1.5 sm:text-base"
			>
				<ArrowLeft size={11} aria-hidden="true" className="sm:h-3 sm:w-3" /> Back to Get started
			</Link>
		</div>
	);
}
