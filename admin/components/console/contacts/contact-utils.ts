import type { Contact } from "@/lib/api";

export interface ContactDraft {
  name: string;
  phone: string;
  email: string;
  consentStatus: string;
  consentSource: string;
  tagsInput: string;
  notes: string;
}

export const EMPTY_CONTACT_DRAFT: ContactDraft = {
  name: "",
  phone: "",
  email: "",
  consentStatus: "subscribed",
  consentSource: "",
  tagsInput: "",
  notes: "",
};

export function contactDraftFrom(c: Contact): ContactDraft {
  return {
    name: c.name,
    phone: c.phone,
    email: c.email || "",
    consentStatus: c.consent_status,
    consentSource: c.consent_source || "",
    tagsInput: (c.tags || []).join(", "),
    notes: c.notes || "",
  };
}

export function consentTone(status: string): string {
  switch (status) {
    case "subscribed":
      return "var(--tone-green-strong)";
    case "pending":
      return "var(--tone-amber-strong)";
    case "unsubscribed":
      return "var(--tone-red-strong)";
    default:
      return "var(--tone-slate)";
  }
}
