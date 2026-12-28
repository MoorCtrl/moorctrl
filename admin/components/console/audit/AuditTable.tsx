"use client";

import type { AuditEntry } from "@/lib/api";
import { JsonBlock, fmtDate } from "@/components/ui";
import { toneTextClass } from "@/components/control-plane/shared";
import {
  DetailLabel, Table, TableScroll, TBody, Td, Th, THead, Tr,
} from "@/components/console/kit/table";
import { timeAgo } from "@/components/console/command-centre/format";
import { auditActionColor } from "./audit-utils";

function hasSnapshot(value: unknown): boolean {
  return Object.keys((value as Record<string, unknown>) || {}).length > 0;
}

export function AuditTable({ entries }: { entries: AuditEntry[] }) {
  return (
    <>
      {/* Mobile: compact audit rows with inline expandable snapshots */}
      <div className="divide-y divide-border border-b border-border md:hidden">
        {entries.map(entry => {
          const snap = hasSnapshot(entry.before) || hasSnapshot(entry.after);
          return (
            <div key={entry.id} className="min-w-0 py-1.5">
              <div className="flex items-start justify-between gap-2">
                <span className={`min-w-0 break-all font-mono text-xs font-semibold leading-tight ${toneTextClass(auditActionColor(entry.action))}`}>
                  {entry.action}
                </span>
                <span className="shrink-0 whitespace-nowrap font-mono text-[10px] leading-tight text-text-muted">
                  {timeAgo(entry.created_at)}
                </span>
              </div>
              <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] leading-snug">
                <span className={entry.actor_email ? "font-medium text-[var(--copper-text)]" : "text-text-muted"}>
                  {entry.actor_email || "system"}
                </span>
                {entry.target_type && (
                  <span className="min-w-0 break-all font-medium text-[var(--tone-teal)]">
                    · {entry.target_type}{entry.target_id ? ` ${entry.target_id}` : ""}
                  </span>
                )}
                {snap && (
                  <span className="bg-[var(--tint-neutral-strong)] px-1 py-0.5 font-mono text-[9px] font-medium uppercase leading-none text-text-muted">
                    snapshot
                  </span>
                )}
              </div>
              {entry.reason && (
                <div className="mt-0.5 break-words text-[11px] leading-snug text-text-secondary">{entry.reason}</div>
              )}
              <details className="mt-1">
                <summary className="cursor-pointer text-[11px] font-semibold text-accent">before / after</summary>
                <div className="mt-1 grid gap-1.5">
                  <div className="text-[10px] text-text-muted">{fmtDate(entry.created_at)}</div>
                  <div>
                    <DetailLabel tone="amber">Before</DetailLabel>
                    <JsonBlock value={entry.before} max={1600} />
                  </div>
                  <div>
                    <DetailLabel tone="green">After</DetailLabel>
                    <JsonBlock value={entry.after} max={1600} />
                  </div>
                </div>
              </details>
            </div>
          );
        })}
      </div>

      {/* Desktop: unchanged table */}
      <div className="hidden md:block">
        <TableScroll label="Audit log">
          <Table className="min-w-[900px]">
            <THead>
              <tr>
                <Th>When</Th>
                <Th>Actor</Th>
                <Th>Action</Th>
                <Th>Target</Th>
                <Th>Reason</Th>
                <Th>Details</Th>
              </tr>
            </THead>
            <TBody>
              {entries.map(entry => (
                <Tr key={entry.id}>
                  <Td className="whitespace-nowrap text-text-muted">{fmtDate(entry.created_at)}</Td>
                  <Td className={entry.actor_email ? "font-medium text-[var(--copper-text)]" : "text-text-muted"}>
                    {entry.actor_email || "system"}
                  </Td>
                  <Td>
                    <span className={`font-mono font-medium ${toneTextClass(auditActionColor(entry.action))}`}>
                      {entry.action}
                    </span>
                  </Td>
                  <Td>
                    <span className={entry.target_type ? "font-medium text-[var(--tone-teal)]" : "text-text-muted"}>
                      {entry.target_type || "-"}
                    </span>
                    {entry.target_id && (
                      <div className="font-mono text-sm sm:text-base text-text-muted">{entry.target_id}</div>
                    )}
                  </Td>
                  <Td className={`max-w-[220px] ${entry.reason ? "text-text-secondary" : "text-text-muted"}`}>
                    {entry.reason || "-"}
                  </Td>
                  <Td>
                    <details>
                      <summary className="cursor-pointer text-sm sm:text-base text-accent">before / after</summary>
                      <div className="mt-1.5 grid min-w-[300px] max-w-[560px] grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-1.5">
                        <div>
                          <DetailLabel tone="amber">Before</DetailLabel>
                          <JsonBlock value={entry.before} max={1600} />
                        </div>
                        <div>
                          <DetailLabel tone="green">After</DetailLabel>
                          <JsonBlock value={entry.after} max={1600} />
                        </div>
                      </div>
                    </details>
                  </Td>
                </Tr>
              ))}
            </TBody>
          </Table>
        </TableScroll>
      </div>
    </>
  );
}
