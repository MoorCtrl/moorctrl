"use client";

import {
  Btn,
  CheckChip,
  Field,
  InlineNote,
  TextInput
} from "../shared";
import { ErrorLine } from "../PanelChrome";
import type { OperatorsController } from "./useOperators";
import { X } from "lucide-react";

const OP_INPUT_CLS = "text-xs! sm:text-base!";

export function OperatorForm({ ctrl }: { ctrl: OperatorsController }) {
  const { editing, tabs } = ctrl;
  const viewingSelf = editing?.id === ctrl.selfID;
  return (
    <div className="mb-2 border border-l-2 border-border border-l-[var(--accent)] bg-[var(--tint-neutral)] px-2 py-1.5 sm:px-2.5 sm:py-2">
      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 sm:mb-2.5">
        <strong className="text-xs sm:text-base font-semibold text-text-primary">
          {editing ? `Edit operator · ${editing.email}` : "Add new operator"}
        </strong>
        <Btn variant="ghost" onClick={ctrl.closeForm}>
          <X size={13} /> Close
        </Btn>
      </div>
      {ctrl.formError && (
        <div className="mb-2">
          <ErrorLine>{ctrl.formError}</ErrorLine>
        </div>
      )}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-2 xl:grid-cols-3">
        <Field label="Email" required className="col-span-2 content-start sm:col-span-1">
          <TextInput
            value={ctrl.email}
            type="email"
            maxLength={254}
            disabled={Boolean(editing)}
            onChange={e => ctrl.setEmail(e.target.value)}
            placeholder="operator@example.com"
            className={OP_INPUT_CLS}
          />
        </Field>
        <Field label="First name" className="content-start">
          <TextInput
            value={ctrl.firstName}
            maxLength={80}
            onChange={e => ctrl.setFirstName(e.target.value)}
            placeholder="Ada"
            className={OP_INPUT_CLS}
          />
        </Field>
        <Field label="Last name" className="content-start">
          <TextInput
            value={ctrl.lastName}
            maxLength={80}
            onChange={e => ctrl.setLastName(e.target.value)}
            placeholder="Lovelace"
            className={OP_INPUT_CLS}
          />
        </Field>
        <Field
          label={editing ? "New password" : "Password"}
          required={!editing}
          className="col-span-2 content-start sm:col-span-1"
          hint={
            editing
              ? "Leave blank to keep the current password. Minimum 8 characters."
              : "Minimum 8 characters. For an existing moorctrl account, enter its current password to add it to this organization."
          }
        >
          <TextInput
            value={ctrl.password}
            type="password"
            maxLength={200}
            autoComplete="new-password"
            onChange={e => ctrl.setPassword(e.target.value)}
            placeholder={editing ? "unchanged" : "••••••••"}
            className={OP_INPUT_CLS}
          />
        </Field>
        <Field
          label="Super admin"
          className="col-span-2 content-start sm:col-span-1"
          hint="Super admins implicitly hold every console tab and every AI permission grant."
        >
          <CheckChip
            checked={ctrl.isSuperAdmin}
            onChange={() => ctrl.setIsSuperAdmin(v => !v)}
          >
            <span className="text-xs sm:text-base">Grant super-admin access</span>
          </CheckChip>
        </Field>
        {editing && (
          <Field
            label="Status"
            className="col-span-2 content-start sm:col-span-1"
            hint={
              viewingSelf
                ? "You cannot deactivate your own account."
                : "Inactive operators cannot sign in."
            }
          >
            <CheckChip
              checked={ctrl.isActive}
              disabled={viewingSelf}
              onChange={() => ctrl.setIsActive(v => !v)}
            >
              <span className="text-xs sm:text-base">Account active</span>
            </CheckChip>
          </Field>
        )}
      </div>
      <div className="mt-2 sm:mt-2.5">
        <div className="mb-1.5 text-xs sm:text-base font-semibold sm:font-bold text-text-primary">
          Console permissions
        </div>
        {ctrl.isSuperAdmin ? (
          <InlineNote>
            Super admins implicitly hold every console tab (
            {tabs.map(t => t.label).join(", ")}).
          </InlineNote>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-1 sm:hidden">
              {tabs.map(tab => {
                const checked = ctrl.permissions.includes(tab.key);
                return (
                  <label
                    key={tab.key}
                    title={tab.description}
                    className={`flex min-w-0 items-start gap-1.5 px-1.5 py-1 text-[11px] font-medium leading-snug ${checked ? "bg-tint-strong text-text-primary" : "bg-transparent text-text-secondary"}`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => ctrl.togglePermission(tab.key)}
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-[var(--accent)]"
                    />
                    <span className="min-w-0 font-semibold">{tab.label}</span>
                  </label>
                );
              })}
            </div>
            <div className="hidden flex-wrap gap-1.5 sm:flex">
              {tabs.map(tab => (
                <CheckChip
                  key={tab.key}
                  checked={ctrl.permissions.includes(tab.key)}
                  onChange={() => ctrl.togglePermission(tab.key)}
                  title={tab.description}
                >
                  <span className="font-semibold">{tab.label}</span>
                  <span className="font-mono text-sm sm:text-base text-text-muted">{tab.key}</span>
                </CheckChip>
              ))}
            </div>
          </>
        )}
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        <Btn
          variant="primary"
          onClick={() => void ctrl.submit()}
          disabled={ctrl.busy === "submit"}
        >
          {ctrl.busy === "submit"
            ? "Saving…"
            : editing
              ? "Save operator"
              : "Create operator"}
        </Btn>
        <Btn onClick={ctrl.closeForm}>Cancel</Btn>
      </div>
    </div>
  );
}
