import type {OrgPermissionSet, TeamPersonView} from '@/lib/api';

export type ProfileForm = {
	first_name: string;
	last_name: string;
	phone: string;
	title: string;
	permission_set: string;
};

export type PersonForm = {
	first_name: string;
	last_name: string;
	email: string;
	phone: string;
	title: string;
	permission_set: string;
};

export const EMPTY_PERSON: PersonForm = {
	first_name: '',
	last_name: '',
	email: '',
	phone: '',
	title: '',
	permission_set: 'operations'
};

export function formFromProfile(p: TeamPersonView): ProfileForm {
	return {
		first_name: p.first_name || '',
		last_name: p.last_name || '',
		phone: p.phone || '',
		title: p.title || '',
		permission_set: p.permission_set || 'owner'
	};
}

export function formFromPerson(p: TeamPersonView): PersonForm {
	return {
		first_name: p.first_name || '',
		last_name: p.last_name || '',
		email: p.email || '',
		phone: p.phone || '',
		title: p.title || '',
		permission_set: p.permission_set || 'operations'
	};
}

const PERMISSION_LABELS: Record<string, string> = {
	conversations: 'Conversations',
	orders: 'Orders',
	returns: 'Returns',
	inventory: 'Inventory',
	fulfilment: 'Fulfilment',
	packaging: 'Packaging',
	shipping: 'Shipping',
	approvals: 'Approvals',
	team: 'Team directory',
	billing: 'Billing',
	read: 'Read-only'
};

export function permissionLabel(permission: string): string {
	return PERMISSION_LABELS[permission] || permission.replace(/_/g, ' ');
}

export function permissionHint(
	permissionSets: OrgPermissionSet[],
	value: string
): string {
	const set = permissionSets.find(s => s.key === value);
	if (!set) return '';
	const shown = set.permissions.slice(0, 3).map(permissionLabel);
	const extra = set.permissions.length - shown.length;
	const lead = set.key === 'owner' ? 'Full access' : set.label;
	return `${lead}: ${shown.join(', ')}${extra > 0 ? `, +${extra} more` : ''}`;
}

export const TEAM_SECTION_CLS =
	'min-w-0 border border-border bg-bg-primary px-2 py-1.5 sm:px-3 sm:py-3';
export const TEAM_SECTION_TITLE_CLS =
	'font-mono text-[11px] sm:text-base font-semibold uppercase tracking-wider text-[var(--copper-text)]';
export const TEAM_LABEL_CLS =
	'font-mono text-[9px] sm:text-base font-medium uppercase tracking-wide text-text-muted sm:tracking-wider';
export const TEAM_NOTICE_CLS =
	'flex items-start gap-1.5 bg-tint-strong px-2 py-1.5 text-[11px] sm:px-2.5 sm:py-2 sm:text-base font-medium leading-normal';
export const TEAM_INPUT_CLS = 'focus:border-[var(--copper-text)]';
