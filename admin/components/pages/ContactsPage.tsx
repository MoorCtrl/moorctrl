"use client";

import { useCallback, useEffect, useState } from "react";
import { adminAPI, Contact, ContactInput } from "@/lib/api";
import { useConsole } from "@/contexts/ConsoleContext";
import { PageHeader } from "@/components/PageHeader";
import { extractErr } from "@/components/ui";
import { Badge, TextInput } from "@/components/control-plane/shared";
import { Contact as ContactIcon, Plus, Search } from "lucide-react";
import { RefreshButton } from "@/components/console/kit/controls";
import { ContactForm } from "@/components/console/contacts/ContactForm";
import { ContactsTable } from "@/components/console/contacts/ContactsTable";
import { ConsentPolicy } from "@/components/console/contacts/ConsentPolicy";
import {
  EMPTY_CONTACT_DRAFT, contactDraftFrom, type ContactDraft,
} from "@/components/console/contacts/contact-utils";

const NOTE_CLS =
  "mt-2 bg-[var(--tint-neutral)] px-2 py-1.5 text-[11px] font-medium leading-snug text-text-muted sm:mt-2.5 sm:px-3 sm:py-2.5 sm:text-base";

export function ContactsPage() {
  const { overview, notify } = useConsole();
  const canMutate = overview.operator.can_mutate;

  const [contacts, setContacts] = useState<Contact[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Contact | null>(null);
  const [draft, setDraft] = useState<ContactDraft>(EMPTY_CONTACT_DRAFT);
  const [busy, setBusy] = useState("");
  const [formError, setFormError] = useState("");

  const load = useCallback(async (spin = false) => {
    if (spin) setRefreshing(true);
    try {
      const r = await adminAPI.listContacts(query.trim(), 300);
      setContacts(r.data.contacts || []);
      setError("");
    } catch (e: unknown) {
      setError(extractErr(e));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [query]);

  useEffect(() => {
    const id = setTimeout(() => void load(), 200);
    return () => clearTimeout(id);
  }, [load]);

  useEffect(() => {
    const id = setInterval(() => void load(), 15000);
    return () => clearInterval(id);
  }, [load]);

  const setField = useCallback(
    <K extends keyof ContactDraft>(key: K, value: ContactDraft[K]) => {
      setDraft(cur => ({ ...cur, [key]: value }));
    },
    [],
  );

  const openCreate = () => {
    setEditing(null);
    setDraft(EMPTY_CONTACT_DRAFT);
    setFormError("");
    setFormOpen(true);
  };
  const openEdit = (c: Contact) => {
    setEditing(c);
    setDraft(contactDraftFrom(c));
    setFormError("");
    setFormOpen(true);
  };
  const closeForm = () => {
    setFormOpen(false);
    setEditing(null);
    setFormError("");
  };

  const submit = async () => {
    setBusy("submit");
    setFormError("");
    try {
      if (!draft.phone.trim()) throw new Error("Phone number is required.");
      const tags = draft.tagsInput.split(",").map(t => t.trim()).filter(Boolean);
      const payload: ContactInput = {
        name: draft.name.trim(),
        phone: draft.phone.trim(),
        email: draft.email.trim(),
        tags,
        notes: draft.notes.trim(),
        consent_status: draft.consentStatus,
        consent_source: draft.consentSource.trim(),
      };
      if (editing) {
        await adminAPI.updateContact(editing.id, payload);
        notify(`Contact ${draft.name.trim() || draft.phone.trim()} saved.`);
      } else {
        await adminAPI.createContact(payload);
        notify(`Contact ${draft.name.trim() || draft.phone.trim()} added.`);
      }
      closeForm();
      await load();
    } catch (e: unknown) {
      setFormError(extractErr(e));
    } finally {
      setBusy("");
    }
  };

  const toggleConsent = async (c: Contact) => {
    setBusy(`${c.id}:consent`);
    setError("");
    const next = c.consent_status === "unsubscribed" ? "subscribed" : "unsubscribed";
    try {
      await adminAPI.updateContact(c.id, {
        consent_status: next,
        consent_source: next === "subscribed" ? "updated by operator" : "operator opt-out (STOP)",
      });
      notify(`${c.name || c.phone} is now ${next}.`);
      await load();
    } catch (e: unknown) {
      setError(extractErr(e));
    } finally {
      setBusy("");
    }
  };

  const remove = async (c: Contact) => {
    if (!window.confirm(`Delete contact "${c.name || c.phone}"? Its conversations and messages will also be removed.`)) return;
    setBusy(`${c.id}:delete`);
    setError("");
    try {
      await adminAPI.deleteContact(c.id);
      notify(`Contact ${c.name || c.phone} deleted.`);
      await load();
    } catch (e: unknown) {
      setError(extractErr(e));
    } finally {
      setBusy("");
    }
  };

  const subscribed = contacts.filter(c => c.consent_status === "subscribed").length;
  const unsubscribed = contacts.filter(c => c.consent_status === "unsubscribed").length;

  return (
    <div>
      <PageHeader
        icon={<ContactIcon size={19} />}
        title="Contacts"
        subtitle="People your agents may message. Only contacts with consent status subscribed can receive agent messages; STOP replies switch a contact to unsubscribed automatically and START switches it back."
        badge={<Badge wrap tone="var(--tone-blue-bright)">{contacts.length} contacts · {subscribed} subscribed · {unsubscribed} unsubscribed</Badge>}
        onRefresh={() => load(true)}
        refreshing={refreshing}
      />
      {error && <div className="mb-2 text-xs leading-snug text-[var(--tone-error)] sm:text-base sm:leading-normal">{error}</div>}

      <section className="mt-3 sm:mt-4">
        <div className="flex flex-wrap items-start justify-between gap-2 sm:gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <h2 className="m-0 text-[15px] font-semibold leading-tight text-[var(--tone-iris)] sm:text-2xl">
                Contact List
              </h2>
              <span className="flex flex-wrap items-center gap-x-1 bg-[var(--tint-neutral-strong)] px-1.5 py-0.5 font-mono text-[10px] font-medium leading-normal sm:px-2 sm:text-base">
                <span className="text-text-primary">{contacts.length} contacts</span>
                <span className="text-text-muted">·</span>
                <span className="text-[var(--tone-green-strong)]">{subscribed} subscribed</span>
                <span className="text-text-muted">·</span>
                <span className="text-[var(--tone-red-strong)]">{unsubscribed} unsubscribed</span>
              </span>
            </div>
            <p className="m-0 mt-1 hidden text-xs font-medium leading-snug text-text-muted sm:block sm:text-base">
              Phone numbers are normalized (E.164 recommended) and unique per organization. Inbound messages from unknown numbers create a subscribed contact automatically.
            </p>
          </div>
          <div className="flex w-full flex-col gap-1.5 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:gap-2">
            <div className="flex w-full min-w-0 items-center gap-1.5 sm:w-[260px]">
              <Search size={13} className="shrink-0 text-text-muted" aria-hidden="true" />
              <TextInput
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search name, phone, email..."
                className="min-w-0 flex-1"
                aria-label="Search contacts"
              />
            </div>
            <div className="flex items-center gap-1.5">
              <RefreshButton onClick={() => { void load(true); }} busy={refreshing} />
              {canMutate && (
                <button
                  type="button"
                  onClick={openCreate}
                  className="inline-flex cursor-pointer items-center gap-1 bg-[var(--btn-primary-bg)] px-2.5 py-1 text-[11px] font-semibold leading-normal text-white transition-colors duration-150 hover:bg-[var(--btn-primary-hover)] sm:gap-1.5 sm:px-3.5 sm:py-2 sm:text-base"
                >
                  <Plus size={12} aria-hidden="true" className="sm:h-[13px] sm:w-[13px]" /> New contact
                </button>
              )}
            </div>
          </div>
        </div>

        {!canMutate && (
          <div className="mt-2 bg-[var(--tint-neutral)] px-2 py-1.5 text-[11px] font-medium leading-snug text-text-muted sm:mt-2.5 sm:px-3 sm:py-2 sm:text-base sm:leading-normal">
            Read-only: adding or changing contacts requires the Agent Operations console permission.
          </div>
        )}

        {formOpen && canMutate && (
          <ContactForm
            editing={editing}
            draft={draft}
            formError={formError}
            busy={busy}
            onChange={setField}
            onSubmit={() => { void submit(); }}
            onClose={closeForm}
          />
        )}

        {loading ? (
          <div className={NOTE_CLS}>Loading contacts…</div>
        ) : contacts.length === 0 ? (
          <div className={NOTE_CLS}>
            {query.trim()
              ? "No contacts match this search."
              : "No contacts yet. Add a contact or wait for an inbound SMS / iMessage. Inbound senders are added as subscribed contacts automatically."}
          </div>
        ) : (
          <ContactsTable
            contacts={contacts}
            canMutate={canMutate}
            busy={busy}
            onToggleConsent={c => { void toggleConsent(c); }}
            onEdit={openEdit}
            onDelete={c => { void remove(c); }}
          />
        )}
      </section>

      <ConsentPolicy />
    </div>
  );
}
