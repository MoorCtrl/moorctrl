"use client";

import { useState } from "react";
import {
  adminAPI,
  type ControlPlaneOverview,
  type ControlPlaneStatus,
  type ControlPlaneTeamView
} from "@/lib/api";
import { Empty, extractErr } from "@/components/ui";
import { InlineNote } from "./shared";
import { ErrorLine, PanelHeader } from "./PanelChrome";
import { TeamCard } from "./teams/TeamCard";
import { TeamForm } from "./teams/TeamForm";
import { useTeamForm } from "./teams/useTeamForm";

type Props = {
  overview: ControlPlaneOverview;
  reload: () => Promise<void>;
  notify: (msg: string) => void;
};

export function TeamsPanel({ overview, reload, notify }: Props) {
  const form = useTeamForm({ overview, reload, notify });
  const { catalog, operator } = overview;
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  const changeStatus = async (
    team: ControlPlaneTeamView,
    status: ControlPlaneStatus
  ) => {
    if (
      status === "archived" &&
      !window.confirm(
        `Archive ${team.name}? Archived teams cannot be modified or used in workflows.`
      )
    )
      return;
    setBusy(`${team.id}:${status}`);
    setError("");
    try {
      await adminAPI.setControlPlaneTeamStatus(team.id, status);
      notify(`Team ${team.name} moved to ${status}.`);
      await reload();
    } catch (e: unknown) {
      setError(extractErr(e));
    } finally {
      setBusy("");
    }
  };

  const activeCount = overview.teams.filter(t => t.status === "active").length;
  const draftCount = overview.teams.filter(t => t.status === "draft").length;
  const pausedCount = overview.teams.filter(t => t.status === "paused").length;
  const countLabel = `${activeCount} Active · ${draftCount} Draft${
    pausedCount > 0 ? ` · ${pausedCount} Paused` : ""
  }`;

  return (
    <div>
      <PanelHeader
        title="AI Teams"
        count={countLabel}
        actionLabel="New team"
        onAction={form.openCreate}
        actionDisabled={!operator.can_mutate}
      />

      {!operator.can_mutate && (
        <div className="mt-2.5">
          <InlineNote>
            Read-only: your access group does not include Agent Operations.
          </InlineNote>
        </div>
      )}
      {error && (
        <div className="mt-2">
          <ErrorLine>{error}</ErrorLine>
        </div>
      )}

      {form.formOpen && <TeamForm form={form} />}

      {!form.formOpen && overview.teams.length === 0 && (
        <div className="mt-2.5 bg-[var(--tint-neutral)] px-2.5 py-3 sm:mt-3 sm:px-3 sm:py-4">
          <Empty>
            No AI teams yet. Create active agents first, then compose them into a
            team that spans the stages of a workflow.
          </Empty>
        </div>
      )}

      {overview.teams.length > 0 && (
        <div className="mt-2.5 grid grid-cols-1 gap-2 sm:mt-3 sm:gap-2.5">
          {overview.teams.map(team => (
            <TeamCard
              key={team.id}
              team={team}
              catalog={catalog}
              operator={operator}
              agentByID={form.agentByID}
              stageByKey={form.stageByKey}
              permByKey={form.permByKey}
              busy={busy}
              onEdit={form.openEdit}
              onStatus={(t, status) => void changeStatus(t, status)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
