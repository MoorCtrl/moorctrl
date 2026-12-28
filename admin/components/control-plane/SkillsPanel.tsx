"use client";

import type { ControlPlaneOverview } from "@/lib/api";
import { Empty } from "@/components/ui";
import { InlineNote } from "./shared";
import { ErrorLine, PanelHeader } from "./PanelChrome";
import { SkillFormCard } from "./skills/SkillFormCard";
import { SkillTable } from "./skills/SkillTable";
import { useSkillForm } from "./skills/useSkillForm";

type Props = {
  overview: ControlPlaneOverview;
  reload: () => Promise<void>;
  notify: (msg: string) => void;
};

export function SkillsPanel({ overview, reload, notify }: Props) {
  const form = useSkillForm({ overview, reload, notify });
  const { operator } = overview;

  const counts = {
    builtin: overview.skills.filter(s => s.builtin).length,
    custom: overview.skills.filter(s => !s.builtin).length,
    disabled: overview.skills.filter(s => s.status !== "active").length
  };
  const countLabel = `${counts.builtin} built-in · ${counts.custom} custom${
    counts.disabled > 0 ? ` · ${counts.disabled} disabled` : ""
  }`;

  return (
    <div>
      <PanelHeader
        title="Skills Registry"
        count={countLabel}
        description="Reusable, stage-scoped capabilities. Each skill declares the AI permissions it needs and references registered runtime tools where they exist."
        actionLabel="New custom skill"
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
      {form.error && (
        <div className="mt-2">
          <ErrorLine>{form.error}</ErrorLine>
        </div>
      )}

      {form.formOpen && <SkillFormCard form={form} />}

      {overview.skills.length === 0 ? (
        <div className="mt-2.5 bg-[var(--tint-neutral)] px-2.5 py-3 sm:mt-3 sm:px-3 sm:py-4">
          <Empty>
            No skills registered yet. Built-in skills are seeded when the server
            applies its migrations.
          </Empty>
        </div>
      ) : (
        <SkillTable
          skills={overview.skills}
          stageByKey={form.stageByKey}
          permByKey={form.permByKey}
          canMutate={operator.can_mutate}
          busy={form.busy}
          onEdit={form.openEdit}
          onToggleStatus={skill => void form.toggleStatus(skill)}
        />
      )}
    </div>
  );
}
