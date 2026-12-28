'use client';

import type { ReactNode } from 'react';

export function InspectorLabel({
	label,
	children
}: {
	label: string;
	children: ReactNode;
}) {
	return (
		<label className="grid gap-0.5 font-mono text-[9px] uppercase leading-snug tracking-[0.5px] text-text-muted sm:gap-[3px] sm:text-base">
			{label}
			{children}
		</label>
	);
}
