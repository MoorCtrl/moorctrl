"use client";

import { Select, TextInput } from "../shared";
import { FormCard, FormField } from "../PanelChrome";
import { TEAM_INPUT_CLS } from "./teamConfig";
import type { TeamFormController } from "./useTeamForm";

export function TeamIdentityCard({ form }: { form: TeamFormController }) {
  const { catalog, editing } = form;
  return (
    <FormCard title="Team Identity">
      <div className="grid grid-cols-2 gap-x-2 gap-y-2 sm:gap-x-3 sm:gap-y-3">
        <FormField label="Name" required>
          <TextInput
            value={form.name}
            maxLength={80}
            onChange={e => form.setName(e.target.value)}
            placeholder="e.g. Research pod"
            className={TEAM_INPUT_CLS}
          />
        </FormField>
        <FormField
          label="Key"
          hint={
            editing
              ? "Stable key. It cannot be changed after creation."
              : "Optional. Derived from the name when blank."
          }
        >
          <TextInput
            value={form.keyValue}
            maxLength={80}
            disabled={Boolean(editing)}
            onChange={e => form.setKeyValue(e.target.value)}
            placeholder="auto"
            className={`${TEAM_INPUT_CLS} disabled:opacity-[0.65]`}
          />
        </FormField>
        <FormField
          label="Orchestration Mode"
          hint={
            catalog.orchestration_modes.find(m => m.key === form.mode)
              ?.description
          }
          className="col-span-2 sm:col-span-2"
        >
          <Select
            value={form.mode}
            onChange={e => form.setMode(e.target.value)}
            className={TEAM_INPUT_CLS}
          >
            {catalog.orchestration_modes.map(m => (
              <option key={m.key} value={m.key}>
                {m.label}
              </option>
            ))}
          </Select>
        </FormField>
        <FormField label="Description" className="col-span-2 sm:col-span-1">
          <TextInput
            value={form.description}
            maxLength={500}
            onChange={e => form.setDescription(e.target.value)}
            placeholder="What this team is."
            className={TEAM_INPUT_CLS}
          />
        </FormField>
        <FormField label="Goal" hint="The outcome this team exists to achieve." className="col-span-2 sm:col-span-1">
          <TextInput
            value={form.goal}
            maxLength={500}
            onChange={e => form.setGoal(e.target.value)}
            placeholder="e.g. Turn a question into a grounded draft for human review."
            className={TEAM_INPUT_CLS}
          />
        </FormField>
      </div>
    </FormCard>
  );
}
