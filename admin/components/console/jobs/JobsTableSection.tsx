"use client";

import { RotateCcw } from "lucide-react";
import type { Job } from "@/lib/api";
import { fmtDate, JsonBlock } from "@/components/ui";
import { Select, TonePill } from "@/components/control-plane/shared";
import { RefreshButton, SoftBtn } from "@/components/console/kit/controls";
import { Table, TableScroll, TBody, Td, Th, THead, Tr } from "@/components/console/kit/table";
import { timeAgo } from "@/components/console/command-centre/format";
import { jobDuration, stateTone } from "./job-utils";

const NOTE_CLS =
  "mt-2 bg-[var(--tint-neutral)] px-2 py-1.5 text-[11px] font-medium leading-snug text-text-muted sm:mt-2.5 sm:px-3 sm:py-2.5 sm:text-base";

export function JobsTableSection({
  jobs,
  loading,
  refreshing,
  canMutate,
  busy,
  jobFilter,
  onJobFilter,
  onRefresh,
  onRetry,
}: {
  jobs: Job[];
  loading: boolean;
  refreshing: boolean;
  canMutate: boolean;
  busy: string;
  jobFilter: string;
  onJobFilter: (value: string) => void;
  onRefresh: () => void;
  onRetry: (id: string) => void;
}) {
  return (
    <section className="mt-3 sm:mt-4">
      <div className="flex flex-wrap items-start justify-between gap-2 sm:gap-3">
        <div className="flex min-w-0 flex-wrap items-center gap-1.5 sm:gap-2">
          <h2 className="m-0 text-[15px] font-semibold leading-tight text-[var(--tone-blue-bright)] sm:text-2xl">
            Background Jobs
          </h2>
          <span className="bg-[var(--tint-neutral-strong)] px-1.5 py-0.5 font-mono text-[10px] font-medium leading-normal text-text-muted sm:px-2 sm:text-base">
            {jobs.length} shown
          </span>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-1.5 sm:gap-2">
          <div className="w-[140px] max-w-full sm:w-[170px]">
            <Select
              value={jobFilter}
              onChange={e => onJobFilter(e.target.value)}
              aria-label="Filter jobs by status"
            >
              <option value="">All statuses</option>
              <option value="queued">queued</option>
              <option value="running">running</option>
              <option value="succeeded">succeeded</option>
              <option value="failed">failed</option>
              <option value="dead">dead</option>
            </Select>
          </div>
          <RefreshButton onClick={onRefresh} busy={refreshing} />
        </div>
      </div>

      {loading ? (
        <div className={NOTE_CLS}>Loading jobs…</div>
      ) : jobs.length === 0 ? (
        <div className={NOTE_CLS}>
          No jobs recorded yet. Create a provider connection to trigger a provider probe.
        </div>
      ) : (
        <>
          {/* Mobile: compact job rows */}
          <div className="mt-2 grid gap-1.5 md:hidden">
            {jobs.map(job => (
              <div key={job.id} className="min-w-0 bg-tint px-2 py-1.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="break-all font-mono text-xs font-semibold leading-tight text-[var(--tone-teal)]">{job.kind}</div>
                    <div className="mt-0.5 truncate font-mono text-[10px] leading-tight text-text-muted">
                      {job.id.slice(0, 12)} · {timeAgo(job.created_at)}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <TonePill tone={stateTone(job.status)} dot>{job.status}</TonePill>
                    {(job.status === "failed" || job.status === "dead") && canMutate && (
                      <SoftBtn tone="amber" onClick={() => onRetry(job.id)} disabled={busy !== ""}>
                        <RotateCcw size={11} aria-hidden="true" /> {busy === `${job.id}:retry` ? "Retrying…" : "Retry"}
                      </SoftBtn>
                    )}
                  </div>
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] leading-snug text-text-muted">
                  <span className="font-mono tabular-nums text-text-secondary">{job.attempts}/{job.max_attempts} attempts</span>
                  <span className="font-mono tabular-nums text-text-secondary">{jobDuration(job)}</span>
                  {job.error && <span className="min-w-0 basis-full break-words font-medium text-[var(--tone-error)]">{job.error}</span>}
                </div>
                <details className="mt-1">
                  <summary className="cursor-pointer text-[11px] font-semibold text-[var(--tone-blue-bright)]">payload / result</summary>
                  <div className="mt-1 grid gap-1.5">
                    <div>
                      <div className="mb-0.5 text-[10px] font-medium text-text-muted">Payload</div>
                      <JsonBlock value={job.payload} max={1200} />
                    </div>
                    <div>
                      <div className="mb-0.5 text-[10px] font-medium text-text-muted">Result</div>
                      <JsonBlock value={job.result} max={1200} />
                    </div>
                  </div>
                </details>
              </div>
            ))}
          </div>

          {/* Desktop: unchanged table */}
          <div className="hidden md:block">
            <TableScroll className="mt-3" label="Background jobs">
              <Table className="min-w-[1060px]">
                <THead>
                  <tr>
                    <Th>Created</Th>
                    <Th>Kind</Th>
                    <Th>Status</Th>
                    <Th>Attempts</Th>
                    <Th>Duration</Th>
                    <Th>Error</Th>
                    <Th>Detail</Th>
                    <Th>Actions</Th>
                  </tr>
                </THead>
                <TBody>
                  {jobs.map(job => (
                    <Tr key={job.id}>
                      <Td className="whitespace-nowrap font-medium text-text-muted">
                        {fmtDate(job.created_at)}
                      </Td>
                      <Td className="break-words font-mono font-semibold text-[var(--tone-teal)]">
                        {job.kind}
                      </Td>
                      <Td>
                        <TonePill tone={stateTone(job.status)} dot>{job.status}</TonePill>
                      </Td>
                      <Td className="whitespace-nowrap font-mono font-medium tabular-nums">
                        {job.attempts} / {job.max_attempts}
                      </Td>
                      <Td className="whitespace-nowrap font-mono font-medium tabular-nums text-text-secondary">
                        {jobDuration(job)}
                      </Td>
                      <Td className={`break-words font-medium ${job.error ? "text-[var(--tone-error)]" : "text-text-muted"}`}>
                        {job.error || "None"}
                      </Td>
                      <Td>
                        <details>
                          <summary className="cursor-pointer whitespace-nowrap font-semibold text-[var(--tone-blue-bright)]">
                            payload / result
                          </summary>
                          <div className="mt-1.5 grid min-w-[260px] max-w-[420px] gap-1.5">
                            <div>
                              <div className="mb-1 text-sm sm:text-base font-medium text-text-muted">Payload</div>
                              <JsonBlock value={job.payload} max={1200} />
                            </div>
                            <div>
                              <div className="mb-1 text-sm sm:text-base font-medium text-text-muted">Result</div>
                              <JsonBlock value={job.result} max={1200} />
                            </div>
                          </div>
                        </details>
                      </Td>
                      <Td>
                        {(job.status === "failed" || job.status === "dead") && canMutate ? (
                          <SoftBtn
                            tone="amber"
                            onClick={() => onRetry(job.id)}
                            disabled={busy !== ""}
                          >
                            <RotateCcw size={12} aria-hidden="true" /> {busy === `${job.id}:retry` ? "Retrying…" : "Retry"}
                          </SoftBtn>
                        ) : (
                          <span className="font-medium text-text-muted">None</span>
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
    </section>
  );
}
