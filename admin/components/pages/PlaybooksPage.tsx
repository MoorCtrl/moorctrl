"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  adminAPI, Contact, Playbook, PlaybookRun, PlaybookSetupStatus, PlaybookStep, PlaybookTemplate,
} from "@/lib/api";
import { useConsole } from "@/contexts/ConsoleContext";
import { PageHeader } from "@/components/PageHeader";
import { Empty, Panel, extractErr, fmtDate } from "@/components/ui";
import { Badge, Btn, InlineNote, Select, Toolbar } from "@/components/control-plane/shared";
import { RefreshButton } from "@/components/console/kit/controls";
import { Table, TableScroll, TBody, Td, Th, THead, Tr } from "@/components/console/kit/table";
import { Bot, Clock, ExternalLink, MessageSquare, Play, Plus, Power, Trash2, Zap } from "lucide-react";

function triggerLabel(pb: Playbook): string {
  const kw = pb.trigger_config?.keyword;
  switch (pb.trigger_type) {
    case "inbound_message": return `Inbound message${kw ? ` · contains “${kw}”` : " · any message"}`;
    case "contact_added": return "Contact added";
    default: return "Manual run";
  }
}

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
    case "hotel": return "#fb923c";
    case "airbnb": return "#f472b6";
    case "shopify": return "#4ade80";
    default: return "#94a3b8";
  }
}

function verticalBorderClass(vertical: string): string {
  switch (vertical) {
    case "hotel": return "border-l-[#fb923c]";
    case "airbnb": return "border-l-[#f472b6]";
    case "shopify": return "border-l-[#4ade80]";
    default: return "border-l-[var(--tone-slate)]";
  }
}

const CARD_CLS = "min-w-0 border border-l-2 border-border bg-[var(--tint-neutral)] px-2 py-1.5 sm:px-2.5 sm:py-2";
const LINK_CLS = "font-medium text-accent no-underline hover:underline";

