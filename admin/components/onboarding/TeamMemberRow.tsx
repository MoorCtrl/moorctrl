'use client';

import {Loader2, Mail, Pencil, Phone, Trash2} from 'lucide-react';
import type {TeamPersonView} from '@/lib/api';
import {Badge, Btn} from '@/components/control-plane/shared';
import {permissionLabel} from './teamForm';

export function TeamMemberRow({
	person: p,
	canMutate,
	actionsDisabled,
	removing,
	onEdit,
	onRemove
}: {
	person: TeamPersonView;
	canMutate: boolean;
	actionsDisabled: boolean;
	removing: boolean;
	onEdit: () => void;
	onRemove: () => void;
}) {
	return (
		<div className="min-w-0 border border-border bg-tint px-2 py-1.5 sm:px-2.5 sm:py-2">
			{/* Mobile: single compact row (info left, actions right). sm+: original. */}
			<div className="flex items-start gap-1.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-x-2 sm:gap-y-1.5">
				<div className="min-w-0 flex-1">
					<div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 sm:gap-x-2 sm:gap-y-1">
						<strong className="min-w-0 break-words text-xs font-semibold leading-snug text-text-primary sm:text-base">
							{p.name}
						</strong>
						<Badge tone="var(--tone-blue-bright)">{p.permission_set_label}</Badge>
					</div>
					<div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[10px] font-medium leading-snug text-text-muted sm:gap-x-2 sm:text-base sm:leading-normal">
						{p.title && <span className="min-w-0 break-words">{p.title}</span>}
						<span className="inline-flex min-w-0 items-center gap-1 font-mono">
							<Phone size={10} aria-hidden="true" className="shrink-0" />
							<span className="break-all">{p.phone}</span>
						</span>
						{p.email && (
							<span className="inline-flex min-w-0 items-center gap-1">
								<Mail size={10} aria-hidden="true" className="shrink-0" />
								<span className="break-all">{p.email}</span>
							</span>
						)}
					</div>
					{p.permissions.length > 0 && (
						<div className="mt-1 hidden flex-wrap gap-1 sm:flex sm:gap-1.5">
							{p.permissions.map(perm => (
								<Badge key={perm} tone="var(--tone-slate)">
									{permissionLabel(perm)}
								</Badge>
							))}
						</div>
					)}
				</div>
				{canMutate && (
					<div className="flex shrink-0 flex-wrap items-center gap-1 sm:gap-1.5">
						<Btn
							onClick={onEdit}
							disabled={actionsDisabled}
							title={`Edit ${p.name}`}
							aria-label={`Edit ${p.name}`}
						>
							<Pencil size={12} aria-hidden="true" /> Edit
						</Btn>
						<Btn
							variant="danger"
							onClick={onRemove}
							disabled={actionsDisabled}
							title={`Remove ${p.name}`}
							aria-label={`Remove ${p.name}`}
						>
							{removing ? (
								<Loader2 size={12} aria-hidden="true" className="animate-spin" />
							) : (
								<Trash2 size={12} aria-hidden="true" />
							)}
						</Btn>
					</div>
				)}
			</div>
		</div>
	);
}
