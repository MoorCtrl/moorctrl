"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  adminAPI, PlaybookRun, PlaybookSetupStatus, PlaybookStep, PlaybookTemplate,
} from "@/lib/api";
import { useConsole } from "@/contexts/ConsoleContext";
import { PageHeader } from "@/components/PageHeader";
import { Empty, Panel, extractErr, fmtDate } from "@/components/ui";
import { Badge, Toolbar } from "@/components/control-plane/shared";
import { RefreshButton } from "@/components/console/kit/controls";
import { Table, TableScroll, TBody, Td, Th, THead, Tr } from "@/components/console/kit/table";
import { ExternalLink, Zap } from "lucide-react";

function formatWait(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  if (seconds < 3600) return `${Math.round(seconds / 60)}m`;
  if (seconds < 86400) return `${Math.round(seconds / 3600)}h`;
  return `${Math.round(seconds / 86400)}d`;
}

function stepChip(step: PlaybookStep, agentNames: Map<string, string>): string {
  switch (step.type) {
    case "agent": return `Agent · ${agentNames.get(step.agent_id || "") || "unknown agent"}`;
    case "send_message": {
      const preview = (step.body || "").replace(/\s+/g, " ").slice(0, 46) + ((step.body || "").length > 46 ? "…" : "");
      return `Message · ${preview}${step.approval_required === false ? " (auto-send)" : " (approval)"}`;
    }
    case "wait": return `Wait · ${formatWait(step.seconds || 0)}`;
    default: return step.type;
  }
}

function runTone(status: string): string {
  switch (status) {
    case "succeeded": return "#4ade80";
    case "waiting": case "queued": return "#fbbf24";
    case "running": return "#60a5fa";
    case "failed": case "cancelled": return "#f87171";
    default: return "#94a3b8";
  }
}

function verticalTone(vertical: string): string {
  switch (vertical) {
    case "airbnb": return "#f472b6";
    case "shopify": return "#4ade80";
    default: return "#94a3b8";
  }
}

function verticalBorderClass(vertical: string): string {
  switch (vertical) {
    case "airbnb": return "border-l-[#f472b6]";
    case "shopify": return "border-l-[#4ade80]";
    default: return "border-l-[var(--tone-slate)]";
  }
}

const CARD_CLS = "min-w-0 border border-l-2 border-border bg-[var(--tint-neutral)] px-2 py-1.5 sm:px-3 sm:py-2.5";
const LINK_CLS = "font-medium text-accent no-underline hover:underline";

const TEMPLATE_PRODUCT_LINKS: Record<string, { href: string; label: string }> = {
  airbnb: { href: "https://stayassistant.rezn8.ai/", label: "Open StayAssistant" },
  shopify: { href: "https://ordrift.rezn8.ai/", label: "Open Ordrift" },
};

