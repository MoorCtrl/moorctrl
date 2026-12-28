"use client";

import type {
  ControlPlaneAIPermission,
  ControlPlaneAgentView,
  ControlPlaneOverview,
  ControlPlaneStage,
  ControlPlaneStatus,
  ControlPlaneTeamView
} from "@/lib/api";
import { permissionTitle, statusTone, TonePill } from "../shared";
import { CHANNEL_LABELS, partIntersect } from "./teamConfig";
import { TeamMemberTable } from "./TeamMemberTable";
import { TeamCardMobile } from "./TeamCardMobile";
import { Archive, Check, Pause, Pencil, Play } from "lucide-react";

type Props = {
  team: ControlPlaneTeamView;
  catalog: ControlPlaneOverview["catalog"];
  operator: ControlPlaneOverview["operator"];
  agentByID: Map<string, ControlPlaneAgentView>;
  stageByKey: Map<string, ControlPlaneStage>;
  permByKey: Map<string, ControlPlaneAIPermission>;
  busy: string;
  onEdit: (team: ControlPlaneTeamView) => void;
  onStatus: (team: ControlPlaneTeamView, status: ControlPlaneStatus) => void;
};

const ACTION_BASE =
  "inline-flex cursor-pointer items-center gap-1 px-1.5 py-0.5 text-[11px] font-medium leading-normal transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-[0.55] sm:gap-1.5 sm:px-2.5 sm:py-1.5 sm:text-base";
const NEUTRAL = `${ACTION_BASE} bg-[var(--tint-neutral-strong)] text-text-primary hover:bg-[var(--bg-hover)]`;
const GREEN = `${ACTION_BASE} bg-[color-mix(in_srgb,var(--tone-green-strong)_14%,transparent)] text-[var(--tone-green-strong)] hover:bg-[color-mix(in_srgb,var(--tone-green-strong)_22%,transparent)]`;
const RED = `${ACTION_BASE} bg-[color-mix(in_srgb,var(--tone-red-strong)_12%,transparent)] text-[var(--tone-red-strong)] hover:bg-[color-mix(in_srgb,var(--tone-red-strong)_20%,transparent)]`;
const CHIP =
  "inline-flex items-center bg-[var(--tint-neutral-strong)] px-2.5 py-1 text-sm sm:text-base font-medium leading-normal text-[var(--tone-teal)]";

