"use client";

import { Select, TextInput } from "../shared";
import { FormField } from "../PanelChrome";
import { AGENT_INPUT_CLS } from "./agentConfig";
import type { AgentFormController } from "./useAgentForm";

export function AgentWorkflowIntegration({ form }: { form: AgentFormController }) {
  const { operator, catalog, workflows } = form;
  const canEdit = operator.can_mutate && workflows.length > 0;
  return (
    <div className="mt-2 bg-[var(--tint-neutral-strong)] p-2 sm:mt-3 sm:p-3">
      <div className="text-[11px] sm:text-base font-medium leading-normal text-text-secondary">
        Workflow Integration
      </div>
      <label
        className={`mt-1 flex items-start gap-1.5 text-xs sm:mt-1.5 sm:gap-2 sm:text-base font-medium leading-snug text-text-primary ${!canEdit ? "cursor-not-allowed opacity-70" : "cursor-pointer"}`}
      >
        <input
          type="checkbox"
          checked={form.addToWorkflow}
          disabled={!canEdit}
          onChange={form.toggleWorkflow}
          className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-[var(--btn-primary-bg)] sm:mt-1 sm:h-4 sm:w-4"
        />
        <span>
          <strong className="font-semibold">Create workflow block</strong>: add
          this agent to a workflow as a new block
        </span>
      </label>
      {workflows.length === 0 && (
        <p className="m-0 mt-1 text-[10px] sm:mt-1.5 sm:text-base font-medium leading-snug text-text-muted">
          No workflow exists yet. Create one in the Workflows tab first.
        </p>
      )}
      {form.addToWorkflow && workflows.length > 0 && (
        <>
          <div className="mt-2 grid grid-cols-2 gap-2 sm:mt-2.5 sm:grid-cols-3 sm:gap-3">
            <FormField label="Workflow" required className="col-span-2 sm:col-span-1">
              <Select
                value={form.workflowId}
                onChange={e => form.setWorkflowId(e.target.value)}
                className={AGENT_INPUT_CLS}
              >
                <option value="">Select workflow...</option>
                {workflows.map(wf => (
                  <option key={wf.id} value={wf.id}>
                    {wf.name} · {wf.status} v{wf.version}
                  </option>
                ))}
              </Select>
            </FormField>
            <FormField
              label="Block Stage"
              required
              hint={
                form.firstSkillStage
                  ? "Defaults to the first selected skill's stage."
                  : "Select a skill or choose a stage."
              }
            >
              <Select
                value={form.effectiveBlockStage}
                onChange={e => form.setBlockStage(e.target.value)}
                className={AGENT_INPUT_CLS}
              >
                <option value="">Select stage...</option>
                {catalog.stages.map(st => (
                  <option key={st.key} value={st.key}>
                    {st.label} · {st.name}
                  </option>
                ))}
              </Select>
            </FormField>
            <FormField label="Block Label" hint="Optional. Defaults to the agent name.">
              <TextInput
                value={form.blockLabel}
                maxLength={120}
                onChange={e => form.setBlockLabel(e.target.value)}
                placeholder={form.name || "Agent name"}
                className={AGENT_INPUT_CLS}
              />
            </FormField>
          </div>
          <p className="m-0 mt-1.5 text-[10px] sm:mt-2 sm:text-base font-medium leading-snug text-text-muted">
            Adding a block to a published workflow creates a new draft version
            that stays pending until you publish it from Workflows. The block
            resolves only once this agent is active.
          </p>
        </>
      )}
    </div>
  );
}
