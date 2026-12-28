"use client";

import { ChevronDown } from "lucide-react";
import { permissionTitle, RiskPill } from "../shared";
import type { AgentFormController } from "./useAgentForm";

export function AgentPermissionsMobile({ form }: { form: AgentFormController }) {
  const { catalog, operator, stageByKey } = form;
  return (
    <div className="sm:hidden">
      <div className="grid grid-cols-2 gap-1.5">
        {catalog.ai_permissions.map(perm => {
          const canGrant = operator.grantable_ai_permissions.includes(perm.key);
          const locked = !operator.can_mutate || !canGrant;
          const checked = form.permissions.includes(perm.key);
          return (
            <label
              key={perm.key}
              title={permissionTitle(perm)}
              className={`flex min-w-0 items-start gap-1.5 px-1.5 py-1 text-[11px] leading-snug ${checked ? "bg-tint-strong" : "bg-tint"} ${locked ? "cursor-not-allowed opacity-60" : "cursor-pointer"}`}
            >
              <input
                type="checkbox"
                checked={checked}
                disabled={locked}
                onChange={() => form.togglePermission(perm.key)}
                className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-[var(--btn-primary-bg)] disabled:cursor-not-allowed"
              />
              <span className="min-w-0 flex-1">
                <span className="font-semibold text-text-primary">{perm.label}</span>{" "}
                <RiskPill risk={perm.risk} external={perm.external} />
              </span>
            </label>
          );
        })}
      </div>

      <p className="m-0 mt-2 text-[11px] font-medium leading-snug text-text-muted">
        {operator.is_super_admin
          ? "You are a super admin and can grant every AI permission."
          : "Locked capabilities require console tabs your access group does not hold. You cannot grant what you do not control."}
      </p>

      <div className="my-2 h-px bg-border" />

      <h4 className="m-0 text-xs font-semibold leading-snug text-text-primary">
        Workflow Stage Permissions
      </h4>
      <div className="mt-1.5 grid gap-1">
        {form.skillGroups.map(group => {
          const selectedCount = group.items.filter(sk =>
            form.skills.includes(sk.key)
          ).length;
          return (
            <details key={group.label} className="group bg-[var(--tint-neutral-strong)]">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-2 py-1.5 text-[11px] font-semibold leading-snug text-text-primary">
                <span className="min-w-0 truncate">{group.label}</span>
                <span className="flex shrink-0 items-center gap-1 font-mono text-[10px] font-medium text-text-muted">
                  {selectedCount > 0 && (
                    <span className="bg-[var(--btn-primary-bg)] px-1 text-white">
                      {selectedCount}
                    </span>
                  )}
                  {group.items.length}
                  <ChevronDown
                    size={11}
                    aria-hidden="true"
                    className="transition-transform duration-150 group-open:rotate-180"
                  />
                </span>
              </summary>
              <div className="grid gap-0.5 px-2 pb-2 pt-0.5">
                {group.items.map(sk => {
                  const checked = form.skills.includes(sk.key);
                  const disabled =
                    (!operator.can_mutate || sk.status !== "active") && !checked;
                  const stageLabel = stageByKey.get(sk.stage)?.label || sk.stage;
                  return (
                    <label
                      key={sk.key}
                      title={`${sk.description} · required permissions: ${sk.required_permissions.join(", ")}${sk.tool_names.length ? ` · tools: ${sk.tool_names.join(", ")}` : ""}`}
                      className={`flex min-w-0 items-start gap-1.5 px-1 py-1 text-[11px] leading-snug ${checked ? "bg-tint" : ""} ${disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer"}`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        disabled={disabled}
                        onChange={() => form.toggleSkill(sk.key)}
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-[var(--btn-primary-bg)] disabled:cursor-not-allowed"
                      />
                      <span className="min-w-0 flex-1 font-medium text-text-primary">
                        {sk.name}{" "}
                        <span className="font-mono text-[10px] font-normal text-text-muted">
                          ({stageLabel}
                          {sk.status !== "active" ? ` · ${sk.status}` : ""})
                        </span>
                      </span>
                      <RiskPill
                        risk={sk.risk_level}
                        external={sk.external_side_effect}
                        className="mt-0.5"
                      />
                    </label>
                  );
                })}
              </div>
            </details>
          );
        })}
      </div>
    </div>
  );
}
