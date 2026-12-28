"use client";

import { useEffect, useState } from "react";
import {
  adminAPI,
  type CustomTool,
  type CustomToolTestResult
} from "@/lib/api";
import { extractErr } from "@/components/ui";
import { Btn, Notice } from "../shared";
import { ModalShell } from "./ModalShell";
import { TOOL_TEXTAREA_CLS, ToolField } from "./ToolField";
import { parseObjectJSON } from "./toolModalUtils";
import { Play } from "lucide-react";

export function ToolTestModal({
  open,
  tool,
  onClose,
  onTested
}: {
  open: boolean;
  tool: CustomTool | null;
  onClose: () => void;
  onTested: () => Promise<void> | void;
}) {
  const [argsText, setArgsText] = useState("{}");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<CustomToolTestResult | null>(null);

  useEffect(() => {
    if (!open) return;
    setArgsText("{}");
    setError("");
    setResult(null);
    setBusy(false);
  }, [open, tool]);

  if (!open || !tool) return null;

  const run = async () => {
    setBusy(true);
    setError("");
    setResult(null);
    try {
      const args = parseObjectJSON(argsText, "Arguments");
      const r = await adminAPI.testCustomTool(tool.id, args);
      setResult(r.data);
      await onTested();
    } catch (e: unknown) {
      setError(extractErr(e));
    } finally {
      setBusy(false);
    }
  };

  const schema = tool.parameters || {};
  const props =
    schema.properties &&
    typeof schema.properties === "object" &&
    !Array.isArray(schema.properties)
      ? Object.keys(schema.properties as Record<string, unknown>)
      : [];
  const required = Array.isArray(schema.required)
    ? (schema.required as unknown[]).map(String)
    : [];

  return (
    <ModalShell
      label={`Test call ${tool.name}`}
      title={`Test call · ${tool.name}`}
      icon={<Play size={12} />}
      accentClass="border-l-[var(--tone-green-strong)]"
      maxWidthClass="max-w-[680px]"
      subtitle={
        <>
          Sends a real <code>{tool.method}</code> request to{" "}
          <code>{tool.url}</code> with this tool&apos;s saved headers (values
          hidden). Parameters schema is shown below; arguments must be a JSON
          object.
        </>
      }
      onClose={onClose}
    >
      {error && (
        <div className="mb-1.5">
          <Notice tone="error">{error}</Notice>
        </div>
      )}
      <div className="mb-1.5 break-words border border-border bg-tint-strong px-2 py-1.5 text-[11px] leading-snug text-text-muted sm:px-[7px] sm:text-base sm:leading-normal">
        {props.length > 0 ? (
          <>
            Properties: <code>{props.join(", ")}</code>
            {required.length > 0 ? (
              <>
                {" "}
                · required: <code>{required.join(", ")}</code>
              </>
            ) : null}
          </>
        ) : (
          "No parameters are declared on this tool."
        )}
      </div>
      <ToolField label="Arguments (JSON object)">
        <textarea
          value={argsText}
          rows={4}
          onChange={e => setArgsText(e.target.value)}
          aria-label="Test arguments JSON"
          className={`${TOOL_TEXTAREA_CLS} font-mono`}
        />
      </ToolField>
      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        <Btn variant="primary" onClick={() => void run()} disabled={busy}>
          <Play size={12} /> {busy ? "Calling…" : "Run test"}
        </Btn>
        <Btn onClick={onClose} disabled={busy}>
          Close
        </Btn>
      </div>
      {result && (
        <div className="mt-2">
          {result.ok ? (
            <>
              <div className="mb-0.5 font-mono text-[10px] uppercase leading-snug tracking-wide text-text-muted sm:mb-1 sm:text-base sm:tracking-widest">
                Result · {result.duration_ms} ms
              </div>
              <pre className="m-0 max-h-[180px] overflow-y-auto whitespace-pre-wrap break-words border border-border bg-[var(--tint-neutral)] px-2 py-1.5 text-[11px] leading-snug sm:max-h-[240px] sm:text-base sm:leading-normal">
                {result.result}
              </pre>
            </>
          ) : (
            <Notice tone="error">
              Tool call failed after {result.duration_ms} ms: {result.error}
            </Notice>
          )}
        </div>
      )}
    </ModalShell>
  );
}
