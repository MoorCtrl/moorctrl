"use client";

import { useCallback, useMemo, useState } from "react";
import { adminAPI, CustomTool, MCPServer, MCPTool } from "@/lib/api";
import { useConsole } from "@/contexts/ConsoleContext";
import { extractErr } from "@/components/ui";
import { RefreshButton } from "@/components/console/kit/controls";
import { CustomToolModal, MCPModal, ToolTestModal } from "@/components/control-plane/ToolModals";
import { BuiltinToolsSection } from "@/components/console/tools/BuiltinToolsSection";
import { ConnectedToolsSection } from "@/components/console/tools/ConnectedToolsSection";
import type { ToolHandlers } from "@/components/console/tools/tool-utils";

export function ToolsPage() {
  const { overview, reload, notify } = useConsole();
  const { runtime, catalog, operator } = overview;
  const canMutate = operator.can_mutate;
  const customTools = overview.connected_tools?.custom_tools || [];
  const mcpServers = overview.connected_tools?.mcp_servers || [];

  const [refreshing, setRefreshing] = useState(false);
  const [rowError, setRowError] = useState("");
  const [rowBusy, setRowBusy] = useState("");
  const [customModal, setCustomModal] = useState<{ open: boolean; tool: CustomTool | null }>({ open: false, tool: null });
  const [mcpModal, setMcpModal] = useState<{ open: boolean; server: MCPServer | null }>({ open: false, server: null });
  const [testTool, setTestTool] = useState<CustomTool | null>(null);
  const [search, setSearch] = useState("");
  const [permFilter, setPermFilter] = useState("all");
  const [minAgents, setMinAgents] = useState(0);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await reload();
      setRowError("");
    } catch (e: unknown) {
      setRowError(extractErr(e));
    } finally {
      setRefreshing(false);
    }
  }, [reload]);

  const builtinTools = useMemo(
    () => runtime.tools.filter(t => !t.source || t.source === "builtin"),
    [runtime.tools],
  );

  const agentsFor = useCallback(
    (perms: string[]) => overview.agents.filter(a => perms.every(p => a.effective_permissions.includes(p))),
    [overview.agents],
  );

  const activeAgents = overview.agents.filter(a => a.status === "active").length;
  const toolPermissionKeys = useMemo(
    () => Array.from(new Set(builtinTools.flatMap(t => t.required_permissions))),
    [builtinTools],
  );
  const maxAgents = useMemo(
    () => builtinTools.reduce((max, tool) => Math.max(max, agentsFor(tool.required_permissions).length), 0),
    [builtinTools, agentsFor],
  );
  const filteredBuiltin = useMemo(() => {
    const query = search.trim().toLowerCase();
    return builtinTools.filter(tool => {
      if (query) {
        const haystack = `${tool.name} ${tool.description} ${tool.required_permissions.join(" ")}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      if (permFilter === "none") {
        if (tool.required_permissions.length > 0) return false;
      } else if (permFilter !== "all" && !tool.required_permissions.includes(permFilter)) {
        return false;
      }
      return agentsFor(tool.required_permissions).length >= minAgents;
    });
  }, [builtinTools, search, permFilter, minAgents, agentsFor]);

  const permByKey = useMemo(() => new Map(catalog.ai_permissions.map(p => [p.key, p])), [catalog.ai_permissions]);

  const toggleCustomStatus = async (tool: CustomTool) => {
    setRowBusy(`custom:${tool.id}`); setRowError("");
    try {
      const next = tool.status === "active" ? "disabled" : "active";
      await adminAPI.updateCustomTool(tool.id, { status: next });
      notify(`Tool ${tool.name} ${next === "active" ? "enabled" : "disabled"}.`);
      await reload();
    } catch (e: unknown) {
      setRowError(extractErr(e));
    } finally {
      setRowBusy("");
    }
  };

  const removeCustom = async (tool: CustomTool) => {
    if (!window.confirm(`Delete custom tool “${tool.name}”? Agents will no longer be offered it.`)) return;
    setRowBusy(`custom:${tool.id}`); setRowError("");
    try {
      await adminAPI.deleteCustomTool(tool.id);
      notify(`Tool ${tool.name} deleted.`);
      await reload();
    } catch (e: unknown) {
      setRowError(extractErr(e));
    } finally {
      setRowBusy("");
    }
  };

  const refreshMCP = async (server: MCPServer) => {
    setRowBusy(`mcp:${server.id}`); setRowError("");
    try {
      const r = await adminAPI.refreshMCPServer(server.id);
      const srv = r.data.server;
      notify(`Refreshed “${srv.name}” · ${srv.tools.length} tool${srv.tools.length === 1 ? "" : "s"} (${srv.tools.filter(t => t.enabled).length} enabled).`);
      await reload();
    } catch (e: unknown) {
      setRowError(extractErr(e));
      await reload();
    } finally {
      setRowBusy("");
    }
  };

  const toggleMCPStatus = async (server: MCPServer) => {
    setRowBusy(`mcp:${server.id}`); setRowError("");
    try {
      const next = server.status === "disabled" ? "connected" : "disabled";
      await adminAPI.updateMCPServer(server.id, { status: next });
      notify(`MCP server ${server.name} ${next === "connected" ? "enabled" : "disabled"}.`);
      await reload();
    } catch (e: unknown) {
      setRowError(extractErr(e));
    } finally {
      setRowBusy("");
    }
  };

  const removeMCP = async (server: MCPServer) => {
    if (!window.confirm(`Delete MCP server “${server.name}” and remove its ${server.tools.length} tool${server.tools.length === 1 ? "" : "s"}?`)) return;
    setRowBusy(`mcp:${server.id}`); setRowError("");
    try {
      await adminAPI.deleteMCPServer(server.id);
      notify(`MCP server ${server.name} deleted.`);
      await reload();
    } catch (e: unknown) {
      setRowError(extractErr(e));
    } finally {
      setRowBusy("");
    }
  };

  const toggleMCPTool = async (server: MCPServer, target: MCPTool) => {
    const enabled = server.tools.filter(t => (t.name === target.name ? !t.enabled : t.enabled)).map(t => t.name);
    setRowBusy(`x:${server.id}:${target.name}`); setRowError("");
    try {
      await adminAPI.updateMCPServer(server.id, { enabled_tools: enabled });
      notify(`${target.exposed_name} ${target.enabled ? "disabled" : "enabled"}.`);
      await reload();
    } catch (e: unknown) {
      setRowError(extractErr(e));
    } finally {
      setRowBusy("");
    }
  };

  const handlers: ToolHandlers = {
    canMutate,
    rowBusy,
    catalog: catalog.ai_permissions,
    agentsFor,
    onTest: tool => setTestTool(tool),
    onEditCustom: tool => setCustomModal({ open: true, tool }),
    onToggleCustom: tool => { void toggleCustomStatus(tool); },
    onDeleteCustom: tool => { void removeCustom(tool); },
    onRefreshMcp: server => { void refreshMCP(server); },
    onEditMcp: server => setMcpModal({ open: true, server }),
    onToggleMcp: server => { void toggleMCPStatus(server); },
    onDeleteMcp: server => { void removeMCP(server); },
    onToggleMcpTool: (server, tool) => { void toggleMCPTool(server, tool); },
  };

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-2 sm:gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <h1 className="m-0 text-base font-semibold leading-tight tracking-tight text-text-primary sm:text-4xl">
              Tool Registry
            </h1>
            <span className="bg-[var(--tint-neutral-strong)] px-1.5 py-0.5 font-mono text-[10px] font-medium leading-normal sm:px-2 sm:text-base">
              <span className="text-[var(--tone-blue-bright)]">{runtime.tools.length} tools</span>
              <span className="text-text-muted"> · </span>
              <span className="text-[var(--tone-green-strong)]">
                {activeAgents} active {activeAgents === 1 ? "agent" : "agents"}
              </span>
            </span>
          </div>
          <p className="m-0 mt-1 text-[11px] font-medium leading-snug text-text-muted sm:mt-1.5 sm:text-base">
            Built-in runtime tools, HTTP endpoints, and MCP servers gated by agent grants.
          </p>
        </div>
        <RefreshButton onClick={() => { void refresh(); }} busy={refreshing} />
      </div>

      <ConnectedToolsSection
        customTools={customTools}
        mcpServers={mcpServers}
        rowError={rowError}
        handlers={handlers}
        onAddCustom={() => setCustomModal({ open: true, tool: null })}
        onAddMcp={() => setMcpModal({ open: true, server: null })}
      />

      <BuiltinToolsSection
        builtinTools={builtinTools}
        filteredBuiltin={filteredBuiltin}
        toolPermissionKeys={toolPermissionKeys}
        maxAgents={maxAgents}
        permByKey={permByKey}
        agentsFor={agentsFor}
        search={search}
        onSearch={setSearch}
        permFilter={permFilter}
        onPermFilter={setPermFilter}
        minAgents={minAgents}
        onMinAgents={setMinAgents}
      />

      <CustomToolModal
        open={customModal.open}
        tool={customModal.tool}
        catalog={catalog.ai_permissions}
        grantable={operator.grantable_ai_permissions}
        onClose={() => setCustomModal({ open: false, tool: null })}
        onSaved={async () => { await reload(); }}
        notify={notify}
      />
      <MCPModal
        open={mcpModal.open}
        server={mcpModal.server}
        catalog={catalog.ai_permissions}
        grantable={operator.grantable_ai_permissions}
        onClose={() => setMcpModal({ open: false, server: null })}
        onSaved={async () => { await reload(); }}
        notify={notify}
      />
      <ToolTestModal
        open={testTool !== null}
        tool={testTool}
        onClose={() => setTestTool(null)}
        onTested={async () => { await reload(); }}
      />
    </div>
  );
}
