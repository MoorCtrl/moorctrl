"use client";

import Link from "next/link";
import { useConsole } from "@/contexts/ConsoleContext";
import { PageHeader } from "@/components/PageHeader";
import { Panel } from "@/components/ui";
import { Badge, riskTone } from "@/components/control-plane/shared";
import { DataTable, TableRow, Td, Th } from "@/components/console/Table";
import { BookOpen } from "lucide-react";

const LINK = "soft-link inline-flex items-center gap-[3px] text-xs font-medium text-accent no-underline hover:underline sm:text-base";
const GRID_TEXT = "grid gap-1.5 text-xs leading-relaxed text-text-secondary [&_code]:text-[11px] sm:gap-2 sm:text-base sm:[&_code]:text-base";
const STRONG = "text-text-primary";
const CARD = "border border-border bg-tint-strong px-2 py-1.5 sm:px-[7px]";
const CARD_TITLE_ROW = "mb-0.5 flex flex-wrap items-center gap-1 sm:mb-1 sm:gap-1.5";

export function GuidePage() {
  const { overview } = useConsole();
  const { catalog, runtime } = overview;

  return (
    <div>
      <PageHeader
        icon={<BookOpen size={19} />}
        title="Framework Guide"
        subtitle="How moorCtlr composes providers, agents, permissions, workflow sequences, the runtime, memory, traces and background queues. Everything here is implemented in the open-source server in this repository."
        badge={<Badge tone="var(--tone-blue-bright)">{overview.policy_version}</Badge>}
      />

      <div className="grid grid-cols-1 gap-x-1.5 gap-y-0 sm:gap-2 lg:grid-cols-2">
        <Panel title="1 · Two independent authorization layers" subtitle="Human console access and AI capability grants bound each other">
          <div className={GRID_TEXT}>
            <div><strong className={STRONG}>Console tabs</strong> gate what a person can do: <code>agent:/operations</code>, <code>agent:/policies</code>, <code>agent:/runs</code>, <code>agent:/audit</code>. Super admins implicitly hold every tab. Tabs are re-resolved from the database on every request.</div>
            <div><strong className={STRONG}>AI permissions</strong> gate what an agent may do. They are explicit catalog-validated grants; a skill only runs when it is attached, active and every required permission is granted.</div>
            <div><strong className={STRONG}>Anti-escalation.</strong> A delegated operator cannot grant an AI permission that requires console tabs they do not hold. <code>execute_auto</code>, waiving human approval and operator management are super-admin only.</div>
            <div>Open <Link href="/policies" className={LINK}>Policies &amp; Permissions</Link> to add and manage operator accounts.</div>
          </div>
        </Panel>

        <Panel title="2 · Authorization decision pipeline" subtitle="Every authorization decision and runtime run returns explainable checks">
          <ol className="m-0 grid list-decimal gap-1 pl-4 text-xs leading-relaxed text-text-secondary [&_code]:text-[11px] sm:gap-[5px] sm:text-base sm:[&_code]:text-base">
            <li><strong>target</strong> — agent and/or team exist; unknown permissions denied.</li>
            <li><strong>team_membership</strong> — agent must belong to the team when both are supplied.</li>
            <li><strong>team_member</strong> — a team-only request picks the first active member that satisfies the request.</li>
            <li><strong>agent_status / team_status</strong> — only <code>active</code> targets pass; drafts, paused and archived fail closed.</li>
            <li><strong>permission</strong> — requested capability must be in the team-scoped effective set (ceiling = intersection).</li>
            <li><strong>skill / skill_stage</strong> — skill must be registered, active, attached, permitted and in the requested stage.</li>
            <li><strong>stage_coverage</strong> — at least one effective skill must cover the requested stage.</li>
            <li><strong>autonomy</strong> — <code>suggest</code> cannot draft; external execution requires <code>execute_with_approval</code> or <code>execute_auto</code>.</li>
            <li><strong>channel_guardrail</strong> — external actions require the channel in the combined allowlist; empty allows nothing.</li>
          </ol>
        </Panel>

        <Panel title="3 · Model providers & protocols" subtitle="One runtime, any provider connection">
          <div className={GRID_TEXT}>
            <div><strong className={STRONG}>OpenAI-compatible</strong> (<code>/chat/completions</code> + function calling): OpenAI, OpenRouter, Groq, Together, Mistral, DeepSeek, xAI, Google Gemini&apos;s OpenAI-compatible layer, vLLM, Ollama, LM Studio, llama.cpp, LiteLLM.</div>
            <div><strong className={STRONG}>Anthropic Messages API</strong> (<code>/v1/messages</code>): messages are translated to alternating user/assistant content blocks with <code>tool_use</code> / <code>tool_result</code> translation and <code>input_schema</code> tools.</div>
            <div><strong className={STRONG}>Resolution.</strong> Provider: request <code>connection_id</code> → default stored connection → environment fallback. Model: request <code>model</code> → agent override → connection default model → environment default model.</div>
            <div><strong className={STRONG}>Secrets.</strong> API keys are encrypted at rest with AES-256-GCM (<code>MOORCTL_SECRET_KEY</code>), write-only, and never written to traces, events or audit snapshots. Manage them in <Link href="/providers" className={LINK}>Model Providers</Link>.</div>
          </div>
        </Panel>

        <Panel title="4 · Agent &amp; team lifecycle" subtitle="Fail-closed statuses and guardrails">
          <div className={GRID_TEXT}>
            <div><code>draft → active ⇄ paused → archived</code>. New agents and teams start as drafts with no permissions, <code>suggest</code> autonomy and default guardrails (human approval required, no outbound channels, 10 actions/day).</div>
            <div><strong className={STRONG}>Team ceilings</strong> only restrict: effective permissions are <code>union(member permissions) ∩ ceiling</code>; each member&apos;s skills are re-evaluated under the ceiling.</div>
            <div><strong className={STRONG}>Guardrails combine stricter</strong>: approval required if either requires it, channels intersected, lower daily cap.</div>
            <div><strong className={STRONG}>Activation re-validates everything</strong>; disabling or tightening a skill attached to an active agent is rejected.</div>
            <div>Manage agents in <Link href="/operations?tab=agents" className={LINK}>AI Agents</Link> and teams in <Link href="/operations?tab=teams" className={LINK}>AI Teams</Link>.</div>
          </div>
        </Panel>

        <Panel title="5 · Signals → Sequences → Execution" subtitle="How work is triggered, composed and observed">
          <div className={GRID_TEXT}>
            <div><strong className={STRONG}>Signals (events).</strong> Runtime and control-plane actions emit durable signals: <code>agent.run.completed</code>, <code>agent.run.failed</code>, <code>provider.created</code>, <code>provider.updated</code>, <code>provider.deleted</code>. See <Link href="/jobs" className={LINK}>Jobs &amp; Events</Link>.</div>
            <div><strong className={STRONG}>Jobs.</strong> The embedded worker turns signals into work — for example a failed run or a changed provider schedules a <code>provider.probe</code> job with bounded retries (failed → dead) and health written back to the connection.</div>
            <div><strong className={STRONG}>Sequences (workflows).</strong> Compose the canonical 11-stage pipeline from stage, AI agent, AI team and approval-gate blocks. Every save creates a version; publishing requires every block to resolve to active, satisfied agents or teams. See <Link href="/operations?tab=workflows" className={LINK}>Workflows &amp; Sequences</Link>.</div>
            <div><strong className={STRONG}>Execution.</strong> Invoke agents from the <Link href="/run" className={LINK}>Run Console</Link>; inspect stages and spans in <Link href="/traces" className={LINK}>Execution Traces</Link>.</div>
          </div>
        </Panel>

        <Panel title="6 · Runtime loop &amp; tools" subtitle="What happens during one run">
          <div className={GRID_TEXT}>
            <div>Request validated → control plane re-authorized → provider connection resolved → tools filtered by effective permissions → context assembled (agent definition, effective skills, guardrails, available tools, relevant facts, last 12 session turns) → bounded model/tool loop → assistant turn stored → trace finished with tokens and estimated cost.</div>
            <div>A tool the agent is not permitted to use is never offered to the model; if the model asks anyway, the call is refused and recorded as a failed span.</div>
            <div>External capabilities (<code>message.send</code>, <code>content.publish</code>, <code>workflow.execute</code>) are governance definitions: moorCtlr stores and evaluates them in policy checks, but connect your own executor and approval gate to act on them.</div>
            <div>Tool access is summarized in <Link href="/tools" className={LINK}>Tool Registry</Link>.</div>
          </div>
        </Panel>
      </div>

      <Panel title="Canonical 11-stage workflow" subtitle="Stages, descriptions and the recorded span stages each one aggregates in traces" right={<Badge tone="var(--tone-blue-bright)">{catalog.stages.length} stages</Badge>}>
        <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-[repeat(auto-fit,minmax(240px,1fr))] sm:gap-2">
          {catalog.stages.map(stage => (
            <div key={stage.key} className={CARD}>
              <div className={CARD_TITLE_ROW}>
                <strong className="text-xs leading-snug sm:text-base">{stage.label}</strong>
                <span className="font-mono text-[9px] leading-snug text-text-muted sm:text-base">{stage.key}</span>
              </div>
              <div className="mb-1 text-[11px] leading-snug text-text-muted sm:mb-1.5 sm:text-base sm:leading-normal">{stage.description}</div>
              <div className="flex flex-wrap gap-1">
                {stage.span_match.map(s => <Badge key={s} tone="var(--tone-slate)">{s}</Badge>)}
              </div>
            </div>
          ))}
        </div>
      </Panel>

      <Panel title="AI permission catalog" subtitle="Capability grants, risk and the console tabs required to grant them" right={<Badge tone="var(--tone-blue-bright)">{catalog.ai_permissions.length} permissions</Badge>}>
        <div className="grid gap-1.5 md:hidden">
          {catalog.ai_permissions.map(perm => (
            <div key={perm.key} className="border border-border bg-tint-strong px-2 py-1.5">
              <div className="flex items-start justify-between gap-2">
                <strong className="min-w-0 text-xs font-semibold leading-snug text-text-primary">{perm.label}</strong>
                <span className="flex shrink-0 items-center gap-1">
                  <Badge tone={riskTone(perm.risk)}>{perm.risk}</Badge>
                  {perm.external && <Badge tone="#c084fc">external</Badge>}
                </span>
              </div>
              <div className="mt-0.5 break-all font-mono text-[10px] leading-snug text-accent">{perm.key}</div>
              <div className="mt-0.5 text-[11px] leading-snug text-text-muted">{perm.description}</div>
              <div className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[10px] leading-snug text-text-muted">
                <span className="font-mono uppercase tracking-wide text-text-secondary">{perm.group}</span>
                <span>·</span>
                <span>
                  {perm.requires.length === 0
                    ? "any control-plane operator"
                    : perm.requires.join(", ")}{" "}
                  or super admin
                </span>
              </div>
            </div>
          ))}
        </div>
        <div className="hidden md:block">
          <DataTable
            head={
              <>
                <Th>Capability</Th>
                <Th>Key</Th>
                <Th>Group</Th>
                <Th>Risk</Th>
                <Th>Side effect</Th>
                <Th>Console access required to grant</Th>
              </>
            }
          >
            {catalog.ai_permissions.map(perm => (
              <TableRow key={perm.key}>
                <Td>
                  <strong>{perm.label}</strong>
                  <div className="max-w-[300px] text-sm sm:text-base leading-normal text-text-muted">{perm.description}</div>
                </Td>
                <Td className="font-mono text-sm sm:text-base">{perm.key}</Td>
                <Td>{perm.group}</Td>
                <Td><Badge tone={riskTone(perm.risk)}>{perm.risk}</Badge></Td>
                <Td>{perm.external ? <Badge tone="#c084fc">external</Badge> : <span className="text-text-muted">none</span>}</Td>
                <Td>
                  {perm.requires.length === 0
                    ? <span className="text-text-muted">any control-plane operator</span>
                    : perm.requires.map(r => <Badge key={r} tone="var(--tone-slate)">{r}</Badge>)}
                  {" "}<span className="text-sm sm:text-base text-text-muted">or super admin</span>
                </Td>
              </TableRow>
            ))}
          </DataTable>
        </div>
      </Panel>

      <Panel title="Runtime tools & memory" subtitle="Built-in and connected tools and the permission each requires" right={<Badge tone="var(--tone-blue-bright)">{runtime.tools.length} tools</Badge>}>
        <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-[repeat(auto-fit,minmax(260px,1fr))] sm:gap-2">
          {runtime.tools.map(tool => (
            <div key={tool.name} className={CARD}>
              <div className={CARD_TITLE_ROW}>
                <strong className="font-mono text-[11px] leading-snug sm:text-base">{tool.name}</strong>
                {tool.required_permissions.length === 0
                  ? <Badge tone="var(--tone-green-strong)">no permission needed</Badge>
                  : tool.required_permissions.map(p => <Badge key={p} tone="var(--tone-blue-bright)">{p}</Badge>)}
              </div>
              <div className="text-[11px] leading-snug text-text-muted sm:text-base sm:leading-normal">{tool.description}</div>
            </div>
          ))}
        </div>
        <p className="mb-0 mt-2 text-xs leading-relaxed text-text-muted [&_code]:text-[11px] sm:mt-2.5 sm:text-base sm:[&_code]:text-base">
          Conversation turns are stored per agent + session and the last 12 are replayed as chat history. Durable facts are upserted by normalized key through <code>store_memory</code>, searched by <code>search_memory</code>, listed by <code>recall_memory</code>, and injected into the prompt when they match the request. Explore them in <Link href="/memory" className={LINK}>Memory Explorer</Link>.
        </p>
      </Panel>
    </div>
  );
}
