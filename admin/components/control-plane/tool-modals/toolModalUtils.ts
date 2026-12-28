import type { ControlPlaneAIPermission } from "@/lib/api";

export const DEFAULT_SCHEMA = { type: "object", properties: {} };

export function parseHeaders(text: string): Record<string, string> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error(
      'Headers must be valid JSON, for example {"Authorization": "Bearer …"}.'
    );
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("Headers must be a JSON object mapping header names to values.");
  }
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
    if (typeof value !== "string")
      throw new Error(`Header ${key} must have a string value.`);
    out[key] = value;
  }
  return out;
}

export function parseObjectJSON(text: string, label: string): Record<string, unknown> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text || "{}");
  } catch {
    throw new Error(`${label} must be valid JSON.`);
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error(`${label} must be a JSON object.`);
  }
  return parsed as Record<string, unknown>;
}

export function defaultToolPermissions(
  catalog: ControlPlaneAIPermission[],
  grantable: string[]
): string[] {
  const preferred = "ai:tool.invoke";
  if (catalog.some(p => p.key === preferred) && grantable.includes(preferred))
    return [preferred];
  return [];
}
