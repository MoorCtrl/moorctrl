"use client";

import type {
  ControlPlaneAIPermission,
  ControlPlaneSkillView,
  ControlPlaneStage
} from "@/lib/api";
import { RiskPill, statusTone, TonePill } from "../shared";
import { Pencil } from "lucide-react";

const ACTION_CLS =
  "inline-flex cursor-pointer items-center gap-1 px-1.5 py-0.5 text-[10px] font-semibold leading-normal transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-[0.55]";
const NEUTRAL = `${ACTION_CLS} bg-[var(--tint-neutral-strong)] text-text-primary hover:bg-[var(--bg-hover)]`;
const GREEN = `${ACTION_CLS} bg-[color-mix(in_srgb,var(--tone-green-strong)_14%,transparent)] text-[var(--tone-green-strong)] hover:bg-[color-mix(in_srgb,var(--tone-green-strong)_22%,transparent)]`;
const META_CHIP =
  "inline-flex items-center whitespace-nowrap bg-[var(--tint-neutral-strong)] px-1.5 py-0.5 font-mono text-[9px] font-medium leading-snug";

export function SkillMobileList({
  skills,
  stageByKey,
  permByKey,
  canMutate,
  busy,
  onEdit,
  onToggleStatus
}: {
  skills: ControlPlaneSkillView[];
  stageByKey: Map<string, ControlPlaneStage>;
  permByKey: Map<string, ControlPlaneAIPermission>;
  canMutate: boolean;
  busy: string;
  onEdit: (skill: ControlPlaneSkillView) => void;
  onToggleStatus: (skill: ControlPlaneSkillView) => void;
}) {
  return (
    <div className="mt-2.5 grid gap-1.5 md:hidden">
      {skills.map(skill => {
        const stageInfo = stageByKey.get(skill.stage);
        const permLabels = skill.required_permissions.map(
          key => permByKey.get(key)?.label || key
        );
        return (
          <article key={skill.id} className="min-w-0 bg-[var(--tint-neutral)] px-2.5 py-2">
            <div className="flex flex-wrap items-center gap-1">
              <h3 className="m-0 min-w-0 text-[13px] font-semibold leading-snug text-text-primary">
                {skill.name}
              </h3>
              <RiskPill risk={skill.risk_level} />
              <TonePill tone={statusTone(skill.status)} dot>
                {skill.status}
              </TonePill>
              <span className="bg-[var(--tint-neutral-strong)] px-1 py-0.5 font-mono text-[9px] font-semibold uppercase leading-none text-text-muted">
                {skill.builtin ? "built-in" : "custom"}
              </span>
            </div>
            <p className="m-0 mt-1 text-xs font-medium leading-snug text-text-muted line-clamp-2">
              {skill.description}
            </p>
            <div className="mt-1.5 flex flex-wrap items-center gap-1">
              <span className={`${META_CHIP} text-text-secondary`}>
                {stageInfo?.label || skill.stage}
              </span>
              <span className={`${META_CHIP} text-text-primary`}>
                {skill.agent_count} {skill.agent_count === 1 ? "agent" : "agents"}
              </span>
              {skill.external_side_effect && (
                <span className="inline-flex items-center whitespace-nowrap bg-[color-mix(in_srgb,#c084fc_16%,transparent)] px-1.5 py-0.5 text-[9px] font-semibold leading-snug text-[#c084fc]">
                  External effect
                </span>
              )}
              {skill.requires_approval && (
                <span className="inline-flex items-center whitespace-nowrap bg-[color-mix(in_srgb,var(--tone-amber-strong)_16%,transparent)] px-1.5 py-0.5 text-[9px] font-semibold leading-snug text-[var(--tone-amber-strong)]">
                  Requires approval
                </span>
              )}
            </div>
            <div className="mt-1.5 flex items-end justify-between gap-2">
              <div className="min-w-0 flex-1 text-[10px] leading-snug text-text-muted">
                <div>
                  <span className="font-mono uppercase tracking-wide">Perms </span>
                  <span className="text-text-secondary">
                    {permLabels.length === 0 ? "None" : permLabels.join(", ")}
                  </span>
                </div>
                <div className="mt-0.5">
                  <span className="font-mono uppercase tracking-wide">Tools </span>
                  <span className={skill.tool_names.length === 0 ? "font-sans text-text-muted" : "font-mono text-text-secondary"}>
                    {skill.tool_names.length === 0
                      ? "Workflow capability"
                      : skill.tool_names.join(", ")}
                  </span>
                </div>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1">
                {!skill.builtin && (
                  <button
                    type="button"
                    onClick={() => onEdit(skill)}
                    disabled={!canMutate || busy !== ""}
                    className={NEUTRAL}
                  >
                    <Pencil size={10} aria-hidden="true" /> Edit
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onToggleStatus(skill)}
                  disabled={!canMutate || busy !== ""}
                  className={skill.status === "active" ? NEUTRAL : GREEN}
                >
                  {skill.status === "active" ? "Disable" : "Enable"}
                </button>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
