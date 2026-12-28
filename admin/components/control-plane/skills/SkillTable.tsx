"use client";

import type {
  ControlPlaneAIPermission,
  ControlPlaneSkillView,
  ControlPlaneStage
} from "@/lib/api";
import { RiskPill } from "../shared";
import { SkillMobileList } from "./SkillMobileList";
import { Pencil } from "lucide-react";

const SKILL_COLS =
  "grid grid-cols-[minmax(0,1.65fr)_minmax(0,0.75fr)_minmax(0,0.65fr)_minmax(0,1.45fr)_minmax(0,1.35fr)_minmax(0,1.5fr)_minmax(0,0.9fr)_minmax(0,0.85fr)] items-start gap-x-3";

const CHIP_CLS =
  "inline-flex items-center whitespace-nowrap bg-[var(--tint-neutral-strong)] px-2 py-0.5 font-mono text-sm sm:text-base font-medium leading-normal";

const ACTION_CLS =
  "inline-flex cursor-pointer items-center gap-1.5 px-2.5 py-1 text-sm sm:text-base font-medium leading-normal transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-[0.55]";

export function SkillTable({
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
    <>
      <SkillMobileList
        skills={skills}
        stageByKey={stageByKey}
        permByKey={permByKey}
        canMutate={canMutate}
        busy={busy}
        onEdit={onEdit}
        onToggleStatus={onToggleStatus}
      />
      <div className="mt-3 hidden overflow-x-auto md:block">
      <div className="min-w-[1080px]">
        <div
          className={`${SKILL_COLS} bg-[var(--tint-neutral-strong)] px-3 py-2 font-mono text-sm sm:text-base font-medium uppercase leading-normal tracking-wider text-text-muted`}
        >
          <span>Skill</span>
          <span>Stage</span>
          <span>Risk</span>
          <span>Required AI Permissions</span>
          <span>Runtime Tools</span>
          <span>Policy</span>
          <span>Agents</span>
          <span>Actions</span>
        </div>
        {skills.map((skill, index) => {
          const stageInfo = stageByKey.get(skill.stage);
          return (
            <div
              key={skill.id}
              className={`${SKILL_COLS} px-3 py-2.5 text-sm sm:text-base leading-normal text-text-primary ${index % 2 === 1 ? "bg-tint" : "bg-transparent"}`}
            >
              <div className="min-w-0">
                <span className="block text-sm sm:text-base font-semibold leading-snug text-text-primary">
                  {skill.name}
                </span>
                <div className="mt-0.5 max-w-[360px] text-sm sm:text-base font-medium leading-snug text-text-muted">
                  {skill.description}
                </div>
              </div>

              <div className="min-w-0 text-text-secondary">
                {stageInfo?.label || skill.stage}
                {stageInfo?.name && (
                  <div className="text-sm sm:text-base font-medium text-text-muted">
                    {stageInfo.name}
                  </div>
                )}
              </div>

              <div>
                <RiskPill risk={skill.risk_level} />
              </div>

              <div className="min-w-0 text-sm sm:text-base font-medium leading-snug text-text-secondary">
                {skill.required_permissions.length === 0 ? (
                  <span className="text-text-muted">None</span>
                ) : (
                  skill.required_permissions
                    .map(key => permByKey.get(key)?.label || key)
                    .join(", ")
                )}
              </div>

              <div className="min-w-0 break-words font-mono text-sm sm:text-base leading-snug text-text-secondary">
                {skill.tool_names.length === 0 ? (
                  <span className="font-sans font-medium text-text-muted">
                    Workflow capability
                  </span>
                ) : (
                  skill.tool_names.join(", ")
                )}
              </div>

              <div className="flex min-w-0 flex-col items-start gap-1.5">
                {skill.external_side_effect && (
                  <span
                    title="External side effect: can reach connected providers"
                    className="inline-flex items-center whitespace-nowrap bg-[color-mix(in_srgb,#c084fc_16%,transparent)] px-2 py-0.5 text-sm sm:text-base font-semibold leading-normal text-[#c084fc]"
                  >
                    External effect
                  </span>
                )}
                {skill.requires_approval && (
                  <span
                    title="Always requires human approval regardless of agent autonomy"
                    className="inline-flex items-center whitespace-nowrap bg-[color-mix(in_srgb,var(--tone-amber-strong)_16%,transparent)] px-2 py-0.5 text-sm sm:text-base font-semibold leading-normal text-[var(--tone-amber-strong)]"
                  >
                    Requires approval
                  </span>
                )}
                {!skill.external_side_effect && !skill.requires_approval && (
                  <span className="text-sm sm:text-base font-medium text-text-muted">None</span>
                )}
              </div>

              <div>
                <span className={CHIP_CLS}>
                  {skill.agent_count}{" "}
                  {skill.agent_count === 1 ? "agent" : "agents"}
                </span>
              </div>

              <div className="flex flex-col items-start gap-1.5">
                {!skill.builtin && (
                  <button
                    type="button"
                    onClick={() => onEdit(skill)}
                    disabled={!canMutate || busy !== ""}
                    className={`${ACTION_CLS} bg-[var(--tint-neutral-strong)] text-text-primary hover:bg-[var(--bg-hover)]`}
                  >
                    <Pencil size={12} aria-hidden="true" /> Edit
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onToggleStatus(skill)}
                  disabled={!canMutate || busy !== ""}
                  className={
                    skill.status === "active"
                      ? `${ACTION_CLS} bg-[var(--tint-neutral-strong)] text-text-primary hover:bg-[var(--bg-hover)]`
                      : `${ACTION_CLS} bg-[color-mix(in_srgb,var(--tone-green-strong)_14%,transparent)] text-[var(--tone-green-strong)] hover:bg-[color-mix(in_srgb,var(--tone-green-strong)_22%,transparent)]`
                  }
                >
                  {skill.status === "active" ? "Disable" : "Enable"}
                </button>
              </div>
            </div>
          );
        })}
      </div>
      </div>
    </>
  );
}
