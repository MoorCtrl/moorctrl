"use client";

import { InlineNote, Select, TextInput } from "../shared";
import { FormCard, FormField } from "../PanelChrome";
import { TEAM_INPUT_CLS } from "./teamConfig";
import type { TeamFormController } from "./useTeamForm";
import { Plus, Trash2 } from "lucide-react";

export function TeamMembersCard({ form }: { form: TeamFormController }) {
  const { catalog, operator, activeAgents, agentByID } = form;
  return (
    <FormCard
      title="Team Members"
      right={
        <button
          type="button"
          onClick={form.addMember}
          disabled={
            !operator.can_mutate ||
            form.members.length >= catalog.limits.max_team_members
          }
          className="inline-flex shrink-0 cursor-pointer items-center gap-1 bg-[var(--tint-neutral-strong)] px-2 py-1 text-[11px] sm:gap-1.5 sm:px-2.5 sm:py-1.5 sm:text-base font-medium leading-normal text-text-primary transition-colors duration-150 hover:bg-[var(--bg-hover)] disabled:cursor-not-allowed disabled:opacity-[0.55]"
        >
          <Plus size={13} aria-hidden="true" className="h-2.5 w-2.5 sm:h-3 sm:w-3" /> Add member
        </button>
      }
    >
      {activeAgents.length === 0 && (
        <InlineNote>
          No agents exist yet. Create agents in the AI Agents tab first.
        </InlineNote>
      )}
      <div className="grid gap-1.5 sm:gap-2">
        {form.members.map((member, index) => {
          const agent = agentByID.get(member.agent_id);
          return (
            <div
              key={index}
              className="grid grid-cols-2 items-end gap-2 bg-[var(--tint-neutral-strong)] p-2 sm:gap-2.5 sm:p-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,0.75fr)_minmax(0,1fr)_minmax(0,1.35fr)_auto]"
            >
              <FormField label="Agent" className="col-span-2 sm:col-span-1">
                <Select
                  value={member.agent_id}
                  onChange={e =>
                    form.updateMember(index, { agent_id: e.target.value })
                  }
                  className={TEAM_INPUT_CLS}
                >
                  <option value="">Select agent...</option>
                  {activeAgents.map(a => (
                    <option key={a.id} value={a.id}>
                      {a.name} · {a.status}
                    </option>
                  ))}
                </Select>
                {agent && (
                  <span className="text-[10px] sm:text-base font-medium leading-snug text-text-muted">
                    {agent.status} ·{" "}
                    {agent.skills.length
                      ? agent.skills.join(", ")
                      : "no skills"}
                  </span>
                )}
              </FormField>
              <FormField label="Role">
                <TextInput
                  value={member.role}
                  maxLength={80}
                  onChange={e =>
                    form.updateMember(index, { role: e.target.value })
                  }
                  placeholder="specialist"
                  className={TEAM_INPUT_CLS}
                />
              </FormField>
              <FormField label="Stage">
                <Select
                  value={member.stage}
                  onChange={e =>
                    form.updateMember(index, { stage: e.target.value })
                  }
                  className={TEAM_INPUT_CLS}
                >
                  {catalog.stages.map(st => (
                    <option key={st.key} value={st.key}>
                      {st.label}
                    </option>
                  ))}
                </Select>
              </FormField>
              <FormField label="Handoff Rule" className="col-span-2 sm:col-span-1">
                <TextInput
                  value={member.handoff_rule}
                  maxLength={300}
                  onChange={e =>
                    form.updateMember(index, { handoff_rule: e.target.value })
                  }
                  placeholder="Optional condition for handing off"
                  className={TEAM_INPUT_CLS}
                />
              </FormField>
              <button
                type="button"
                onClick={() => form.removeMember(index)}
                disabled={!operator.can_mutate || form.members.length <= 1}
                title="Remove member"
                aria-label="Remove member"
                className="col-span-2 inline-flex h-8 w-full cursor-pointer items-center justify-center bg-[color-mix(in_srgb,var(--tone-red-strong)_12%,transparent)] text-[var(--tone-red-strong)] transition-colors duration-150 hover:bg-[color-mix(in_srgb,var(--tone-red-strong)_20%,transparent)] disabled:cursor-not-allowed disabled:opacity-[0.55] sm:col-span-1 sm:h-[42px] sm:w-[42px]"
              >
                <Trash2 size={14} aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>
    </FormCard>
  );
}
