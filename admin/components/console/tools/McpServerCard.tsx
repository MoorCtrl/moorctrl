"use client";

import { Globe, Lock, Pencil, Power, RefreshCw, Trash2 } from "lucide-react";
import type { MCPServer } from "@/lib/api";
import { fmtDate } from "@/components/ui";
import { Badge, Btn, PermissionChips } from "@/components/control-plane/shared";
import { AgentOffer } from "./AgentOffer";
import { mcpStatusTone, schemaSummary, type ToolHandlers } from "./tool-utils";

export function McpServerCard({
  server,
  handlers,
}: {
  server: MCPServer;
  handlers: ToolHandlers;
}) {
  const { canMutate, rowBusy, catalog, agentsFor } = handlers;
  const offered = agentsFor(server.required_permissions);
  const busy = rowBusy === `mcp:${server.id}`;
  const info = server.server_info as { name?: string; version?: string } | undefined;
  const enabledCount = server.tools.filter(t => t.enabled).length;

  return (
    <div className="bg-[var(--tint-neutral)] p-2 sm:p-3">
      <div className="mb-1 flex flex-wrap items-center gap-1 sm:gap-1.5">
        <strong className="break-all text-[13px] font-semibold leading-tight text-[var(--tone-iris)] sm:text-base sm:leading-normal">{server.name}</strong>
        <Badge tone="#f472b6">MCP</Badge>
        <Badge tone="var(--tone-slate)">mcp_{server.slug}_*</Badge>
        <Badge tone={mcpStatusTone(server.status)}>{server.status}</Badge>
        <PermissionChips keys={server.required_permissions} catalog={catalog} max={3} />
        {canMutate && (
          <div className="ml-auto flex flex-wrap items-center gap-1">
            <Btn
              onClick={() => handlers.onRefreshMcp(server)}
              disabled={rowBusy !== ""}
              title="Re-run initialize and tools/list on this MCP server"
            >
              <RefreshCw size={11} aria-hidden="true" /> {busy ? "Working…" : "Refresh"}
            </Btn>
            <Btn
              onClick={() => handlers.onEditMcp(server)}
              disabled={rowBusy !== ""}
              title={`Edit ${server.name}`}
            >
              <Pencil size={11} aria-hidden="true" /> Edit
            </Btn>
            <Btn
              onClick={() => handlers.onToggleMcp(server)}
              disabled={rowBusy !== ""}
              title={server.status === "disabled" ? "Enable this MCP server" : "Stop offering this server's tools"}
            >
              <Power size={11} aria-hidden="true" /> {server.status === "disabled" ? "Enable" : "Disable"}
            </Btn>
            <Btn
              variant="danger"
              onClick={() => handlers.onDeleteMcp(server)}
              disabled={rowBusy !== ""}
              aria-label={`Delete ${server.name}`}
              title={`Delete ${server.name}`}
            >
              <Trash2 size={11} aria-hidden="true" />
            </Btn>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-medium leading-snug text-text-muted sm:gap-x-3 sm:gap-y-1 sm:text-base sm:leading-normal">
        <span className="inline-flex min-w-0 max-w-full items-center gap-1">
          <Globe size={10} className="shrink-0" aria-hidden="true" /> <code className="break-all">{server.url}</code>
        </span>
        <span className="inline-flex items-center gap-1">
          <Lock size={10} aria-hidden="true" />{" "}
          {server.has_headers ? `headers: ${server.header_names.join(", ")} (values hidden)` : "no custom headers"}
        </span>
        <span>{server.tools.length} tool{server.tools.length === 1 ? "" : "s"} · {enabledCount} enabled</span>
        {server.protocol_version && <span>protocol {server.protocol_version}</span>}
        {info?.name && <span>server {info.name}{info.version ? ` v${info.version}` : ""}</span>}
        <span>last refreshed: {server.last_refreshed_at ? fmtDate(server.last_refreshed_at) : "never"}</span>
      </div>

      {server.last_error && (
        <div className="mt-1 text-[11px] font-medium leading-snug text-[var(--tone-error)] sm:text-base sm:leading-normal">
          Last error: {server.last_error}
        </div>
      )}

      {server.tools.length === 0 ? (
        <div className="mt-1.5 text-[11px] font-medium leading-snug text-text-muted sm:mt-2 sm:text-base sm:leading-normal">
          No tools discovered yet. Click Refresh after the MCP server exposes tools.
        </div>
      ) : (
        <div className="mt-1.5 grid gap-1 bg-[var(--tint-neutral-strong)] p-1.5 sm:mt-2 sm:p-2">
          {server.tools.map(tool => {
            const toolBusy = rowBusy === `x:${server.id}:${tool.name}`;
            const toolOffered = agentsFor(server.required_permissions);
            return (
              <div key={tool.name} className="flex items-start gap-1.5 py-0.5 sm:gap-2">
                <input
                  type="checkbox"
                  aria-label={`Enable ${tool.exposed_name}`}
                  checked={tool.enabled}
                  disabled={!canMutate || rowBusy !== ""}
                  onChange={() => handlers.onToggleMcpTool(server, tool)}
                  title={tool.enabled ? "Enabled: offered to permitted agents" : "Disabled: hidden from agents"}
                  className="mt-0.5 shrink-0 accent-[var(--btn-primary-bg)]"
                />
                <div className={`min-w-0 flex-1 ${tool.enabled ? "" : "opacity-55"}`}>
                  <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                    <strong className="break-all font-mono text-xs font-semibold leading-tight text-[var(--tone-orange)] sm:text-base">
                      {tool.exposed_name}
                    </strong>
                    {tool.name !== tool.exposed_name && (
                      <span className="break-all font-mono text-[10px] leading-tight text-text-muted sm:text-base">← {tool.name}</span>
                    )}
                    {!tool.enabled && <Badge tone="var(--tone-slate)">disabled</Badge>}
                    {toolBusy && <span className="text-[10px] text-text-muted sm:text-base">Saving…</span>}
                  </div>
                  {tool.description && (
                    <div className="text-[11px] font-medium leading-snug text-text-secondary sm:text-base">{tool.description}</div>
                  )}
                  <div className="break-words text-[10px] font-medium leading-snug text-text-muted sm:text-base sm:leading-normal">
                    params: <code className="break-all">{schemaSummary(tool.input_schema)}</code>
                    {tool.enabled && toolOffered.length > 0 && <> · offered to {toolOffered.map(a => a.name).join(", ")}</>}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {server.tools.length > 0 && (
        <div className="mt-1.5 sm:mt-2">
          <AgentOffer agents={offered} />
        </div>
      )}
    </div>
  );
}
