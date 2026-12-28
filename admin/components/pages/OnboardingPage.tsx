"use client";

import { useCallback, useEffect, useState } from "react";
import {
  adminAPI,
  type ChannelConnection,
  type OnboardingChecklistItem,
  type OnboardingConnectionStepView,
  type OnboardingTeamView,
  type ProviderConnection,
} from "@/lib/api";
import { useConsole } from "@/contexts/ConsoleContext";
import { PageHeader } from "@/components/PageHeader";
import { Empty, extractErr } from "@/components/ui";
import { Badge } from "@/components/control-plane/shared";
import { StepCard } from "@/components/onboarding/StepCard";
import { SetupChecklist } from "@/components/onboarding/SetupChecklist";
import { ChannelStepCard, ModelStepCard } from "@/components/onboarding/ConnectionSteps";
import { TeamStepCard } from "@/components/onboarding/TeamStepCard";
import { CreateOrgStep } from "@/components/onboarding/CreateOrgStep";
import { WorkflowsPanel } from "@/components/control-plane/WorkflowsPanel";
import { ConnectModelModal } from "@/components/control-plane/ConnectModelModal";
import { ConnectChannelModal } from "@/components/control-plane/ConnectChannelModal";
import { Play, Rocket, Zap } from "lucide-react";

const countPhrase = (n: number, one: string, many: string) =>
  `${n} ${n === 1 ? one : many}`;

