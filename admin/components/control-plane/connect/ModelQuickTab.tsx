"use client";

import { Btn } from "../shared";
import { OLLAMA_COMMAND } from "./connectModelUtils";
import type { ConnectModelController } from "./useConnectModel";
import { Check, Copy, LogIn, RefreshCw, Zap } from "lucide-react";

export function ModelQuickTab({ ctrl }: { ctrl: ConnectModelController }) {
  const { scanningLocal, localList } = ctrl;
  return (
    <div>
      <div className="border border-border bg-[var(--tint-neutral)] px-2 py-2 sm:px-4 sm:py-4">
        <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
          <div className="flex min-w-0 items-start gap-2 sm:gap-3">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center bg-[var(--tint-neutral-strong)] text-[var(--accent)] sm:h-10 sm:w-10">
              <LogIn size={18} aria-hidden="true" className="sm:h-5 sm:w-5" />
            </span>
            <div className="min-w-0">
              <h3 className="m-0 text-[13px] font-semibold leading-snug text-text-primary sm:text-base">
                OpenRouter
              </h3>
              <p className="mb-0 mt-0.5 text-xs leading-snug text-text-muted sm:text-base sm:leading-relaxed">
                One-click sign-in. Fetches models automatically.
              </p>
            </div>
          </div>
          <Btn
            variant="primary"
            onClick={() => void ctrl.startOpenRouterOAuth()}
            className="w-full justify-center sm:w-auto"
          >
            <LogIn size={14} aria-hidden="true" /> Sign in with OpenRouter
          </Btn>
        </div>
      </div>

      <div className="mb-1.5 mt-2.5 flex flex-wrap items-center justify-between gap-1.5 sm:mb-2 sm:mt-4 sm:gap-2">
        <h3 className="m-0 font-mono text-[10px] font-medium uppercase tracking-wide text-text-muted sm:text-base sm:tracking-wider">
          Local servers
        </h3>
        <Btn variant="secondary" onClick={() => void ctrl.scanLocal()} disabled={scanningLocal}>
          <RefreshCw size={12} aria-hidden="true" />{" "}
          {scanningLocal ? "Scanning…" : "Rescan"}
        </Btn>
      </div>

      {scanningLocal && localList.length === 0 ? (
        <div className="border border-border bg-[var(--tint-neutral)] px-2 py-2 text-xs text-text-muted sm:px-4 sm:py-3 sm:text-base">
          Looking for local Ollama, LM Studio, vLLM and llama.cpp servers on this
          machine…
        </div>
      ) : (
        <div className="grid gap-1.5 sm:gap-2">
          {localList.map(c => {
            const hasModels = c.models.length > 0;
            const command = c.preset === "ollama" ? OLLAMA_COMMAND : "";
            const key = c.base_url || c.name;
            const ready = c.already_connected || hasModels;
            return (
              <div key={key} className="border border-border bg-[var(--tint-neutral)] px-2 py-2 sm:px-4 sm:py-3">
                <div className="flex flex-wrap items-start justify-between gap-2 sm:gap-3">
                  <div className="flex min-w-0 items-start gap-2 sm:gap-3">
                    <span
                      aria-hidden="true"
                      className={`mt-1 inline-block h-2 w-2 shrink-0 sm:mt-1.5 sm:h-2.5 sm:w-2.5 ${ready ? "bg-[var(--tone-green-strong)]" : "bg-[var(--tone-slate)]"}`}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 sm:gap-x-2">
                        <strong className="text-xs font-semibold leading-snug text-text-primary sm:text-base">
                          {c.name}
                        </strong>
                        <span className="break-all font-mono text-[10px] leading-normal text-text-muted sm:text-base">
                          {c.base_url}
                        </span>
                      </div>
                      <div className="mt-0.5 text-[11px] leading-snug text-text-muted sm:text-base sm:leading-normal">
                        {c.already_connected
                          ? "Connected"
                          : hasModels
                            ? `${c.models.length} model${c.models.length === 1 ? "" : "s"} available`
                            : "No models loaded"}
                      </div>
                      {!c.already_connected && !hasModels && command && (
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5 sm:mt-2 sm:gap-2">
                          <code className="max-w-full break-all bg-[var(--bg-secondary)] px-1.5 py-0.5 font-mono text-[10px] leading-normal text-text-primary sm:px-2 sm:py-1 sm:text-base">
                            {command}
                          </code>
                          <Btn onClick={() => void ctrl.copyCommand(command, key)}>
                            {ctrl.copiedKey === key ? (
                              <Check size={12} aria-hidden="true" />
                            ) : (
                              <Copy size={12} aria-hidden="true" />
                            )}
                            {ctrl.copiedKey === key ? "Copied" : "Copy"}
                          </Btn>
                        </div>
                      )}
                      {!c.already_connected && !hasModels && !command && (
                        <div className="mt-0.5 text-[11px] leading-snug text-text-muted sm:mt-1 sm:text-base sm:leading-normal">
                          Start the server with a model loaded, then rescan.
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 sm:gap-2">
                    {!c.already_connected && hasModels && (
                      <Btn
                        variant="primary"
                        onClick={() => void ctrl.connectLocal(c)}
                        disabled={ctrl.localBusy !== "" || ctrl.busy !== ""}
                      >
                        <Zap size={12} aria-hidden="true" />{" "}
                        {ctrl.localBusy === c.base_url ? "Connecting…" : "Connect"}
                      </Btn>
                    )}
                    {!c.already_connected && (
                      <Btn onClick={() => ctrl.prefillLocal(c)} disabled={ctrl.localBusy !== ""}>
                        Prefill
                      </Btn>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
