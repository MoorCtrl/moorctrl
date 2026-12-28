"use client";

import type { ReactNode } from "react";
import type {
  ControlPlaneAIPermission,
  ControlPlaneAgentView,
  ControlPlaneStage
} from "@/lib/api";
import { permissionTitle } from "../shared";
import { CHANNEL_LABELS } from "./agentConfig";
import { Check, ChevronDown } from "lucide-react";

type Props = {
  agent: ControlPlaneAgentView;
  permByKey: Map<string, ControlPlaneAIPermission>;
  stageByKey: Map<string, ControlPlaneStage>;
};

const CHIP =
  "inline-flex items-center bg-[var(--tint-neutral-strong)] px-1.5 py-0.5 font-mono text-[10px] font-medium leading-snug";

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

export function AgentCardMobile({ agent, permByKey, stageByKey }: Props) {
  const stageCovered = new Set(
    agent.skill_details.filter(s => s.satisfied).map(s => s.stage)
  );
  const stageNames = Array.from(stageCovered).map(
    s => stageByKey.get(s)?.name || s
  );
  const channels =
    agent.guardrails.allowed_channels.length > 0
      ? agent.guardrails.allowed_channels
          .map(c => CHANNEL_LABELS[c] || c)
          .join(", ")
      : "None";

  return (
    <div className="sm:hidden">
      <div className="mt-2 grid grid-cols-2 gap-1.5">
        <Micro label="Human approval">
          {agent.guardrails.require_human_approval ? (
            <span className="inline-flex items-center gap-1 text-[var(--tone-green-strong)]">
              <Check size={10} aria-hidden="true" /> Required
            </span>
          ) : (
            <span className="font-semibold text-[var(--tone-red-strong)]">Waived</span>
          )}
        </Micro>
        <Micro label="Daily cap">{agent.guardrails.max_actions_per_day}/day</Micro>
        <Micro label="Channels">{channels}</Micro>
        <Micro label="Stages">
          {stageNames.length > 0 ? stageNames.join(", ") : "None"}
        </Micro>
      </div>

      <details className="group mt-2 border-t border-border pt-1.5">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-[11px] font-semibold leading-normal text-text-secondary">
          <span>
            Permissions ({agent.effective_permissions.length}) · Skills (
            {agent.skill_details.length})
          </span>
          <ChevronDown
            size={12}
            aria-hidden="true"
            className="shrink-0 transition-transform duration-150 group-open:rotate-180"
          />
        </summary>
        <div className="mt-1.5 grid gap-2">
          <div className="min-w-0">
            <div className="font-mono text-[9px] font-semibold uppercase leading-normal tracking-wide text-[var(--tone-blue-bright)]">
              Permissions
            </div>
            <div className="mt-1 flex flex-wrap gap-1">
              {agent.effective_permissions.length === 0 ? (
                <span className="text-[10px] font-medium leading-normal text-text-muted">
                  none
                </span>
              ) : (
                agent.effective_permissions.map(key => {
                  const perm = permByKey.get(key);
                  return (
                    <span
                      key={key}
                      title={permissionTitle(perm)}
                      className={`${CHIP} text-[var(--tone-teal)]`}
                    >
                      {perm?.label || key}
                      {perm?.external ? " · External" : ""}
                    </span>
                  );
                })
              )}
            </div>
          </div>
          <div className="min-w-0">
            <div className="font-mono text-[9px] font-semibold uppercase leading-normal tracking-wide text-[var(--tone-iris)]">
              Skills
            </div>
            <div className="mt-1 flex flex-wrap gap-1">
              {agent.skill_details.length === 0 ? (
                <span className="text-[10px] font-medium leading-normal text-text-muted">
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
                    className={`${CHIP} ${sd.satisfied ? "text-[var(--tone-teal)]" : "text-[var(--tone-red-strong)]"}`}
                  >
                    {sd.name || sd.key}
                  </span>
                ))
              )}
            </div>
          </div>
        </div>
      </details>

      {agent.issues.length > 0 && (
        <div className="mt-2 text-[11px] font-medium leading-snug text-[var(--tone-error)]">
          {agent.issues.map((issue, i) => (
            <div key={i}>• {issue}</div>
          ))}
        </div>
      )}
      <div className="mt-1.5 text-[10px] font-medium leading-snug text-text-muted">
        {agent.instructions ? "Instructions stored · " : ""}
        Created {new Date(agent.created_at).toLocaleDateString()} · Updated{" "}
        {new Date(agent.updated_at).toLocaleDateString()}
      </div>
    </div>
  );
}
