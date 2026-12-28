"use client";

import { useState } from "react";
import {
  adminAPI,
  type ControlPlaneAgentView,
  type ControlPlaneOverview,
  type ControlPlaneStatus
} from "@/lib/api";
import { Empty, extractErr } from "@/components/ui";
import { InlineNote } from "./shared";
import { PanelHeader, ErrorLine } from "./PanelChrome";
import { AgentCard } from "./agents/AgentCard";
import { AgentForm } from "./agents/AgentForm";
import { useAgentForm } from "./agents/useAgentForm";

type Props = {
  overview: ControlPlaneOverview;
  reload: () => Promise<void>;
  notify: (msg: string) => void;
};

export function AgentsPanel({ overview, reload, notify }: Props) {
  const form = useAgentForm({ overview, reload, notify });
  const { operator } = overview;
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  const changeStatus = async (
    agent: ControlPlaneAgentView,
    status: ControlPlaneStatus
  ) => {
    if (
      status === "archived" &&
      !window.confirm(
        `Archive ${agent.name}? Archived agents cannot be modified or used in workflows.`
      )
    )
      return;
    setBusy(`${agent.id}:${status}`);
    setError("");
    try {
      await adminAPI.setControlPlaneAgentStatus(agent.id, status);
      notify(`Agent ${agent.name} moved to ${status}.`);
      await reload();
    } catch (e: unknown) {
      setError(extractErr(e));
    } finally {
      setBusy("");
    }
  };

  const counts = {
    active: overview.agents.filter(a => a.status === "active").length,
    draft: overview.agents.filter(a => a.status === "draft").length,
    paused: overview.agents.filter(a => a.status === "paused").length
  };
  const countLabel = `${counts.active} Active · ${counts.draft} Draft${
    counts.paused > 0 ? ` · ${counts.paused} Paused` : ""
  }`;

  return (
    <div>
      <PanelHeader
        title="AI Agents"
        count={countLabel}
        actionLabel="New agent"
        onAction={form.openCreate}
        actionDisabled={!operator.can_mutate}
      />

      {!operator.can_mutate && (
        <div className="mt-2.5">
          <InlineNote>
            Read-only: your access group does not include the Agent Operations
            tab, so agents cannot be changed here.
          </InlineNote>
        </div>
      )}
      {error && (
        <div className="mt-2">
          <ErrorLine>{error}</ErrorLine>
        </div>
      )}

      {form.formOpen && <AgentForm form={form} />}

      {!form.formOpen && overview.agents.length === 0 && (
        <div className="mt-2.5 bg-[var(--tint-neutral)] px-2.5 py-3 sm:mt-3 sm:px-3 sm:py-4">
          <Empty>
            No AI agents yet. Create an agent, assign the skills and AI
            permissions it needs, then add it to a workflow as a block.
          </Empty>
        </div>
      )}

      {overview.agents.length > 0 && (
        <div className="mt-2.5 grid gap-2 sm:mt-3 sm:gap-2.5">
          {overview.agents.map(agent => (
            <AgentCard
              key={agent.id}
              agent={agent}
              busy={busy}
              canMutate={operator.can_mutate}
              permByKey={form.permByKey}
              stageByKey={form.stageByKey}
              onEdit={form.openEdit}
              onStatus={(a, status) => void changeStatus(a, status)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
