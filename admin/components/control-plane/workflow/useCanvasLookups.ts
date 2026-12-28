'use client';

import { useMemo } from 'react';
import type { ControlPlaneOverview, IntegrationConnection } from '@/lib/api';
import type { CanvasLookups } from './types';

const NO_INTEGRATIONS: IntegrationConnection[] = [];

export function useCanvasLookups(overview: ControlPlaneOverview): CanvasLookups {
	const {catalog, agents, teams, skills} = overview;

	const stageByKey = useMemo(
		() => new Map(catalog.stages.map(s => [s.key, s])),
		[catalog.stages]
	);
	const agentByID = useMemo(
		() => new Map(agents.map(a => [a.id, a])),
		[agents]
	);
	const teamByID = useMemo(
		() => new Map(teams.map(t => [t.id, t])),
		[teams]
	);
	const skillStage = useMemo(
		() => new Map(skills.map(s => [s.key, s.stage])),
		[skills]
	);
	const integrationByID = useMemo(
		() => new Map<string, IntegrationConnection>(),
		[]
	);

	return {
		stageByKey,
		agentByID,
		teamByID,
		skillStage,
		integrations: NO_INTEGRATIONS,
		integrationByID
	};
}
