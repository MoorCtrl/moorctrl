"use client";

import { Btn, CheckChip, Field, InlineNote } from "../shared";
import { ErrorLine } from "../PanelChrome";
import { CAPABILITIES } from "./channelUtils";
import type { ConnectChannelController } from "./useConnectChannel";
import { MessageSquare } from "lucide-react";

const PHOTON_INPUT =
  "w-full rounded-none border border-border bg-bg-primary px-2 py-1 font-[inherit] text-xs leading-snug text-text-primary outline-none placeholder:text-text-muted disabled:cursor-not-allowed disabled:opacity-55 sm:px-[9px] sm:py-[7px] sm:text-base sm:leading-normal";

export function ChannelPhotonForm({
  ctrl,
  onClose
}: {
  ctrl: ConnectChannelController;
  onClose: () => void;
}) {
  return (
    <>
      <div className="mb-1 font-mono text-[11px] font-semibold uppercase tracking-wide text-text-secondary sm:mb-1.5 sm:text-base sm:tracking-widest">
        {ctrl.channels.length > 0
          ? "Connect another Photon project"
          : "Connect Photon"}
      </div>
      {ctrl.formError && (
        <div className="mb-1.5">
          <ErrorLine>{ctrl.formError}</ErrorLine>
        </div>
      )}

      <div className="mb-2 border border-border bg-tint-strong px-2 py-1.5 text-[11px] leading-snug text-text-muted sm:px-[7px] sm:text-base sm:leading-normal">
        <strong className="text-text-secondary">Three steps:</strong> 1) In
        Photon create a project and copy its Project ID and project API key. 2)
        Paste them below and connect. 3) Copy the webhook URL from the connected
        channel and add it as the webhook destination in that Photon project.
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-2 xl:grid-cols-3">
        <Field
          label="Connection name"
          required
          hint={<span className="hidden sm:inline">Shown in the console and when choosing a channel.</span>}
        >
          <input
            value={ctrl.name}
            maxLength={80}
            onChange={e => ctrl.setName(e.target.value)}
            placeholder="e.g. Photon main"
            className={PHOTON_INPUT}
          />
        </Field>
        <Field label="Photon project ID" required hint={<span className="hidden sm:inline">Starts with pho_prj_.</span>}>
          <input
            value={ctrl.projectID}
            maxLength={120}
            onChange={e => ctrl.setProjectID(e.target.value)}
            placeholder="pho_prj_…"
            autoComplete="off"
            className={PHOTON_INPUT}
          />
        </Field>
        <Field
          label="Project API key"
          required
          hint={<span className="hidden sm:inline">Starts with pho_sk_. Write-only; stored encrypted.</span>}
          className="col-span-2 sm:col-span-1"
        >
          <input
            value={ctrl.apiKey}
            type="password"
            maxLength={500}
            onChange={e => ctrl.setAPIKey(e.target.value)}
            placeholder="pho_sk_…"
            autoComplete="new-password"
            className={PHOTON_INPUT}
          />
        </Field>
        <Field
          label="Webhook signing secret"
          hint={<span className="hidden sm:inline">Optional whsec_… secret. When saved, unsigned or tampered webhooks are rejected.</span>}
        >
          <input
            value={ctrl.webhookSecret}
            type="password"
            maxLength={500}
            onChange={e => ctrl.setWebhookSecret(e.target.value)}
            placeholder="whsec_… (optional)"
            autoComplete="new-password"
            className={PHOTON_INPUT}
          />
        </Field>
        <Field
          label="Default sender ID"
          hint={<span className="hidden sm:inline">Optional number or sender id (for example +15551234567) used when an agent sends without choosing one.</span>}
        >
          <input
            value={ctrl.senderID}
            maxLength={120}
            onChange={e => ctrl.setSenderID(e.target.value)}
            placeholder="+1555… or sender id"
            className={PHOTON_INPUT}
          />
        </Field>
        <Field
          label="Default channel"
          hint={
            <span className="hidden sm:inline">
              {ctrl.channels.length === 0
                ? "The first channel always becomes the default."
                : "The default channel is used when a workflow or agent does not pick one."}
            </span>
          }
          className="col-span-2 sm:col-span-1"
        >
          <CheckChip
            checked={ctrl.isDefault}
            onChange={() => ctrl.setIsDefault(v => !v)}
          >
            {ctrl.channels.length === 0
              ? "First channel becomes default"
              : "Use as default channel"}
          </CheckChip>
        </Field>
      </div>

      <div className="mt-2">
        <div className="mb-1 font-mono text-[10px] uppercase tracking-wide text-text-muted sm:text-base sm:tracking-widest">
          Capabilities
        </div>
        <div className="flex flex-wrap gap-1 sm:gap-1.5">
          {CAPABILITIES.map(cap => (
            <CheckChip
              key={cap.key}
              checked={ctrl.capabilities.includes(cap.key)}
              onChange={() => ctrl.toggleCapability(cap.key)}
            >
              {cap.label}
            </CheckChip>
          ))}
        </div>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-1.5 sm:mt-2.5 sm:gap-2">
        <Btn
          variant="primary"
          onClick={() => void ctrl.submit()}
          disabled={ctrl.busy !== ""}
        >
          <MessageSquare size={12} />{" "}
          {ctrl.busy === "submit" ? "Connecting…" : "Connect channel"}
        </Btn>
        <Btn onClick={onClose}>Cancel</Btn>
        <InlineNote>
          {ctrl.channels.length === 0
            ? "The first channel automatically becomes the default."
            : "The webhook URL is generated automatically after connecting."}
        </InlineNote>
      </div>
    </>
  );
}
