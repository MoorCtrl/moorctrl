'use client';

import type { WorkflowSignalsConfig } from '@/lib/api';
import { Empty } from '@/components/ui';
import { RefreshCw, Save } from 'lucide-react';
import { Badge, Btn } from '../shared';
import { WorkflowSignalsTab } from '../WorkflowSignalsTab';
import { AccordionBlock } from './PanelShell';

type Props = {
	open: boolean;
	onToggle: () => void;
	enabledCount: number;
	totalCount: number;
	signalDirty: boolean;
	telemetryError: string;
	telemetryBusy: boolean;
	busy: string;
	editable: boolean;
	onRefreshTelemetry: () => void;
	onSaveSignals: () => void;
	signalDraft: WorkflowSignalsConfig | null;
	signalTelemetry: Record<string, number> | null;
	onSignalDraftChange: (next: WorkflowSignalsConfig) => void;
};

export function WorkflowSignalsSection({
	open,
	onToggle,
	enabledCount,
	totalCount,
	signalDirty,
	telemetryError,
	telemetryBusy,
	busy,
	editable,
	onRefreshTelemetry,
	onSaveSignals,
	signalDraft,
	signalTelemetry,
	onSignalDraftChange
}: Props) {
	return (
		<AccordionBlock
			id="signals"
			title={`Signals (${enabledCount} of ${totalCount} enabled)`}
			subtitle="Choose inbound events that trigger this workflow and set a daily check budget."
			open={open}
			onToggle={onToggle}
			actions={
				<div className="grid min-w-0 flex-1 grid-cols-2 items-center gap-1.5 sm:contents">
					{signalDirty && (
						<Badge tone="var(--tone-amber-strong)" className="col-span-2 justify-self-start">
							unsaved signals
						</Badge>
					)}
					{telemetryError && (
						<span className="col-span-2 text-[10px] leading-snug text-[var(--tone-error)] sm:col-span-1 sm:text-base">
							{telemetryError}
						</span>
					)}
					<Btn
						onClick={onRefreshTelemetry}
						disabled={telemetryBusy}
						aria-label="Refresh signal checks"
						className="justify-center"
					>
						<RefreshCw size={12} /> {telemetryBusy ? 'Checking…' : 'Refresh'}
					</Btn>
					<Btn
						variant="primary"
						onClick={onSaveSignals}
						disabled={!editable || busy === 'signals' || !signalDirty}
						className="justify-center"
					>
						<Save size={12} /> {busy === 'signals' ? 'Saving…' : 'Save signals'}
					</Btn>
				</div>
			}
		>
			{signalDraft ? (
				<WorkflowSignalsTab
					config={signalDraft}
					telemetry={signalTelemetry}
					editable={editable}
					onChange={onSignalDraftChange}
				/>
			) : (
				<Empty>Signals configuration is unavailable for this workflow.</Empty>
			)}
		</AccordionBlock>
	);
}
