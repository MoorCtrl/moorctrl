"use client";

import { Select, TextInput } from "../shared";
import { FormCard, FormField } from "../PanelChrome";
import { AGENT_INPUT_CLS } from "./agentConfig";
import type { AgentFormController } from "./useAgentForm";
import { AgentWorkflowIntegration } from "./AgentWorkflowIntegration";

export function AgentGuardrailsCard({ form }: { form: AgentFormController }) {
  const { catalog, operator, editing } = form;
  const approvalLocked = !operator.can_mutate || !form.canWaiveApproval;
  const channelLocked = !operator.can_mutate;
  return (
    <FormCard title="Autonomy & Guardrails">
      <div className="grid grid-cols-2 gap-x-2 gap-y-2 sm:grid-cols-3 sm:gap-x-3 sm:gap-y-3">
        <FormField
          label="Autonomy"
          hint={
            catalog.autonomy_levels.find(a => a.key === form.autonomy)
              ?.requirement
          }
        >
          <Select
            value={form.autonomy}
            onChange={e => form.setAutonomy(e.target.value)}
            className={AGENT_INPUT_CLS}
          >
            {catalog.autonomy_levels.map(level => (
              <option
                key={level.key}
                value={level.key}
                disabled={level.super_admin_only && !form.canSelectAuto}
              >
                {level.label}
                {level.super_admin_only ? " (super admin only)" : ""}
              </option>
            ))}
          </Select>
        </FormField>
        <FormField label="Max Actions Per Day" hint="Guardrail bound 0 to 1000.">
          <TextInput
            type="number"
            min={0}
            max={1000}
            value={form.maxActions}
            onChange={e =>
              form.setMaxActions(
                Math.max(0, Math.min(1000, Number(e.target.value) || 0))
              )
            }
            className={AGENT_INPUT_CLS}
          />
        </FormField>
        <div className="col-span-2 grid min-w-0 content-start gap-1 sm:col-span-1">
          <span className="text-[11px] sm:text-base font-medium leading-snug sm:leading-normal text-text-secondary">
            Human Approval
          </span>
          <label
            className={`flex items-start gap-1.5 sm:gap-2 ${approvalLocked ? "cursor-not-allowed opacity-70" : "cursor-pointer"}`}
            title={
              form.canWaiveApproval
                ? "Waiving human approval is a super-admin control and is audited."
                : "Every new agent requires human approval. Only a super admin can waive it."
            }
          >
            <input
              type="checkbox"
              checked={form.requireApproval}
              disabled={approvalLocked}
              onChange={() => form.setRequireApproval(v => !v)}
              className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-[var(--btn-primary-bg)] disabled:cursor-not-allowed sm:mt-1 sm:h-4 sm:w-4"
            />
            <span className="min-w-0">
              <span className="block text-xs sm:text-base font-medium leading-snug text-text-primary">
                Require human approval
              </span>
              <span className="mt-0.5 block text-[10px] sm:text-base font-medium leading-snug text-text-muted">
                Super-admin control
              </span>
            </span>
          </label>
        </div>
      </div>

      <div className="mt-2 sm:mt-3">
        <div className="text-[11px] sm:text-base font-medium leading-normal text-text-secondary">
          Allowed Outbound Channels
        </div>
        <div className="mt-1 grid grid-cols-2 gap-x-2 gap-y-1 sm:mt-1.5 sm:flex sm:flex-wrap sm:gap-x-4 sm:gap-y-2">
          {catalog.channels.map(ch => (
            <label
              key={ch}
              className={`inline-flex items-center gap-1.5 text-xs sm:text-base font-medium leading-normal text-text-primary ${channelLocked ? "cursor-not-allowed opacity-70" : "cursor-pointer"}`}
            >
              <input
                type="checkbox"
                checked={form.channels.includes(ch)}
                disabled={channelLocked}
                onChange={() => form.toggleChannel(ch)}
                className="h-3.5 w-3.5 accent-[var(--btn-primary-bg)] sm:h-4 sm:w-4"
              />
              {ch}
            </label>
          ))}
        </div>
        <p className="m-0 mt-1 text-[10px] sm:mt-1.5 sm:text-base font-medium leading-snug text-text-muted">
          Only checked channels may be used by external execution skills.
        </p>
      </div>

      {!editing && <AgentWorkflowIntegration form={form} />}
    </FormCard>
  );
}
