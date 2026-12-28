"use client";

import type {
  ControlPlaneAIPermission,
  ControlPlaneStage,
  ControlPlaneTeamView
} from "@/lib/api";
import { statusTone, TonePill } from "../shared";

const ROW_COLS =
  "grid grid-cols-[24px_minmax(0,1.05fr)_minmax(0,0.8fr)_minmax(0,0.75fr)_minmax(0,1.2fr)_minmax(0,1.55fr)_minmax(0,1.45fr)] gap-x-3";

const MOBILE_CHIP =
  "inline-flex items-center whitespace-nowrap bg-[var(--tint-neutral)] px-1.5 py-0.5 font-mono text-[9px] font-medium leading-snug";

export function TeamMemberTable({
  members,
  stageByKey,
  permByKey
}: {
  members: ControlPlaneTeamView["members"];
  stageByKey: Map<string, ControlPlaneStage>;
  permByKey: Map<string, ControlPlaneAIPermission>;
}) {
  return (
    <>
      {/* Mobile: compact member rows */}
      <div className="mt-2.5 grid gap-1 sm:hidden">
        {members.length === 0 && (
          <div className="bg-tint px-2 py-1.5 text-[11px] font-medium leading-snug text-text-muted">
            No members yet.
          </div>
        )}
        {members.map((member, i) => (
          <div
            key={`${member.agent_id}-${i}`}
            className="min-w-0 bg-[var(--tint-neutral-strong)] px-2 py-1.5"
          >
            <div className="flex flex-wrap items-center gap-1">
              <span className="font-mono text-[10px] leading-snug text-text-muted">{i + 1}.</span>
              <strong className="text-xs font-semibold leading-snug text-text-primary">
                {member.agent_name || "Unknown agent"}
              </strong>
              <TonePill tone={statusTone(member.agent_status)}>
                {member.agent_status}
              </TonePill>
              {member.issues.length > 0 && (
                <span
                  title={member.issues.join("; ")}
                  className="inline-flex items-center bg-[color-mix(in_srgb,var(--tone-red-strong)_14%,transparent)] px-1 py-0.5 font-mono text-[9px] font-semibold leading-none text-[var(--tone-red-strong)]"
                >
                  {member.issues.length} {member.issues.length === 1 ? "issue" : "issues"}
                </span>
              )}
            </div>
            <div className="mt-0.5 text-[10px] font-medium leading-snug text-text-secondary">
              {member.role} · {stageByKey.get(member.stage)?.label || member.stage}
            </div>
            <div className="mt-1 flex flex-wrap gap-1">
              {member.scoped_permissions.length === 0 ? (
                <span className="text-[10px] leading-snug text-text-muted">
                  No scoped permissions
                </span>
              ) : (
                member.scoped_permissions.map(key => (
                  <span key={key} className={`${MOBILE_CHIP} text-[var(--tone-teal)]`}>
                    {permByKey.get(key)?.label || key}
                  </span>
                ))
              )}
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-x-1 gap-y-0.5">
              <span className="font-mono text-[9px] uppercase tracking-wide text-text-muted">
                Skills
              </span>
              {member.effective_skills.length === 0 ? (
                <span className="text-[10px] leading-snug text-[var(--tone-error)]">none</span>
              ) : (
                member.effective_skills.map(skill => (
                  <span key={skill} className={`${MOBILE_CHIP} text-[var(--tone-teal)]`}>
                    {skill}
                  </span>
                ))
              )}
            </div>
            {member.handoff_rule && (
              <div className="mt-1 text-[10px] leading-snug text-text-secondary">
                <span className="font-mono text-[9px] uppercase tracking-wide text-text-muted">
                  Handoff{" "}
                </span>
                {member.handoff_rule}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Desktop: original member table */}
      <div className="mt-3 hidden overflow-x-auto sm:block">
        <div className="min-w-[1020px]">
          <div
            className={`${ROW_COLS} bg-[var(--tint-neutral-strong)] px-3 py-1.5 font-mono text-sm sm:text-base font-medium uppercase leading-normal tracking-wider text-text-muted`}
          >
            <span>#</span>
            <span>Member</span>
            <span>Role</span>
            <span>Stage</span>
            <span>Scoped Permissions</span>
            <span>Satisfied Skills</span>
            <span>Handoff Rule</span>
          </div>
          {members.length === 0 && (
            <div className="px-3 py-2 text-sm sm:text-base font-medium leading-normal text-text-muted">
              No members yet.
            </div>
          )}
          {members.map((member, i) => (
            <div
              key={`${member.agent_id}-${i}`}
              className={`${ROW_COLS} items-start px-3 py-2 text-sm sm:text-base leading-normal text-text-primary ${i % 2 === 1 ? "bg-tint" : "bg-transparent"}`}
            >
              <span className="font-mono text-text-muted">{i + 1}</span>
              <div className="min-w-0">
                <strong className="block font-semibold leading-snug text-text-primary">
                  {member.agent_name || "Unknown agent"}
                </strong>
                <div className="mt-1 flex flex-wrap gap-1.5">
                  <TonePill tone={statusTone(member.agent_status)}>
                    {member.agent_status}
                  </TonePill>
                  {member.issues.length > 0 && (
                    <span
                      title={member.issues.join("; ")}
                      className="inline-flex items-center bg-[color-mix(in_srgb,var(--tone-red-strong)_14%,transparent)] px-2 py-0.5 font-mono text-sm sm:text-base font-semibold leading-normal text-[var(--tone-red-strong)]"
                    >
                      {member.issues.length} issue
                      {member.issues.length === 1 ? "" : "s"}
                    </span>
                  )}
                </div>
              </div>
              <span className="text-text-secondary">{member.role}</span>
              <span className="text-text-secondary">
                {stageByKey.get(member.stage)?.label || member.stage}
              </span>
              <div className="flex min-w-0 flex-wrap gap-1.5">
                {member.scoped_permissions.length === 0 ? (
                  <span className="text-text-muted">none</span>
                ) : (
                  member.scoped_permissions.map(key => {
                    const perm = permByKey.get(key);
                    return (
                      <span
                        key={key}
                        className="inline-flex items-center whitespace-nowrap bg-[var(--tint-neutral-strong)] px-2 py-0.5 text-sm sm:text-base font-medium leading-normal text-[var(--tone-teal)]"
                      >
                        {perm?.label || key}
                      </span>
                    );
                  })
                )}
              </div>
              <div className="flex min-w-0 flex-wrap gap-1.5">
                {member.effective_skills.length === 0 ? (
                  <span className="text-[var(--tone-error)]">none</span>
                ) : (
                  member.effective_skills.map(skill => (
                    <span
                      key={skill}
                      className="inline-flex items-center whitespace-nowrap bg-[var(--tint-neutral-strong)] px-2 py-0.5 font-mono text-sm sm:text-base font-medium leading-normal text-[var(--tone-teal)]"
                    >
                      {skill}
                    </span>
                  ))
                )}
              </div>
              <span className="min-w-0 text-text-secondary">
                {member.handoff_rule || "None"}
              </span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
