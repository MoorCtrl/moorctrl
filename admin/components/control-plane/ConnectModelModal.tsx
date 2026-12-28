"use client";

import type { ProviderConnection } from "@/lib/api";
import { Btn, Notice } from "./shared";
import { ModalFrame } from "./ModalFrame";
import { ModelManualTab } from "./connect/ModelManualTab";
import { ModelQuickTab } from "./connect/ModelQuickTab";
import { useConnectModel } from "./connect/useConnectModel";
import { Cloud, X } from "lucide-react";

type Props = {
  open: boolean;
  canMutate: boolean;
  initialProviders: ProviderConnection[];
  onClose: () => void;
  onChanged: () => Promise<void> | void;
  notify: (msg: string) => void;
};

export function ConnectModelModal({
  open,
  canMutate,
  initialProviders,
  onClose,
  onChanged,
  notify
}: Props) {
  const ctrl = useConnectModel({
    open,
    canMutate,
    initialProviders,
    onClose,
    onChanged,
    notify
  });

  const tabClass = (active: boolean) =>
    `cursor-pointer border-0 bg-transparent px-0 py-2 text-xs leading-normal transition-colors duration-150 sm:py-3 sm:text-base ${
      active
        ? "font-semibold text-[var(--accent)] underline decoration-2 underline-offset-[7px] sm:underline-offset-[11px]"
        : "font-medium text-text-secondary hover:text-text-primary"
    }`;

  return (
    <ModalFrame open={open} label="Connect a model" onClose={onClose}>
      <div className="flex items-start justify-between gap-2 border-b border-border bg-[var(--tint-neutral)] px-2 py-1.5 sm:gap-3 sm:px-4 sm:py-3">
        <div className="min-w-0">
          <h2 className="m-0 flex items-center gap-1.5 text-sm font-semibold leading-snug tracking-tight text-text-primary sm:gap-2 sm:text-lg">
            <Cloud size={16} aria-hidden="true" className="shrink-0" /> Connect a model
          </h2>
          <p className="mb-0 mt-0.5 text-xs leading-snug text-text-muted sm:mt-1 sm:text-base sm:leading-normal">
            Keys are encrypted at rest and never returned.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close connect model dialog"
          className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center border-0 bg-transparent text-text-secondary transition-colors duration-150 hover:bg-[var(--bg-hover)] hover:text-text-primary sm:h-8 sm:w-8"
        >
          <X size={16} aria-hidden="true" className="sm:h-[18px] sm:w-[18px]" />
        </button>
      </div>

      {canMutate && (
        <div className="flex items-center gap-3 border-b border-border px-2 sm:gap-4 sm:px-4">
          <button
            type="button"
            onClick={() => ctrl.setTab("quick")}
            aria-pressed={ctrl.tab === "quick"}
            className={tabClass(ctrl.tab === "quick")}
          >
            Quick Connect
          </button>
          <button
            type="button"
            onClick={() => ctrl.setTab("manual")}
            aria-pressed={ctrl.tab === "manual"}
            className={tabClass(ctrl.tab === "manual")}
          >
            Manual / API Key
          </button>
        </div>
      )}

      <div className="px-2 py-2 sm:px-4 sm:py-4">
        {ctrl.rowError && (
          <div className="mb-2 sm:mb-3">
            <Notice tone="error">{ctrl.rowError}</Notice>
          </div>
        )}
        {ctrl.rowNotice && (
          <div className="mb-2 sm:mb-3">
            <Notice tone="success">{ctrl.rowNotice}</Notice>
          </div>
        )}

        {!canMutate ? (
          <Notice tone="info">
            Read-only: connecting or changing models requires the Agent
            Operations console permission.
          </Notice>
        ) : ctrl.tab === "quick" ? (
          <ModelQuickTab ctrl={ctrl} />
        ) : (
          <ModelManualTab ctrl={ctrl} />
        )}
      </div>

      <div className="flex flex-wrap items-center justify-end gap-1.5 border-t border-border px-2 py-2 sm:gap-2 sm:px-4 sm:py-3">
        <Btn onClick={onClose}>Cancel</Btn>
        {canMutate && (
          <Btn
            variant="primary"
            onClick={() => void ctrl.submit()}
            disabled={ctrl.busy !== "" || ctrl.tab !== "manual"}
            title={
              ctrl.tab !== "manual"
                ? "Switch to Manual / API Key to connect a custom endpoint"
                : undefined
            }
          >
            <Cloud size={14} aria-hidden="true" />{" "}
            {ctrl.busy === "submit" ? "Connecting…" : "Connect Model"}
          </Btn>
        )}
      </div>
    </ModalFrame>
  );
}