export function OnboardingPage() {
  const { overview, notify, reload } = useConsole();
  const canMutate = overview.operator.can_mutate;
  const isSuperAdmin = overview.operator.is_super_admin;
  const orgId = overview.operator.org_id;

  const [team, setTeam] = useState<OnboardingTeamView | null>(null);
  const [channels, setChannels] = useState<ChannelConnection[]>([]);
  const [providers, setProviders] = useState<ProviderConnection[]>([]);
  const [contactsCount, setContactsCount] = useState(0);
  const [runCount, setRunCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [openStep, setOpenStep] = useState(1);
  const [modelOpen, setModelOpen] = useState(false);
  const [channelOpen, setChannelOpen] = useState(false);

  const load = useCallback(async (spin = false) => {
    if (spin) setRefreshing(true);
    try {
      const [teamRes, chanRes, provRes, contactsRes, opsRes] = await Promise.allSettled([
        adminAPI.getTeam(),
        adminAPI.listChannels(),
        adminAPI.listProviders(),
        adminAPI.listContacts("", 500),
        adminAPI.getAgentOperations(24 * 30),
      ]);
      if (teamRes.status === "fulfilled") {
        setTeam(teamRes.value.data.team);
        setError("");
      } else {
        setError(extractErr(teamRes.reason));
      }
      setChannels(chanRes.status === "fulfilled" ? chanRes.value.data.channels || [] : []);
      setProviders(provRes.status === "fulfilled" ? provRes.value.data.providers || [] : []);
      setContactsCount(
        contactsRes.status === "fulfilled" ? (contactsRes.value.data.contacts || []).length : 0,
      );
      setRunCount(opsRes.status === "fulfilled" ? opsRes.value.data.traces?.total ?? 0 : 0);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void load();
    const id = setInterval(() => void load(), 12000);
    return () => clearInterval(id);
  }, [load, orgId]);

  const refreshAll = useCallback(async () => {
    await Promise.allSettled([reload(), load()]);
  }, [reload, load]);

  const toggleStep = (n: number) => setOpenStep(cur => (cur === n ? 0 : n));

  const workflowDone = overview.workflows.length > 0;
  const modelDone = providers.length > 0;
  const smsDone = channels.length > 0;
  const contactsDone = contactsCount > 0;
  const teamDone = Boolean(team?.done);
  const activeAgents = overview.agents.filter(a => a.status === "active");
  const publishedWorkflows = overview.workflows.filter(w => w.status === "published").length;

  const checklist: OnboardingChecklistItem[] = [
    { key: "providers", label: "Model providers", icon: "providers", value: providers.length, ok: modelDone },
    { key: "channels", label: "Messaging channels", icon: "channels", value: channels.length, ok: smsDone },
    {
      key: "team",
      label: "Team profiles",
      icon: "team",
      value: team?.member_count ?? 0,
      ok: teamDone,
    },
    {
      key: "contacts",
      label: "Contacts",
      icon: "contacts",
      value: contactsCount,
      ok: contactsDone,
      optional: true,
    },
    {
      key: "agents",
      label: "Agents",
      icon: "agents",
      value: overview.agents.length,
      ok: overview.agents.length > 0,
    },
    {
      key: "workflows",
      label: "Workflows",
      icon: "workflows",
      value: overview.workflows.length,
      ok: workflowDone,
    },
  ];
  const checklistDone = checklist.filter(i => i.ok).length;
  const setupDone = [workflowDone, modelDone, smsDone, teamDone].filter(Boolean).length;
  const setupTotal = 4;

  const modelView: OnboardingConnectionStepView = modelDone
    ? {
        summary: "",
        count_label: countPhrase(providers.length, "model connection", "model connections"),
        detail: `Default: ${overview.runtime.connection_name || "Environment"} · ${overview.runtime.model || "no default model"}`,
        action_label: "Connect another model",
      }
    : {
        summary: "No model connected yet.",
        count_label: "",
        detail: "",
        action_label: "Connect a model",
      };

  const channelView: OnboardingConnectionStepView = smsDone
    ? {
        summary: "",
        count_label: countPhrase(channels.length, "configured channel", "configured channels"),
        detail: channels.map(c => c.name).filter(Boolean).join(" · ") || "Photon",
        action_label: "Manage SMS / iMessage",
      }
    : {
        summary: "No messaging channel configured yet.",
        count_label: "",
        detail: "",
        action_label: "Connect SMS / iMessage",
      };

  return (
    <div className="min-w-0">
      <PageHeader
        icon={<Rocket size={19} />}
        title="Get started"
        subtitle="Set up your organization in a few steps"
      />
      {error && (
        <div className="mb-1.5 break-words text-xs text-[var(--tone-error)] sm:mb-2 sm:text-base">
          {error}
        </div>
      )}
      {loading && !team ? (
        <Empty>Loading setup…</Empty>
      ) : (
        <>
          <SetupChecklist
            items={checklist}
            refreshing={refreshing}
            onRefresh={() => void load(true)}
          />

          <StepCard
            n={1}
            open={openStep === 1}
            onToggle={() => toggleStep(1)}
            title="Build your workflow"
            done={workflowDone}
            description="Compose the workflow sequence for your organization: add stages, AI agents, AI teams and approval gates on the canvas. Every save creates a draft version; publish when it is ready."
          >
            <WorkflowsPanel
              key={orgId}
              overview={overview}
              reload={reload}
              notify={notify}
              defaultSequenceOpen={false}
              defaultTopOpen={false}
              startCreating={overview.workflows.length === 0}
            />
          </StepCard>

          <ModelStepCard
            step={{ key: "model", n: 2, title: "Connect a model", done: modelDone }}
            view={modelView}
            open={openStep === 2}
            onToggle={() => toggleStep(2)}
            canMutate={canMutate}
            onOpen={() => setModelOpen(true)}
          />

          <ChannelStepCard
            step={{ key: "sms", n: 3, title: "Connect SMS / iMessage", done: smsDone }}
            view={channelView}
            open={openStep === 3}
            onToggle={() => toggleStep(3)}
            canMutate={canMutate}
            onOpen={() => setChannelOpen(true)}
          />

          {team ? (
            <TeamStepCard
              step={{ key: "team", n: 4, title: "Set up your profile & team", done: teamDone }}
              view={team}
              open={openStep === 4}
              onToggle={() => toggleStep(4)}
              canMutate={canMutate && isSuperAdmin}
              onChanged={refreshAll}
            />
          ) : (
            <StepCard
              n={4}
              open={openStep === 4}
              onToggle={() => toggleStep(4)}
              title="Set up your profile & team"
              done={false}
              description="Add your phone number and teammates so agents recognize who is texting."
            >
              <Empty>Loading team directory…</Empty>
            </StepCard>
          )}

          <StepCard
            n={5}
            open={openStep === 5}
            onToggle={() => toggleStep(5)}
            title="Add contacts (and import existing customers)"
            done={contactsDone}
            optional
            description="Optional step. Add the customers, guests or leads your agents may message. Only subscribed contacts can be messaged; inbound senders are added automatically when they text you, and STOP / START keywords update consent."
            links={[
              { href: "/contacts", label: contactsDone ? "Contacts" : "Contacts → New contact" },
            ]}
          >
            <div className="flex flex-wrap items-center gap-1 text-[11px] text-text-muted sm:gap-1.5 sm:text-base">
              {contactsDone ? (
                <Badge tone="var(--tone-green-strong)">
                  {contactsCount} contact{contactsCount === 1 ? "" : "s"}
                </Badge>
              ) : (
                <span>No contacts yet.</span>
              )}
            </div>
          </StepCard>

          <StepCard
            n={6}
            open={openStep === 6}
            onToggle={() => toggleStep(6)}
            title="Run an agent and approve replies"
            done={runCount > 0}
            description="Open the Run Console, pick an active agent, a provider connection and a model, then send a prompt. Agent drafts and approval-gated messages wait in Approvals — review, edit and approve to send. Threads and provider message ids appear in Conversations, and every run is recorded in Execution Traces."
            links={[
              { href: "/run", label: "Run Console" },
              { href: "/approvals", label: "Approvals" },
              { href: "/inbox", label: "Conversations" },
              { href: "/traces", label: "Execution Traces" },
            ]}
          >
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 sm:gap-x-3.5 sm:gap-y-1.5">
              <Badge tone={activeAgents.length > 0 ? "var(--tone-green-strong)" : "var(--tone-amber-strong)"}>
                <Zap size={10} /> {activeAgents.length} active agent{activeAgents.length === 1 ? "" : "s"}
              </Badge>
              <Badge tone={publishedWorkflows > 0 ? "var(--tone-green-strong)" : "var(--tone-slate)"}>
                {publishedWorkflows} published workflow{publishedWorkflows === 1 ? "" : "s"}
              </Badge>
              {runCount > 0 && (
                <Badge tone="var(--tone-green-strong)">
                  <Play size={10} /> {runCount} recorded run{runCount === 1 ? "" : "s"}
                </Badge>
              )}
              {activeAgents.length === 0 && (
                <span className="min-w-0 break-words text-[11px] font-medium leading-snug text-text-muted sm:text-base">
                  Activate at least one AI agent in Agent Operations first.
                </span>
              )}
            </div>
          </StepCard>

          <CreateOrgStep
            step={{ key: "claim", n: 7, title: "Create a new organization", done: false }}
            open={openStep === 7}
            onToggle={() => toggleStep(7)}
            onOrgChanged={refreshAll}
          />

          <div className="mt-1.5 text-[10px] font-medium leading-snug text-text-muted sm:mt-2 sm:text-base sm:leading-normal">
            Tip: you can reopen this page any time under Guides → Get started. Completed{" "}
            {checklistDone}/{checklist.length} checklist steps · {setupDone}/{setupTotal} setup steps.
          </div>
        </>
      )}

      <ConnectModelModal
        open={modelOpen}
        canMutate={canMutate}
        initialProviders={providers}
        onClose={() => setModelOpen(false)}
        onChanged={refreshAll}
        notify={notify}
      />
      <ConnectChannelModal
        open={channelOpen}
        canMutate={canMutate}
        initialChannels={channels}
        managed={false}
        managedReady={false}
        onClose={() => setChannelOpen(false)}
        onChanged={refreshAll}
        notify={notify}
      />
    </div>
  );
}
