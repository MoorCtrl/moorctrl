"use client";

import { X } from "lucide-react";
import type { Contact } from "@/lib/api";
import { Btn, Field, FormGrid, InlineNote, Select, TextInput } from "@/components/control-plane/shared";
import type { ContactDraft } from "./contact-utils";

export function ContactForm({
  editing,
  draft,
  formError,
  busy,
  onChange,
  onSubmit,
  onClose,
}: {
  editing: Contact | null;
  draft: ContactDraft;
  formError: string;
  busy: string;
  onChange: <K extends keyof ContactDraft>(key: K, value: ContactDraft[K]) => void;
  onSubmit: () => void;
  onClose: () => void;
}) {
  return (
    <div className="mt-2 bg-[var(--tint-neutral)] p-2 sm:mt-3 sm:p-3">
      <div className="mb-1.5 flex flex-wrap items-start justify-between gap-1.5 sm:mb-2.5 sm:gap-2">
        <div className="min-w-0">
          <strong className="text-[13px] font-semibold leading-tight text-text-primary sm:text-lg sm:leading-normal">
            {editing ? `Edit contact: ${editing.phone}` : "New contact"}
          </strong>
          <p className="m-0 mt-0.5 text-[11px] font-medium leading-snug text-text-muted sm:text-base">
            Add a person your agents may message. Only subscribed contacts can receive messages.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex cursor-pointer items-center gap-1 bg-[var(--tint-neutral-strong)] px-2 py-1 text-[11px] font-medium leading-normal text-text-primary transition-colors duration-150 hover:bg-[var(--bg-hover)] sm:gap-1.5 sm:px-2.5 sm:py-1.5 sm:text-base"
        >
          <X size={12} aria-hidden="true" className="sm:h-[13px] sm:w-[13px]" /> Close
        </button>
      </div>

      {formError && (
        <div className="mb-1.5 whitespace-pre-wrap text-xs font-medium leading-snug text-[var(--tone-error)] sm:mb-2 sm:text-base sm:leading-normal">
          {formError}
        </div>
      )}

      <FormGrid cols={3}>
        <Field label="Name" hint="Used in the inbox and by agents.">
          <TextInput
            value={draft.name}
            maxLength={120}
            onChange={e => onChange("name", e.target.value)}
            placeholder="e.g. Guest One"
          />
        </Field>
        <Field label="Phone" required hint="E.164 format is recommended, e.g. +15551234567.">
          <TextInput
            value={draft.phone}
            maxLength={32}
            onChange={e => onChange("phone", e.target.value)}
            placeholder="+15551234567"
          />
        </Field>
        <Field label="Email" hint="Optional.">
          <TextInput
            value={draft.email}
            type="email"
            maxLength={254}
            onChange={e => onChange("email", e.target.value)}
            placeholder="guest@example.com"
          />
        </Field>
        <Field label="Consent status" hint="Only subscribed contacts can be messaged.">
          <Select
            value={draft.consentStatus}
            onChange={e => onChange("consentStatus", e.target.value)}
          >
            <option value="subscribed">subscribed</option>
            <option value="pending">pending</option>
            <option value="unsubscribed">unsubscribed (opted out)</option>
          </Select>
        </Field>
        <Field label="Consent source" hint="How consent was collected (optional).">
          <TextInput
            value={draft.consentSource}
            maxLength={200}
            onChange={e => onChange("consentSource", e.target.value)}
            placeholder="e.g. booking form, front desk"
          />
        </Field>
        <Field label="Tags" hint="Comma-separated labels, e.g. vip, wholesale, repeat.">
          <TextInput
            value={draft.tagsInput}
            maxLength={400}
            onChange={e => onChange("tagsInput", e.target.value)}
            placeholder="vip, repeat"
          />
        </Field>
      </FormGrid>

      <div className="mt-1.5 sm:mt-2.5">
        <Field label="Notes">
          <TextInput
            value={draft.notes}
            maxLength={1000}
            onChange={e => onChange("notes", e.target.value)}
            placeholder="Optional notes for your team"
          />
        </Field>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-1.5 sm:mt-2.5 sm:gap-2">
        <Btn variant="primary" onClick={onSubmit} disabled={busy !== ""}>
          {busy === "submit" ? "Saving…" : editing ? "Save contact" : "Add contact"}
        </Btn>
        <Btn onClick={onClose}>Cancel</Btn>
        <InlineNote>
          External opt-outs should be recorded as unsubscribed before any run.
        </InlineNote>
      </div>
    </div>
  );
}
