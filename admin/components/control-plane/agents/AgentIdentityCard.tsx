"use client";

import { Select, TextArea, TextInput } from "../shared";
import { FormCard, FormField } from "../PanelChrome";
import { AGENT_INPUT_CLS } from "./agentConfig";
import type { AgentFormController } from "./useAgentForm";

export function AgentIdentityCard({ form }: { form: AgentFormController }) {
  const { editing, overview } = form;
  return (
    <FormCard title="Agent Identity">
      <div className="grid grid-cols-2 gap-x-2 gap-y-2 sm:gap-x-3 sm:gap-y-3">
        <FormField label="Name" required>
          <TextInput
            value={form.name}
            maxLength={80}
            onChange={e => form.setName(e.target.value)}
            placeholder="e.g., Scout, signal listener"
            className={AGENT_INPUT_CLS}
          />
        </FormField>
        <FormField
          label="Key"
          hint={
            editing
              ? "Stable key. It cannot be changed after creation."
              : "Optional stable key. Derived from name if blank."
          }
        >
          <TextInput
            value={form.keyValue}
            maxLength={80}
            disabled={Boolean(editing)}
            onChange={e => form.setKeyValue(e.target.value)}
            placeholder="auto"
            className={`${AGENT_INPUT_CLS} disabled:opacity-[0.65]`}
          />
        </FormField>
        <FormField label="Role" hint="Short label shown in teams and blocks.">
          <TextInput
            value={form.role}
            maxLength={80}
            onChange={e => form.setRole(e.target.value)}
            placeholder="e.g. Scout, Analyst, Drafter, Reviewer, Executor"
            className={AGENT_INPUT_CLS}
          />
        </FormField>
        <FormField
          label="Model Override"
          hint="Optional model override for this agent."
        >
          <Select
            value={form.model}
            onChange={e => form.setModel(e.target.value)}
            className={AGENT_INPUT_CLS}
          >
            <option value="">
              Default ({overview.runtime.model || "provider default"})
            </option>
            {form.modelOptions.map(m => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </Select>
        </FormField>
        <FormField label="Description" className="col-span-2 sm:col-span-2">
          <TextArea
            value={form.description}
            rows={3}
            maxLength={500}
            onChange={e => form.setDescription(e.target.value)}
            placeholder="What this agent is responsible for."
            className={AGENT_INPUT_CLS}
          />
        </FormField>
        <FormField label="Operating Instructions" className="col-span-2 sm:col-span-2">
          <TextArea
            value={form.instructions}
            rows={3}
            maxLength={16000}
            onChange={e => form.setInstructions(e.target.value)}
            placeholder="Guidance, constraints, and tone for this agent. Included in the system prompt whenever this agent runs."
            className={AGENT_INPUT_CLS}
          />
        </FormField>
      </div>
    </FormCard>
  );
}
