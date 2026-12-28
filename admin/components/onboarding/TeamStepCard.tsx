'use client';

import {useEffect, useState} from 'react';
import {
	adminAPI,
	type OnboardingStepView,
	type OnboardingTeamView,
	type TeamPersonView
} from '@/lib/api';
import {useConsole} from '@/contexts/ConsoleContext';
import {extractErr} from '@/components/ui';
import {Btn} from '@/components/control-plane/shared';
import {UserPlus} from 'lucide-react';
import {StepCard} from './StepCard';
import {TeamMemberRow} from './TeamMemberRow';
import {TeamPersonForm} from './TeamPersonForm';
import {TeamProfileSection} from './TeamProfileSection';
import {
	EMPTY_PERSON,
	TEAM_SECTION_CLS,
	TEAM_SECTION_TITLE_CLS,
	formFromPerson,
	formFromProfile,
	type PersonForm,
	type ProfileForm
} from './teamForm';

interface TeamStepCardProps {
	step: OnboardingStepView;
	view: OnboardingTeamView;
	open: boolean;
	onToggle: () => void;
	canMutate: boolean;
	onChanged: () => void | Promise<void>;
}

export function TeamStepCard({
	step,
	view,
	open,
	onToggle,
	canMutate,
	onChanged
}: TeamStepCardProps) {
	const {notify} = useConsole();
	const [profile, setProfile] = useState<ProfileForm>(() => formFromProfile(view.profile));
	const [profileDirty, setProfileDirty] = useState(false);
	const [profileBusy, setProfileBusy] = useState(false);
	const [profileError, setProfileError] = useState('');

	const [person, setPerson] = useState<PersonForm>(EMPTY_PERSON);
	const [personFormOpen, setPersonFormOpen] = useState(false);
	const [editingID, setEditingID] = useState<string | null>(null);
	const [personBusy, setPersonBusy] = useState(false);
	const [personError, setPersonError] = useState('');
	const [removeBusy, setRemoveBusy] = useState('');

	useEffect(() => {
		if (profileDirty) return;
		setProfile(formFromProfile(view.profile));
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [
		view.profile.first_name,
		view.profile.last_name,
		view.profile.phone,
		view.profile.title,
		view.profile.permission_set,
		profileDirty
	]);

	const permissionSets = view.permission_sets || [];
	const greetingName =
		[profile.first_name || view.profile.first_name || '', profile.last_name || '']
			.map(v => v.trim())
			.filter(Boolean)
			.join(' ') || 'Maya';

	const updateProfile = (patch: Partial<ProfileForm>) => {
		setProfile(cur => ({...cur, ...patch}));
		setProfileDirty(true);
		setProfileError('');
	};

	const saveProfile = async () => {
		setProfileBusy(true);
		setProfileError('');
		try {
			const resp = await adminAPI.saveTeamProfile(profile);
			setProfile(formFromProfile(resp.data.team.profile));
			setProfileDirty(false);
			notify(
				`Profile saved. Agents will recognize you as ${resp.data.team.profile.name || 'you'} and greet you by name.`
			);
			await onChanged();
		} catch (e: unknown) {
			setProfileError(extractErr(e));
		} finally {
			setProfileBusy(false);
		}
	};

	const openAddPerson = () => {
		setEditingID(null);
		setPerson(EMPTY_PERSON);
		setPersonError('');
		setPersonFormOpen(true);
	};

	const closePersonForm = () => {
		setEditingID(null);
		setPerson(EMPTY_PERSON);
		setPersonError('');
		setPersonFormOpen(false);
	};

	const startEditPerson = (p: TeamPersonView) => {
		setEditingID(p.id || null);
		setPerson(formFromPerson(p));
		setPersonError('');
		setPersonFormOpen(true);
	};

	const updatePerson = (patch: Partial<PersonForm>) => {
		setPerson(cur => ({...cur, ...patch}));
		if ('first_name' in patch || 'phone' in patch) setPersonError('');
	};

	const submitPerson = async () => {
		if (!person.first_name.trim()) {
			setPersonError('First name is required.');
			return;
		}
		if (!person.phone.trim()) {
			setPersonError('Phone number is required so agents recognize who is texting.');
			return;
		}
		setPersonBusy(true);
		setPersonError('');
		try {
			const fullName = [person.first_name, person.last_name].filter(Boolean).join(' ');
			if (editingID) {
				await adminAPI.updateTeamPerson(editingID, person);
				notify(`Updated ${fullName}.`);
			} else {
				await adminAPI.addTeamPerson(person);
				notify(`${fullName} added to your organization.`);
			}
			closePersonForm();
			await onChanged();
		} catch (e: unknown) {
			setPersonError(extractErr(e));
		} finally {
			setPersonBusy(false);
		}
	};

	const removePerson = async (p: TeamPersonView) => {
		if (!p.id) return;
		if (!window.confirm(`Remove ${p.name} from your team directory?`)) return;
		setRemoveBusy(p.id);
		setPersonError('');
		try {
			await adminAPI.removeTeamPerson(p.id);
			notify(`${p.name} removed from your team directory.`);
			if (editingID === p.id) closePersonForm();
			await onChanged();
		} catch (e: unknown) {
			setPersonError(extractErr(e));
		} finally {
			setRemoveBusy('');
		}
	};

	const actionsDisabled = removeBusy !== '' || personBusy;
	const saveDisabled =
		personBusy ||
		!person.first_name.trim() ||
		!person.phone.trim() ||
		removeBusy !== '';

	return (
		<StepCard
			n={step.n}
			open={open}
			onToggle={onToggle}
			title={step.title}
			done={step.done}
			description="Add your phone number and teammates so agents recognize who is texting."
		>
			<div className="grid min-w-0 grid-cols-1 gap-1.5 sm:gap-2">
				{!canMutate && (
					<div className="bg-tint-strong px-2 py-1.5 text-[11px] font-medium leading-snug text-text-muted sm:px-2.5 sm:py-2 sm:text-base sm:leading-normal">
						Read-only: editing profiles, team members and permission sets requires a
						super admin with Agent Operations access.
					</div>
				)}

				<TeamProfileSection
					profile={profile}
					email={view.profile.email}
					permissionSets={permissionSets}
					canMutate={canMutate}
					profileBusy={profileBusy}
					profileDirty={profileDirty}
					profileError={profileError}
					isSaved={Boolean(view.profile.is_saved)}
					greetingName={greetingName}
					onUpdate={updateProfile}
					onSave={() => void saveProfile()}
				/>

				<section className={TEAM_SECTION_CLS} aria-label="Team directory">
					<div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 sm:gap-y-1.5">
						<div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 sm:gap-x-2 sm:gap-y-1">
							<span className={TEAM_SECTION_TITLE_CLS}>2. Team directory</span>
							<span className="text-[10px] font-medium leading-normal text-text-muted sm:text-base">
								({view.people.length} {view.people.length === 1 ? 'person' : 'people'})
							</span>
						</div>
						{canMutate && (
							<Btn
								onClick={() => {
									if (editingID !== null) openAddPerson();
									else if (personFormOpen) closePersonForm();
									else openAddPerson();
								}}
								disabled={personBusy || removeBusy !== ''}
								aria-expanded={personFormOpen}
								title="Add a teammate who can text your moorctrl line"
							>
								<UserPlus size={12} aria-hidden="true" />
								{personFormOpen && editingID === null ? 'Close' : 'Add member'}
							</Btn>
						)}
					</div>

					{view.people.length > 0 && (
						<div className="mt-1.5 grid grid-cols-1 gap-1 sm:mt-2.5 sm:gap-1.5">
							{view.people.map(p => (
								<TeamMemberRow
									key={p.id || p.phone}
									person={p}
									canMutate={canMutate}
									actionsDisabled={actionsDisabled}
									removing={removeBusy === p.id}
									onEdit={() => startEditPerson(p)}
									onRemove={() => void removePerson(p)}
								/>
							))}
						</div>
					)}

					{view.people.length === 0 && !personFormOpen && (
						<div className="mt-1.5 grid grid-cols-1 gap-1 text-[11px] font-medium leading-snug text-text-muted sm:mt-2 sm:text-base sm:leading-relaxed">
							<p className="m-0">
								No teammates added yet. Add people who text ops commands or approve
								work.
							</p>
							<p className="m-0">
								No login needed. They are recognized by phone number.
							</p>
						</div>
					)}

					{personFormOpen && (
						<TeamPersonForm
							person={person}
							editing={editingID !== null}
							permissionSets={permissionSets}
							canMutate={canMutate}
							personBusy={personBusy}
							personError={personError}
							saveDisabled={saveDisabled}
							onChange={updatePerson}
							onSubmit={() => void submitPerson()}
							onCancel={closePersonForm}
						/>
					)}
				</section>
			</div>
		</StepCard>
	);
}
