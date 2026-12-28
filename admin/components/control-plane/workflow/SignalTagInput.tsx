'use client';

import { useState } from 'react';
import { Btn } from '../shared';
import { Plus, X } from 'lucide-react';

export function SignalTagInput({
	label,
	values,
	onChange,
	placeholder,
	disabled
}: {
	label: string;
	values: string[];
	onChange: (next: string[]) => void;
	placeholder: string;
	disabled: boolean;
}) {
	const [text, setText] = useState('');
	const add = () => {
		const value = text.trim().replace(/,$/, '').trim();
		if (!value || disabled) {
			setText('');
			return;
		}
		if (value.length > 80 || values.length >= 20) return;
		if (!values.some(v => v.toLowerCase() === value.toLowerCase()))
			onChange([...values, value]);
		setText('');
	};
	return (
		<div className="grid gap-1 sm:gap-1.5">
			<div className="font-mono text-[9px] font-medium uppercase leading-snug tracking-[0.08em] text-[var(--copper-text)] sm:text-base">
				{label}
			</div>
			{values.length > 0 && (
				<div className="flex flex-wrap gap-1">
					{values.map(value => (
						<span
							key={value}
							className="inline-flex max-w-full items-center gap-1 border border-border bg-bg-secondary px-1.5 py-0.5 text-[10px] text-text-primary sm:text-base"
						>
							<span className="truncate">{value}</span>
							{!disabled && (
								<button
									type="button"
									aria-label={`Remove ${value}`}
									onClick={() => onChange(values.filter(v => v !== value))}
									className="inline-flex cursor-pointer items-center border-0 bg-transparent p-0 leading-none text-text-muted hover:text-text-primary"
								>
									<X size={10} aria-hidden="true" />
								</button>
							)}
						</span>
					))}
				</div>
			)}
			{!disabled && (
				<div className="flex gap-1.5">
					<input
						value={text}
						onChange={e => setText(e.target.value)}
						onKeyDown={e => {
							if (e.key === 'Enter' || e.key === ',') {
								e.preventDefault();
								add();
							}
						}}
						placeholder={placeholder}
						maxLength={80}
						aria-label="Add tracked source"
						className="min-w-0 flex-1 border border-border bg-bg-secondary px-2 py-1 font-[inherit] text-xs text-text-primary outline-none sm:px-2.5 sm:py-1.5 sm:text-base"
					/>
					<Btn
						onClick={add}
						disabled={!text.trim()}
						aria-label="Add tracked source button"
					>
						<Plus size={11} aria-hidden="true" /> Add
					</Btn>
				</div>
			)}
			<div className="text-[11px] leading-snug text-text-muted sm:text-base sm:leading-normal">
				Up to 20 filters per signal — Enter or comma to add. Labels only; no
				consent or permissions.
			</div>
		</div>
	);
}
