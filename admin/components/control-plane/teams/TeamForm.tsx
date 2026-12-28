"use client";

import { Notice } from "../shared";
import { X } from "lucide-react";
import { TeamGuardrailsCard } from "./TeamGuardrailsCard";
import { TeamIdentityCard } from "./TeamIdentityCard";
import { TeamMembersCard } from "./TeamMembersCard";
import { TeamPermissionsCard } from "./TeamPermissionsCard";
import type { TeamFormController } from "./useTeamForm";

export function TeamForm({ form }: { form: TeamFormController }) {
  const { editing, operator } = form;
  const submitting = form.busy === "submit";
  return (
    <div className="mt-2.5 sm:mt-3">
      <div className="mb-2 flex flex-wrap items-start justify-between gap-2 sm:mb-3">
        <div className="min-w-0">
          <strong className="text-[13px] sm:text-lg font-semibold text-text-primary">
            {editing ? `Edit team: ${editing.name}` : "New AI team"}
          </strong>
          <p className="m-0 mt-0.5 text-[11px] sm:text-base font-medium leading-snug text-text-muted">
            {editing
              ? "Update the team identity, members, permission ceiling and guardrails."
              : "Name the team, pick its members and choose what the team is allowed to do."}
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
          <TeamIdentityCard form={form} />
          <TeamGuardrailsCard form={form} />
        </div>
        <TeamPermissionsCard form={form} />
      </div>

      <div className="mt-2 sm:mt-3">
        <TeamMembersCard form={form} />
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-2 sm:mt-3">
        <button
          type="button"
          onClick={() => void form.submit()}
          disabled={submitting || !operator.can_mutate}
          className="inline-flex cursor-pointer items-center gap-1 bg-[var(--btn-primary-bg)] px-2.5 py-1.5 text-[11px] sm:gap-1.5 sm:px-3.5 sm:py-2 sm:text-base font-semibold leading-normal text-white transition-colors duration-150 hover:bg-[var(--btn-primary-hover)] disabled:cursor-not-allowed disabled:opacity-[0.55]"
        >
          {submitting
            ? "Saving…"
            : editing
              ? "Save team"
              : form.addToWorkflow
                ? "Create team + workflow block"
                : "Create team"}
        </button>
        <button
          type="button"
          onClick={form.closeForm}
          className="inline-flex cursor-pointer items-center gap-1 bg-[var(--tint-neutral-strong)] px-2.5 py-1.5 text-[11px] sm:gap-1.5 sm:px-3.5 sm:py-2 sm:text-base font-semibold leading-normal text-text-primary transition-colors duration-150 hover:bg-[var(--bg-hover)]"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