export function PlaybooksPage() {
  const { overview } = useConsole();

  const [templates, setTemplates] = useState<PlaybookTemplate[]>([]);
  const [setup, setSetup] = useState<PlaybookSetupStatus | null>(null);
  const [runs, setRuns] = useState<PlaybookRun[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const agentNames = useMemo(() => {
    const m = new Map<string, string>();
    for (const a of overview.agents) m.set(a.id, a.name);
    return m;
  }, [overview.agents]);

  const load = useCallback(async (spin = false) => {
    if (spin) setRefreshing(true);
    try {
      const [tplRes, runRes] = await Promise.all([
        adminAPI.listPlaybookTemplates(),
        adminAPI.listPlaybookRuns("", 40),
      ]);
      setTemplates(tplRes.data.templates || []);
      setSetup(tplRes.data.setup);
      setRuns(runRes.data.runs || []);
      setError("");
    } catch (e: unknown) {
      setError(extractErr(e));
    } finally {
      setRefreshing(false);
    }
  }, []);

  const loadRuns = useCallback(async () => {
    try {
      const r = await adminAPI.listPlaybookRuns("", 40);
      setRuns(r.data.runs || []);
    } catch { /* keep last known */ }
  }, []);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => {
    const id = setInterval(() => void loadRuns(), 5000);
    return () => clearInterval(id);
  }, [loadRuns]);

  return (
    <div>
      <PageHeader
        icon={<Zap size={19} />}
        title="Playbooks"
        subtitle="Prebuilt playbooks and recent runs."
        badge={<Badge tone="var(--tone-blue-bright)">{templates.length} starter template{templates.length === 1 ? "" : "s"}</Badge>}
        onRefresh={() => load(true)}
        refreshing={refreshing}
      />
      {error && <div className="mb-2 text-xs leading-normal text-[var(--tone-error)] sm:text-base">{error}</div>}

      {templates.length > 0 && (
        <Panel
          title="Starter templates"
          subtitle="Prebuilt playbooks for common use cases. Open StayAssistant or Ordrift to install and run them."
        >
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {templates.map(tpl => {
              const product = TEMPLATE_PRODUCT_LINKS[tpl.vertical];
              return (
                <div key={tpl.key} className={`${CARD_CLS} ${verticalBorderClass(tpl.vertical)}`}>
                  <div className="mb-1 flex flex-wrap items-center gap-1.5 sm:gap-2">
                    <strong className="text-sm font-semibold leading-snug text-text-primary sm:text-base">{tpl.name}</strong>
                    <Badge tone={verticalTone(tpl.vertical)}>{tpl.vertical || "general"}</Badge>
                  </div>
                  <p className="m-0 mb-1.5 text-xs leading-snug text-text-muted sm:text-base sm:leading-relaxed">{tpl.description}</p>
                  <div className="text-xs leading-snug text-text-muted sm:text-base sm:leading-relaxed">
                    <div><strong className="text-text-secondary">Trigger</strong> · {tpl.trigger_type === "inbound_message" ? "Inbound SMS / iMessage" : tpl.trigger_type === "contact_added" ? "Contact added" : "Manual run"}</div>
                    {tpl.agents.length > 0 && <div><strong className="text-text-secondary">Agents</strong> · {tpl.agents.join(", ")}</div>}
                    <div><strong className="text-text-secondary">Steps</strong> · {tpl.steps.map((s, i) => `${i + 1}. ${s}`).join(" → ")}</div>
                  </div>
                  {product && (
                    <div className="mt-2">
                      <a
                        href={product.href}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex w-full items-center justify-center gap-1.5 bg-[var(--btn-primary-bg)] px-3 py-2.5 text-xs font-semibold leading-normal text-white no-underline transition-[background-color,transform] duration-150 hover:-translate-y-px hover:bg-[var(--btn-primary-hover)] sm:gap-2 sm:px-4 sm:py-3 sm:text-sm"
                      >
                        {product.label} <ExternalLink size={11} className="shrink-0" aria-hidden="true" />
                      </a>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Panel>
      )}

      <Panel
        title="Recent runs"
        subtitle="Run history and approval waits."
        right={
          <Toolbar>
            <Link href="/approvals" className="inline-flex items-center gap-1 text-[11px] font-medium text-accent no-underline hover:underline sm:text-base">
              Approvals →
            </Link>
            <RefreshButton onClick={() => void loadRuns()} label="Refresh" />
          </Toolbar>
        }
      >
        {runs.length === 0 ? (
          <Empty>No playbook runs yet.</Empty>
        ) : (
          <TableScroll label="Recent playbook runs">
            <Table className="min-w-[920px]">
              <THead>
                <tr>
                  <Th>Started</Th><Th>Playbook</Th><Th>Trigger</Th><Th>Contact</Th>
                  <Th>Status</Th><Th>Step</Th><Th>Next check / finished</Th><Th>Detail</Th>
                </tr>
              </THead>
              <TBody>
                {runs.map(run => (
                  <Tr key={run.id}>
                    <Td className="whitespace-nowrap text-text-muted">{fmtDate(run.created_at)}</Td>
                    <Td><strong>{run.playbook_name || "—"}</strong></Td>
                    <Td><Badge tone={run.trigger_type === "inbound_message" ? "#a78bfa" : "#94a3b8"}>{run.trigger_type}</Badge></Td>
                    <Td>
                      {run.contact_name || run.contact_phone || "—"}
                      {run.conversation_id && <> · <Link href="/inbox" className={LINK_CLS}>inbox</Link></>}
                    </Td>
                    <Td><Badge tone={runTone(run.status)}>{run.status}</Badge></Td>
                    <Td className="font-mono">{Math.min(run.current_step, run.step_count)} / {run.step_count}</Td>
                    <Td className="whitespace-nowrap text-text-muted">
                      {run.status === "waiting" && run.next_run_at ? `next check ${fmtDate(run.next_run_at)}` : run.finished_at ? fmtDate(run.finished_at) : "—"}
                    </Td>
                    <Td className="max-w-[320px]">
                      {run.error ? <span className="text-[var(--tone-error)]">{run.error}</span> : (
                        <span className="text-[10px] leading-snug text-text-muted sm:text-base">
                          {run.step_count > 0 && run.steps[Math.min(run.current_step, run.step_count - 1)]
                            ? stepChip(run.steps[Math.min(run.current_step, run.step_count - 1)], agentNames)
                            : "—"}
                        </span>
                      )}
                    </Td>
                  </Tr>
                ))}
              </TBody>
            </Table>
          </TableScroll>
        )}
      </Panel>

      {setup && (
        <div className="text-[11px] leading-snug text-text-muted sm:text-base sm:leading-normal">
          Workspace: {setup.providers} model provider{setup.providers === 1 ? "" : "s"} · {setup.channels} messaging channel{setup.channels === 1 ? "" : "s"} · {setup.contacts} contact{setup.contacts === 1 ? "" : "s"} · {setup.agents} agent{setup.agents === 1 ? "" : "s"} · {setup.playbooks} playbook{setup.playbooks === 1 ? "" : "s"}.{" "}
          <Link href="/onboarding" className={LINK_CLS}>Open Get started →</Link>
        </div>
      )}
    </div>
  );
}
