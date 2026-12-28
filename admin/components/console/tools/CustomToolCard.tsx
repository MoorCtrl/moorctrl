"use client";

import { Clock, Globe, Lock, Pencil, Play, Power, Trash2 } from "lucide-react";
import type { CustomTool } from "@/lib/api";
import { fmtDate } from "@/components/ui";
import { Badge, Btn, PermissionChips } from "@/components/control-plane/shared";
import { AgentOffer } from "./AgentOffer";
import type { ToolHandlers } from "./tool-utils";

export function CustomToolCard({
  tool,
  handlers,
}: {
  tool: CustomTool;
  handlers: ToolHandlers;
}) {
  const { canMutate, rowBusy, catalog, agentsFor } = handlers;
  const offered = agentsFor(tool.required_permissions);
  const busy = rowBusy === `custom:${tool.id}`;

  return (
    <div className="bg-[var(--tint-neutral)] p-2 sm:p-3">
      <div className="mb-1 flex flex-wrap items-center gap-1 sm:gap-1.5">
        <strong className="break-all font-mono text-[13px] font-semibold leading-tight text-[var(--tone-orange)] sm:text-base sm:leading-normal">
          {tool.name}
        </strong>
        <Badge tone="var(--tone-blue-bright)">custom HTTP</Badge>
        <Badge tone="#a78bfa">{tool.method}</Badge>
        <Badge tone={tool.status === "active" ? "var(--tone-green-strong)" : "var(--tone-slate)"}>
          {tool.status}
        </Badge>
        <PermissionChips keys={tool.required_permissions} catalog={catalog} max={3} />
        {canMutate && (
          <div className="ml-auto flex flex-wrap items-center gap-1">
            <Btn
              onClick={() => handlers.onTest(tool)}
              disabled={rowBusy !== ""}
              title={`Send a test call to ${tool.name}`}
            >
              <Play size={11} aria-hidden="true" /> Test
            </Btn>
            <Btn
              onClick={() => handlers.onEditCustom(tool)}
              disabled={rowBusy !== ""}
              title={`Edit ${tool.name}`}
            >
              <Pencil size={11} aria-hidden="true" /> Edit
            </Btn>
            <Btn
              onClick={() => handlers.onToggleCustom(tool)}
              disabled={rowBusy !== ""}
              title={tool.status === "active" ? "Stop offering this tool to agents" : "Offer this tool to permitted agents again"}
            >
              <Power size={11} aria-hidden="true" />{" "}
              {busy ? "Saving…" : tool.status === "active" ? "Disable" : "Enable"}
            </Btn>
            <Btn
              variant="danger"
              onClick={() => handlers.onDeleteCustom(tool)}
              disabled={rowBusy !== ""}
              aria-label={`Delete ${tool.name}`}
              title={`Delete ${tool.name}`}
            >
              <Trash2 size={11} aria-hidden="true" />
            </Btn>
          </div>
        )}
      </div>
      <p className="mb-1 mt-0 text-xs font-medium leading-snug text-text-secondary sm:mb-1.5 sm:text-base">{tool.description}</p>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-medium leading-snug text-text-muted sm:gap-x-3 sm:gap-y-1 sm:text-base sm:leading-normal">
        <span className="inline-flex min-w-0 max-w-full items-center gap-1">
          <Globe size={10} className="shrink-0" aria-hidden="true" /> <code className="break-all">{tool.url}</code>
        </span>
        <span className="inline-flex items-center gap-1">
          <Lock size={10} aria-hidden="true" />{" "}
          {tool.has_headers ? `headers: ${tool.header_names.join(", ")} (values hidden)` : "no custom headers"}
        </span>
        <span className="inline-flex items-center gap-1">
          <Clock size={10} aria-hidden="true" /> timeout {Math.round(tool.timeout_ms / 1000)}s
        </span>
        <span>last tested: {tool.last_tested_at ? fmtDate(tool.last_tested_at) : "never"}</span>
      </div>
      {tool.last_error && (
        <div className="mt-1 text-[11px] font-medium leading-snug text-[var(--tone-error)] sm:text-base sm:leading-normal">
          Last call error: {tool.last_error}
        </div>
      )}
      <div className="mt-1.5 sm:mt-2">
        <AgentOffer agents={offered} />
      </div>
    </div>
  );
}
