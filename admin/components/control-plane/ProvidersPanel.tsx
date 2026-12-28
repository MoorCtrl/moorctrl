"use client";

import type { ControlPlaneOverview } from "@/lib/api";
import { Panel } from "@/components/ui";
import {
  Badge,
  Btn,
  InlineNote,
  Notice,
  Toolbar
} from "./shared";
import { ErrorLine, SuccessLine } from "./PanelChrome";
import { ProviderForm } from "./providers/ProviderForm";
import { ProviderTable } from "./providers/ProviderTable";
import { useProviderForm } from "./providers/useProviderForm";
import { useProviderList } from "./providers/useProviderList";
import { Cloud, Plus } from "lucide-react";

type Props = {
  overview: ControlPlaneOverview;
  reload: () => Promise<void>;
  notify: (msg: string) => void;
};

export function ProvidersPanel({ overview, reload, notify }: Props) {
  const canMutate = overview.operator.can_mutate;
  const list = useProviderList();
  const form = useProviderForm({
    load: list.load,
    reload,
    notify,
    clearNotice: list.clearNotice
  });

  return (
    <div>
      <Panel
        title="Model providers"
        subtitle="Connect any model provider — OpenAI, Anthropic, Google Gemini, OpenRouter, Groq, Mistral, DeepSeek, xAI, vLLM, Ollama, LM Studio or any custom OpenAI-compatible endpoint. Pick the connection and model per run from Runs & telemetry."
        right={
          <Toolbar>
            <Badge>
              <Cloud size={11} /> {list.providers.length} connection
              {list.providers.length === 1 ? "" : "s"}
            </Badge>
            <Btn variant="primary" onClick={form.openCreate} disabled={!canMutate}>
              <Plus size={13} /> New connection
            </Btn>
          </Toolbar>
        }
      >
        {!canMutate && (
          <div className="mb-2 sm:mb-2.5">
            <Notice tone="info">
              Read-only: adding, changing or deleting provider connections
              requires the Agent Operations console permission.
            </Notice>
          </div>
        )}
        {list.envFallback && (
          <div className="mb-2 sm:mb-2.5">
            {list.envFallback.configured ? (
              <Notice tone="info">
                <strong>Environment fallback is available:</strong>{" "}
                {list.envSummary}. Connections saved here take precedence; the
                fallback is used only when no connection exists.
              </Notice>
            ) : (
              <Notice tone="warning">
                No environment fallback is configured. Add a provider connection
                so agents can run.
              </Notice>
            )}
          </div>
        )}
        <InlineNote>
          Provider API keys are encrypted at rest with AES-256-GCM and never
          returned by the API — only a masked suffix is shown. Leave the key
          blank for keyless local servers such as Ollama or vLLM. Running the
          server in Docker? Use{" "}
          <code>http://host.docker.internal:11434/v1</code> (or your host IP)
          instead of <code>localhost</code> to reach a provider on the host
          machine.
        </InlineNote>

        {list.notice && (
          <div className="mt-1.5 sm:mt-2.5">
            <SuccessLine>{list.notice}</SuccessLine>
          </div>
        )}
        {list.error && (
          <div className="mt-1.5 sm:mt-2.5">
            <ErrorLine>{list.error}</ErrorLine>
          </div>
        )}

        {form.formOpen && <ProviderForm form={form} canMutate={canMutate} />}
      </Panel>

      <ProviderTable
        providers={list.providers}
        loading={list.loading}
        canMutate={canMutate}
        busy={list.busy}
        onProbe={p => void list.probeNow(p)}
        onMakeDefault={p => void list.makeDefault(p, reload)}
        onEdit={form.openEdit}
        onRemove={p => void list.remove(p, reload)}
      />
    </div>
  );
}
