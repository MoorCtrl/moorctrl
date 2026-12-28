"use client";

import { Pencil, Trash2 } from "lucide-react";
import type { Contact } from "@/lib/api";
import { fmtDate } from "@/components/ui";
import { TonePill } from "@/components/control-plane/shared";
import { SoftBtn } from "@/components/console/kit/controls";
import { Table, TableScroll, TBody, Td, Th, THead, Tr } from "@/components/console/kit/table";
import { consentTone } from "./contact-utils";

export function ContactsTable({
  contacts,
  canMutate,
  busy,
  onToggleConsent,
  onEdit,
  onDelete,
}: {
  contacts: Contact[];
  canMutate: boolean;
  busy: string;
  onToggleConsent: (c: Contact) => void;
  onEdit: (c: Contact) => void;
  onDelete: (c: Contact) => void;
}) {
  return (
    <>
      {/* Mobile: compact contact rows */}
      <div className="mt-2 grid gap-1.5 md:hidden">
        {contacts.map(c => (
          <div key={c.id} className="min-w-0 bg-tint px-2 py-1.5">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                  <span className="min-w-0 wrap-anywhere text-xs font-semibold leading-tight text-text-primary">
                    {c.name || "Unnamed contact"}
                  </span>
                  {!c.is_active && (
                    <span className="bg-[var(--tint-neutral-strong)] px-1 py-0.5 font-mono text-[9px] font-medium leading-none text-text-muted">
                      inactive
                    </span>
                  )}
                  {c.tags.slice(0, 3).map(t => (
                    <span
                      key={t}
                      className="bg-[var(--tint-neutral-strong)] px-1 py-0.5 font-mono text-[9px] font-medium leading-none text-[var(--tone-iris)]"
                    >
                      {t}
                    </span>
                  ))}
                  {c.tags.length > 3 && (
                    <span className="font-mono text-[9px] text-text-muted">+{c.tags.length - 3}</span>
                  )}
                </div>
                <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] leading-snug">
                  <span className="font-mono font-semibold text-[var(--tone-blue-bright)]">{c.phone}</span>
                  {c.email && <span className="min-w-0 max-w-full truncate text-text-secondary">{c.email}</span>}
                </div>
              </div>
              <TonePill tone={consentTone(c.consent_status)} dot className="shrink-0">
                {c.consent_status}
              </TonePill>
            </div>
            {canMutate && (
              <div className="mt-1 flex flex-wrap items-center gap-1">
                <SoftBtn
                  tone={c.consent_status === "unsubscribed" ? "green" : "amber"}
                  onClick={() => onToggleConsent(c)}
                  disabled={busy !== ""}
                  title={
                    c.consent_status === "unsubscribed"
                      ? "Record consent again"
                      : "Record an opt-out (unsubscribed)"
                  }
                >
                  {busy === `${c.id}:consent`
                    ? "Saving…"
                    : c.consent_status === "unsubscribed"
                      ? "Resubscribe"
                      : "Unsubscribe"}
                </SoftBtn>
                <SoftBtn onClick={() => onEdit(c)} disabled={busy !== ""} title="Edit contact">
                  <Pencil size={11} aria-hidden="true" /> Edit
                </SoftBtn>
                <SoftBtn
                  tone="red"
                  onClick={() => onDelete(c)}
                  disabled={busy !== ""}
                  title="Delete contact"
                  aria-label={`Delete ${c.name || c.phone}`}
                >
                  <Trash2 size={11} aria-hidden="true" />
                </SoftBtn>
                {c.consent_source && (
                  <span className="ml-auto min-w-0 max-w-full truncate text-[10px] text-text-muted">
                    {c.consent_source}
                  </span>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Desktop: unchanged table */}
      <div className="hidden md:block">
        <TableScroll className="mt-3" label="Contacts">
          <Table className="min-w-[1060px]">
            <THead>
              <tr>
                <Th>Name</Th>
                <Th>Phone</Th>
                <Th>Email</Th>
                <Th>Consent</Th>
                <Th>Source</Th>
                <Th>Tags</Th>
                <Th>Updated</Th>
                <Th>Actions</Th>
              </tr>
            </THead>
            <TBody>
              {contacts.map(c => (
                <Tr key={c.id}>
                  <Td>
                    <span className="break-words text-sm sm:text-base font-semibold leading-snug text-text-primary">
                      {c.name || "Unnamed contact"}
                    </span>
                    {!c.is_active && (
                      <span className="ml-1.5 inline-flex items-center bg-[var(--tint-neutral-strong)] px-1.5 py-0.5 font-mono text-sm sm:text-base font-medium leading-normal text-text-muted">
                        inactive
                      </span>
                    )}
                  </Td>
                  <Td className="break-words font-mono font-semibold text-[var(--tone-blue-bright)]">
                    {c.phone}
                  </Td>
                  <Td className="break-words font-medium text-text-secondary">
                    {c.email || <span className="text-text-muted">None</span>}
                  </Td>
                  <Td>
                    <TonePill tone={consentTone(c.consent_status)} dot>{c.consent_status}</TonePill>
                  </Td>
                  <Td className="break-words font-medium text-text-secondary">
                    {c.consent_source || <span className="text-text-muted">None</span>}
                  </Td>
                  <Td>
                    {c.tags.length === 0 ? (
                      <span className="font-medium text-text-muted">None</span>
                    ) : (
                      <div className="flex min-w-0 flex-wrap gap-1.5">
                        {c.tags.map(t => (
                          <span
                            key={t}
                            className="inline-flex items-center whitespace-nowrap bg-[var(--tint-neutral-strong)] px-2 py-0.5 font-mono text-sm sm:text-base font-medium leading-normal text-[var(--tone-iris)]"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    )}
                  </Td>
                  <Td className="whitespace-nowrap font-medium text-text-muted">
                    {fmtDate(c.updated_at)}
                  </Td>
                  <Td>
                    {canMutate && (
                      <div className="flex flex-col items-start gap-1.5">
                        <SoftBtn
                          tone={c.consent_status === "unsubscribed" ? "green" : "amber"}
                          onClick={() => onToggleConsent(c)}
                          disabled={busy !== ""}
                          title={
                            c.consent_status === "unsubscribed"
                              ? "Record consent again"
                              : "Record an opt-out (unsubscribed)"
                          }
                        >
                          {busy === `${c.id}:consent`
                            ? "Saving…"
                            : c.consent_status === "unsubscribed"
                              ? "Resubscribe"
                              : "Unsubscribe"}
                        </SoftBtn>
                        <div className="flex items-center gap-1.5">
                          <SoftBtn
                            onClick={() => onEdit(c)}
                            disabled={busy !== ""}
                            title="Edit contact"
                          >
                            <Pencil size={12} aria-hidden="true" /> Edit
                          </SoftBtn>
                          <SoftBtn
                            tone="red"
                            onClick={() => onDelete(c)}
                            disabled={busy !== ""}
                            title="Delete contact"
                            aria-label={`Delete ${c.name || c.phone}`}
                          >
                            <Trash2 size={12} aria-hidden="true" />
                          </SoftBtn>
                        </div>
                      </div>
                    )}
                  </Td>
                </Tr>
              ))}
            </TBody>
          </Table>
        </TableScroll>
      </div>
    </>
  );
}
