'use client';

import {Check, CircleAlert, Loader2} from 'lucide-react';
import type {OrgPermissionSet} from '@/lib/api';
import {Btn, Select, TextInput} from '@/components/control-plane/shared';
import {
	TEAM_INPUT_CLS,
	TEAM_LABEL_CLS,
	TEAM_NOTICE_CLS,
	TEAM_SECTION_CLS,
	TEAM_SECTION_TITLE_CLS,
	permissionHint,
	type ProfileForm
} from './teamForm';

const FIELD_CLS = 'grid min-w-0 gap-0.5 sm:gap-1';
const HINT_CLS =
	'text-[9px] font-medium leading-snug text-text-muted sm:text-base sm:leading-normal';

export function TeamProfileSection({
	profile,
	email,
	permissionSets,
	canMutate,
	profileBusy,
	profileDirty,
	profileError,
	isSaved,
	greetingName,
	onUpdate,
	onSave
}: {
	profile: ProfileForm;
	email: string;
	permissionSets: OrgPermissionSet[];
	canMutate: boolean;
	profileBusy: boolean;
	profileDirty: boolean;
	profileError: string;
	isSaved: boolean;
	greetingName: string;
	onUpdate: (patch: Partial<ProfileForm>) => void;
	onSave: () => void;
}) {
	return (
		<section className={TEAM_SECTION_CLS} aria-label="Your profile and number">
			<div className="mb-1.5 flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 sm:mb-3 sm:gap-y-1">
				<span className={TEAM_SECTION_TITLE_CLS}>1. Your profile &amp; number</span>
				<span className="min-w-0 break-words text-[10px] font-medium leading-normal text-text-muted sm:text-base">
					{email}
				</span>
			</div>
			{/* Mobile: 2-column dense form grid. sm+: original 2-column form. */}
			<div className="grid grid-cols-2 gap-x-2 gap-y-1.5 sm:gap-x-3 sm:gap-y-2.5">
				<label className={FIELD_CLS}>
					<span className={TEAM_LABEL_CLS}>First name</span>
					<TextInput
						value={profile.first_name}
						onChange={e => onUpdate({first_name: e.target.value})}
						placeholder="Maya"
						maxLength={80}
						disabled={!canMutate}
						className={TEAM_INPUT_CLS}
					/>
				</label>
				<label className={FIELD_CLS}>
					<span className={TEAM_LABEL_CLS}>Last name</span>
					<TextInput
						value={profile.last_name}
						onChange={e => onUpdate({last_name: e.target.value})}
						placeholder="Chen"
						maxLength={80}
						disabled={!canMutate}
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
						value={profile.phone}
						onChange={e => onUpdate({phone: e.target.value})}
						placeholder="+1 555 123 4567"
						maxLength={40}
						disabled={!canMutate}
						className={TEAM_INPUT_CLS}
					/>
				</label>
				<label className={FIELD_CLS}>
					<span className={TEAM_LABEL_CLS}>Role / title</span>
					<TextInput
						value={profile.title}
						onChange={e => onUpdate({title: e.target.value})}
						placeholder="Founder / Operations lead"
						maxLength={100}
						disabled={!canMutate}
						className={TEAM_INPUT_CLS}
					/>
				</label>
				<label className={`${FIELD_CLS} col-span-2`}>
					<span className={TEAM_LABEL_CLS}>Permission set</span>
					<Select
						value={profile.permission_set}
						onChange={e => onUpdate({permission_set: e.target.value})}
						disabled={!canMutate}
						className={TEAM_INPUT_CLS}
					>
						{permissionSets.map(set => (
							<option key={set.key} value={set.key}>
								{set.label}
							</option>
						))}
					</Select>
					<span className={HINT_CLS}>
						{permissionHint(permissionSets, profile.permission_set)}
					</span>
				</label>
			</div>
			<div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 sm:mt-3 sm:gap-x-3 sm:gap-y-1.5">
				{canMutate && (
					<Btn
						variant="primary"
						onClick={onSave}
						disabled={profileBusy || !profileDirty}
						title="Save your profile so agents recognize you by name and phone"
					>
						{profileBusy ? (
							<Loader2 size={12} aria-hidden="true" className="animate-spin" />
						) : (
							<Check size={12} aria-hidden="true" />
						)}
						{profileBusy ? 'Saving…' : 'Save profile'}
					</Btn>
				)}
				<span className="min-w-0 text-[10px] font-medium leading-normal text-text-muted sm:text-base">
					Preview:{' '}
					<strong className="text-text-primary">“Hey there {greetingName}!”</strong>
				</span>
				{!profileDirty && isSaved && (
					<span className="text-[10px] font-medium leading-normal text-[var(--tone-green-strong)] sm:text-base">
						Saved
					</span>
				)}
				{profileDirty && (
					<span className="text-[10px] font-medium leading-normal text-[var(--tone-amber-strong)] sm:text-base">
						Unsaved changes
					</span>
				)}
			</div>
			{profileError && (
				<div
					role="alert"
					className={`${TEAM_NOTICE_CLS} mt-1 text-[var(--tone-red-strong)] sm:mt-1.5`}
				>
					<CircleAlert size={14} aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
					<span className="min-w-0 break-words">{profileError}</span>
				</div>
			)}
		</section>
	);
}
