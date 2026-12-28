'use client';

import { useState } from 'react';
import type { useRouter } from 'next/navigation';
import { adminAPI } from '@/lib/api';
import { extractErr } from '@/components/ui';
import { cloneSignals, toBlockInput } from './panel-utils';
import type { WorkflowDraftState } from './useWorkflowDraft';

type Router = ReturnType<typeof useRouter>;

type Params = {
	reload: () => Promise<void>;
	notify: (msg: string) => void;
	draft: WorkflowDraftState;
	router: Router;
	returnToOnboarding: boolean;
	startCreating?: boolean;
};

export function useWorkflowActions({
	reload,
	notify,
	draft,
	router,
	returnToOnboarding,
	startCreating
}: Params) {
	const {
		selected,
		setSelectedID,
		catalog,
		draftBlocks,
		draftName,
		draftDescription,
		changeNote,
		signalDraft,
		setSignalDraft,
		resetDraft
	} = draft;
	const [busy, setBusy] = useState('');
	const [error, setError] = useState('');
	const [msg, setMsg] = useState('');
	const [refreshing, setRefreshing] = useState(false);
	const [createOpen, setCreateOpen] = useState(Boolean(startCreating));
	const [newName, setNewName] = useState('');
	const [newDescription, setNewDescription] = useState('');
	const [startCanonical, setStartCanonical] = useState(true);

	const clearMessages = () => {
		setError('');
		setMsg('');
	};

	const toggleCreate = () => {
		setCreateOpen(v => !v);
		setError('');
		setMsg('');
	};

	const refreshAll = async () => {
		setRefreshing(true);
		setError('');
		try {
			await reload();
		} catch (e: unknown) {
			setError(extractErr(e));
		} finally {
			setRefreshing(false);
		}
	};

	const createWorkflow = async (): Promise<boolean> => {
		setBusy('create');
		setError('');
		setMsg('');
		try {
			if (!newName.trim()) throw new Error('Workflow name is required.');
			const r = await adminAPI.createControlPlaneWorkflow({
				name: newName.trim(),
				description: newDescription.trim(),
				start_canonical: startCanonical
			});
			notify(
				`Workflow "${r.data.workflow.name}" created as draft v${r.data.workflow.version}.`
			);
			setSelectedID(r.data.workflow.id);
			setCreateOpen(false);
			setNewName('');
			setNewDescription('');
			setStartCanonical(true);
			await reload();
			return true;
		} catch (e: unknown) {
			setError(extractErr(e));
			return false;
		} finally {
			setBusy('');
		}
	};

	const discardChanges = () => {
		if (!selected) return;
		resetDraft();
		setError('');
		notify('Local draft edits discarded.');
	};

	const saveWorkflow = async () => {
		if (!selected) return;
		setBusy('save');
		setError('');
		setMsg('');
		try {
			if (!draftName.trim()) throw new Error('Workflow name is required.');
			if (draftBlocks.length > catalog.limits.max_workflow_blocks)
				throw new Error(
					`A workflow can have at most ${catalog.limits.max_workflow_blocks} blocks.`
				);
			const r = await adminAPI.updateControlPlaneWorkflow(selected.id, {
				name: draftName.trim(),
				description: draftDescription.trim(),
				blocks: draftBlocks.map(toBlockInput),
				change_note: changeNote.trim() || undefined
			});
			notify(
				`Workflow "${draftName.trim()}" saved as draft v${r.data.workflow.version}.`
			);
			await reload();
		} catch (e: unknown) {
			setError(extractErr(e));
		} finally {
			setBusy('');
		}
	};

	const publishWorkflow = async () => {
		if (!selected) return;
		setBusy('publish');
		setError('');
		setMsg('');
		try {
			const r = await adminAPI.publishControlPlaneWorkflow(selected.id);
			notify(
				r.data.unchanged
					? `Workflow "${selected.name}" is already published at v${r.data.workflow.published_version}.`
					: `Workflow "${selected.name}" published at v${r.data.workflow.published_version}.`
			);
			if (returnToOnboarding) {
				await reload().catch(() => undefined);
				router.replace('/onboarding');
				return;
			}
			await reload();
		} catch (e: unknown) {
			setError(extractErr(e));
			await reload();
		} finally {
			setBusy('');
		}
	};

	const saveSignals = async () => {
		if (!selected || !signalDraft) return;
		setBusy('signals');
		setError('');
		setMsg('');
		try {
			const r = await adminAPI.updateWorkflowSignals(selected.id, signalDraft);
			setSignalDraft(cloneSignals(r.data.workflow.signals_config));
			notify(`Signals saved for "${selected.name}".`);
			await reload();
		} catch (e: unknown) {
			setError(extractErr(e));
		} finally {
			setBusy('');
		}
	};

	return {
		busy,
		error,
		msg,
		refreshing,
		createOpen,
		setCreateOpen,
		newName,
		setNewName,
		newDescription,
		setNewDescription,
		startCanonical,
		setStartCanonical,
		toggleCreate,
		clearMessages,
		refreshAll,
		createWorkflow,
		discardChanges,
		saveWorkflow,
		publishWorkflow,
		saveSignals
	};
}

export type WorkflowActionsState = ReturnType<typeof useWorkflowActions>;
