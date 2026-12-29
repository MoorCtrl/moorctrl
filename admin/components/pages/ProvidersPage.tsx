"use client";

import { useConsole } from "@/contexts/ConsoleContext";
import { PageHeader } from "@/components/PageHeader";
import { ProvidersPanel } from "@/components/control-plane/ProvidersPanel";
import { Badge } from "@/components/control-plane/shared";
import { Cloud } from "lucide-react";

export function ProvidersPage() {
  const { overview, reload, notify } = useConsole();
  const healthy = overview.runtime.providers_count;
  return (
    <div>
      <PageHeader
        icon={<Cloud size={19} />}
        title="Model Providers"
        subtitle="Connect OpenAI-compatible or Anthropic models. Keys are encrypted and write-only."
        badge={
          <Badge wrap tone="var(--tone-blue-bright)">
            <Cloud size={11} /> {healthy} connection{healthy === 1 ? "" : "s"}
            <span className="hidden sm:inline">
              {" · "}
              {healthy === 0
                ? "no provider connected"
                : `default ${overview.runtime.connection_name || "Environment"}`}
            </span>
          </Badge>
        }
      />
      <ProvidersPanel overview={overview} reload={reload} notify={notify} />
    </div>
  );
}