export function PlaybooksPage() {
  const { overview, notify, reload } = useConsole();
  const canMutate = overview.operator.can_mutate;

  const [templates, setTemplates] = useState<PlaybookTemplate[]>([]);
  const [setup, setSetup] = useState<PlaybookSetupStatus | null>(null);
  const [playbooks, setPlaybooks] = useState<Playbook[]>([]);
  const [runs, setRuns] = useState<PlaybookRun[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const [contactPick, setContactPick] = useState<Record<string, string>>({});

  const agentNames = useMemo(() => {
    const m = new Map<string, string>();
    for (const a of overview.agents) m.set(a.id, a.name);
    return m;
  }, [overview.agents]);

  const load = useCallback(async (spin = false) => {
    if (spin) setRefreshing(true);
    try {
      const [tplRes, pbRes, runRes, contactRes] = await Promise.all([
        adminAPI.listPlaybookTemplates(),
        adminAPI.listPlaybooks(),
        adminAPI.listPlaybookRuns("", 40),
        adminAPI.listContacts("", 500),
      ]);
      setTemplates(tplRes.data.templates || []);
      setSetup(tplRes.data.setup);
      setPlaybooks(pbRes.data.playbooks || []);
      setRuns(runRes.data.runs || []);
      setContacts((contactRes.data.contacts || []).filter(c => c.consent_status === "subscribed" && c.is_active));
      setError("");
    } catch (e: unknown) {
      setError(extractErr(e));
    } finally {
      setLoading(false);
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

  const install = async (keys: string[], label: string) => {
    setBusy(`install:${label}`); setError("");
    try {
      const r = await adminAPI.installPlaybookTemplates(keys);
      const n = (r.data.installed || []).length;
      notify(n > 0 ? `Installed ${n} starter playbook${n === 1 ? "" : "s"}.` : "Those templates are already installed.");
      await load();
      // Template installs create agents; refresh the control-plane overview so
      // agent names and counts update without a page reload.
      await reload();
    } catch (e: unknown) {
      setError(extractErr(e));
    } finally {
      setBusy("");
    }
  };

  const toggleStatus = async (pb: Playbook) => {
    setBusy(`${pb.id}:status`); setError("");
    try {
      const next = pb.status === "active" ? "paused" : "active";
      await adminAPI.updatePlaybook(pb.id, { status: next });
      notify(`${pb.name} is now ${next}.`);
      await load();
    } catch (e: unknown) {
      setError(extractErr(e));
    } finally {
      setBusy("");
    }
  };

  const runNow = async (pb: Playbook) => {
    const contactID = contactPick[pb.id] || "";
    if (!contactID) { setError("Choose a contact before running the playbook."); return; }
    setBusy(`${pb.id}:run`); setError("");
    try {
      await adminAPI.runPlaybook(pb.id, contactID);
      const c = contacts.find(x => x.id === contactID);
      notify(`Playbook “${pb.name}” queued for ${c?.name || c?.phone || "contact"}. Watch the run below; sends that need approval appear in Approvals.`);
      await load();
    } catch (e: unknown) {
      setError(extractErr(e));
    } finally {
      setBusy("");
    }
  };

  const remove = async (pb: Playbook) => {
    if (!window.confirm(`Delete playbook “${pb.name}”? Its run history is kept.`)) return;
    setBusy(`${pb.id}:delete`); setError("");
    try {
      await adminAPI.deletePlaybook(pb.id);
      notify(`Playbook “${pb.name}” deleted.`);
      await load();
    } catch (e: unknown) {
      setError(extractErr(e));
    } finally {
      setBusy("");
    }
  };

  const missingTemplates = templates.filter(t => !t.installed);
  const latestRunByPlaybook = useMemo(() => {
    const m = new Map<string, PlaybookRun>();
    for (const r of runs) if (r.playbook_id && !m.has(r.playbook_id)) m.set(r.playbook_id, r);
    return m;
  }, [runs]);
  const activeCount = playbooks.filter(p => p.status === "active").length;

  return (
    <div>
      <PageHeader
        icon={<Zap size={19} />}
        title="Playbooks"
        subtitle="Executable messaging sequences. Triggers start a run (an inbound SMS / iMessage, a new contact or a manual run), then steps run in order: ask an agent to draft a reply, send a templated message, or wait before the next step. Every message still passes consent, channel and approval guardrails."
        badge={<Badge tone="var(--tone-blue-bright)">{playbooks.length} playbook{playbooks.length === 1 ? "" : "s"} · {activeCount} active</Badge>}
        onRefresh={() => load(true)}
        refreshing={refreshing}
      />
      {error && <div className="mb-2 text-xs leading-normal text-[var(--tone-error)] sm:text-base">{error}</div>}
      {!canMutate && (
        <div className="mb-2 bg-[var(--tint-neutral)] px-2 py-1.5 text-xs leading-snug text-text-muted sm:px-2.5 sm:text-base">
          Read-only: installing, changing or running playbooks requires the Agent Operations console permission.
        </div>
      )}

      <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5 border border-border border-l-2 border-l-[var(--accent)] bg-tint px-2 py-1.5 sm:gap-2 sm:px-2.5 sm:py-2">
        <p className="m-0 text-xs leading-snug text-text-muted sm:text-base">
          <strong className="font-semibold text-text-primary">Built on moorctrl</strong>
          <span> · See it in production:</span>
        </p>
        <Toolbar>
          <a
            href="https://stayassistant.rezn8.ai/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 bg-bg-secondary px-2 py-1 text-[11px] font-semibold leading-normal text-text-primary no-underline transition-colors duration-150 hover:bg-bg-hover sm:gap-1.5 sm:px-2.5 sm:py-1.5 sm:text-sm"
          >
            StayAssistant <ExternalLink size={11} className="shrink-0" aria-hidden="true" />
          </a>
          <a
            href="https://ordrift.rezn8.ai/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 bg-bg-secondary px-2 py-1 text-[11px] font-semibold leading-normal text-text-primary no-underline transition-colors duration-150 hover:bg-bg-hover sm:gap-1.5 sm:px-2.5 sm:py-1.5 sm:text-sm"
          >
            Ordrift <ExternalLink size={11} className="shrink-0" aria-hidden="true" />
          </a>
        </Toolbar>
      </div>

      {missingTemplates.length > 0 && (
        <Panel
          title="Starter templates"
          subtitle="Install ready-made playbooks and their agents for hotels, Airbnb hosts and Shopify-style fulfilment. Templates are idempotent — installing again skips what already exists."
          right={canMutate ? (
            <Toolbar>
              <Btn variant="primary" onClick={() => void install([], "all")} disabled={busy !== ""}>
                <Plus size={12} /> {busy === "install:all" ? "Installing…" : "Install all templates"}
              </Btn>
            </Toolbar>
          ) : undefined}
        >
          <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 sm:gap-2 xl:grid-cols-3">
            {templates.map(tpl => (
              <div key={tpl.key} className={`${CARD_CLS} ${verticalBorderClass(tpl.vertical)}`}>
                <div className="mb-1 flex flex-wrap items-center gap-1.5 sm:gap-2">
                  <strong className="text-xs font-semibold leading-snug text-text-primary sm:text-base">{tpl.name}</strong>
                  <Badge tone={verticalTone(tpl.vertical)}>{tpl.vertical || "general"}</Badge>
                  {tpl.installed && <Badge tone="#4ade80">installed</Badge>}
                </div>
                <p className="m-0 mb-1.5 text-[11px] leading-snug text-text-muted sm:text-base sm:leading-relaxed">{tpl.description}</p>
                <div className="text-[11px] leading-snug text-text-muted sm:text-base sm:leading-relaxed">
                  <div><strong className="text-text-secondary">Trigger</strong> · {tpl.trigger_type === "inbound_message" ? "Inbound SMS / iMessage" : tpl.trigger_type === "contact_added" ? "Contact added" : "Manual run"}</div>
                  {tpl.agents.length > 0 && <div><strong className="text-text-secondary">Agents</strong> · {tpl.agents.join(", ")}</div>}
                  <div><strong className="text-text-secondary">Steps</strong> · {tpl.steps.map((s, i) => `${i + 1}. ${s}`).join(" → ")}</div>
                </div>
                {canMutate && !tpl.installed && (
                  <div className="mt-2">
                    <Btn variant="primary" onClick={() => void install([tpl.key], tpl.key)} disabled={busy !== ""}>
                      <Plus size={12} /> {busy === `install:${tpl.key}` ? "Installing…" : "Install template"}
                    </Btn>
                  </div>
                )}
              </div>
            ))}
          </div>
        </Panel>
      )}

      <Panel
        title="Playbooks"
        subtitle="Active playbooks start automatically on their trigger (inbound messages only when the contact is subscribed and the conversation's automation is not paused). Manual playbooks run when you choose a contact here or from the API."
        right={<Badge tone={activeCount > 0 ? "#4ade80" : "#94a3b8"}>{activeCount} active</Badge>}
      >
        {loading && playbooks.length === 0 ? <Empty>Loading playbooks…</Empty> : playbooks.length === 0 ? (
          <Empty>
            No playbooks yet. Install a starter template above, or create one through the API. You can also connect your channel and add contacts from <Link href="/onboarding" className={LINK_CLS}>Get started</Link>.
          </Empty>
        ) : (
          <div className="grid gap-1.5 sm:gap-2">
            {playbooks.map(pb => {
              const latest = latestRunByPlaybook.get(pb.id);
              const steps = pb.steps || [];
              const pick = contactPick[pb.id] || "";
              return (
                <div
                  key={pb.id}
                  className={`border border-l-2 border-border bg-[var(--tint-neutral)] px-2 py-1.5 sm:px-3 sm:py-2 ${
                    pb.status === "active" ? "border-l-[var(--tone-green-strong)]" : "border-l-[var(--tone-slate)]"
                  }`}
                >
                  <div className="mb-1 flex flex-wrap items-center gap-1.5 sm:mb-1.5 sm:gap-2">
                    <strong className="text-[13px] font-semibold leading-snug text-text-primary sm:text-base">{pb.name}</strong>
                    <Badge tone={pb.status === "active" ? "#4ade80" : "#94a3b8"}>{pb.status}</Badge>
                    {pb.vertical && <Badge tone={verticalTone(pb.vertical)}>{pb.vertical}</Badge>}
                    <Badge tone="#a78bfa">{triggerLabel(pb)}</Badge>
                    <span className="font-mono text-[10px] text-text-muted sm:text-base">{pb.key}</span>
                    <span className="flex-1" />
                    {latest && (
                      <span className="text-[10px] text-text-muted sm:text-base">
                        last run: <Badge tone={runTone(latest.status)}>{latest.status}</Badge>
                      </span>
                    )}
                    {canMutate && (
                      <Btn onClick={() => void toggleStatus(pb)} disabled={busy !== ""} title={pb.status === "active" ? "Pause this playbook" : "Activate this playbook"}>
                        <Power size={12} /> {busy === `${pb.id}:status` ? "Saving…" : pb.status === "active" ? "Pause" : "Activate"}
                      </Btn>
                    )}
                    {canMutate && (
                      <Btn variant="danger" onClick={() => void remove(pb)} disabled={busy !== ""} title="Delete playbook">
                        <Trash2 size={12} />
                      </Btn>
                    )}
                  </div>
                  {pb.description && (
                    <p className="m-0 mb-1.5 text-[11px] leading-snug text-text-muted sm:text-base sm:leading-relaxed">{pb.description}</p>
                  )}
                  <div className="mb-2 grid gap-0.5">
                    {steps.map((step, i) => (
                      <div
                        key={step.id || i}
                        className={`flex flex-wrap items-center gap-1.5 text-[11px] leading-snug sm:gap-2 sm:text-base ${
                          i === 0 ? "" : "border-t border-border pt-0.5 sm:pt-1"
                        }`}
                      >
                        <span className="w-3.5 font-mono text-[10px] text-text-muted sm:w-4 sm:text-base">{i + 1}</span>
                        {step.type === "agent" && <Bot size={12} className="shrink-0 text-[#a78bfa]" />}
                        {step.type === "send_message" && <MessageSquare size={12} className="shrink-0 text-[#60a5fa]" />}
                        {step.type === "wait" && <Clock size={12} className="shrink-0 text-[#fbbf24]" />}
                        <span className="min-w-0 break-words text-text-secondary">{stepChip(step, agentNames)}</span>
                        {step.label && <span className="text-[10px] text-text-muted sm:text-base">· {step.label}</span>}
                      </div>
                    ))}
                  </div>
                  {canMutate && (
                    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                      <div className="w-full sm:w-[260px]">
                        <Select
                          value={pick}
                          onChange={e => setContactPick(cur => ({ ...cur, [pb.id]: e.target.value }))}
                          aria-label={`Contact for ${pb.name}`}
                        >
                          <option value="">Choose a subscribed contact…</option>
                          {contacts.map(c => <option key={c.id} value={c.id}>{c.name || c.phone} · {c.phone}</option>)}
                        </Select>
                      </div>
                      <Btn variant="primary" onClick={() => void runNow(pb)} disabled={busy !== "" || !pick}>
                        <Play size={12} /> {busy === `${pb.id}:run` ? "Queueing…" : "Run now"}
                      </Btn>
                      {pb.trigger_type !== "manual" && (
                        <span className="text-[10px] leading-snug text-text-muted sm:text-base">
                          Starts automatically on: {triggerLabel(pb).toLowerCase()}
                        </span>
                      )}
                      {contacts.length === 0 && (
                        <span className="text-[10px] leading-snug text-text-muted sm:text-base">
                          Add a subscribed contact in <Link href="/contacts" className={LINK_CLS}>Contacts</Link> to run manually.
                        </span>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </Panel>

      <Panel
        title="Recent runs"
        subtitle="Durable run history executed by the embedded worker. A run waits during delays and while a message is waiting for human approval; approve or reject the draft in Approvals to continue."
        right={
          <Toolbar>
            <Link href="/approvals" className={`inline-flex items-center gap-1 text-[11px] font-medium text-accent no-underline hover:underline sm:text-base`}>
              Approvals →
            </Link>
            <RefreshButton onClick={() => void loadRuns()} label="Refresh" />
          </Toolbar>
        }
      >
        {runs.length === 0 ? (
          <Empty>No playbook runs yet. Run a playbook manually or send an inbound message to trigger an inbound-message playbook.</Empty>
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
