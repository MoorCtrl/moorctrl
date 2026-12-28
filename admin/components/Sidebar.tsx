'use client';

import {useEffect, useState} from 'react';
import Link from 'next/link';
import {usePathname, useSearchParams} from 'next/navigation';
import {LogOut, X} from 'lucide-react';
import {useConsole} from '@/contexts/ConsoleContext';
import {useAuth} from '@/contexts/AuthContext';
import {BrandMark} from '@/components/BrandMark';
import {ThemeToggle} from '@/components/ThemeToggle';
import {
	NAV_GROUP_COLORS,
	isNavItemActive,
	visibleNavGroups,
	type NavGroup
} from '@/components/sidebarNav';

const ASIDE_CLS =
	'console-sidebar flex flex-col overflow-y-auto border-r border-[var(--console-sidebar-border)] [background-image:var(--console-sidebar-bg)] py-3';
const ITEM_CLS =
	'flex items-center gap-2 border-l-2 border-l-transparent px-2.5 py-1.5 text-xs font-medium leading-normal no-underline transition-[background,color] duration-150 sm:gap-2.5 sm:text-base';

function orgErrText(err: unknown): string {
	const e = err as { response?: { data?: { error?: string } } };
	return (
		e?.response?.data?.error ||
		(err instanceof Error ? err.message : 'Organization request failed')
	);
}

function SidebarBrand({onClose}: {onClose?: () => void}) {
	return (
		<div className="relative mb-1 border-b border-border bg-tint px-2.5 pb-2 pt-2 sm:px-3 sm:pb-2.5">
			{onClose && (
				<button
					type="button"
					onClick={onClose}
					aria-label="Close navigation menu"
					className="absolute right-2 top-2 inline-flex h-7 w-7 cursor-pointer items-center justify-center border border-border bg-bg-secondary text-text-muted hover:bg-bg-hover hover:text-text-primary sm:h-8 sm:w-8"
				>
					<X size={16} />
				</button>
			)}
			<Link
				href="/"
				onClick={onClose}
				className="flex items-center gap-2 text-inherit no-underline"
			>
				<span className="inline-flex h-7 w-7 shrink-0 items-center justify-center border border-border bg-[image:var(--theme-accent-grad)] text-white">
					<BrandMark size={15} />
				</span>
				<span className="min-w-0">
					<span className="block font-mono text-sm font-bold uppercase leading-tight tracking-[0.1em] sm:text-lg">
						<span className="text-accent">moor</span>Ctlr
					</span>
					<span className="mt-0.5 block font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-text-muted sm:text-base">
						Agent Console
					</span>
				</span>
			</Link>
		</div>
	);
}

function OrgSwitcher() {
	const {user, org, orgs, switchOrg, createOrg} = useAuth();
	const {overview} = useConsole();
	const [orgBusy, setOrgBusy] = useState(false);
	const [orgError, setOrgError] = useState('');

	const roleLabel = overview.operator.is_super_admin
		? 'Super admin'
		: overview.operator.can_mutate
			? 'Operator · read/write'
			: 'Operator · read-only';
	const roleCls = overview.operator.is_super_admin
		? 'text-[var(--tone-error)]'
		: overview.operator.can_mutate
			? 'text-[var(--tone-blue-bright)]'
			: 'text-[var(--tone-amber-strong)]';

	return (
		<div className="border-b border-border bg-tint px-2.5 py-2 sm:px-3">
			<label
				htmlFor="sidebar-org"
				className="mb-1 block font-mono text-[9px] font-medium uppercase leading-none tracking-[0.12em] text-text-muted sm:text-[10px]"
			>
				Organization
			</label>
			<select
				id="sidebar-org"
				aria-label="Switch organization"
				value={org?.id || ''}
				disabled={orgBusy}
				onChange={async e => {
					const value = e.target.value;
					setOrgError('');
					if (value === '__new__') {
						const raw = window.prompt('New organization name');
						const name = (raw || '').trim();
						if (!name) return;
						setOrgBusy(true);
						try {
							await createOrg(name);
						} catch (err) {
							setOrgError(orgErrText(err));
						} finally {
							setOrgBusy(false);
						}
						return;
					}
					if (!value || value === org?.id) return;
					setOrgBusy(true);
					try {
						await switchOrg(value);
					} catch (err) {
						setOrgError(orgErrText(err));
					} finally {
						setOrgBusy(false);
					}
				}}
				className="w-full border border-border bg-bg-primary px-1.5 py-1 text-[11px] text-text-primary outline-none disabled:opacity-60 sm:text-sm"
			>
				{orgs
					.filter(o => o.is_active)
					.map(o => (
						<option key={o.id} value={o.id}>
							{o.name}
						</option>
					))}
				{org && !orgs.some(o => o.id === org.id && o.is_active) && (
					<option value={org.id}>{org.name}</option>
				)}
				<option value="__new__">+ New organization…</option>
			</select>
			{orgError && (
				<div className="mt-1 text-[10px] leading-snug text-[var(--tone-error)]">
					{orgError}
				</div>
			)}
			<div className={`mt-1.5 text-[10px] font-semibold leading-tight sm:text-xs ${roleCls}`}>
				{roleLabel}
			</div>
			<div
				className="mt-0.5 truncate text-[10px] leading-tight text-text-muted sm:text-xs"
				title={user?.email || ''}
			>
				{user?.email}
			</div>
		</div>
	);
}

