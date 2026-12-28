'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
	adminAPI,
	type ControlPlaneOverview,
	type ControlPlaneWorkflowBlock,
	type ControlPlaneWorkflowIssue,
	type WorkflowSignalsConfig
} from '@/lib/api';
import { extractErr } from '@/components/ui';
import {
	cloneBlocks,
	cloneSignals,
	computeLocalIssues,
	countCoveredStages
} from './panel-utils';

const ACCORDION_SECTIONS = ['signals', 'sequence'];

function isAccordionSection(value: string): boolean {
	return ACCORDION_SECTIONS.includes(value);
}

type SearchParamsLike = {get: (name: string) => string | null};

export function useWorkflowDraft(
	overview: ControlPlaneOverview,
	searchParams: SearchParamsLike,
	opts?: {defaultSequenceOpen?: boolean; defaultTopOpen?: boolean}
) {
	const {catalog, operator} = overview;
	const canMutate = operator.can_mutate;
	const sectionParam = searchParams.get('section') || '';

	const [selectedID, setSelectedID] = useState(overview.workflows[0]?.id || '');
	const [topOpen, setTopOpen] = useState(opts?.defaultTopOpen ?? true);
	const [openAccordion, setOpenAccordion] = useState<string>(() =>
		isAccordionSection(sectionParam)
			? sectionParam
			: opts?.defaultSequenceOpen
				? 'sequence'
				: ''
	);
	useEffect(() => {
		if (isAccordionSection(sectionParam)) setOpenAccordion(sectionParam);
	}, [sectionParam]);

	const [draftBlocks, setDraftBlocks] = useState<ControlPlaneWorkflowBlock[]>([]);
	const [draftName, setDraftName] = useState('');
	const [draftDescription, setDraftDescription] = useState('');
	const [changeNote, setChangeNote] = useState('');

	const [signalDraft, setSignalDraft] = useState<WorkflowSignalsConfig | null>(
		null
	);
	const [signalTelemetry, setSignalTelemetry] = useState<Record<
		string,
		number
	> | null>(null);
	const [signalTelemetryError, setSignalTelemetryError] = useState('');
	const [signalTelemetryBusy, setSignalTelemetryBusy] = useState(false);

	const selected =
		overview.workflows.find(w => w.id === selectedID) ||
		overview.workflows[0] ||
		null;

	useEffect(() => {
		if (!selected && overview.workflows.length > 0)
			setSelectedID(overview.workflows[0].id);
	}, [selected, overview.workflows]);

	useEffect(() => {
		if (!selected) {
			setDraftBlocks([]);
			setDraftName('');
			setDraftDescription('');
			setSignalDraft(null);
			return;
		}
		setDraftBlocks(cloneBlocks(selected.blocks));
		setDraftName(selected.name);
		setDraftDescription(selected.description);
		setChangeNote('');
		setSignalDraft(
			selected.signals_config ? cloneSignals(selected.signals_config) : null
		);
	}, [selectedID, selected?.version, selected?.id]);

	const loadSignalTelemetry = useCallback(async () => {
		if (!selected?.id) return;
		setSignalTelemetryBusy(true);
		try {
			const r = await adminAPI.getWorkflowSignalTelemetry(selected.id);
			setSignalTelemetry(r.data.telemetry || {});
			setSignalTelemetryError('');
		} catch (e: unknown) {
			setSignalTelemetryError(extractErr(e));
		} finally {
			setSignalTelemetryBusy(false);
		}
	}, [selected?.id]);

	useEffect(() => {
		if (openAccordion !== 'signals' || !selected?.id) return;
		setSignalTelemetry(null);
		setSignalTelemetryError('');
		void loadSignalTelemetry();
	}, [openAccordion, selected?.id, loadSignalTelemetry]);

	const editable =
		canMutate && Boolean(selected) && selected?.status !== 'archived';

	const dirty =
		Boolean(selected) &&
		(JSON.stringify(draftBlocks) !== JSON.stringify(selected?.blocks || []) ||
			draftName.trim() !== (selected?.name || '') ||
			draftDescription.trim() !== (selected?.description || ''));

	const localIssues = useMemo<ControlPlaneWorkflowIssue[]>(
		() => computeLocalIssues(draftBlocks, overview),
		[draftBlocks, overview]
	);
	const displayIssues = dirty ? localIssues : selected?.issues || [];
	const blockingErrors = displayIssues.filter(i => i.severity === 'error');
	const warnings = displayIssues.filter(i => i.severity === 'warning');
	const pendingPublish =
		Boolean(selected) &&
		selected?.status !== 'published' &&
		selected?.published_version !== null;

	const coveredCount = useMemo(
		() => countCoveredStages(draftBlocks, catalog.stages),
		[draftBlocks, catalog.stages]
	);

	const liveSignals = signalDraft || selected?.signals_config || null;
	const signalList = liveSignals?.signals || [];
	const enabledSignals = signalList.filter(sig => sig.enabled);
	const signalDirty =
		Boolean(selected && signalDraft) &&
		JSON.stringify(signalDraft) !== JSON.stringify(selected?.signals_config);

	const resetDraft = useCallback(() => {
		if (!selected) return;
		setDraftBlocks(cloneBlocks(selected.blocks));
		setDraftName(selected.name);
		setDraftDescription(selected.description);
		setChangeNote('');
	}, [selected]);

	return {
		catalog,
		canMutate,
		selectedID,
		setSelectedID,
		selected,
		topOpen,
		setTopOpen,
		openAccordion,
		setOpenAccordion,
		draftBlocks,
		setDraftBlocks,
		draftName,
		setDraftName,
		draftDescription,
		setDraftDescription,
		changeNote,
		setChangeNote,
		signalDraft,
		setSignalDraft,
		signalTelemetry,
		signalTelemetryError,
		signalTelemetryBusy,
		loadSignalTelemetry,
		editable,
		dirty,
		displayIssues,
		blockingErrors,
		warnings,
		pendingPublish,
		coveredCount,
		signalList,
		enabledSignals,
		signalDirty,
		resetDraft
	};
}

export type WorkflowDraftState = ReturnType<typeof useWorkflowDraft>;
