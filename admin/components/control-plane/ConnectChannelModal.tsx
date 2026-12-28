"use client";

import Link from "next/link";
import type { ChannelConnection } from "@/lib/api";
import { Btn, Notice } from "./shared";
import { ErrorLine } from "./PanelChrome";
import { ModalFrame } from "./ModalFrame";
import { ChannelPhotonForm } from "./connect/ChannelPhotonForm";
import { ChannelRowCard } from "./connect/ChannelRowCard";
import { useConnectChannel } from "./connect/useConnectChannel";
import { MessageSquare, X } from "lucide-react";

type Props = {
  open: boolean;
  canMutate: boolean;
  initialChannels: ChannelConnection[];
  managed?: boolean;
  managedReady?: boolean;
  sharedNumber?: string;
  onClose: () => void;
  onChanged: () => Promise<void> | void;
  notify: (msg: string) => void;
};

export function ConnectChannelModal({
  open,
  canMutate,
  initialChannels,
  managed,
  managedReady,
  sharedNumber,
  onClose,
  onChanged,
  notify
}: Props) {
  const ctrl = useConnectChannel({
    open,
    canMutate,
    initialChannels,
    managed,
    managedReady,
    sharedNumber,
    onClose,
    onChanged,
    notify
  });
  const managedView = ctrl.effectiveManaged;

  return (
    <ModalFrame
      open={open}
      label="Connect SMS / iMessage"
      onClose={onClose}
      accentClass="border-l-[#a78bfa]"
      maxWidthClass="max-w-[740px]"
    >
      <div className="flex items-start justify-between gap-1.5 border-b border-border bg-[var(--tint-neutral)] px-2 py-1.5 sm:gap-2 sm:px-2.5 sm:py-2">
        <div className="min-w-0">
          <div className="m-0 flex items-center gap-1.5 font-mono text-[13px] font-semibold uppercase tracking-wide text-text-primary sm:text-base sm:tracking-widest">
            <MessageSquare size={12} /> Connect SMS / iMessage
          </div>
          <p className="mb-0 mt-0.5 text-xs leading-snug text-text-muted sm:text-base sm:leading-normal">
            {managedView ? (
              <>
                moorCtlr hosts SMS / iMessage for you. No provider API key needed.
                Enable your channel and your AI agents can text customers.
                {sharedNumber ? (
                  <>
                    {" "}
                    Text{" "}
                    <strong className="text-text-secondary">{sharedNumber}</strong>{" "}
                    to reach the shared moorCtlr line.
                  </>
                ) : null}
              </>
            ) : (
              <>
                Connect a{" "}
                <strong className="text-text-secondary">Photon</strong> project
                and moorCtlr can send and receive iMessage, SMS/RCS, WhatsApp,
                Telegram and email for your agents. API keys and webhook signing
                secrets are encrypted at rest and never returned.
              </>
            )}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close channel dialog"
          className="inline-flex shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap bg-bg-secondary px-2 py-1 text-[11px] font-medium leading-normal text-text-primary enabled:hover:bg-bg-hover disabled:cursor-not-allowed disabled:opacity-[0.55] sm:px-2.5 sm:py-1.5 sm:text-base"
        >
          <X size={11} /> Close
        </button>
      </div>

      <div className="px-2 py-1.5 sm:px-2.5 sm:py-2">
        {ctrl.rowError && (
          <div className="mb-1.5">
            <Notice tone="error">{ctrl.rowError}</Notice>
          </div>
        )}
        {ctrl.rowNotice && (
          <div className="mb-1.5">
            <Notice tone="success">{ctrl.rowNotice}</Notice>
          </div>
        )}

        {ctrl.channels.length > 0 && (
          <div className="mb-2">
            <div className="mb-1 font-mono text-[10px] font-semibold uppercase tracking-wide text-text-secondary sm:mb-1.5 sm:text-base sm:tracking-widest">
              Connected channels
            </div>
            {ctrl.channels.map(c => (
              <ChannelRowCard
                key={c.id}
                c={c}
                ctrl={ctrl}
                canMutate={canMutate}
                sharedNumber={sharedNumber}
              />
            ))}
            {!managedView && (
              <div className="text-[11px] leading-snug text-text-muted sm:text-base sm:leading-normal">
                In Photon, set the webhook destination to the URL above (events
                such as <code>message.received</code>). Inbound events appear in{" "}
                <Link
                  href="/jobs"
                  onClick={onClose}
                  className="inline-flex items-center gap-0.5 text-[11px] font-medium text-accent no-underline hover:underline sm:text-base"
                >
                  Jobs &amp; Events
                </Link>{" "}
                and refresh the Last webhook field automatically.
              </div>
            )}
          </div>
        )}

        {!canMutate ? (
          <Notice tone="info">
            Read-only: connecting or changing messaging channels requires the
            Agent Operations console permission.
          </Notice>
        ) : managedView ? (
          <div>
            {ctrl.formError && (
              <div className="mb-1.5">
                <ErrorLine>{ctrl.formError}</ErrorLine>
              </div>
            )}
            {!ctrl.effectiveManagedReady ? (
              <Notice tone="warning">
                moorCtlr-hosted SMS / iMessage is not configured on this server
                yet.
              </Notice>
            ) : ctrl.channels.length > 0 ? (
              <div>
                <div className="text-[11px] leading-snug text-text-muted sm:text-base sm:leading-normal">
                  SMS / iMessage is enabled. Use the controls above to disable,
                  re-enable or remove the channel.
                </div>
                <div className="mt-1.5 flex gap-1.5 sm:mt-2">
                  <Btn onClick={onClose}>Close</Btn>
                </div>
              </div>
            ) : (
              <>
                <div className="mb-1 font-mono text-[10px] font-semibold uppercase tracking-wide text-text-secondary sm:mb-1.5 sm:text-base sm:tracking-widest">
                  Enable SMS / iMessage
                </div>
                <div className="border border-border bg-tint-strong px-2 py-2 sm:px-3 sm:py-3">
                  <div className="text-xs font-semibold leading-snug text-text-primary sm:text-base">
                    moorCtlr-hosted SMS / iMessage
                  </div>
                  <p className="mb-0 mt-0.5 text-xs leading-snug text-text-muted sm:mt-1 sm:text-base sm:leading-relaxed">
                    No Photon project ID, API key or webhook to configure.
                    moorCtlr runs the messaging bridge for you so your AI agents
                    can send and receive iMessage and SMS. The first channel
                    becomes the default.
                  </p>
                  {sharedNumber && (
                    <p className="mb-0 mt-1 text-xs leading-snug text-text-primary sm:mt-1.5 sm:text-base sm:leading-relaxed">
                      Shared moorCtlr line:{" "}
                      <strong className="font-mono">{sharedNumber}</strong>
                    </p>
                  )}
                  <div className="mt-2 flex flex-wrap items-center gap-1.5 sm:mt-3 sm:gap-2">
                    <Btn
                      variant="primary"
                      onClick={() => void ctrl.submit()}
                      disabled={ctrl.busy !== ""}
                    >
                      <MessageSquare size={12} />{" "}
                      {ctrl.busy === "submit"
                        ? "Enabling…"
                        : "Enable SMS / iMessage"}
                    </Btn>
                    <Btn onClick={onClose}>Cancel</Btn>
                  </div>
                </div>
              </>
            )}
          </div>
        ) : (
          <ChannelPhotonForm ctrl={ctrl} onClose={onClose} />
        )}
      </div>
    </ModalFrame>
  );
}
