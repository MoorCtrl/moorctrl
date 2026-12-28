'use client';

import {CircleAlert, Loader2, UserPlus} from 'lucide-react';
import type {OrgPermissionSet} from '@/lib/api';
import {Btn, Select, TextInput} from '@/components/control-plane/shared';
import {
	TEAM_INPUT_CLS,
	TEAM_LABEL_CLS,
	TEAM_NOTICE_CLS,
	permissionHint,
	type PersonForm
} from './teamForm';

const FIELD_CLS = 'grid min-w-0 gap-0.5 sm:gap-1';
const HINT_CLS =
	'text-[9px] font-medium leading-snug text-text-muted sm:text-base sm:leading-normal';

export function TeamPersonForm({
	person,
	editing,
	permissionSets,
	canMutate,
	personBusy,
	personError,
	saveDisabled,
	onChange,
	onSubmit,
	onCancel
}: {
	person: PersonForm;
	editing: boolean;
	permissionSets: OrgPermissionSet[];
	canMutate: boolean;
	personBusy: boolean;
	personError: string;
	saveDisabled: boolean;
	onChange: (patch: Partial<PersonForm>) => void;
	onSubmit: () => void;
	onCancel: () => void;
}) {
	const disabled = !canMutate || personBusy;
	return (
		<div className="mt-1.5 min-w-0 border border-border bg-tint px-2 py-2 sm:mt-2.5 sm:px-2.5 sm:py-2.5">
			<div className="mb-1.5 text-xs font-semibold leading-snug text-text-primary sm:mb-2 sm:text-base">
				{editing ? 'Edit member' : 'New team member'}
			</div>
			{/* Mobile: 2-column dense form grid. sm+: original 2-column form. */}
			<div className="grid grid-cols-2 gap-x-2 gap-y-1.5 sm:gap-x-3 sm:gap-y-2.5">
				<label className={FIELD_CLS}>
					<span className={TEAM_LABEL_CLS}>First name</span>
					<TextInput
						value={person.first_name}
						onChange={e => onChange({first_name: e.target.value})}
						placeholder="Maya"
						maxLength={80}
						disabled={disabled}
						className={TEAM_INPUT_CLS}
					/>
				</label>
				<label className={FIELD_CLS}>
					<span className={TEAM_LABEL_CLS}>Last name</span>
					<TextInput
						value={person.last_name}
						onChange={e => onChange({last_name: e.target.value})}
						placeholder="Chen"
						maxLength={80}
						disabled={disabled}
						className={TEAM_INPUT_CLS}
					/>
				</label>
				<label className={FIELD_CLS}>
					<span className={TEAM_LABEL_CLS}>
						Phone number{' '}
						<span className="text-[var(--tone-orange)]" aria-hidden="true">
							*
						</span>
					</span>
					<TextInput
						type="tel"
						value={person.phone}
						onChange={e => onChange({phone: e.target.value})}
						placeholder="+1 555 123 4567"
						maxLength={40}
						disabled={disabled}
						className={TEAM_INPUT_CLS}
					/>
				</label>
				<label className={FIELD_CLS}>
					<span className={TEAM_LABEL_CLS}>Role / title</span>
					<TextInput
						value={person.title}
						onChange={e => onChange({title: e.target.value})}
						placeholder="Warehouse lead"
						maxLength={100}
						disabled={disabled}
						className={TEAM_INPUT_CLS}
					/>
				</label>
				<label className={FIELD_CLS}>
					<span className={TEAM_LABEL_CLS}>Email (optional)</span>
					<TextInput
						type="email"
						value={person.email}
						onChange={e => onChange({email: e.target.value})}
						placeholder="maya@example.com"
						maxLength={254}
						disabled={disabled}
						className={TEAM_INPUT_CLS}
					/>
				</label>
				<label className={FIELD_CLS}>
					<span className={TEAM_LABEL_CLS}>Permission set</span>
					<Select
						value={person.permission_set}
						onChange={e => onChange({permission_set: e.target.value})}
						disabled={disabled}
						className={TEAM_INPUT_CLS}
					>
						{permissionSets.map(set => (
							<option key={set.key} value={set.key}>
								{set.label}
							</option>
						))}
					</Select>
					<span className={HINT_CLS}>
						{permissionHint(permissionSets, person.permission_set)}
					</span>
				</label>
			</div>
			<div className="mt-2 flex flex-wrap items-center gap-1.5 sm:mt-3">
				{canMutate && (
					<>
						<Btn variant="primary" onClick={onSubmit} disabled={saveDisabled}>
							{personBusy ? (
								<Loader2 size={12} aria-hidden="true" className="animate-spin" />
							) : (
								<UserPlus size={12} aria-hidden="true" />
							)}
							{personBusy
								? 'Saving…'
								: editing
									? 'Save changes'
									: 'Add member'}
						</Btn>
						<Btn onClick={onCancel} disabled={personBusy}>
							Cancel
						</Btn>
					</>
				)}
				<span className="min-w-0 text-[9px] font-medium leading-snug text-text-muted sm:text-base sm:leading-normal">
					No login needed. They are recognized by phone number.
				</span>
			</div>
			{personError && (
				<div
					role="alert"
					className={`${TEAM_NOTICE_CLS} mt-1 text-[var(--tone-red-strong)] sm:mt-1.5`}
				>
					<CircleAlert size={14} aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
					<span className="min-w-0 break-words">{personError}</span>
				</div>
			)}
		</div>
	);
}
