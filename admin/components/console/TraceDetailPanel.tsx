"use client";

import type {
  AgentTraceDetail,
  AgentTraceSpan,
  ControlPlaneAgentView,
  ControlPlaneStage,
} from "@/lib/api";
import { Empty, JsonBlock, Panel, Status, fmtCost, fmtDate, fmtDuration } from "@/components/ui";
import { Badge, Toolbar } from "@/components/control-plane/shared";
import { JsonMini, StageDetail, TraceStageStrip } from "@/components/trace-view";
import { DataTable, TableRow, Td, Th } from "@/components/console/Table";

const SECTION_TITLE =
  "mb-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-text-secondary sm:text-base sm:tracking-widest";
const STACK_LABEL =
  "mb-1 font-mono text-[9px] uppercase tracking-wider text-text-muted sm:text-base sm:tracking-widest";

export function TraceDetailPanel({
  selectedTraceID,
  detail,
  spans,
  detailLoading,
  stages,
  stageByKey,
  agentByID,
  selectedStage,
  onSelectStage,
}: {
  selectedTraceID: string;
  detail: AgentTraceDetail | null;
  spans: AgentTraceSpan[];
  detailLoading: boolean;
  stages: ControlPlaneStage[];
  stageByKey: Map<string, ControlPlaneStage>;
  agentByID: Map<string, ControlPlaneAgentView>;
  selectedStage: string;
  onSelectStage: (key: string) => void;
}) {
  return (
    <Panel
      title={`Trace detail · ${selectedTraceID.slice(0, 8)}…`}
      subtitle={
        detail
          ? `${detail.kind} · ${detail.agent_name || "Unknown agent"}${
              detail.team_name ? ` · team ${detail.team_name}` : ""
            } · prompt template ${detail.prompt_version || "—"}`
          : "Loading trace detail…"
      }
      right={
        detail ? (
          <Toolbar>
            <Status value={detail.status} />
            <Badge wrap tone="var(--tone-blue-bright)">{detail.model || "unknown model"}</Badge>
            <Badge wrap>
              {fmtDuration(detail.duration_ms)} · {detail.total_tokens} tok ·{" "}
              {fmtCost(detail.total_cost_usd)}
            </Badge>
            {detailLoading && <span className="text-xs text-text-muted sm:text-base">refreshing…</span>}
          </Toolbar>
        ) : undefined
      }
    >
      {!detail ? (
        <Empty>{detailLoading ? "Loading trace detail…" : "Trace not found."}</Empty>
      ) : (
        <div className="grid gap-2">
          {detail.error && <div className="text-xs leading-snug text-[var(--tone-error)] sm:text-base sm:leading-relaxed">{detail.error}</div>}
          <div className="flex flex-wrap gap-x-2 gap-y-0.5 text-[11px] leading-snug text-text-muted sm:gap-2 sm:text-base sm:leading-relaxed">
            <span>started {fmtDate(detail.started_at)}</span>
            {detail.finished_at && <span>finished {fmtDate(detail.finished_at)}</span>}
            {detail.agent_id && (
              <span>
                agent key: {agentByID.get(detail.agent_id)?.key || detail.agent_id.slice(0, 8)}
              </span>
            )}
          </div>

          <div>
            <div className={SECTION_TITLE}>Workflow path · recorded spans only</div>
            <TraceStageStrip
              stages={stages}
              spans={spans}
              selectedStage={selectedStage}
              onSelectStage={onSelectStage}
            />
          </div>
          <StageDetail stage={stageByKey.get(selectedStage)} spans={spans} />

          <div>
            <div className={SECTION_TITLE}>Spans ({spans.length})</div>
            {spans.length === 0 ? (
              <Empty>No spans recorded for this trace.</Empty>
            ) : (
              <>
                <div className="grid gap-1.5 md:hidden">
                  {spans.map((span, i) => (
                    <div key={span.id} className="border border-border bg-[var(--tint-neutral)] px-2 py-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex min-w-0 items-baseline gap-1.5">
                          <span className="shrink-0 font-mono text-[10px] leading-snug text-text-muted">
                            {i + 1}
                          </span>
                          <div className="min-w-0">
                            <div className="break-words text-xs font-semibold leading-snug text-text-primary">
                              {span.name}
                              {span.tool_name ? ` · ${span.tool_name}` : ""}
                            </div>
                            <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 font-mono text-[10px] leading-snug text-text-muted">
                              <span className="bg-[var(--tint-neutral-strong)] px-1 text-text-secondary">
                                {span.stage}
                              </span>
                              <span>{fmtDuration(span.duration_ms)}</span>
                              {span.model && <span className="break-all">{span.model}</span>}
                              {span.tokens_in + span.tokens_out > 0 && (
                                <span>{span.tokens_in + span.tokens_out} tok</span>
                              )}
                              {Number(span.cost_usd) > 0 && <span>{fmtCost(span.cost_usd)}</span>}
                            </div>
                          </div>
                        </div>
                        <Status value={span.status} />
                      </div>
                      {span.error && (
                        <div className="mt-1 text-[11px] leading-snug text-[var(--tone-error)]">{span.error}</div>
                      )}
                      <details className="mt-1">
                        <summary className="cursor-pointer text-[11px] leading-snug text-accent">
                          input / output
                        </summary>
                        <div className="mt-1 grid grid-cols-1 gap-1.5">
                          <div>
                            <div className="mb-0.5 text-[10px] leading-snug text-text-muted">Input</div>
                            <JsonMini value={span.input} />
                          </div>
                          <div>
                            <div className="mb-0.5 text-[10px] leading-snug text-text-muted">Output</div>
                            <JsonMini value={span.output} />
                          </div>
                        </div>
                      </details>
                    </div>
                  ))}
                </div>
                <div className="hidden md:block">
                  <DataTable
                    head={
                      <>
                        <Th>#</Th>
                        <Th>Stage</Th>
                        <Th>Name</Th>
                        <Th>Status</Th>
                        <Th>Duration</Th>
                        <Th>Model / tool</Th>
                        <Th>Tokens</Th>
                        <Th>Est. cost</Th>
                        <Th>Detail</Th>
                      </>
                    }
                  >
                    {spans.map((span, i) => (
                      <TableRow key={span.id}>
                        <Td>{i + 1}</Td>
                        <Td>
                          <Badge tone="var(--tone-slate)">{span.stage}</Badge>
                        </Td>
                        <Td>
                          <strong>{span.name}</strong>
                          {span.tool_name ? ` · ${span.tool_name}` : ""}
                        </Td>
                        <Td>
                          <Status value={span.status} />
                        </Td>
                        <Td>{fmtDuration(span.duration_ms)}</Td>
                        <Td className="font-mono text-sm sm:text-base">{span.model || "—"}</Td>
                        <Td>{span.tokens_in + span.tokens_out || "—"}</Td>
                        <Td>{span.cost_usd ? fmtCost(span.cost_usd) : "—"}</Td>
                        <Td>
                          {span.error && (
                            <div className="mb-1 text-sm sm:text-base text-[var(--tone-error)]">{span.error}</div>
                          )}
                          <details>
                            <summary className="cursor-pointer text-sm sm:text-base text-accent">
                              input / output
                            </summary>
                            <div className="mt-1.5 grid min-w-[280px] grid-cols-1 gap-1.5 sm:grid-cols-2">
                              <div>
                                <div className="mb-0.5 text-sm sm:text-base text-text-muted">Input</div>
                                <JsonMini value={span.input} />
                              </div>
                              <div>
                                <div className="mb-0.5 text-sm sm:text-base text-text-muted">Output</div>
                                <JsonMini value={span.output} />
                              </div>
                            </div>
                          </details>
                        </Td>
                      </TableRow>
                    ))}
                  </DataTable>
                </div>
              </>
            )}
          </div>

          <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
            <div>
              <div className={STACK_LABEL}>Trace input</div>
              <JsonBlock value={detail.input} max={4000} />
            </div>
            <div>
              <div className={STACK_LABEL}>Trace output</div>
              <JsonBlock value={detail.output} max={4000} />
            </div>
          </div>
        </div>
      )}
    </Panel>
  );
}
