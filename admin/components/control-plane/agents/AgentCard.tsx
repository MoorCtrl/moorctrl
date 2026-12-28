"use client";

import type { ControlPlaneAIPermission, ControlPlaneAgentView, ControlPlaneStage, ControlPlaneStatus } from "@/lib/api";
import {
  autonomyLabel,
  autonomyTone,
  permissionTitle,
  statusTone,
  TonePill
} from "../shared";
import { CHANNEL_LABELS } from "./agentConfig";
import { AgentCardMobile } from "./AgentCardMobile";
import { Archive, Check, Pause, Pencil, Play } from "lucide-react";

type Props = {
  agent: ControlPlaneAgentView;
  busy: string;
  canMutate: boolean;
  permByKey: Map<string, ControlPlaneAIPermission>;
  stageByKey: Map<string, ControlPlaneStage>;
  onEdit: (agent: ControlPlaneAgentView) => void;
  onStatus: (agent: ControlPlaneAgentView, status: ControlPlaneStatus) => void;
};

const ACTION_BASE =
  "inline-flex cursor-pointer items-center gap-1 px-1.5 py-0.5 text-[11px] font-medium leading-normal transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-[0.55] sm:gap-1.5 sm:px-2.5 sm:py-1.5 sm:text-base";
const NEUTRAL = `${ACTION_BASE} bg-[var(--tint-neutral-strong)] text-text-primary hover:bg-[var(--bg-hover)]`;
const GREEN = `${ACTION_BASE} bg-[color-mix(in_srgb,var(--tone-green-strong)_14%,transparent)] text-[var(--tone-green-strong)] hover:bg-[color-mix(in_srgb,var(--tone-green-strong)_22%,transparent)]`;
const RED = `${ACTION_BASE} bg-[color-mix(in_srgb,var(--tone-red-strong)_12%,transparent)] text-[var(--tone-red-strong)] hover:bg-[color-mix(in_srgb,var(--tone-red-strong)_20%,transparent)]`;
const CHIP =
  "inline-flex items-center bg-[var(--tint-neutral-strong)] px-2.5 py-1 text-sm sm:text-base font-medium leading-normal text-[var(--tone-teal)]";

