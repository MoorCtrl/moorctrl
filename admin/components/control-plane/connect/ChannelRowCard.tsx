"use client";

import type { ChannelConnection } from "@/lib/api";
import { fmtDate } from "@/components/ui";
import { Badge, Btn } from "../shared";
import { capabilityLabel, channelStatusTone, timeAgo } from "./channelUtils";
import type { ConnectChannelController } from "./useConnectChannel";
import { Copy, Power, Star, Trash2 } from "lucide-react";

export function ChannelRowCard({
  c,
  ctrl,
  canMutate,
  sharedNumber
}: {
  c: ChannelConnection;
  ctrl: ConnectChannelController;
  canMutate: boolean;
  sharedNumber?: string;
}) {
  const rowBusy = ctrl.rowBusy;
  const managed = ctrl.effectiveManaged;
  return (
    <div className="mb-1.5 border border-border bg-tint-strong px-1.5 py-1.5 sm:px-[7px]">
      <div className="flex flex-wrap items-center gap-1 text-xs sm:gap-1.5 sm:text-base">
        <strong className="min-w-0 truncate text-[13px] font-semibold text-text-primary sm:text-base">{c.name}</strong>
        {c.is_default ? (
          <Badge tone="var(--tone-blue-bright)">
            <Star size={9} /> default
          </Badge>
        ) : (
          <Badge tone="var(--tone-amber-strong)">not default</Badge>
        )}
        {managed ? (
          <Badge tone="var(--tone-teal)">moorctrl-hosted</Badge>
        ) : (
          <Badge tone="#a78bfa">Photon</Badge>
        )}
        <Badge tone={channelStatusTone(c.status)}>
          {c.status === "configured" ? "configured" : "disabled"}
        </Badge>
        {c.capabilities.map(cap => (
          <Badge key={cap} tone="var(--tone-slate)">
            {capabilityLabel(cap)}
          </Badge>
        ))}
        <span className="hidden flex-1 sm:block" />
        {canMutate && !c.is_default && (
          <Btn
            onClick={() => void ctrl.makeDefault(c)}
            disabled={rowBusy !== ""}
            title="Use this channel as the default"
          >
            <Star size={12} />{" "}
            {rowBusy === `${c.id}:default` ? "Saving…" : "Make default"}
          </Btn>
        )}
        {canMutate && (
          <Btn
            onClick={() => void ctrl.toggleStatus(c)}
            disabled={rowBusy !== ""}
            title={
              c.status === "disabled"
                ? "Enable this channel"
                : "Disable this channel without deleting it"
            }
          >
            <Power size={12} />{" "}
            {rowBusy === `${c.id}:status`
              ? "Saving…"
              : c.status === "disabled"
                ? "Enable"
                : "Disable"}
          </Btn>
        )}
        {canMutate && (
          <Btn
            variant="danger"
            onClick={() => void ctrl.remove(c)}
            disabled={rowBusy !== ""}
            title="Delete this channel connection"
            aria-label="Delete this channel connection"
          >
            {rowBusy === `${c.id}:delete` ? "Deleting…" : <Trash2 size={12} />}
          </Btn>
        )}
      </div>

      {managed ? (
        <div className="mt-1 flex flex-wrap gap-x-2 gap-y-0.5 text-[11px] leading-snug text-text-muted sm:mt-1.5 sm:gap-2 sm:text-base">
          <span>
            Managed by moorctrl · self-hosted Photon
            {sharedNumber ? ` · shared number ${sharedNumber}` : ""}
          </span>
          <span>
            Last webhook:{" "}
            {c.last_event_at
              ? `${fmtDate(c.last_event_at)} (${timeAgo(c.last_event_at)})`
              : "none yet"}
          </span>
        </div>
      ) : (
        <>
          <div className="mt-1 flex flex-wrap items-center gap-1 sm:mt-1.5 sm:gap-1.5">
            <div className="w-full shrink-0 font-mono text-[9px] uppercase tracking-wide text-text-muted sm:w-auto sm:min-w-24 sm:text-base sm:tracking-widest">
              Webhook URL
            </div>
            <input
              readOnly
              value={c.webhook_url}
              onFocus={e => e.currentTarget.select()}
              aria-label={`Webhook URL for ${c.name}`}
              className="min-w-0 flex-[1_1_160px] border border-border bg-bg-primary px-1.5 py-0.5 font-mono text-[10px] text-text-secondary sm:flex-[1_1_260px] sm:py-1 sm:text-base"
            />
            <Btn onClick={() => void ctrl.copyWebhook(c)} title="Copy webhook URL">
              <Copy size={12} /> {ctrl.copiedID === c.id ? "Copied" : "Copy"}
            </Btn>
          </div>
          <div className="mt-1 flex flex-wrap gap-x-2 gap-y-0.5 text-[11px] leading-snug text-text-muted sm:mt-1.5 sm:gap-2 sm:text-base sm:leading-normal">
            <span>
              Project <code>{c.project_id}</code>
            </span>
            <span>API key saved ({c.api_key_hint})</span>
            <span>
              Webhook secret{" "}
              {c.has_webhook_secret
                ? `saved (${c.webhook_secret_hint})`
                : "not set (unsigned webhooks accepted)"}
            </span>
            <span>
              Last webhook:{" "}
              {c.last_event_at
                ? `${fmtDate(c.last_event_at)} (${timeAgo(c.last_event_at)})`
                : "none yet"}
            </span>
          </div>
        </>
      )}
      {c.last_error && (
        <div className="mt-1 text-[11px] leading-snug text-[var(--tone-error)] sm:text-base sm:leading-normal">{c.last_error}</div>
      )}
    </div>
  );
}
