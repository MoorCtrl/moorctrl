import { api } from "./http";

export interface RuntimeToolSummary {
  name: string;
  description: string;
  required_permissions: string[];
  source?: "builtin" | "http" | "mcp" | string;
}

// Connected runtime tools from the Tool Registry: operator-defined HTTP tools
// and remote MCP servers. Header values are write-only; only names are listed.
export interface CustomTool {
  id: string;
  name: string;
  description: string;
  method: "GET" | "POST";
  url: string;
  header_names: string[];
  has_headers: boolean;
  parameters: Record<string, unknown>;
  required_permissions: string[];
  timeout_ms: number;
  status: "active" | "disabled";
  last_tested_at: string | null;
  last_error: string;
  created_at: string;
  updated_at: string;
}

export interface CustomToolInput {
  name?: string;
  description?: string;
  method?: "GET" | "POST";
  url?: string;
  headers?: Record<string, string>;
  parameters?: Record<string, unknown>;
  required_permissions?: string[];
  timeout_ms?: number;
  status?: "active" | "disabled";
}

export interface CustomToolTestResult {
  ok: boolean;
  result: string;
  error: string;
  duration_ms: number;
  tool?: CustomTool;
}

export interface MCPTool {
  name: string;
  exposed_name: string;
  description: string;
  input_schema: Record<string, unknown>;
  enabled: boolean;
}

export interface MCPServer {
  id: string;
  name: string;
  slug: string;
  url: string;
  header_names: string[];
  has_headers: boolean;
  required_permissions: string[];
  status: "connected" | "error" | "disabled";
  tools: MCPTool[];
  protocol_version: string;
  server_info: Record<string, unknown>;
  last_refreshed_at: string | null;
  last_error: string;
  created_at: string;
  updated_at: string;
}

export interface MCPServerInput {
  name?: string;
  slug?: string;
  url?: string;
  headers?: Record<string, string>;
  required_permissions?: string[];
  enabled_tools?: string[];
  status?: "connected" | "disabled";
}

export interface ConnectedTools {
  custom_tools: CustomTool[];
  mcp_servers: MCPServer[];
}

export const toolsAPI = {
  // Connected runtime tools (custom HTTP tools + remote MCP servers)
  createCustomTool: (data: CustomToolInput) => api.post<{ tool: CustomTool }>("/admin/agent/tools", data),
  updateCustomTool: (id: string, data: CustomToolInput) => api.patch<{ tool: CustomTool }>(`/admin/agent/tools/${id}`, data),
  deleteCustomTool: (id: string) => api.delete<{ ok: boolean }>(`/admin/agent/tools/${id}`),
  testCustomTool: (id: string, args: Record<string, unknown>) =>
    api.post<CustomToolTestResult>(`/admin/agent/tools/${id}/test`, { args }),
  createMCPServer: (data: MCPServerInput) => api.post<{ server: MCPServer }>("/admin/agent/tools/mcp", data),
  updateMCPServer: (id: string, data: MCPServerInput) => api.patch<{ server: MCPServer }>(`/admin/agent/tools/mcp/${id}`, data),
  refreshMCPServer: (id: string) => api.post<{ server: MCPServer }>(`/admin/agent/tools/mcp/${id}/refresh`, {}),
  deleteMCPServer: (id: string) => api.delete<{ ok: boolean }>(`/admin/agent/tools/mcp/${id}`),
};
