"use client";

import { permissionTitle, RiskPill } from "../shared";
import { FormCard } from "../PanelChrome";
import type { TeamFormController } from "./useTeamForm";

export function TeamPermissionsCard({ form }: { form: TeamFormController }) {
  const { catalog, operator } = form;
  return (
    <FormCard
      title="Team Permission Ceiling"
      subtitle="The ceiling can only restrict what members already hold. Effective team permission is the ceiling intersected with each member's permissions. A ceiling never grants a capability."
    >
      {/* Mobile: compact checkbox chips */}
      <div className="grid grid-cols-2 gap-1.5 sm:hidden">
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

      {/* Desktop: original full list with descriptions */}
      <div className="hidden gap-x-4 gap-y-2.5 sm:grid sm:grid-cols-2">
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
      <p className="m-0 mt-2 text-[11px] sm:mt-2.5 sm:text-base font-medium leading-snug text-text-muted">
        {operator.is_super_admin
          ? "You are a super admin and can grant every AI permission."
          : "Locked capabilities require console tabs your access group does not hold. You cannot grant what you do not control."}
      </p>
    </FormCard>
  );
}
