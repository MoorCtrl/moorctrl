'use client';

import type {ReactNode} from 'react';
import {toneTextClass} from '@/components/control-plane/shared';

// Badge variant that can wrap inside narrow mobile columns instead of forcing
// horizontal overflow with long agent, approval or skill labels.
export function WrapBadge({
	tone,
	children,
	className = ''
}: {
	tone?: string;
	children: ReactNode;
	className?: string;
}) {
	return (
		<span
			className={`inline-flex max-w-full flex-wrap items-center gap-x-1 font-mono text-[10px] font-semibold leading-normal tracking-[0.02em] [overflow-wrap:anywhere] sm:text-base ${toneTextClass(tone)} ${className}`}
		>
			{children}
		</span>
	);
}
