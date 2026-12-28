"use client";

import type { ControlPlaneAIPermission } from "@/lib/api";
import { Badge } from "./badges";
import { permissionTitle, riskTone } from "./shared-utils";

export function PermissionPicker({
  permissions,
  selected,
  onToggle,
  grantable,
  disabled,
}: {
  permissions: ControlPlaneAIPermission[];
  selected: string[];
  onToggle: (key: string) => void;
  grantable?: string[];
  disabled?: boolean;
}) {
  const groups: string[] = [];
  for (const perm of permissions) if (!groups.includes(perm.group)) groups.push(perm.group);
  const allowed = grantable ? new Set(grantable) : null;
  const chosen = new Set(selected);
  return (
    <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-2 xl:grid-cols-3">
      {groups.map(group => (
        <div key={group} className="min-w-0 border border-border bg-tint px-1.5 py-1 sm:px-2 sm:py-1.5">
          <div className="mb-1 font-mono text-[9px] sm:mb-1.5 sm:text-base font-medium uppercase leading-tight tracking-wide sm:tracking-wider text-text-muted">
            {group}
          </div>
          <div className="grid gap-0.5 sm:gap-1">
            {permissions
              .filter(p => p.group === group)
              .map(perm => {
                const canGrant = !allowed || allowed.has(perm.key);
                const locked = Boolean(disabled) || !canGrant;
                return (
                  <label
                    key={perm.key}
                    title={permissionTitle(perm)}
                    className={`flex items-start gap-1 text-[11px] sm:gap-1.5 sm:text-base leading-snug ${locked ? "cursor-not-allowed opacity-60" : "cursor-pointer"}`}
                  >
                    <input
                      type="checkbox"
                      checked={chosen.has(perm.key)}
                      disabled={locked}
                      onChange={() => onToggle(perm.key)}
                      className="mt-px h-3.5 w-3.5 shrink-0 accent-[var(--accent)] sm:mt-0.5 sm:h-4 sm:w-4"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="font-semibold">{perm.label}</span>{" "}
                      <Badge tone={riskTone(perm.risk)}>{perm.risk}</Badge>
                      {perm.external && (
                        <>
                          {" "}
                          <Badge tone="#c084fc">external</Badge>
                        </>
                      )}
                      <span className="hidden text-sm sm:block sm:text-base sm:leading-snug sm:text-text-muted">
                        {perm.description}
                      </span>
                    </span>
                  </label>
                );
              })}
          </div>
        </div>
      ))}
    </div>
  );
}
