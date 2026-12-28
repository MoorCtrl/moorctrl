'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import type { ControlPlaneOverview } from '@/lib/api';
import { hasOnboardingWorkflowReturn } from '@/lib/onboarding';
import { useWorkflowActions } from './useWorkflowActions';
import { useWorkflowDraft } from './useWorkflowDraft';

export type WorkflowsPanelProps = {
	overview: ControlPlaneOverview;
	reload: () => Promise<void>;
	notify: (msg: string) => void;
	defaultSequenceOpen?: boolean;
	defaultTopOpen?: boolean;
	startCreating?: boolean;
};

export function useWorkflowsPanel({
	overview,
	reload,
	notify,
	defaultSequenceOpen,
	defaultTopOpen,
	startCreating
}: WorkflowsPanelProps) {
	const router = useRouter();
	const searchParams = useSearchParams();
	const returnToOnboarding = hasOnboardingWorkflowReturn(searchParams);
	const draft = useWorkflowDraft(overview, searchParams, {defaultSequenceOpen, defaultTopOpen});
	const actions = useWorkflowActions({
		reload,
		notify,
		draft,
		router,
		returnToOnboarding,
		startCreating
	});
	return {draft, actions, returnToOnboarding};
}
