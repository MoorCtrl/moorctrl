"use client";

import { Btn } from "../shared";
import type { ProviderFormController } from "./useProviderForm";
import { PROVIDER_INPUT_CLS, ProviderField } from "./providerFormUi";
import { Plus, RefreshCw, X } from "lucide-react";

export function ProviderModelsEditor({ form }: { form: ProviderFormController }) {
  return (
    <div className="mt-2 border border-border bg-[var(--tint-neutral)] px-2 py-1.5">
      <div className="mb-1.5 flex flex-wrap items-start justify-between gap-1.5 sm:gap-2">
        <div className="min-w-0">
          <div className="text-xs font-bold text-text-primary sm:text-base">Models</div>
          <div className="text-xs leading-snug text-text-muted sm:text-base sm:leading-normal">
            Fetch the list from the provider (uses the base URL and API key
            above) or add model ids manually. You can still type any model id
            when running an agent.
          </div>
        </div>
        <Btn
          onClick={() => void form.fetchModels()}
          disabled={form.busy !== "" || !form.baseURL.trim()}
        >
          <RefreshCw size={12} />{" "}
          {form.busy === "discover" ? "Fetching…" : "Fetch models"}
        </Btn>
      </div>
      {form.discoverNote && (
        <div className="mb-1.5 text-xs leading-snug text-[var(--tone-green-strong)] sm:text-base sm:leading-normal">
          {form.discoverNote}
        </div>
      )}
      <div className="mb-1.5 flex flex-wrap gap-1 sm:mb-2 sm:gap-1.5">
        {form.modelOptions.length === 0 ? (
          <span className="text-xs text-text-muted sm:text-base">
            No models yet — fetch them from the provider or add one below.
          </span>
        ) : (
          form.modelOptions.map(model => (
            <span
              key={model}
              className="inline-flex max-w-full items-center gap-1 border border-border bg-bg-secondary px-1.5 py-0.5 text-[10px] text-text-primary sm:text-base"
            >
              <span className="max-w-[200px] truncate font-mono sm:max-w-none" title={model}>
                {model}
              </span>
              <button
                type="button"
                onClick={() => form.removeModel(model)}
                title={`Remove ${model}`}
                aria-label={`Remove ${model}`}
                className="inline-flex cursor-pointer items-center border-0 bg-transparent p-0 text-text-muted hover:text-text-primary"
              >
                <X size={10} />
              </button>
            </span>
          ))
        )}
      </div>
      <div className="flex flex-wrap items-end gap-1.5">
        <div className="min-w-0 flex-[1_1_200px] sm:flex-[1_1_240px]">
          <ProviderField
            label="Add model id"
            hideHintOnMobile
            hint="Press Enter or click Add. Comma-separated values are split automatically."
          >
            <input
              value={form.modelInput}
              maxLength={500}
              onChange={e => form.setModelInput(e.target.value)}
              onKeyDown={e => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  form.addModel(form.modelInput);
                }
              }}
              placeholder="e.g. gpt-4o-mini, meta-llama/Llama-3.1-70B-Instruct, qwen2.5:14b"
              className={PROVIDER_INPUT_CLS}
            />
          </ProviderField>
        </div>
        <Btn
          onClick={() => form.addModel(form.modelInput)}
          disabled={!form.modelInput.trim()}
        >
          <Plus size={12} /> Add
        </Btn>
        <div className="min-w-0 flex-[1_1_240px]">
          <ProviderField
            label="Default model"
            hideHintOnMobile
            hint="Used when a run does not pick a model and the agent has no model override."
          >
            <select
              value={form.defaultModel}
              onChange={e => form.setDefaultModel(e.target.value)}
              disabled={form.modelOptions.length === 0}
              className={PROVIDER_INPUT_CLS}
            >
              <option value="">— none (choose at run time) —</option>
              {form.modelOptions.map(model => (
                <option key={model} value={model}>
                  {model}
                </option>
              ))}
            </select>
          </ProviderField>
        </div>
      </div>
    </div>
  );
}
