import type { LibraryItem } from './types';

export const LIBRARY: LibraryItem[] = [
	{
		key: 'agent',
		label: 'AI agent',
		kind: 'agent',
		category: 'AI agent actions',
		status: 'available',
		description:
			'Assign an AI agent to own a stage. Publish checks require an active agent with a satisfied skill for that stage.'
	},
	{
		key: 'team',
		label: 'AI team',
		kind: 'team',
		category: 'AI agent actions',
		status: 'available',
		description:
			'Assign an AI team to own a stage. Publish checks require an active team with an active member covering the stage.'
	},
	{
		key: 'gate',
		label: 'Approval gate',
		kind: 'gate',
		category: 'Human approval actions',
		status: 'available',
		description:
			'Human approval checkpoint. Always requires review before the workflow proceeds past this block.'
	},
	{
		key: 'stage',
		label: 'Stage',
		kind: 'stage',
		category: 'Pipeline states & actions',
		status: 'available',
		description:
			'A canonical workflow stage (listen → learn). Marks where work happens along the pipeline.'
	},
	{
		key: 'integration',
		label: 'Integration connector',
		kind: 'integration',
		category: 'Pipeline states & actions',
		status: 'available',
		description:
			'Call a connected carrier, store, marketplace or operations tool API from this step. Credentials are injected server-side; writes default to human approval.'
	},
	{
		key: 'condition',
		label: 'Condition / branch',
		category: 'Pipeline states & actions',
		status: 'unavailable',
		description:
			'Branch the sequence on an evaluated condition. Needs conditional routing in the workflow runtime.'
	},
	{
		key: 'wait',
		label: 'Delay / wait',
		category: 'Pipeline states & actions',
		status: 'unavailable',
		description:
			'Pause before the next block runs until a timer elapses. Needs durable wait scheduling.'
	},
	{
		key: 'webhook',
		label: 'Webhook call',
		category: 'Pipeline states & actions',
		status: 'unavailable',
		description:
			'Call an external endpoint as a workflow step. Needs outbound action execution and approval policy.'
	},
	{
		key: 'handoff',
		label: 'Human handoff',
		category: 'Pipeline states & actions',
		status: 'unavailable',
		description:
			'Pause and assign the item to a human operator. Needs ownership assignment.'
	},
	{
		key: 'loop',
		label: 'Loop / retry',
		category: 'Pipeline states & actions',
		status: 'unavailable',
		description:
			'Repeat a block until an exit condition holds. Needs bounded loop execution.'
	}
];
