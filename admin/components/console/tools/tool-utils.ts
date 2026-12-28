import type {
  ControlPlaneAIPermission, ControlPlaneAgentView, CustomTool, MCPServer, MCPTool,
} from "@/lib/api";

export interface ToolHandlers {
  canMutate: boolean;
  rowBusy: string;
  catalog: ControlPlaneAIPermission[];
  agentsFor: (perms: string[]) => ControlPlaneAgentView[];
  onTest: (tool: CustomTool) => void;
  onEditCustom: (tool: CustomTool) => void;
  onToggleCustom: (tool: CustomTool) => void;
  onDeleteCustom: (tool: CustomTool) => void;
  onRefreshMcp: (server: MCPServer) => void;
  onEditMcp: (server: MCPServer) => void;
  onToggleMcp: (server: MCPServer) => void;
  onDeleteMcp: (server: MCPServer) => void;
  onToggleMcpTool: (server: MCPServer, tool: MCPTool) => void;
}

export function schemaSummary(schema: Record<string, unknown> | undefined): string {
  if (!schema || typeof schema !== "object") return "no parameters";
  const rawProps = (schema as { properties?: unknown }).properties;
  const props = rawProps && typeof rawProps === "object" && !Array.isArray(rawProps)
    ? Object.keys(rawProps as Record<string, unknown>)
    : [];
  if (props.length === 0) return "no parameters";
  const rawRequired = (schema as { required?: unknown }).required;
  const required = new Set(Array.isArray(rawRequired) ? rawRequired.map(String) : []);
  return props.map(p => `${p}${required.has(p) ? "*" : ""}`).join(", ");
}

export function mcpStatusTone(status: string): string {
  switch (status) {
    case "connected":
      return "var(--tone-green-strong)";
    case "error":
      return "var(--tone-red-strong)";
    case "disabled":
      return "var(--tone-slate)";
    default:
      return "var(--tone-slate)";
  }
}
