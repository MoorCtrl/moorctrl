"use client";

import { Notice } from "../shared";
import { PRESETS } from "../providerPresets";
import type { ProviderKind } from "@/lib/api";
import { FIELD_INPUT, FIELD_LABEL } from "./connectModelUtils";
import { ModelAdvancedFields } from "./ModelAdvancedFields";
import type { ConnectModelController } from "./useConnectModel";

export function ModelManualTab({ ctrl }: { ctrl: ConnectModelController }) {
  return (
    <div>
      {ctrl.formError && (
        <div className="mb-2 sm:mb-3">
          <Notice tone="error">{ctrl.formError}</Notice>
        </div>
      )}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-1 sm:gap-4 md:grid-cols-2">
        <label className="grid gap-1 sm:gap-1.5">
          <span className={FIELD_LABEL}>Provider Preset</span>
          <select
            value={ctrl.presetID}
            onChange={e => ctrl.applyPreset(e.target.value)}
            aria-label="Provider preset"
            className={FIELD_INPUT}
          >
            {PRESETS.map(p => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-1 sm:gap-1.5">
          <span className={FIELD_LABEL}>
            Connection Name <span className="text-[var(--tone-orange)]">*</span>
          </span>
          <input
            value={ctrl.name}
            maxLength={80}
            onChange={e => ctrl.setName(e.target.value)}
            placeholder="e.g. Local vLLM, OpenAI production"
            className={FIELD_INPUT}
          />
        </label>
        <label className="grid gap-1 sm:gap-1.5">
          <span className={FIELD_LABEL}>API Key</span>
          <input
            value={ctrl.apiKey}
            type="password"
            maxLength={500}
            autoComplete="new-password"
            onChange={e => ctrl.setApiKey(e.target.value)}
            placeholder="sk-... (optional)"
            className={FIELD_INPUT}
          />
        </label>
        <label className="grid gap-1 sm:gap-1.5">
          <span className={FIELD_LABEL}>API Protocol</span>
          <select
            value={ctrl.kind}
            onChange={e => ctrl.setKind(e.target.value as ProviderKind)}
            className={FIELD_INPUT}
          >
            <option value="openai-compatible">OpenAI-compatible</option>
            <option value="anthropic">Anthropic Messages API</option>
          </select>
        </label>
        <label className="col-span-2 grid gap-1 sm:col-span-1 sm:gap-1.5 md:col-span-2">
          <span className={FIELD_LABEL}>
            Base URL <span className="text-[var(--tone-orange)]">*</span>
          </span>
          <input
            value={ctrl.baseURL}
            maxLength={500}
            onChange={e => ctrl.setBaseURL(e.target.value)}
            placeholder={
              ctrl.kind === "anthropic"
                ? "https://api.anthropic.com"
                : "https://api.openai.com/v1"
            }
            className={FIELD_INPUT}
          />
        </label>
      </div>

      <label className="mt-2 inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium leading-normal text-text-primary sm:mt-4 sm:gap-2 sm:text-base">
        <input
          type="checkbox"
          checked={ctrl.isDefault}
          onChange={e => ctrl.setIsDefault(e.target.checked)}
          className="h-3.5 w-3.5 accent-[var(--btn-primary-bg)] sm:h-4 sm:w-4"
        />
        Set as default connection
      </label>

      <ModelAdvancedFields ctrl={ctrl} />
    </div>
  );
}
