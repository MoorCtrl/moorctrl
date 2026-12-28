"use client";

import {
  Btn,
  CheckChip,
  InlineNote
} from "../shared";
import { ErrorLine } from "../PanelChrome";
import { PRESETS } from "../providerPresets";
import type { ProviderKind } from "@/lib/api";
import type { ProviderFormController } from "./useProviderForm";
import { ProviderModelsEditor } from "./ProviderModelsEditor";
import { PROVIDER_INPUT_CLS, ProviderField } from "./providerFormUi";
import { X } from "lucide-react";

export function ProviderForm({
  form,
  canMutate
}: {
  form: ProviderFormController;
  canMutate: boolean;
}) {
  const { editing } = form;
  return (
    <div className="mt-2 border border-l-2 border-border border-l-[var(--accent)] bg-[var(--tint-neutral)] px-2 py-2 sm:px-2.5">
      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-1.5 sm:mb-2.5 sm:gap-2">
        <strong className="text-[13px] font-semibold text-text-primary sm:text-base">
          {editing ? `Edit connection · ${editing.name}` : "New provider connection"}
        </strong>
        <Btn variant="ghost" onClick={form.closeForm}>
          <X size={13} /> Close
        </Btn>
      </div>
      {form.formError && (
        <div className="mb-1.5 sm:mb-2">
          <ErrorLine>{form.formError}</ErrorLine>
        </div>
      )}

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-2 xl:grid-cols-3">
        {!editing && (
          <ProviderField
            label="Provider preset"
            className="col-span-2 sm:col-span-1"
            hideHintOnMobile
            hint={
              form.selectedPreset && form.selectedPreset.id !== "custom"
                ? "Fills the protocol and base URL. You can adjust anything below."
                : "Point at any OpenAI-compatible or Anthropic-compatible endpoint."
            }
          >
            <select
              value={form.presetID}
              onChange={e => form.applyPreset(e.target.value)}
              className={PROVIDER_INPUT_CLS}
            >
              {PRESETS.map(p => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </ProviderField>
        )}
        <ProviderField
          label="Connection name"
          required
          hideHintOnMobile
          hint="Shown when choosing a provider to run an agent."
        >
          <input
            value={form.name}
            maxLength={80}
            onChange={e => form.setName(e.target.value)}
            placeholder="e.g. Local vLLM, OpenAI production"
            className={PROVIDER_INPUT_CLS}
          />
        </ProviderField>
        <ProviderField
          label="API protocol"
          required
          hideHintOnMobile
          hint="OpenAI-compatible covers OpenAI and most hosted or local servers. Anthropic uses the native Messages API."
        >
          <select
            value={form.kind}
            onChange={e => form.setKind(e.target.value as ProviderKind)}
            className={PROVIDER_INPUT_CLS}
          >
            <option value="openai-compatible">OpenAI-compatible</option>
            <option value="anthropic">Anthropic Messages API</option>
          </select>
        </ProviderField>
        <ProviderField
          label="Base URL"
          required
          className="col-span-2 sm:col-span-1"
          hideHintOnMobile
          hint="Include the version prefix if your provider expects it (for example …/v1)."
        >
          <input
            value={form.baseURL}
            maxLength={500}
            onChange={e => form.setBaseURL(e.target.value)}
            placeholder={
              form.kind === "anthropic"
                ? "https://api.anthropic.com"
                : "https://api.openai.com/v1"
            }
            className={PROVIDER_INPUT_CLS}
          />
        </ProviderField>
        <ProviderField
          label="API key"
          className="col-span-2 sm:col-span-1"
          hint={
            editing?.has_api_key
              ? `A key is saved (${editing.api_key_hint}). Leave blank to keep it, or enter a new value to replace it.`
              : "Optional for keyless local servers. Stored encrypted and never returned by the API."
          }
        >
          <input
            value={form.apiKey}
            type="password"
            maxLength={500}
            autoComplete="new-password"
            disabled={form.clearKey}
            onChange={e => form.setApiKey(e.target.value)}
            placeholder={
              editing?.has_api_key
                ? `Saved ${editing.api_key_hint} — leave blank to keep`
                : "sk-… (optional)"
            }
            className={PROVIDER_INPUT_CLS}
          />
        </ProviderField>
        {editing?.has_api_key ? (
          <ProviderField
            label="Saved key"
            className="col-span-2 sm:col-span-1"
            hideHintOnMobile
            hint="Tick to remove the stored key (for example before switching to a keyless local server)."
          >
            <CheckChip
              checked={form.clearKey}
              onChange={() => {
                form.setClearKey(v => !v);
                form.setApiKey("");
              }}
            >
              Remove saved API key
            </CheckChip>
          </ProviderField>
        ) : (
          <ProviderField
            label="Default connection"
            className="col-span-2 sm:col-span-1"
            hideHintOnMobile
            hint="The default connection is used when a run does not choose one; its default model is used when a run does not specify a model."
          >
            <CheckChip
              checked={form.isDefault || Boolean(editing?.is_default)}
              disabled={!editing || editing.is_default}
              onChange={() => form.setIsDefault(v => !v)}
            >
              {editing?.is_default ? "Currently the default" : "Use as default connection"}
            </CheckChip>
          </ProviderField>
        )}
      </div>

      <ProviderModelsEditor form={form} />

      <div className="mt-2 flex flex-wrap items-center gap-1.5 sm:gap-2">
        <Btn
          variant="primary"
          onClick={() => void form.submit()}
          disabled={form.busy !== "" || !canMutate}
        >
          {form.busy === "submit"
            ? "Saving…"
            : editing
              ? "Save connection"
              : "Create connection"}
        </Btn>
        <Btn onClick={form.closeForm}>Cancel</Btn>
        <InlineNote>
          {editing
            ? "Changes apply to the next run."
            : "The first connection automatically becomes the default."}
        </InlineNote>
      </div>
    </div>
  );
}
