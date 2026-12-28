// Static Tailwind class maps for block type tones. Dynamic tone strings are
// resolved via toneTextClass from ../tones where needed.

export type BlockTone = {bg: string; border: string; text: string};

const BLOCK_TONES: Record<string, BlockTone> = {
	stage: {
		bg: 'bg-[rgba(96,165,250,0.10)]',
		border: 'border-[#3b82f6]',
		text: 'var(--tone-blue)'
	},
	agent: {
		bg: 'bg-[rgba(74,222,128,0.10)]',
		border: 'border-[var(--tone-green-strong)]',
		text: 'var(--tone-green-strong)'
	},
	team: {
		bg: 'bg-[rgba(192,132,252,0.10)]',
		border: 'border-[#c084fc]',
		text: '#c084fc'
	},
	gate: {
		bg: 'bg-[rgba(251,191,36,0.10)]',
		border: 'border-[var(--tone-amber-strong)]',
		text: 'var(--tone-amber-strong)'
	},
	integration: {
		bg: 'bg-[rgba(6,182,212,0.10)]',
		border: 'border-[var(--theme-cyan)]',
		text: 'var(--theme-cyan)'
	},
	condition: {
		bg: 'bg-[rgba(56,189,248,0.10)]',
		border: 'border-[#38bdf8]',
		text: '#38bdf8'
	},
	wait: {
		bg: 'bg-[rgba(125,211,252,0.10)]',
		border: 'border-[var(--tone-sky)]',
		text: 'var(--tone-sky)'
	},
	webhook: {
		bg: 'bg-[rgba(6,182,212,0.10)]',
		border: 'border-[var(--theme-cyan)]',
		text: 'var(--theme-cyan)'
	},
	handoff: {
		bg: 'bg-[rgba(96,165,250,0.10)]',
		border: 'border-[#60a5fa]',
		text: '#60a5fa'
	},
	loop: {
		bg: 'bg-[rgba(129,140,248,0.10)]',
		border: 'border-[#818cf8]',
		text: '#818cf8'
	}
};

const DEFAULT_TONE: BlockTone = {
	bg: 'bg-bg-secondary',
	border: 'border-border',
	text: 'var(--text-muted)'
};

export function blockTone(type: string): BlockTone {
	return BLOCK_TONES[type] || DEFAULT_TONE;
}

const STAGE_TONES = [
	'var(--tone-blue-bright)',
	'#818cf8',
	'#a78bfa',
	'#c084fc',
	'#f472b6',
	'var(--tone-orange)',
	'var(--tone-amber-strong)',
	'var(--tone-green-strong)',
	'#2dd4bf',
	'#38bdf8',
	'var(--tone-slate)'
];

export function stageTone(index: number): string {
	return STAGE_TONES[index % STAGE_TONES.length];
}