function SidebarNav({
	groups,
	clean,
	tabParam,
	onNavigate
}: {
	groups: NavGroup[];
	clean: string;
	tabParam: string;
	onNavigate?: () => void;
}) {
	return (
		<nav className="flex-1 overflow-y-auto px-1 pb-2">
			{groups.map(group => (
				<div key={group.label} className="mb-1.5">
					<div
						className={`nav-group-label px-2.5 pb-0.5 pt-1.5 font-mono text-[10px] font-medium uppercase tracking-wider sm:pb-1 sm:pt-2.5 sm:text-base ${
							NAV_GROUP_COLORS[group.label] || 'text-[var(--nav-group-color)]'
						}`}
					>
						{group.label}
					</div>
					{group.items.map(item => {
						const Icon = item.icon;
						const active = isNavItemActive(item, clean, tabParam);
						return (
							<Link
								key={item.href}
								href={item.href}
								onClick={onNavigate}
								aria-current={active ? 'page' : undefined}
								className={`nav-item ${ITEM_CLS} ${
									active
										? 'active bg-[image:var(--nav-active-bg)] font-semibold text-[var(--nav-active-color)] [border-left-color:var(--nav-active-border)]'
										: 'text-[var(--nav-item-color)] hover:bg-tint-strong hover:text-text-primary'
								}`}
							>
								<Icon
									size={15}
									className={
										active
											? 'shrink-0 text-[var(--nav-active-border)]'
											: 'shrink-0 text-[var(--nav-item-icon)]'
									}
								/>
								<span className="min-w-0">{item.label}</span>
							</Link>
						);
					})}
				</div>
			))}
		</nav>
	);
}

function SidebarFooter({
	onLogout,
	onNavigate
}: {
	onLogout: () => void;
	onNavigate?: () => void;
}) {
	return (
		<div className="border-t border-border px-1 pt-1">
			<ThemeToggle labelMode variant="nav" className="nav-item" />
			<button
				type="button"
				className={`${ITEM_CLS} nav-item w-full cursor-pointer bg-transparent text-danger hover:bg-tint-strong`}
				onClick={() => {
					onLogout();
					onNavigate?.();
				}}
			>
				<LogOut size={15} className="shrink-0" /> Sign out
			</button>
		</div>
	);
}

// Console navigation. Desktop shows a sticky sidebar; below the lg breakpoint
// it becomes a slide-over drawer opened from the compact top bar in ConsoleShell.
export function Sidebar({
	open = false,
	onClose
}: {open?: boolean; onClose?: () => void} = {}) {
	const {overview} = useConsole();
	const {logout} = useAuth();
	const pathname = usePathname();
	const searchParams = useSearchParams();
	const clean = (pathname || '/').replace(/\/+$/, '') || '/';
	const tabParam = searchParams.get('tab') || '';
	const groups = visibleNavGroups(overview);

	useEffect(() => {
		if (!open) return;
		const onKey = (e: KeyboardEvent) => {
			if (e.key === 'Escape') onClose?.();
		};
		window.addEventListener('keydown', onKey);
		return () => window.removeEventListener('keydown', onKey);
	}, [open, onClose]);

	return (
		<>
			<aside
				className={`${ASIDE_CLS} sticky top-0 hidden h-screen w-[268px] shrink-0 lg:flex`}
			>
				<SidebarBrand />
				<OrgSwitcher />
				<SidebarNav groups={groups} clean={clean} tabParam={tabParam} />
				<SidebarFooter onLogout={logout} />
			</aside>

			{open && (
				<div
					className="fixed inset-0 z-[80] lg:hidden"
					role="dialog"
					aria-modal="true"
					aria-label="Console navigation"
				>
					<button
						type="button"
						aria-label="Close navigation menu"
						className="absolute inset-0 h-full w-full cursor-pointer bg-black/60"
						onClick={onClose}
					/>
					<aside
						id="console-mobile-nav"
						className={`${ASIDE_CLS} absolute inset-y-0 left-0 w-[288px] max-w-[85vw] shadow-[12px_0_40px_rgba(0,0,0,0.45)]`}
					>
						<SidebarBrand onClose={onClose} />
						<OrgSwitcher />
						<SidebarNav
							groups={groups}
							clean={clean}
							tabParam={tabParam}
							onNavigate={onClose}
						/>
						<SidebarFooter onLogout={logout} onNavigate={onClose} />
					</aside>
				</div>
			)}
		</>
	);
}
