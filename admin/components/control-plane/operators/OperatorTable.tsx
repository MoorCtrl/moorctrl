"use client";

import type { User } from "@/lib/api";
import { Badge, Btn } from "../shared";
import { Pencil, Trash2 } from "lucide-react";

const TH = "whitespace-nowrap border-b border-border px-1.5 py-1 font-semibold";
const TD = "px-1.5 py-1 align-top";

export function OperatorTable({
  operators,
  selfID,
  tabByKey,
  busy,
  onEdit,
  onToggleActive,
  onRemove
}: {
  operators: User[];
  selfID: string | null;
  tabByKey: Map<string, { key: string; label: string }>;
  busy: string;
  onEdit: (op: User) => void;
  onToggleActive: (op: User) => void;
  onRemove: (op: User) => void;
}) {
  return (
    <>
      {/* Mobile: compact operator rows */}
      <div className="grid gap-1.5 sm:hidden">
        {operators.map(op => (
          <article key={op.id} className="min-w-0 bg-[var(--tint-neutral)] px-2 py-1.5">
            <div className="flex flex-wrap items-center gap-1">
              <strong className="min-w-0 text-xs font-semibold leading-snug text-text-primary">
                {`${op.first_name} ${op.last_name}`.trim() || op.email}
              </strong>
              {op.id === selfID && (
                <Badge tone="var(--tone-blue-bright)">you</Badge>
              )}
              <Badge tone={op.is_active ? "var(--tone-green-strong)" : "var(--tone-red-strong)"}>
                {op.is_active ? "active" : "inactive"}
              </Badge>
            </div>
            <div className="break-all font-mono text-[10px] leading-snug text-text-muted">
              {op.email}
            </div>
            <div className="mt-1 flex flex-wrap gap-1">
              {op.is_super_admin ? (
                <Badge tone="var(--tone-red-strong)">Super admin · all tabs</Badge>
              ) : op.console_permissions.length === 0 ? (
                <span className="text-[10px] leading-snug text-text-muted">no console tabs</span>
              ) : (
                op.console_permissions.map(key => (
                  <Badge key={key} tone="var(--tone-slate)">
                    {tabByKey.get(key)?.label || key}
                  </Badge>
                ))
              )}
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-1">
              <Btn onClick={() => onEdit(op)} disabled={busy !== ""}>
                <Pencil size={12} aria-hidden="true" /> Edit
              </Btn>
              {op.id !== selfID && (
                <>
                  <Btn onClick={() => onToggleActive(op)} disabled={busy !== ""}>
                    {op.is_active ? "Deactivate" : "Activate"}
                  </Btn>
                  <Btn
                    variant="danger"
                    onClick={() => onRemove(op)}
                    disabled={busy !== ""}
                    title="Delete operator"
                    aria-label="Delete operator"
                  >
                    <Trash2 size={12} aria-hidden="true" />
                  </Btn>
                </>
              )}
            </div>
          </article>
        ))}
      </div>

      {/* Desktop: original operator table */}
      <div className="hidden overflow-x-auto sm:block">
        <table className="w-full min-w-[680px] border-collapse text-sm sm:text-base">
          <thead>
            <tr className="text-left text-text-muted">
              <th className={TH}>Operator</th>
              <th className={TH}>Access</th>
              <th className={TH}>Status</th>
              <th className={TH}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {operators.map(op => (
              <tr key={op.id} className="border-t border-border align-top">
                <td className={TD}>
                  <strong className="text-sm sm:text-base font-semibold text-text-primary">
                    {`${op.first_name} ${op.last_name}`.trim() || op.email}
                  </strong>
                  {op.id === selfID && (
                    <span className="ml-1.5">
                      <Badge tone="var(--tone-blue-bright)">you</Badge>
                    </span>
                  )}
                  <div className="text-sm sm:text-base text-text-muted">{op.email}</div>
                </td>
                <td className={TD}>
                  {op.is_super_admin ? (
                    <Badge tone="var(--tone-red-strong)">
                      Super admin · all tabs
                    </Badge>
                  ) : (
                    <span className="inline-flex flex-wrap gap-1">
                      {op.console_permissions.length === 0 ? (
                        <span className="text-text-muted">no console tabs</span>
                      ) : (
                        op.console_permissions.map(key => (
                          <Badge key={key} tone="var(--tone-slate)">
                            {tabByKey.get(key)?.label || key}
                          </Badge>
                        ))
                      )}
                    </span>
                  )}
                </td>
                <td className={TD}>
                  <Badge
                    tone={
                      op.is_active
                        ? "var(--tone-green-strong)"
                        : "var(--tone-red-strong)"
                    }
                  >
                    {op.is_active ? "active" : "inactive"}
                  </Badge>
                </td>
                <td className={TD}>
                  <div className="flex flex-wrap gap-1.5">
                    <Btn onClick={() => onEdit(op)} disabled={busy !== ""}>
                      <Pencil size={12} /> Edit
                    </Btn>
                    {op.id !== selfID && (
                      <>
                        <Btn
                          onClick={() => onToggleActive(op)}
                          disabled={busy !== ""}
                        >
                          {op.is_active ? "Deactivate" : "Activate"}
                        </Btn>
                        <Btn
                          variant="danger"
                          onClick={() => onRemove(op)}
                          disabled={busy !== ""}
                          title="Delete operator"
                          aria-label="Delete operator"
                        >
                          <Trash2 size={12} />
                        </Btn>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
