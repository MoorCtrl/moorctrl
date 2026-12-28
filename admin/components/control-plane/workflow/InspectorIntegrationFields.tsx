'use client';

import type {
	ControlPlaneWorkflowBlock,
	IntegrationConnection
} from '@/lib/api';
import { Select, TextInput } from '../shared';
import { InspectorLabel } from './InspectorLabel';
import { COMPACT_FIELD_CLS } from './ui-classes';

type Props = {
	selected: ControlPlaneWorkflowBlock;
	editable: boolean;
	integrations: IntegrationConnection[];
	integrationByID: Map<string, IntegrationConnection>;
	selectedIntegration?: IntegrationConnection;
	onUpdate: (patch: Partial<ControlPlaneWorkflowBlock>) => void;
};

export function InspectorIntegrationFields({
	selected,
	editable,
	integrations,
	integrationByID,
	selectedIntegration,
	onUpdate
}: Props) {
	const callTarget = selectedIntegration
		? `${selectedIntegration.name} (${selectedIntegration.account_label || 'connected'})`
		: 'the selected integration';
	return (
		<>
			<InspectorLabel label="Connected integration">
				<Select
					value={selected.integration_id || ''}
					disabled={!editable}
					onChange={e => {
						const next = integrationByID.get(e.target.value);
						onUpdate({
							integration_id: e.target.value,
							...(next && (!selected.label || selected.label.endsWith(' connector'))
								? {label: `${next.name} connector`}
								: {})
						});
					}}
					aria-label="Block integration"
					className={COMPACT_FIELD_CLS}
				>
					{!selected.integration_id && (
						<option value="">Select integration…</option>
					)}
					{selected.integration_id && !selectedIntegration && (
						<option value={selected.integration_id}>
							Missing integration ({selected.integration_id})
						</option>
					)}
					{integrations
						.filter(
							i => i.status === 'connected' || i.id === selected.integration_id
						)
						.map(i => (
							<option key={i.id} value={i.id}>
								{i.name} · {i.category_label} · {i.status}
							</option>
						))}
				</Select>
			</InspectorLabel>
			<div className="grid grid-cols-[72px_minmax(0,1fr)] gap-1.5 sm:grid-cols-[92px_minmax(0,1fr)]">
				<InspectorLabel label="Method">
					<Select
						value={(selected.integration_method || 'GET').toUpperCase()}
						disabled={!editable}
						onChange={e =>
							onUpdate({
								integration_method: e.target.value,
								...(e.target.value !== 'GET' && !selected.approval_gate
									? {approval_gate: true}
									: {})
							})
						}
						aria-label="Integration method"
						className={COMPACT_FIELD_CLS}
					>
						{['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].map(m => (
							<option key={m} value={m}>
								{m}
							</option>
						))}
					</Select>
				</InspectorLabel>
				<InspectorLabel label="API path">
					<TextInput
						value={selected.integration_path || '/'}
						disabled={!editable}
						maxLength={300}
						placeholder="/orders"
						onChange={e => onUpdate({integration_path: e.target.value})}
						aria-label="Integration path"
						className={COMPACT_FIELD_CLS}
					/>
				</InspectorLabel>
			</div>
			<div className="text-[11px] leading-snug text-text-muted sm:text-base sm:leading-normal">
				{`Calls ${callTarget} with credentials injected server-side. Write methods require human approval.`}
			</div>
		</>
	);
}
