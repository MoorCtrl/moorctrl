"use client";

import { useEffect, useState } from "react";
import {
  adminAPI,
  type ControlPlaneAIPermission,
  type MCPServer,
  type MCPServerInput
} from "@/lib/api";
import { extractErr } from "@/components/ui";
import {
  Btn,
  InlineNote,
  Notice,
  PermissionPicker
} from "../shared";
import { ModalShell } from "./ModalShell";
import { TOOL_INPUT_CLS, TOOL_TEXTAREA_CLS, ToolField } from "./ToolField";
import { defaultToolPermissions, parseHeaders } from "./toolModalUtils";
import { Plug } from "lucide-react";

export function MCPModal({
  open,
  server,
  catalog,
  grantable,
  onClose,
  onSaved,
  notify
}: {
  open: boolean;
  server: MCPServer | null;
  catalog: ControlPlaneAIPermission[];
  grantable: string[];
  onClose: () => void;
  onSaved: () => Promise<void> | void;
  notify: (msg: string) => void;
}) {
  const editing = Boolean(server);
  const [name, setName] = useState("");
  const [url, setURL] = useState("");
  const [headersText, setHeadersText] = useState("");
  const [clearHeaders, setClearHeaders] = useState(false);
  const [permissions, setPermissions] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setName(server?.name || "");
    setURL(server?.url || "");
    setHeadersText("");
    setClearHeaders(false);
    setPermissions(
      server ? [...server.required_permissions] : defaultToolPermissions(catalog, grantable)
    );
    setError("");
    setBusy(false);
    // catalog/grantable are read only when the dialog opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, server]);

  if (!open) return null;

  const togglePermission = (key: string) => {
    setPermissions(cur => (cur.includes(key) ? cur.filter(k => k !== key) : [...cur, key]));
  };

  const submit = async () => {
    setBusy(true);
    setError("");
    try {
      const n = name.trim();
      if (!n) throw new Error("Server name is required.");
      const target = url.trim();
      if (!/^https?:\/\//i.test(target))
        throw new Error("URL must start with http:// or https://.");
      if (permissions.length === 0) throw new Error("Select at least one AI permission.");
      const payload: MCPServerInput = {
        name: n,
        url: target,
        required_permissions: permissions
      };
      if (!server) {
        if (headersText.trim() !== "") payload.headers = parseHeaders(headersText);
      } else if (clearHeaders && headersText.trim() === "") {
        payload.headers = {};
      } else if (headersText.trim() !== "") {
        payload.headers = parseHeaders(headersText);
      }
      const r = server
        ? await adminAPI.updateMCPServer(server.id, payload)
        : await adminAPI.createMCPServer(payload);
      const srv = r.data.server;
      const enabled = srv.tools.filter(t => t.enabled).length;
      notify(
        server
          ? `MCP server ${srv.name} updated.`
          : `Connected “${srv.name}” · ${srv.tools.length} tool${srv.tools.length === 1 ? "" : "s"} discovered (${enabled} enabled).`
      );
      await onSaved();
      onClose();
    } catch (e: unknown) {
      setError(extractErr(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <ModalShell
      label={editing ? `Edit MCP server ${server?.name}` : "Connect MCP server"}
      title={editing ? `Edit MCP server · ${server?.name}` : "Connect MCP server"}
      icon={<Plug size={12} />}
      accentClass="border-l-[#f472b6]"
      subtitle={
        <>
          Connect a remote{" "}
          <strong className="text-text-secondary">MCP server</strong> over the
          Streamable HTTP transport (Streamable HTTP, JSON or SSE responses).
          moorCtlr calls <code>initialize</code> and <code>tools/list</code> to
          discover tools, prefixes them with <code>mcp_&lt;slug&gt;_</code>, and
          exposes the enabled ones to agents whose permissions include every
          selected AI permission. Outbound headers are encrypted at rest and
          never returned.
        </>
      }
      onClose={onClose}
    >
      {error && (
        <div className="mb-1.5">
          <Notice tone="error">{error}</Notice>
        </div>
      )}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <ToolField
          label="Server name"
          required
          hint={
            editing
              ? "Display name in the Tool Registry."
              : "Used to derive the tool prefix (for example “Guest Desk” → mcp_guest_desk_*)."
          }
        >
          <input
            value={name}
            maxLength={80}
            onChange={e => setName(e.target.value)}
            placeholder="e.g. Guest Desk"
            aria-label="MCP server name"
            className={TOOL_INPUT_CLS}
          />
        </ToolField>
        <ToolField
          label="Server URL"
          required
          hint="Streamable HTTP endpoint (usually ends in /mcp)."
        >
          <input
            value={url}
            maxLength={1000}
            onChange={e => setURL(e.target.value)}
            placeholder="https://mcp.example.com/mcp"
            aria-label="MCP server URL"
            className={TOOL_INPUT_CLS}
          />
        </ToolField>
      </div>
      {editing && server && (
        <div className="mt-1.5 text-[11px] leading-snug text-text-muted sm:text-base sm:leading-normal">
          Server slug <code>{server.slug}</code> is fixed; discovered tools are
          named <code>mcp_{server.slug}_…</code>. Changing the URL or headers
          re-discovers tools when you save.
        </div>
      )}

      <div className="mt-2">
        <ToolField
          label={editing ? "Replace outbound headers (optional)" : "Outbound headers (optional)"}
          hint={
            editing
              ? server?.has_headers
                ? `Saved headers: ${server.header_names.join(", ") || "none"}. Leave blank to keep them, or paste a JSON object to replace them.`
                : 'No headers saved. Paste a JSON object such as {"Authorization": "Bearer …"} to add some.'
              : 'Sent with every MCP request, e.g. {"Authorization": "Bearer …"} for a token-protected server. Values are write-only.'
          }
        >
          <textarea
            value={headersText}
            rows={3}
            onChange={e => setHeadersText(e.target.value)}
            disabled={clearHeaders}
            placeholder='{"Authorization": "Bearer …"}'
            aria-label="MCP outbound headers JSON"
            className={`${TOOL_TEXTAREA_CLS} font-mono`}
          />
        </ToolField>
        {editing && (server?.has_headers || (server?.header_names.length || 0) > 0) && (
          <label className="mt-1 inline-flex cursor-pointer items-center gap-1.5 text-[11px] text-text-primary sm:text-base">
            <input
              type="checkbox"
              checked={clearHeaders}
              onChange={e => {
                setClearHeaders(e.target.checked);
                if (e.target.checked) setHeadersText("");
              }}
              className="accent-[var(--accent)]"
            />
            Remove saved headers
          </label>
        )}
      </div>

      <div className="mt-2">
        <div className="mb-0.5 font-mono text-[10px] uppercase leading-snug tracking-wide text-text-muted sm:mb-1 sm:text-base sm:tracking-widest">
          Required AI permissions for this server&apos;s tools
        </div>
        <InlineNote>
          Every enabled tool from this server uses the same required permissions.
          You can disable individual tools on the server card.
        </InlineNote>
        <div className="mt-1 sm:mt-1.5">
          <PermissionPicker
            permissions={catalog}
            selected={permissions}
            onToggle={togglePermission}
            grantable={grantable}
            disabled={busy}
          />
        </div>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-1.5 sm:mt-2.5">
        <Btn variant="primary" onClick={() => void submit()} disabled={busy}>
          <Plug size={12} />{" "}
          {busy
            ? editing
              ? "Saving…"
              : "Discovering tools…"
            : editing
              ? "Save server"
              : "Connect & discover tools"}
        </Btn>
        <Btn onClick={onClose} disabled={busy}>
          Cancel
        </Btn>
        <InlineNote>
          Uses the remote MCP Streamable HTTP transport; stdio servers are not
          launched by the API.
        </InlineNote>
      </div>
    </ModalShell>
  );
}
