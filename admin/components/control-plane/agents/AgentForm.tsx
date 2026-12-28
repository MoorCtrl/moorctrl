"use client";

import { X } from "lucide-react";
import { Btn, Notice } from "../shared";
import { AgentGuardrailsCard } from "./AgentGuardrailsCard";
import { AgentIdentityCard } from "./AgentIdentityCard";
import { AgentPermissionsCard } from "./AgentPermissionsCard";
import type { AgentFormController } from "./useAgentForm";

export function AgentForm({ form }: { form: AgentFormController }) {
  const { editing, operator } = form;
  const submitting = form.busy === "submit";
  return (
    <div className="mt-2.5 sm:mt-3">
      <div className="mb-2 flex flex-wrap items-start justify-between gap-2 sm:mb-3">
        <div className="min-w-0">
          <strong className="text-[13px] sm:text-lg font-semibold text-text-primary">
            {editing ? `Edit agent: ${editing.name}` : "New AI agent"}
          </strong>
          <p className="m-0 mt-0.5 text-[11px] sm:text-base font-medium leading-snug text-text-muted">
            {editing
              ? "Update identity, guardrails, permissions and workflow stage coverage."
              : "Define who the agent is, what it may access and how it is added to a workflow."}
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
      {form.formError && <Notice tone="error">{form.formError}</Notice>}

      <div className="grid grid-cols-1 items-start gap-2 sm:gap-3 lg:grid-cols-2">
        <div className="grid min-w-0 gap-2 sm:gap-3">
          <AgentIdentityCard form={form} />
          <AgentGuardrailsCard form={form} />
        </div>
        <AgentPermissionsCard form={form} />
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-2 sm:mt-3">
        <Btn
          variant="primary"
          onClick={() => void form.submit()}
          disabled={submitting || !operator.can_mutate}
        >
          {submitting
            ? "Saving…"
            : editing
              ? "Save agent"
              : form.addToWorkflow
                ? "Create agent + workflow block"
                : "Create agent"}
        </Btn>
        <Btn onClick={form.closeForm}>Cancel</Btn>
      </div>
    </div>
  );
}
