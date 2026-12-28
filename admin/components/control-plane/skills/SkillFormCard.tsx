"use client";

import {
  Btn,
  CheckChip,
  Field,
  PermissionPicker,
  Select,
  TextArea,
  TextInput
} from "../shared";
import { ErrorLine } from "../PanelChrome";
import type { SkillFormController } from "./useSkillForm";
import { X } from "lucide-react";

const RISKS = ["low", "medium", "high", "critical"] as const;
const FIELD_CLS = "text-xs! sm:text-base!";

export function SkillFormCard({ form }: { form: SkillFormController }) {
  const { catalog, operator, editing } = form;
  const toggleTool = (tool: string) => {
    form.setToolNames(cur =>
      cur.includes(tool) ? cur.filter(t => t !== tool) : [...cur, tool]
    );
  };
  const togglePermission = (key: string) => {
    form.setRequiredPermissions(cur =>
      cur.includes(key) ? cur.filter(k => k !== key) : [...cur, key]
    );
  };
  return (
    <div className="mt-2.5 bg-[var(--tint-neutral)] p-2.5 sm:mt-3 sm:p-3">
      <div className="mb-2 flex flex-wrap items-start justify-between gap-2 sm:mb-2.5">
        <div className="min-w-0">
          <strong className="text-[13px] sm:text-lg font-semibold text-text-primary">
            {editing ? `Edit custom skill: ${editing.name}` : "New custom skill"}
          </strong>
          <p className="m-0 mt-0.5 text-[11px] sm:text-base font-medium leading-snug text-text-muted">
            Declare what the skill does, which AI permissions it needs and which
            runtime tools it may call.
          </p>
        </div>
        <button
          type="button"
          onClick={form.closeForm}
          className="inline-flex cursor-pointer items-center gap-1 bg-[var(--tint-neutral-strong)] px-2 py-1 text-[11px] sm:gap-1.5 sm:px-2.5 sm:py-1.5 sm:text-base font-medium leading-normal text-text-primary transition-colors duration-150 hover:bg-[var(--bg-hover)]"
        >
          <X size={13} aria-hidden="true" className="h-2.5 w-2.5 sm:h-3 sm:w-3" /> Close
        </button>
      </div>
      {form.formError && (
        <div className="mb-2">
          <ErrorLine>{form.formError}</ErrorLine>
        </div>
      )}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-2 xl:grid-cols-3">
        <Field label="Name" required className="col-span-2 content-start sm:col-span-1">
          <TextInput
            value={form.name}
            maxLength={80}
            onChange={e => form.setName(e.target.value)}
            placeholder="e.g. Competitor price scan"
            className={FIELD_CLS}
          />
        </Field>
        <Field
          label="Key"
          className="content-start"
          hint={
            editing
              ? "Keys are immutable."
              : "Optional. Lowercase letters, digits, dot, dash, underscore."
          }
        >
          <TextInput
            value={form.keyValue}
            maxLength={80}
            disabled={Boolean(editing)}
            onChange={e => form.setKeyValue(e.target.value)}
            placeholder="auto from name"
            className={FIELD_CLS}
          />
        </Field>
        <Field label="Category" className="content-start">
          <TextInput
            value={form.category}
            maxLength={60}
            onChange={e => form.setCategory(e.target.value)}
            placeholder="Intelligence"
            className={FIELD_CLS}
          />
        </Field>
        <Field label="Workflow stage" required className="content-start">
          <Select
            value={form.stage}
            onChange={e => form.setStage(e.target.value)}
            className={FIELD_CLS}
          >
            {catalog.stages.map(st => (
              <option key={st.key} value={st.key}>
                {st.label} · {st.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Risk level" required className="content-start">
          <Select
            value={form.risk}
            onChange={e => form.setRisk(e.target.value)}
            className={FIELD_CLS}
          >
            {RISKS.map(r => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </Select>
        </Field>
        {editing && (
          <Field label="Status" className="content-start">
            <Select
              value={form.status}
              onChange={e => form.setStatus(e.target.value)}
              className={FIELD_CLS}
            >
              <option value="active">active</option>
              <option value="disabled">disabled</option>
            </Select>
          </Field>
        )}
      </div>
      <div className="mt-2">
        <Field label="Description" className="content-start">
          <TextArea
            value={form.description}
            rows={2}
            maxLength={500}
            onChange={e => form.setDescription(e.target.value)}
            placeholder="What this skill does and when it should be used."
            className={FIELD_CLS}
          />
        </Field>
      </div>
      <div className="mt-2 sm:mt-2.5">
        <div className="mb-1.5 text-[11px] sm:text-base font-semibold leading-snug text-text-primary">
          Required AI permissions (at least one)
        </div>
        <PermissionPicker
          permissions={catalog.ai_permissions}
          selected={form.requiredPermissions}
          onToggle={togglePermission}
          grantable={operator.grantable_ai_permissions}
          disabled={!operator.can_mutate}
        />
      </div>
      <div className="mt-2 sm:mt-2.5">
        <div className="mb-1.5 text-[11px] sm:text-base font-semibold leading-snug text-text-primary">
          Registered runtime tools
        </div>
        <div className="flex flex-wrap gap-1 sm:gap-1.5">
          {catalog.tool_names.map(tool => (
            <CheckChip
              key={tool}
              checked={form.toolNames.includes(tool)}
              disabled={!operator.can_mutate}
              onChange={() => toggleTool(tool)}
            >
              <span className="font-mono text-[11px] sm:text-base">{tool}</span>
            </CheckChip>
          ))}
        </div>
        <p className="m-0 mt-1 text-[10px] sm:mt-1.5 sm:text-base font-medium leading-snug text-text-muted">
          Only tools registered on the runtime (built-in or connected in the Tool
          Registry) can be referenced. A skill with no tool is a workflow
          capability.
        </p>
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5 sm:mt-2.5 sm:gap-2">
        <CheckChip
          checked={form.external}
          disabled={Boolean(editing) || !operator.can_mutate}
          onChange={() => form.setExternal(v => !v)}
          title="External side effects can reach providers. This cannot be changed after creation."
        >
          <span className="text-[11px] sm:text-base">
            External side effect{editing ? " (immutable)" : ""}
          </span>
        </CheckChip>
        <CheckChip
          checked={form.requiresApproval}
          disabled={!operator.can_mutate}
          onChange={() => form.setRequiresApproval(v => !v)}
          title="When checked, the skill always requires human approval regardless of agent autonomy."
        >
          <span className="text-[11px] sm:text-base">
            Always requires human approval
          </span>
        </CheckChip>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-2 sm:mt-2.5">
        <Btn
          variant="primary"
          onClick={() => void form.submit()}
          disabled={form.busy === "submit" || !operator.can_mutate}
        >
          {form.busy === "submit"
            ? "Saving…"
            : editing
              ? "Save skill"
              : "Create skill"}
        </Btn>
        <Btn onClick={form.closeForm}>Cancel</Btn>
      </div>
    </div>
  );
}
