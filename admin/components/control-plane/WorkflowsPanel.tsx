'use client';

import type { ControlPlaneOverview } from '@/lib/api';
import { Empty } from '@/components/ui';
import { InlineNote } from './shared';
import { AccordionBlock } from './workflow/PanelShell';
import { useWorkflowsPanel } from './workflow/useWorkflowsPanel';
import { WorkflowCreateForm } from './workflow/WorkflowCreateForm';
import { WorkflowDraftOverview } from './workflow/WorkflowDraftOverview';
import { WorkflowReturnBanner } from './workflow/WorkflowReturnBanner';
import { WorkflowSelectorRow } from './workflow/WorkflowSelectorRow';
import { WorkflowSequenceSection } from './workflow/WorkflowSequenceSection';
import { WorkflowSignalsSection } from './workflow/WorkflowSignalsSection';
import { WorkflowTopActions } from './workflow/WorkflowTopActions';

type Props = {
	overview: ControlPlaneOverview;
	reload: () => Promise<void>;
	notify: (msg: string) => void;
	/** Open the sequence canvas by default. */
	defaultSequenceOpen?: boolean;
	/** Open the top workflow accordion by default (true unless embedded collapsed). */
	defaultTopOpen?: boolean;
	/** Open the New workflow form immediately (used when there are no workflows yet). */
	startCreating?: boolean;
};

export function WorkflowsPanel({overview, reload, notify, defaultSequenceOpen, defaultTopOpen, startCreating}: Props) {
	const {draft, actions, returnToOnboarding} = useWorkflowsPanel({
		overview,
		reload,
		notify,
		defaultSequenceOpen,
		defaultTopOpen,
		startCreating
	});
	const {selected, catalog, canMutate} = draft;

	return (
		<div>
			{returnToOnboarding && <WorkflowReturnBanner />}
			<div className="mb-1.5 sm:mb-[7px]">
				<AccordionBlock
					id="workflow"
					title="Workflow & sequence"
					subtitle="Compose the pipeline that fits your process"
					open={draft.topOpen}
					onToggle={() => draft.setTopOpen(v => !v)}
					actions={
						<WorkflowTopActions
							selected={selected}
							refreshing={actions.refreshing}
							canMutate={canMutate}
							onRefresh={() => void actions.refreshAll()}
							onToggleCreate={actions.toggleCreate}
						/>
					}
				>
					<WorkflowSelectorRow
						workflows={overview.workflows}
						selected={selected}
						dirty={draft.dirty}
						editable={draft.editable}
						canMutate={canMutate}
						busy={actions.busy}
						blockingCount={draft.blockingErrors.length}
						onSelect={id => {
							draft.setSelectedID(id);
							actions.clearMessages();
						}}
						onSave={() => void actions.saveWorkflow()}
						onPublish={() => void actions.publishWorkflow()}
						onDiscard={actions.discardChanges}
					/>
					{actions.error && (
						<div className="mb-1.5 whitespace-pre-wrap text-xs leading-snug text-[var(--tone-error)] sm:mb-2 sm:text-base sm:leading-normal">
							{actions.error}
						</div>
					)}
					{actions.msg && (
						<div className="mb-1.5 text-xs leading-snug text-[var(--tone-green-strong)] sm:mb-2 sm:text-base sm:leading-normal">
							{actions.msg}
						</div>
					)}
					{!canMutate && (
						<div className="mb-1.5 sm:mb-2">
							<InlineNote>
								Read-only: your access group does not include the Agent
								Operations console permission. You can inspect workflows,
								stages, blocks and the visual sequence.
							</InlineNote>
						</div>
					)}

					{actions.createOpen && (
						<WorkflowCreateForm
							busy={actions.busy === 'create'}
							name={actions.newName}
							onNameChange={actions.setNewName}
							description={actions.newDescription}
							onDescriptionChange={actions.setNewDescription}
							startCanonical={actions.startCanonical}
							onToggleStartCanonical={() =>
								actions.setStartCanonical(v => !v)
							}
							onCreate={() => void actions.createWorkflow()}
							onClose={() => actions.setCreateOpen(false)}
						/>
					)}

					{!selected && (
						<Empty>
							No workflows yet.{' '}
							{canMutate
								? 'Click New workflow to compose the first pipeline, or create one from an agent or team.'
								: 'Ask an operator with Agent Operations to create one.'}
						</Empty>
					)}

					{selected && (
						<WorkflowDraftOverview
							selected={selected}
							draftBlocks={draft.draftBlocks}
							draftName={draft.draftName}
							onDraftNameChange={draft.setDraftName}
							draftDescription={draft.draftDescription}
							onDraftDescriptionChange={draft.setDraftDescription}
							editable={draft.editable}
							dirty={draft.dirty}
							pendingPublish={draft.pendingPublish}
							coveredCount={draft.coveredCount}
							catalog={catalog}
							blockingErrors={draft.blockingErrors}
							warnings={draft.warnings}
						/>
					)}
				</AccordionBlock>
			</div>

			{selected && (
				<div className="grid gap-1.5 sm:gap-2">
					<WorkflowSignalsSection
						open={draft.openAccordion === 'signals'}
						onToggle={() =>
							draft.setOpenAccordion(cur =>
								cur === 'signals' ? '' : 'signals'
							)
						}
						enabledCount={draft.enabledSignals.length}
						totalCount={draft.signalList.length}
						signalDirty={draft.signalDirty}
						telemetryError={draft.signalTelemetryError}
						telemetryBusy={draft.signalTelemetryBusy}
						busy={actions.busy}
						editable={draft.editable}
						onRefreshTelemetry={() => void draft.loadSignalTelemetry()}
						onSaveSignals={() => void actions.saveSignals()}
						signalDraft={draft.signalDraft}
						signalTelemetry={draft.signalTelemetry}
						onSignalDraftChange={draft.setSignalDraft}
					/>
					<WorkflowSequenceSection
						open={draft.openAccordion === 'sequence'}
						onToggle={() =>
							draft.setOpenAccordion(cur =>
								cur === 'sequence' ? '' : 'sequence'
							)
						}
						selectedId={selected.id}
						blocks={draft.draftBlocks}
						onBlocksChange={draft.setDraftBlocks}
						overview={overview}
						editable={draft.editable}
						coveredCount={draft.coveredCount}
						totalStages={catalog.stages.length}
					/>
				</div>
			)}
		</div>
	);
}
