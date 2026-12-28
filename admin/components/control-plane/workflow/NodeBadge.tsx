import type { ReactNode } from 'react';
import { toneTextClass } from '../tones';

export function NodeBadge({
	children,
	tone
}: {
	children: ReactNode;
	tone?: string;
}) {
	return (
		<span
			className={`max-w-full truncate whitespace-nowrap bg-tint-strong px-1 py-0.5 font-mono text-[9px] uppercase leading-[normal] tracking-[0.03em] sm:px-1.5 sm:text-base ${toneTextClass(tone)}`}
		>
			{children}
		</span>
	);
}