export function AgentCard({
  agent,
  busy,
  canMutate,
  permByKey,
  stageByKey,
  onEdit,
  onStatus
}: Props) {
  const locked = !canMutate || busy !== "";
  const stageCovered = new Set(
    agent.skill_details.filter(s => s.satisfied).map(s => s.stage)
  );
  const stageNames = Array.from(stageCovered).map(
    s => stageByKey.get(s)?.name || s
  );
  return (
    <article className="min-w-0 border border-amber-500/20 bg-[var(--tint-neutral)] px-3 py-2.5 sm:px-3.5 sm:py-3">
      <div className="flex flex-wrap items-start justify-between gap-2 sm:gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1 sm:gap-x-2 sm:gap-y-1.5">
            <strong className="text-[15px] font-semibold leading-snug text-copper-text-strong sm:text-4xl sm:font-thin">
              {agent.name}
            </strong>
            <TonePill tone={statusTone(agent.status)} dot>
              {agent.status}
            </TonePill>
            <TonePill tone={autonomyTone(agent.autonomy)}>
              {autonomyLabel(agent.autonomy)}
            </TonePill>
            {!agent.guardrails.require_human_approval && (
              <span className="inline-flex items-center bg-[color-mix(in_srgb,var(--tone-red-strong)_14%,transparent)] px-1 py-0.5 font-mono text-[9px] font-semibold leading-normal text-[var(--tone-red-strong)] sm:px-2 sm:text-base">
                approval waived
              </span>
            )}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-1 sm:gap-1.5">
          {agent.status !== "archived" && (
            <button type="button" onClick={() => onEdit(agent)} disabled={locked} className={NEUTRAL}>
              <Pencil size={12} aria-hidden="true" /> Edit
            </button>
          )}
          {(agent.status === "draft" || agent.status === "paused") && (
            <button
              type="button"
              onClick={() => onStatus(agent, "active")}
              disabled={locked}
              className={GREEN}
            >
              <Play size={12} aria-hidden="true" />{" "}
              {busy === `${agent.id}:active` ? "Activating…" : "Activate"}
            </button>
          )}
          {agent.status === "active" && (
            <button
              type="button"
              onClick={() => onStatus(agent, "paused")}
              disabled={locked}
              className={NEUTRAL}
            >
              <Pause size={12} aria-hidden="true" /> Pause
            </button>
          )}
          {agent.status !== "archived" && (
            <button
              type="button"
              onClick={() => onStatus(agent, "archived")}
              disabled={locked}
              className={RED}
            >
              <Archive size={12} aria-hidden="true" /> Archive
            </button>
          )}
        </div>
      </div>

      {agent.description && (
        <p className="mb-0 mt-1.5 line-clamp-2 max-w-[980px] text-xs font-medium leading-snug text-text-secondary sm:mt-2.5 sm:line-clamp-none sm:text-base sm:leading-relaxed">
          {agent.description}
        </p>
      )}

      <AgentCardMobile agent={agent} permByKey={permByKey} stageByKey={stageByKey} />

      <div className="mt-3 hidden grid-cols-1 gap-x-4 gap-y-3 sm:grid lg:grid-cols-[1.1fr_1.1fr_1fr]">
        <div className="min-w-0">
          <div className="mb-1.5 font-mono text-sm sm:text-base font-medium uppercase leading-normal tracking-wider text-[var(--tone-blue-bright)]">
            Permissions
          </div>
          <div className="flex flex-wrap gap-1.5">
            {agent.effective_permissions.length === 0 ? (
              <span className="text-sm sm:text-base font-medium leading-normal text-text-muted">none</span>
            ) : (
              agent.effective_permissions.map(key => {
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
        </div>

        <div className="min-w-0">
          <div className="mb-1.5 font-mono text-sm sm:text-base font-medium uppercase leading-normal tracking-wider text-[var(--tone-iris)]">
            Skills
          </div>
          <div className="flex flex-wrap gap-1.5">
            {agent.skill_details.length === 0 ? (
              <span className="text-sm sm:text-base font-medium leading-normal text-text-muted">
                no skills attached
              </span>
            ) : (
              agent.skill_details.map(sd => (
                <span
                  key={sd.key}
                  title={
                    sd.satisfied
                      ? `${sd.name} · ${stageByKey.get(sd.stage)?.label || sd.stage}${sd.external_side_effect ? " · external side effect" : ""}${sd.requires_approval ? " · always requires approval" : ""}`
                      : `${sd.name}: ${sd.status !== "active" ? `skill is ${sd.status}` : ""}${sd.missing_permissions.length ? ` missing ${sd.missing_permissions.join(", ")}` : ""}`
                  }
                  className={`inline-flex items-center bg-[var(--tint-neutral-strong)] px-2.5 py-1 font-mono text-sm sm:text-base font-medium leading-normal ${sd.satisfied ? "text-[var(--tone-teal)]" : "text-[var(--tone-red-strong)]"}`}
                >
                  {sd.key}
                </span>
              ))
            )}
          </div>
        </div>

        <div className="min-w-0">
          <div className="mb-1.5 font-mono text-sm sm:text-base font-medium uppercase leading-normal tracking-wider text-[var(--tone-orange)]">
            Guardrails &amp; Limits
          </div>
          <div className="flex flex-wrap gap-1.5">
            {agent.guardrails.require_human_approval ? (
              <span className={CHIP}>
                <Check size={13} aria-hidden="true" /> Require human approval
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 bg-[color-mix(in_srgb,var(--tone-red-strong)_12%,transparent)] px-2.5 py-1 text-sm sm:text-base font-medium leading-normal text-[var(--tone-red-strong)]">
                Approval waived
              </span>
            )}
            <span className={CHIP}>
              Channels:{" "}
              {agent.guardrails.allowed_channels.length > 0
                ? agent.guardrails.allowed_channels
                    .map(c => CHANNEL_LABELS[c] || c)
                    .join(", ")
                : "None"}
            </span>
            <span className={CHIP}>Cap: {agent.guardrails.max_actions_per_day}/day</span>
            <span className={CHIP}>
              Stages: {stageNames.length > 0 ? stageNames.join(", ") : "None"}
            </span>
          </div>
        </div>
      </div>

      {agent.issues.length > 0 && (
        <div className="mt-2.5 hidden text-sm sm:block sm:text-base font-medium leading-normal text-[var(--tone-error)]">
          {agent.issues.map((issue, i) => (
            <div key={i}>• {issue}</div>
          ))}
        </div>
      )}
      <div className="mt-3 hidden text-sm sm:block sm:text-base font-medium leading-normal text-text-muted">
        {agent.instructions ? "Instructions stored · " : ""}
        Created {new Date(agent.created_at).toLocaleString()} · Updated{" "}
        {new Date(agent.updated_at).toLocaleString()}
      </div>
    </article>
  );
}
