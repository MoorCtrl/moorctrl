"use client";

import { Btn } from "../shared";
import { FIELD_INPUT, FIELD_LABEL } from "./connectModelUtils";
import type { ConnectModelController } from "./useConnectModel";
import { ChevronDown, Plus, RefreshCw, X } from "lucide-react";

export function ModelAdvancedFields({ ctrl }: { ctrl: ConnectModelController }) {
  const open = ctrl.advancedOpen;
  return (
    <div className="mt-2 border-t border-border pt-2 sm:mt-4 sm:pt-3">
      <button
        type="button"
        onClick={() => ctrl.setAdvancedOpen(cur => !cur)}
        aria-expanded={open}
        className="flex w-full cursor-pointer items-center gap-1.5 border-0 bg-transparent px-0 py-1 text-left text-xs font-medium leading-normal text-text-secondary transition-colors duration-150 hover:text-text-primary sm:gap-2 sm:text-base"
      >
        <ChevronDown
          size={15}
          aria-hidden="true"
          className={`shrink-0 transition-transform duration-150 sm:h-4 sm:w-4 ${open ? "rotate-180" : "rotate-0"}`}
        />
        Advanced: Pre-load or pick default models (Optional)
      </button>

      {open && (
        <div className="mt-2 grid gap-2 sm:mt-3 sm:gap-3">
          <div className="flex flex-wrap items-center justify-between gap-1.5 sm:gap-2">
            <span className="text-xs leading-snug text-text-muted sm:text-base sm:leading-normal">
              Models fetch automatically on save. Fetch now to pre-load or pick a
              default model.
              {ctrl.selectedPreset && ctrl.selectedPreset.id === "custom"
                ? " Point at any OpenAI-compatible or Anthropic-compatible endpoint."
                : ""}
            </span>
            <Btn
              onClick={() => void ctrl.fetchModels()}
              disabled={ctrl.busy !== "" || !ctrl.baseURL.trim()}
            >
              <RefreshCw size={12} aria-hidden="true" />{" "}
              {ctrl.busy === "discover" ? "Fetching…" : "Fetch models"}
            </Btn>
          </div>
          {ctrl.discoverNote && (
            <div className="text-[11px] leading-snug text-[var(--tone-green-strong)] sm:text-base sm:leading-normal">
              {ctrl.discoverNote}
            </div>
          )}
          <div className="flex flex-wrap gap-1 sm:gap-1.5">
            {ctrl.modelOptions.length === 0 ? (
              <span className="text-xs leading-snug text-text-muted sm:text-base sm:leading-normal">
                No models yet — fetched automatically on save, or add one below.
              </span>
            ) : (
              ctrl.modelOptions.map(model => (
                <span
                  key={model}
                  className="inline-flex max-w-full items-center gap-1 border border-border bg-[var(--bg-secondary)] px-1.5 py-0.5 font-mono text-[10px] leading-normal text-text-primary sm:gap-1.5 sm:px-2 sm:py-1 sm:text-base"
                >
                  <span className="truncate">{model}</span>
                  <button
                    type="button"
                    onClick={() => ctrl.removeModel(model)}
                    aria-label={`Remove ${model}`}
                    className="inline-flex cursor-pointer items-center border-0 bg-transparent p-0 text-text-muted hover:text-text-primary"
                  >
                    <X size={11} aria-hidden="true" />
                  </button>
                </span>
              ))
            )}
          </div>
          <div className="grid grid-cols-1 gap-2 sm:gap-3 md:grid-cols-2">
            <label className="grid gap-1 sm:gap-1.5">
              <span className={FIELD_LABEL}>Add model id</span>
              <div className="flex items-center gap-1.5">
                <input
                  value={ctrl.modelInput}
                  maxLength={500}
                  onChange={e => ctrl.setModelInput(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      ctrl.addModel(ctrl.modelInput);
                    }
                  }}
                  placeholder="e.g. gpt-4o-mini, qwen2.5:14b"
                  className={FIELD_INPUT}
                />
                <Btn
                  onClick={() => ctrl.addModel(ctrl.modelInput)}
                  disabled={!ctrl.modelInput.trim()}
                >
                  <Plus size={12} aria-hidden="true" /> Add
                </Btn>
              </div>
            </label>
            <label className="grid gap-1 sm:gap-1.5">
              <span className={FIELD_LABEL}>Default model</span>
              <select
                value={ctrl.defaultModel}
                onChange={e => ctrl.setDefaultModel(e.target.value)}
                disabled={ctrl.modelOptions.length === 0}
                aria-label="Default model"
                className={FIELD_INPUT}
              >
                <option value="">— none (choose at run time) —</option>
                {ctrl.modelOptions.map(model => (
                  <option key={model} value={model}>
                    {model}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      )}
    </div>
  );
}
