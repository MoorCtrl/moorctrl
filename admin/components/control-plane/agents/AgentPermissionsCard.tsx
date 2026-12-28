"use client";

import { permissionTitle, RiskPill } from "../shared";
import { FormCard } from "../PanelChrome";
import { AgentPermissionsMobile } from "./AgentPermissionsMobile";
import type { AgentFormController } from "./useAgentForm";

export function AgentPermissionsCard({ form }: { form: AgentFormController }) {
  const { catalog, operator, stageByKey } = form;
  return (
    <FormCard
      title="AI Permissions & Capabilities"
      subtitle="Define what resources and systems this agent can access."
    >
      <h4 className="m-0 text-xs sm:text-base font-semibold leading-snug text-text-primary">
        Core Permissions
      </h4>

      <div className="mt-1.5 sm:hidden">
        <AgentPermissionsMobile form={form} />
      </div>

      {/* Desktop: full permission list with descriptions */}
      <div className="mt-2 hidden gap-x-4 gap-y-2.5 sm:grid sm:grid-cols-2">
        {catalog.ai_permissions.map(perm => {
          const canGrant = operator.grantable_ai_permissions.includes(perm.key);
          const locked = !operator.can_mutate || !canGrant;
          return (
            <label
              key={perm.key}
              title={permissionTitle(perm)}
              className={`flex min-w-0 items-start gap-2.5 ${locked ? "cursor-not-allowed opacity-60" : "cursor-pointer"}`}
            >
              <input
                type="checkbox"
                checked={form.permissions.includes(perm.key)}
                disabled={locked}
                onChange={() => form.togglePermission(perm.key)}
                className="mt-1 h-4 w-4 shrink-0 accent-[var(--btn-primary-bg)] disabled:cursor-not-allowed"
              />
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-start justify-between gap-x-2 gap-y-1">
                  <span className="text-sm sm:text-base font-semibold leading-snug text-text-primary">
                    {perm.label}
                  </span>
                  <RiskPill risk={perm.risk} external={perm.external} className="mt-0.5" />
                </span>
                <span className="mt-0.5 block text-sm sm:text-base font-medium leading-snug text-text-muted">
                  {perm.description}
                </span>
              </span>
            </label>
          );
        })}
      </div>
      <p className="m-0 mt-2 hidden sm:mt-2.5 sm:block sm:text-base font-medium leading-snug text-text-muted">
        {operator.is_super_admin
          ? "You are a super admin and can grant every AI permission."
          : "Locked capabilities require console tabs your access group does not hold. You cannot grant what you do not control."}
      </p>

      <div className="my-2 h-px bg-border sm:my-3" />

      {/* Desktop: workflow stage permission groups */}
      <h4 className="m-0 hidden text-sm sm:block sm:text-base font-semibold leading-snug text-text-primary">
        Workflow Stage Permissions
      </h4>
      <div className="mt-2 hidden gap-3 sm:grid">
        {form.skillGroups.map(group => (
          <div key={group.label} className="min-w-0">
            <div className="mb-1.5 text-sm sm:text-base font-medium leading-normal text-text-muted">
              {group.label}
            </div>
            <div className="grid grid-cols-1 gap-x-4 gap-y-1.5 sm:grid-cols-2">
              {group.items.map(sk => {
                const checked = form.skills.includes(sk.key);
                const disabled =
                  (!operator.can_mutate || sk.status !== "active") && !checked;
                const stageLabel = stageByKey.get(sk.stage)?.label || sk.stage;
                return (
                  <label
                    key={sk.key}
                    title={`${sk.description} · required permissions: ${sk.required_permissions.join(", ")}${sk.tool_names.length ? ` · tools: ${sk.tool_names.join(", ")}` : ""}`}
                    className={`flex min-w-0 items-start gap-2 ${disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer"}`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={disabled}
                      onChange={() => form.toggleSkill(sk.key)}
                      className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--btn-primary-bg)] disabled:cursor-not-allowed"
                    />
                    <span className="min-w-0 flex-1 text-sm sm:text-base font-medium leading-snug text-text-primary">
                      {sk.name}{" "}
                      <span className="whitespace-nowrap text-text-muted">
                        ({stageLabel})
                        {sk.status !== "active" ? ` · ${sk.status}` : ""}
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
          </div>
        ))}
      </div>

      {form.missingBySkill.length > 0 && (
        <div className="mt-2 text-[11px] sm:mt-3 sm:text-base font-medium leading-snug text-[var(--tone-amber-strong)]">
          Missing AI permissions for selected skills:{" "}
          {form.missingBySkill
            .map(m => `${m.key} (${m.missing.join(", ")})`)
            .join("; ")}
          . Grant them above or deselect the skill.
        </div>
      )}
    </FormCard>
  );
}
