"use client";

import type { ControlPlaneAgentView } from "@/lib/api";
import { statusTone, toneTextClass } from "@/components/control-plane/shared";
import { toneBgClass } from "@/components/console/kit/tone";

/** Lists the agents that would be offered a tool, with a colored status square. */
export function AgentOffer({ agents }: { agents: ControlPlaneAgentView[] }) {
  if (agents.length === 0) {
    return (
      <div className="text-[10px] font-medium leading-none text-text-muted sm:text-base sm:leading-normal">0 agents</div>
    );
  }
  return (
    <ul className="m-0 flex list-none flex-wrap items-center gap-x-1.5 gap-y-0.5 p-0 text-[10px] font-medium leading-tight text-text-secondary sm:grid sm:gap-1 sm:text-base sm:leading-snug">
      {agents.map(a => {
        const tone = statusTone(a.status);
        return (
          <li key={a.id} className="flex items-center gap-1 sm:items-start sm:gap-1.5">
            <span
              className={`h-1 w-1 shrink-0 sm:mt-1.5 sm:h-1.5 sm:w-1.5 ${toneBgClass(tone)}`}
              aria-hidden="true"
            />
            <span className={`font-medium ${toneTextClass(tone)}`}>{a.name}</span>
          </li>
        );
      })}
    </ul>
  );
}
