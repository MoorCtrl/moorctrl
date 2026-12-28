"use client";

import { Select, TextInput } from "../shared";
import { FormCard, FormField } from "../PanelChrome";
import { TEAM_INPUT_CLS } from "./teamConfig";
import type { TeamFormController } from "./useTeamForm";

export function TeamGuardrailsCard({ form }: { form: TeamFormController }) {
  const { catalog, operator, editing, workflows } = form;
  const approvalLocked = !operator.can_mutate || !form.canWaiveApproval;
  const channelLocked = !operator.can_mutate;
  const workflowLocked = !operator.can_mutate || workflows.length === 0;
  return (
    <FormCard title="Guardrails & Workflow">
      <div className="grid grid-cols-2 gap-x-2 gap-y-2 sm:grid-cols-3 sm:gap-x-3 sm:gap-y-3">
        <FormField
          label="Max Actions Per Day"
          hint="Stricter of team and member caps applies (0 to 1000)."
        >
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
            className={TEAM_INPUT_CLS}
          />
        </FormField>
        <div className="col-span-1 grid min-w-0 content-start gap-1 sm:col-span-2">
          <span className="text-[11px] sm:text-base font-medium leading-snug sm:leading-normal text-text-secondary">
            Human Approval
          </span>
          <label
            className={`flex items-start gap-1.5 sm:gap-2 ${approvalLocked ? "cursor-not-allowed opacity-70" : "cursor-pointer"}`}
            title={
              form.canWaiveApproval
                ? "Waiving human approval is super-admin only and audited."
                : "Only a super admin can waive human approval for a team."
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
          Intersected with each member&apos;s allowlist. Empty allows nothing.
        </p>
      </div>

      {!editing && (
        <div className="mt-2 bg-[var(--tint-neutral-strong)] p-2 sm:mt-3 sm:p-3">
          <div className="text-[11px] sm:text-base font-medium leading-normal text-text-secondary">
            Workflow Integration
          </div>
          <label
            className={`mt-1 flex items-start gap-1.5 text-xs sm:mt-1.5 sm:gap-2 sm:text-base font-medium leading-snug text-text-primary ${workflowLocked ? "cursor-not-allowed opacity-70" : "cursor-pointer"}`}
          >
            <input
              type="checkbox"
              checked={form.addToWorkflow}
              disabled={workflowLocked}
              onChange={() => form.setAddToWorkflow(v => !v)}
              className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-[var(--btn-primary-bg)] sm:mt-1 sm:h-4 sm:w-4"
            />
            <span>
              <strong className="font-semibold">Create workflow block</strong>:
              add this team to a workflow as a new block
            </span>
          </label>
          {workflows.length === 0 && (
            <p className="m-0 mt-1 text-[10px] sm:mt-1.5 sm:text-base font-medium leading-snug text-text-muted">
              No workflow exists yet. Create one in the Workflows tab first.
            </p>
          )}
          {form.addToWorkflow && workflows.length > 0 && (
            <div className="mt-2 grid grid-cols-2 gap-2 sm:mt-2.5 sm:grid-cols-3 sm:gap-3">
              <FormField label="Workflow" required className="col-span-2 sm:col-span-1">
                <Select
                  value={form.workflowId}
                  onChange={e => form.setWorkflowId(e.target.value)}
                  className={TEAM_INPUT_CLS}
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
                  form.firstMemberStage
                    ? "Defaults to the first member's stage."
                    : "Add a member or choose a stage."
                }
              >
                <Select
                  value={form.effectiveBlockStage}
                  onChange={e => form.setBlockStage(e.target.value)}
                  className={TEAM_INPUT_CLS}
                >
                  <option value="">Select stage...</option>
                  {catalog.stages.map(st => (
                    <option key={st.key} value={st.key}>
                      {st.label} · {st.name}
                    </option>
                  ))}
                </Select>
              </FormField>
              <FormField label="Block Label" hint="Optional. Defaults to the team name.">
                <TextInput
                  value={form.blockLabel}
                  maxLength={120}
                  onChange={e => form.setBlockLabel(e.target.value)}
                  placeholder={form.name || "Team name"}
                  className={TEAM_INPUT_CLS}
                />
              </FormField>
            </div>
          )}
        </div>
      )}
    </FormCard>
  );
}
