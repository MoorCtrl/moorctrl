"use client";

import { RotateCcw } from "lucide-react";
import type { EventRecord } from "@/lib/api";
import { Empty, JsonBlock, Panel, fmtDate } from "@/components/ui";
import { Badge, Btn, Select, Toolbar } from "@/components/control-plane/shared";
import { SoftBtn } from "@/components/console/kit/controls";
import { Table, TableScroll, TBody, Td, Th, THead, Tr } from "@/components/console/kit/table";
import { timeAgo } from "@/components/console/command-centre/format";
import { stateTone } from "./job-utils";

export function EventsPanel({
  events,
  loading,
  canMutate,
  busy,
  eventFilter,
  onEventFilter,
  onReplay,
}: {
  events: EventRecord[];
  loading: boolean;
  canMutate: boolean;
  busy: string;
  eventFilter: string;
  onEventFilter: (value: string) => void;
  onReplay: (id: string) => void;
}) {
  const replayable = (status: string) =>
    status === "processed" || status === "failed" || status === "dead";

  return (
    <Panel
      title="Domain events"
      subtitle="Events are recorded before side effects and processed by the worker. Replaying a processed, failed or dead event runs its handlers again (for example re-queueing a provider probe)."
      right={
        <Toolbar>
          <div className="w-[130px] max-w-full sm:w-[150px]">
            <Select
              value={eventFilter}
              onChange={e => onEventFilter(e.target.value)}
              aria-label="Filter events by status"
            >
              <option value="">All statuses</option>
              <option value="pending">pending</option>
              <option value="processing">processing</option>
              <option value="processed">processed</option>
              <option value="failed">failed</option>
              <option value="dead">dead</option>
            </Select>
          </div>
        </Toolbar>
      }
    >
      {loading ? (
        <Empty>Loading events…</Empty>
      ) : events.length === 0 ? (
        <Empty>No events recorded yet. Provider changes and agent runs emit events.</Empty>
      ) : (
        <>
          {/* Mobile: compact event rows */}
          <div className="grid gap-1.5 md:hidden">
            {events.map(ev => (
              <div key={ev.id} className="min-w-0 bg-tint px-2 py-1.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="break-all font-mono text-xs font-semibold leading-tight text-[var(--accent)]">{ev.topic}</div>
                    <div className="mt-0.5 truncate font-mono text-[10px] leading-tight text-text-muted">
                      {ev.id.slice(0, 12)} · {timeAgo(ev.created_at)}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <Badge tone={stateTone(ev.status)}>{ev.status}</Badge>
                    {replayable(ev.status) && canMutate && (
                      <SoftBtn onClick={() => onReplay(ev.id)} disabled={busy !== ""}>
                        <RotateCcw size={11} aria-hidden="true" /> {busy === `${ev.id}:replay` ? "Replaying…" : "Replay"}
                      </SoftBtn>
                    )}
                  </div>
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] leading-snug text-text-muted">
                  <span className="font-mono tabular-nums text-text-secondary">{ev.attempts}/{ev.max_attempts} attempts</span>
                  <span>{ev.processed_at ? `processed ${timeAgo(ev.processed_at)}` : "not processed"}</span>
                  {ev.error && <span className="min-w-0 basis-full break-words font-medium text-[var(--tone-error)]">{ev.error}</span>}
                </div>
                <details className="mt-1">
                  <summary className="cursor-pointer text-[11px] font-semibold text-[var(--accent)]">payload</summary>
                  <div className="mt-1">
                    <JsonBlock value={ev.payload} max={1200} />
                  </div>
                </details>
              </div>
            ))}
          </div>

          {/* Desktop: unchanged table */}
          <div className="hidden md:block">
            <TableScroll label="Domain events">
              <Table className="min-w-[980px]">
                <THead>
                  <tr>
                    <Th>Created</Th>
                    <Th>Topic</Th>
                    <Th>Status</Th>
                    <Th>Attempts</Th>
                    <Th>Processed</Th>
                    <Th>Error</Th>
                    <Th>Payload</Th>
                    <Th>Actions</Th>
                  </tr>
                </THead>
                <TBody>
                  {events.map(ev => (
                    <Tr key={ev.id}>
                      <Td className="whitespace-nowrap text-text-muted">{fmtDate(ev.created_at)}</Td>
                      <Td className="break-words font-mono text-[var(--accent)]">{ev.topic}</Td>
                      <Td><Badge tone={stateTone(ev.status)}>{ev.status}</Badge></Td>
                      <Td className="whitespace-nowrap tabular-nums">{ev.attempts} / {ev.max_attempts}</Td>
                      <Td className="whitespace-nowrap text-text-muted">
                        {ev.processed_at ? fmtDate(ev.processed_at) : "-"}
                      </Td>
                      <Td className={`max-w-[220px] break-words ${ev.error ? "text-[var(--tone-error)]" : "text-text-muted"}`}>
                        {ev.error || "-"}
                      </Td>
                      <Td>
                        <details>
                          <summary className="cursor-pointer text-sm sm:text-base text-[var(--accent)]">payload</summary>
                          <div className="mt-1.5 min-w-[240px] max-w-[420px]">
                            <JsonBlock value={ev.payload} max={1200} />
                          </div>
                        </details>
                      </Td>
                      <Td>
                        {replayable(ev.status) && canMutate && (
                          <Btn onClick={() => onReplay(ev.id)} disabled={busy !== ""}>
                            <RotateCcw size={12} aria-hidden="true" />{" "}
                            {busy === `${ev.id}:replay` ? "Replaying…" : "Replay"}
                          </Btn>
                        )}
                      </Td>
                    </Tr>
                  ))}
                </TBody>
              </Table>
            </TableScroll>
          </div>
        </>
      )}
    </Panel>
  );
}
