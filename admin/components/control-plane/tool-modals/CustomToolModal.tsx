"use client";

import { useEffect, useState } from "react";
import {
  adminAPI,
  type ControlPlaneAIPermission,
  type CustomTool,
  type CustomToolInput
} from "@/lib/api";
import { extractErr } from "@/components/ui";
import { Btn, InlineNote, Notice } from "../shared";
import { ModalShell } from "./ModalShell";
import { CustomToolFields } from "./CustomToolFields";
import {
  DEFAULT_SCHEMA,
  defaultToolPermissions,
  parseHeaders,
  parseObjectJSON
} from "./toolModalUtils";
import { Pencil } from "lucide-react";

export function CustomToolModal({
  open,
  tool,
  catalog,
  grantable,
  onClose,
  onSaved,
  notify
}: {
  open: boolean;
  tool: CustomTool | null;
  catalog: ControlPlaneAIPermission[];
  grantable: string[];
  onClose: () => void;
  onSaved: () => Promise<void> | void;
  notify: (msg: string) => void;
}) {
  const editing = Boolean(tool);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [method, setMethod] = useState<"GET" | "POST">("POST");
  const [url, setURL] = useState("");
  const [timeoutSec, setTimeoutSec] = useState("15");
  const [headersText, setHeadersText] = useState("");
  const [clearHeaders, setClearHeaders] = useState(false);
  const [paramsText, setParamsText] = useState(JSON.stringify(DEFAULT_SCHEMA, null, 2));
  const [permissions, setPermissions] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setName(tool?.name || "");
    setDescription(tool?.description || "");
    setMethod(tool?.method || "POST");
    setURL(tool?.url || "");
    setTimeoutSec(String(tool ? Math.max(1, Math.round(tool.timeout_ms / 1000)) : 15));
    setHeadersText("");
    setClearHeaders(false);
    setParamsText(JSON.stringify(tool?.parameters || DEFAULT_SCHEMA, null, 2));
    setPermissions(
      tool ? [...tool.required_permissions] : defaultToolPermissions(catalog, grantable)
    );
    setError("");
    setBusy(false);
    // catalog/grantable are read only when the dialog opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, tool]);

  if (!open) return null;

  const togglePermission = (key: string) => {
    setPermissions(cur => (cur.includes(key) ? cur.filter(k => k !== key) : [...cur, key]));
  };

  const submit = async () => {
    setBusy(true);
    setError("");
    try {
      const desc = description.trim();
      if (!desc)
        throw new Error(
          "Description is required — the model reads it to decide when to call the tool."
        );
      const target = url.trim();
      if (!/^https?:\/\//i.test(target))
        throw new Error("URL must start with http:// or https://.");
      const parameters = parseObjectJSON(paramsText, "Parameters schema");
      if (permissions.length === 0) throw new Error("Select at least one AI permission.");
      const secs = Math.min(30, Math.max(1, Math.round(Number(timeoutSec) || 15)));
      const payload: CustomToolInput = {
        description: desc,
        method,
        url: target,
        parameters,
        required_permissions: permissions,
        timeout_ms: secs * 1000
      };
      if (!tool) {
        const n = name.trim();
        if (!/^[a-z][a-z0-9_]{1,47}$/.test(n)) {
          throw new Error(
            "Tool name must start with a lowercase letter and use 2-48 lowercase letters, digits or underscores."
          );
        }
        payload.name = n;
      }
      if (!tool || clearHeaders || headersText.trim() !== "") {
        if (clearHeaders && headersText.trim() === "") {
          payload.headers = {};
        } else {
          payload.headers = parseHeaders(headersText);
        }
      }
      const r = tool
        ? await adminAPI.updateCustomTool(tool.id, payload)
        : await adminAPI.createCustomTool(payload);
      notify(
        tool
          ? `Tool ${r.data.tool.name} updated.`
          : `Tool ${r.data.tool.name} added to the Tool Registry.`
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
      label={editing ? `Edit custom tool ${tool?.name}` : "Add custom tool"}
      title={editing ? `Edit custom tool · ${tool?.name}` : "Add custom tool"}
      icon={<Pencil size={12} />}
      subtitle={
        <>
          A custom HTTP tool lets an agent call one of your own endpoints. The
          runtime sends the model&apos;s arguments as JSON (POST body, or query
          string for GET) and returns the response text to the model. Stored
          headers are encrypted at rest and never shown again.
        </>
      }
      onClose={onClose}
    >
      {error && (
        <div className="mb-1.5">
          <Notice tone="error">{error}</Notice>
        </div>
      )}
      <CustomToolFields
        tool={tool}
        editing={editing}
        name={name}
        setName={setName}
        method={method}
        setMethod={setMethod}
        url={url}
        setURL={setURL}
        timeoutSec={timeoutSec}
        setTimeoutSec={setTimeoutSec}
        description={description}
        setDescription={setDescription}
        headersText={headersText}
        setHeadersText={setHeadersText}
        clearHeaders={clearHeaders}
        setClearHeaders={setClearHeaders}
        paramsText={paramsText}
        setParamsText={setParamsText}
        catalog={catalog}
        grantable={grantable}
        permissions={permissions}
        togglePermission={togglePermission}
        busy={busy}
      />
      <div className="mt-2 flex flex-wrap items-center gap-1.5 sm:mt-2.5">
        <Btn variant="primary" onClick={() => void submit()} disabled={busy}>
          <Pencil size={12} />{" "}
          {busy ? "Saving…" : editing ? "Save tool" : "Add tool"}
        </Btn>
        <Btn onClick={onClose} disabled={busy}>
          Cancel
        </Btn>
        <InlineNote>Changes take effect on the next agent run.</InlineNote>
      </div>
    </ModalShell>
  );
}
