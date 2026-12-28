"use client";

import type {
  ControlPlaneAIPermission,
  CustomTool
} from "@/lib/api";
import {
  InlineNote,
  PermissionPicker
} from "../shared";
import { TOOL_INPUT_CLS, TOOL_TEXTAREA_CLS, ToolField } from "./ToolField";

export type CustomToolFieldsProps = {
  tool: CustomTool | null;
  editing: boolean;
  name: string;
  setName: (value: string) => void;
  method: "GET" | "POST";
  setMethod: (value: "GET" | "POST") => void;
  url: string;
  setURL: (value: string) => void;
  timeoutSec: string;
  setTimeoutSec: (value: string) => void;
  description: string;
  setDescription: (value: string) => void;
  headersText: string;
  setHeadersText: (value: string) => void;
  clearHeaders: boolean;
  setClearHeaders: (value: boolean) => void;
  paramsText: string;
  setParamsText: (value: string) => void;
  catalog: ControlPlaneAIPermission[];
  grantable: string[];
  permissions: string[];
  togglePermission: (key: string) => void;
  busy: boolean;
};

export function CustomToolFields(props: CustomToolFieldsProps) {
  const { tool, editing } = props;
  return (
    <>
      <div className="grid grid-flow-row-dense grid-cols-2 gap-2">
        <ToolField
          label="Tool name"
          required
          className="col-span-2 sm:col-span-1"
          hint={
            editing
              ? "Tool names are immutable so prompts and skills keep working."
              : "Lowercase letters, digits and underscores. This is the function name the model sees."
          }
        >
          <input
            value={editing ? tool?.name || "" : props.name}
            disabled={editing}
            maxLength={48}
            onChange={e => props.setName(e.target.value)}
            placeholder="e.g. lookup_order"
            aria-label="Tool name"
            autoComplete="off"
            className={TOOL_INPUT_CLS}
          />
        </ToolField>
        <ToolField label="Method">
          <select
            value={props.method}
            onChange={e => props.setMethod(e.target.value as "GET" | "POST")}
            aria-label="HTTP method"
            className={TOOL_INPUT_CLS}
          >
            <option value="POST">POST · JSON body</option>
            <option value="GET">GET · query parameters</option>
          </select>
        </ToolField>
        <ToolField
          label="Endpoint URL"
          required
          className="col-span-2 sm:col-span-1"
          hint="http or https. Loopback and internal hosts are allowed."
        >
          <input
            value={props.url}
            maxLength={1000}
            onChange={e => props.setURL(e.target.value)}
            placeholder="https://api.example.com/orders/lookup"
            aria-label="Endpoint URL"
            className={TOOL_INPUT_CLS}
          />
        </ToolField>
        <ToolField label="Timeout (seconds)" hint="1–30 seconds per call.">
          <input
            type="number"
            min={1}
            max={30}
            value={props.timeoutSec}
            onChange={e => props.setTimeoutSec(e.target.value)}
            aria-label="Timeout seconds"
            className={TOOL_INPUT_CLS}
          />
        </ToolField>
      </div>

      <div className="mt-2">
        <ToolField
          label="Description"
          required
          hint="Tell the model what the tool does and when to call it."
        >
          <textarea
            value={props.description}
            rows={2}
            maxLength={800}
            onChange={e => props.setDescription(e.target.value)}
            placeholder="Look up an order's fulfilment status by order id."
            aria-label="Tool description"
            className={TOOL_TEXTAREA_CLS}
          />
        </ToolField>
      </div>

      <div className="mt-2">
        <ToolField
          label={editing ? "Replace outbound headers (optional)" : "Outbound headers (optional)"}
          hint={
            editing
              ? tool?.has_headers
                ? `Saved headers: ${tool.header_names.join(", ") || "none"}. Leave blank to keep them, or paste a JSON object to replace them.`
                : 'No headers saved. Paste a JSON object such as {"Authorization": "Bearer …"} to add some.'
              : 'JSON object of header names to values, e.g. {"Authorization": "Bearer …"}. Values are write-only.'
          }
        >
          <textarea
            value={props.headersText}
            rows={3}
            onChange={e => props.setHeadersText(e.target.value)}
            disabled={props.clearHeaders}
            placeholder='{"Authorization": "Bearer …"}'
            aria-label="Outbound headers JSON"
            className={`${TOOL_TEXTAREA_CLS} font-mono`}
          />
        </ToolField>
        {editing && (tool?.has_headers || (tool?.header_names.length || 0) > 0) && (
          <label className="mt-1 inline-flex cursor-pointer items-center gap-1.5 text-[11px] text-text-primary sm:text-base">
            <input
              type="checkbox"
              checked={props.clearHeaders}
              onChange={e => {
                props.setClearHeaders(e.target.checked);
                if (e.target.checked) props.setHeadersText("");
              }}
              className="accent-[var(--accent)]"
            />
            Remove saved headers
          </label>
        )}
      </div>

      <div className="mt-2">
        <ToolField
          label="Parameters schema (JSON Schema object)"
          hint="Passed to the model as the tool's parameter schema."
        >
          <textarea
            value={props.paramsText}
            rows={6}
            onChange={e => props.setParamsText(e.target.value)}
            aria-label="Parameters JSON schema"
            className={`${TOOL_TEXTAREA_CLS} font-mono`}
          />
        </ToolField>
      </div>

      <div className="mt-2">
        <div className="mb-0.5 font-mono text-[10px] uppercase leading-snug tracking-wide text-text-muted sm:mb-1 sm:text-base sm:tracking-widest">
          Required AI permissions
        </div>
        <InlineNote>
          The tool is offered to an agent only when its effective permissions
          include every permission selected here. Grant them to agents under AI
          Agents (review what operators can grant on Policies &amp; Permissions).
        </InlineNote>
        <div className="mt-1 sm:mt-1.5">
          <PermissionPicker
            permissions={props.catalog}
            selected={props.permissions}
            onToggle={props.togglePermission}
            grantable={props.grantable}
            disabled={props.busy}
          />
        </div>
      </div>
    </>
  );
}
