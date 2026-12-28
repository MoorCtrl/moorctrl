"use client";

import type { ReactNode } from "react";
import type {
  ControlPlaneAIPermission,
  ControlPlaneAgentView,
  ControlPlaneStage,
  ControlPlaneTeamView
} from "@/lib/api";
import { permissionTitle } from "../shared";
import { CHANNEL_LABELS, partIntersect } from "./teamConfig";
import { Check, ChevronDown } from "lucide-react";

type Props = {
  team: ControlPlaneTeamView;
  agentByID: Map<string, ControlPlaneAgentView>;
  stageByKey: Map<string, ControlPlaneStage>;
  permByKey: Map<string, ControlPlaneAIPermission>;
};

function Micro({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0 bg-[var(--tint-neutral-strong)] px-1.5 py-1">
      <div className="font-mono text-[8px] font-semibold uppercase leading-tight tracking-wide text-text-muted">
        {label}
      </div>
      <div className="mt-0.5 break-words text-[10px] font-medium leading-snug text-text-primary">
        {children}
      </div>
    </div>
  );
}

export function TeamCardMobile({
  team,
  agentByID,
  stageByKey,
  permByKey
}: Props) {
  const effectiveChannels = partIntersect(
    team.guardrails.allowed_channels,
    team.members.map(
      m => agentByID.get(m.agent_id)?.guardrails.allowed_channels || []
    )
  );
  const cap = Math.min(
    team.guardrails.max_actions_per_day,
    ...team.members.map(
      m =>
        agentByID.get(m.agent_id)?.guardrails.max_actions_per_day ??
        team.guardrails.max_actions_per_day
    )
  );
  const stageNames = Array.from(
    new Set(team.members.map(m => stageByKey.get(m.stage)?.name || m.stage))
  ).filter(Boolean);
  const ceilingLabels = team.permissions.length
    ? team.permissions.map(k => permByKey.get(k)?.label || k).join(", ")
    : "empty";

  return (
    <div className="sm:hidden">
      <div className="mt-2 grid grid-cols-2 gap-1.5">
        <Micro label="Members">{team.members.length}</Micro>
        <Micro label="Human approval">
          {team.guardrails.require_human_approval ? (
            <span className="inline-flex items-center gap-1 text-[var(--tone-green-strong)]">
              <Check size={10} aria-hidden="true" /> Required
            </span>
          ) : (
            <span className="font-semibold text-[var(--tone-red-strong)]">Waived</span>
          )}
        </Micro>
        <Micro label="Daily cap">{cap}/day</Micro>
        <Micro label="Channels">
          {effectiveChannels.length > 0
            ? effectiveChannels.map(c => CHANNEL_LABELS[c] || c).join(", ")
            : "None"}
        </Micro>
        <Micro label="Stages">
          {stageNames.length > 0 ? stageNames.join(", ") : "None"}
        </Micro>
        <Micro label="Effective perms">
          {team.effective_permissions.length}
        </Micro>
      </div>

      <details className="group mt-2 border-t border-border pt-1.5">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-[11px] font-semibold leading-normal text-text-secondary">
          <span>
            Permissions ({team.effective_permissions.length}) · Ceiling (
            {team.permissions.length})
          </span>
          <ChevronDown
            size={12}
            aria-hidden="true"
            className="shrink-0 transition-transform duration-150 group-open:rotate-180"
          />
        </summary>
        <div className="mt-1.5">
          <div className="font-mono text-[9px] font-semibold uppercase leading-normal tracking-wide text-[var(--tone-blue-bright)]">
            Effective Team Permissions
          </div>
          <div className="mt-1 flex flex-wrap gap-1">
            {team.effective_permissions.length === 0 ? (
              <span className="text-[10px] font-medium leading-normal text-text-muted">
                none
              </span>
            ) : (
              team.effective_permissions.map(key => {
                const perm = permByKey.get(key);
                return (
                  <span
                    key={key}
                    title={permissionTitle(perm)}
                    className="inline-flex items-center bg-[var(--tint-neutral-strong)] px-1.5 py-0.5 font-mono text-[10px] font-medium leading-snug text-[var(--tone-teal)]"
                  >
                    {perm?.label || key}
                    {perm?.external ? " · External" : ""}
                  </span>
                );
              })
            )}
          </div>
          <div className="mt-1.5 text-[10px] font-medium leading-snug text-text-muted">
            Ceiling: {ceilingLabels}
          </div>
        </div>
      </details>

      {team.issues.length > 0 && (
        <div className="mt-2 text-[11px] font-medium leading-snug text-[var(--tone-error)]">
          {team.issues.map((issue, i) => (
            <div key={i}>• {issue}</div>
          ))}
        </div>
      )}
    </div>
  );
}