export function TeamCard({
  team,
  catalog,
  operator,
  agentByID,
  stageByKey,
  permByKey,
  busy,
  onEdit,
  onStatus
}: Props) {
  const locked = !operator.can_mutate || busy !== "";
  const modeLabel =
    catalog.orchestration_modes.find(m => m.key === team.orchestration_mode)
      ?.label || team.orchestration_mode;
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
    new Set(
      team.members.map(m => stageByKey.get(m.stage)?.name || m.stage)
    )
  ).filter(Boolean);

  return (
    <article className="min-w-0 border border-amber-500/20 bg-[var(--tint-neutral)] px-3 py-2.5 sm:px-3.5 sm:py-3">
      <div className="flex flex-wrap items-start justify-between gap-2 sm:gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1 sm:gap-x-2 sm:gap-y-1.5">
            <strong className="text-[15px] font-semibold leading-snug text-copper-text-strong sm:text-4xl sm:font-thin">
              {team.name}
            </strong>
            <TonePill tone={statusTone(team.status)} dot>
              {team.status}
            </TonePill>
            <span className="inline-flex items-center px-1.5 py-0.5 font-mono text-[9px] font-semibold leading-normal text-[var(--tone-blue-bright)] sm:px-2 sm:text-base">
              {modeLabel}
            </span>
            {!team.guardrails.require_human_approval && (
              <span className="inline-flex items-center bg-[color-mix(in_srgb,var(--tone-red-strong)_14%,transparent)] px-1 py-0.5 font-mono text-[9px] font-semibold leading-normal text-[var(--tone-red-strong)] sm:px-2 sm:text-base">
                approval waived
              </span>
            )}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-1 sm:gap-1.5">
          {team.status !== "archived" && (
            <button type="button" onClick={() => onEdit(team)} disabled={locked} className={NEUTRAL}>
              <Pencil size={12} aria-hidden="true" /> Edit
            </button>
          )}
          {(team.status === "draft" || team.status === "paused") && (
            <button
              type="button"
              onClick={() => onStatus(team, "active")}
              disabled={locked}
              className={GREEN}
            >
              <Play size={12} aria-hidden="true" />{" "}
              {busy === `${team.id}:active` ? "Activating…" : "Activate"}
            </button>
          )}
          {team.status === "active" && (
            <button
              type="button"
              onClick={() => onStatus(team, "paused")}
              disabled={locked}
              className={NEUTRAL}
            >
              <Pause size={12} aria-hidden="true" /> Pause
            </button>
          )}
          {team.status !== "archived" && (
            <button
              type="button"
              onClick={() => onStatus(team, "archived")}
              disabled={locked}
              className={RED}
            >
              <Archive size={12} aria-hidden="true" /> Archive
            </button>
          )}
        </div>
      </div>

      {team.goal && (
        <p className="mb-0 mt-1.5 line-clamp-2 text-xs sm:mt-2.5 sm:line-clamp-none sm:text-base font-medium leading-snug sm:leading-relaxed text-text-secondary">
          <strong className="font-semibold text-text-primary">Goal:</strong>{" "}
          {team.goal}
        </p>
      )}

      <TeamCardMobile
        team={team}
        agentByID={agentByID}
        stageByKey={stageByKey}
        permByKey={permByKey}
      />

      <div className="mt-3 hidden grid-cols-1 gap-x-4 gap-y-3 sm:grid lg:grid-cols-[1.3fr_1fr]">
        <div className="min-w-0">
          <div className="mb-1.5 font-mono text-sm sm:text-base font-medium uppercase leading-normal tracking-wider text-[var(--tone-blue-bright)]">
            Effective Team Permissions
          </div>
          <div className="flex flex-wrap gap-1.5">
            {team.effective_permissions.length === 0 ? (
              <span className="text-sm sm:text-base font-medium leading-normal text-text-muted">none</span>
            ) : (
              team.effective_permissions.map(key => {
                const perm = permByKey.get(key);
                return (
                  <span key={key} title={permissionTitle(perm)} className={CHIP}>
                    {perm?.label || key}
                    {perm?.external ? " · External" : ""}
                  </span>
                );
              })
            )}
          </div>
          <div className="mt-1.5 text-sm sm:text-base font-medium leading-normal text-text-muted">
            Ceiling:{" "}
            {team.permissions.length
              ? team.permissions.map(k => permByKey.get(k)?.label || k).join(", ")
              : "empty"}
          </div>
        </div>

        <div className="min-w-0">
          <div className="mb-1.5 font-mono text-sm sm:text-base font-medium uppercase leading-normal tracking-wider text-[var(--tone-orange)]">
            Guardrails &amp; Limits
          </div>
          <div className="flex flex-wrap gap-1.5">
            {team.guardrails.require_human_approval ? (
              <span className={CHIP}>
                <Check size={13} aria-hidden="true" /> Require human approval
              </span>
            ) : (
              <span className="inline-flex items-center bg-[color-mix(in_srgb,var(--tone-red-strong)_12%,transparent)] px-2.5 py-1 text-sm sm:text-base font-medium leading-normal text-[var(--tone-red-strong)]">
                Approval waived
              </span>
            )}
            <span className={CHIP}>
              Channels:{" "}
              {effectiveChannels.length > 0
                ? effectiveChannels.map(c => CHANNEL_LABELS[c] || c).join(", ")
                : "None"}
            </span>
            <span className={CHIP}>Cap: {cap}/day</span>
            <span className={CHIP}>
              Stages: {stageNames.length > 0 ? stageNames.join(", ") : "None"}
            </span>
          </div>
        </div>
      </div>

      <TeamMemberTable
        members={team.members}
        stageByKey={stageByKey}
        permByKey={permByKey}
      />

      {team.issues.length > 0 && (
        <div className="mt-2.5 hidden text-sm sm:block sm:text-base font-medium leading-normal text-[var(--tone-error)]">
          {team.issues.map((issue, i) => (
            <div key={i}>• {issue}</div>
          ))}
        </div>
      )}
    </article>
  );
}
