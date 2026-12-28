"use client";

import type { ControlPlaneStage, OperationsStageStat } from "@/lib/api";
import { Empty, Panel, Status, fmtDuration } from "@/components/ui";
import { Badge } from "@/components/control-plane/shared";
import { DataTable, TableRow, Td, Th } from "@/components/console/Table";

export function StageTopologyPanel({
  stages,
  workflowStages,
  selectedAgentName,
}: {
  stages: OperationsStageStat[];
  workflowStages: ControlPlaneStage[];
  selectedAgentName?: string;
}) {
  return (
    <Panel
      title="Recorded stage topology"
      subtitle={
        selectedAgentName
          ? `Stage-level summary of recorded spans for ${selectedAgentName}. Outer nodes are recorded stages, not a live call graph.`
          : "Stage-level summary of recorded spans. Outer nodes are recorded stages, not a live call graph."
      }
    >
      {stages.length === 0 ? (
        <Empty>No stage telemetry recorded in this window.</Empty>
      ) : (
        <>
          <div className="hidden sm:block">
            <StageTopology stages={stages} workflowStages={workflowStages} />
          </div>
          <div className="mt-2.5 hidden flex-wrap justify-center gap-2 text-sm text-text-muted sm:flex sm:text-base">
            <span className="inline-flex items-center gap-[5px]">
              <span className="inline-block h-[9px] w-[9px] border-[1.5px] border-accent" /> recorded
              stage, no failures
            </span>
            <span className="inline-flex items-center gap-[5px]">
              <span className="inline-block h-[9px] w-[9px] border-[1.5px] border-[var(--tone-red-strong)]" />{" "}
              at least one failed span
            </span>
            <span>Dashed line = layout connector, not a recorded call path</span>
          </div>
          <div className="grid gap-1.5 md:hidden">
            {stages.map(st => {
              const mapped = workflowStages.find(w => w.span_match.includes(st.stage));
              return (
                <div key={st.stage} className="border border-border bg-tint-strong px-2 py-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="min-w-0 truncate font-mono text-[11px] font-semibold leading-snug text-text-primary">
                      {st.stage}
                    </span>
                    <span className="shrink-0 font-mono text-[10px] leading-snug text-text-primary">
                      avg {fmtDuration(st.avg_duration_ms)}
                    </span>
                  </div>
                  <div className="mt-0.5 truncate text-[11px] leading-snug text-text-secondary">
                    {mapped ? `${mapped.label} · ${mapped.name}` : "Unmapped recorded stage"}
                  </div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[10px] leading-snug text-text-muted">
                    <span>
                      {st.spans} span{st.spans === 1 ? "" : "s"}
                    </span>
                    {st.failed > 0 ? (
                      <span className="font-semibold text-[var(--tone-red-strong)]">{st.failed} failed</span>
                    ) : (
                      <span>0 failed</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-2 hidden md:block">
            <DataTable
              head={
                <>
                  <Th>Recorded span stage</Th>
                  <Th>Workflow stage</Th>
                  <Th>Spans</Th>
                  <Th>Failed</Th>
                  <Th>Avg duration</Th>
                </>
              }
            >
              {stages.map(st => {
                const mapped = workflowStages.find(w => w.span_match.includes(st.stage));
                return (
                  <TableRow key={st.stage}>
                    <Td>
                      <Badge tone="var(--tone-slate)">{st.stage}</Badge>
                    </Td>
                    <Td>{mapped ? `${mapped.label} · ${mapped.name}` : "—"}</Td>
                    <Td>{st.spans}</Td>
                    <Td>
                      {st.failed > 0 ? (
                        <span className="font-semibold text-[var(--tone-red-strong)]">{st.failed}</span>
                      ) : (
                        <Status value="succeeded" />
                      )}
                    </Td>
                    <Td>{fmtDuration(st.avg_duration_ms)}</Td>
                  </TableRow>
                );
              })}
            </DataTable>
          </div>
        </>
      )}
    </Panel>
  );
}

function StageTopology({
  stages,
  workflowStages,
}: {
  stages: OperationsStageStat[];
  workflowStages: ControlPlaneStage[];
}) {
  const width = 520;
  const height = 300;
  const cx = width / 2;
  const cy = height / 2;
  const radius = 98;
  const nodes = stages.slice(0, 12);
  return (
    <div className="overflow-x-auto">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="mx-auto block h-auto w-full min-w-[320px] max-w-[520px]"
        role="img"
        aria-label="Stage topology"
      >
        {nodes.map((stage, i) => {
          const angle = (i / Math.max(1, nodes.length)) * Math.PI * 2 - Math.PI / 2;
          const x = cx + radius * Math.cos(angle);
          const y = cy + radius * Math.sin(angle);
          const workflow = workflowStages.find(w => w.span_match.includes(stage.stage));
          return (
            <g key={stage.stage}>
              <line x1={cx} y1={cy} x2={x} y2={y} stroke="var(--border)" strokeDasharray="4 4" />
              <circle
                cx={x}
                cy={y}
                r={20}
                fill={stage.failed ? "#451a03" : "var(--bg-secondary)"}
                stroke={stage.failed ? "var(--tone-red-strong)" : "var(--accent)"}
                strokeWidth={1.4}
              >
                <title>
                  {`${stage.stage}${workflow ? ` → ${workflow.label}` : ""} · ${stage.spans} span${
                    stage.spans === 1 ? "" : "s"
                  } · ${stage.failed} failed · avg ${Math.round(stage.avg_duration_ms)}ms`}
                </title>
              </circle>
              <text
                x={x}
                y={y + 2.5}
                textAnchor="middle"
                fontSize={6.5}
                fill="var(--text-primary)"
              >
                {stage.stage.slice(0, 12)}
              </text>
              <text x={x} y={y + 31} textAnchor="middle" fontSize={7} fill="var(--text-muted)">
                {stage.spans} span{stage.spans === 1 ? "" : "s"}
              </text>
            </g>
          );
        })}
        <circle
          cx={cx}
          cy={cy}
          r={32}
          fill="var(--accent)"
          fillOpacity={0.15}
          stroke="var(--accent)"
        />
        <text x={cx} y={cy - 3} textAnchor="middle" fontSize={7.5} fill="var(--text-primary)">
          Agent
        </text>
        <text x={cx} y={cy + 7} textAnchor="middle" fontSize={7.5} fill="var(--text-primary)">
          runtime
        </text>
      </svg>
    </div>
  );
}
