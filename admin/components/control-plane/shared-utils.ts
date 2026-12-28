import type { ControlPlaneAIPermission } from "@/lib/api";

export function riskTone(risk: string): string {
  switch (risk) {
    case "critical":
      return "var(--tone-red-strong)";
    case "high":
      return "var(--tone-orange)";
    case "medium":
      return "var(--tone-amber-strong)";
    case "low":
      return "var(--tone-green-strong)";
    default:
      return "var(--text-muted)";
  }
}

export function riskLabel(risk: string, external?: boolean): string {
  const base = risk ? risk.charAt(0).toUpperCase() + risk.slice(1) : "Unknown";
  if (!external) return base;
  if (risk === "high") return "High External";
  if (risk === "medium") return "Medium External";
  if (risk === "low") return "Low External";
  return `${base} External`;
}

export function statusTone(status: string): string {
  switch (status) {
    case "active":
    case "published":
    case "allow":
    case "satisfied":
      return "var(--tone-green-strong)";
    case "draft":
    case "running":
      return "var(--tone-blue-bright)";
    case "paused":
    case "warning":
      return "var(--tone-amber-strong)";
    case "archived":
    case "disabled":
    case "deny":
    case "error":
      return "var(--tone-red-strong)";
    default:
      return "var(--text-muted)";
  }
}

export function autonomyLabel(key: string): string {
  switch (key) {
    case "suggest":
      return "Suggest only";
    case "draft_only":
      return "Draft only";
    case "execute_with_approval":
      return "Execute with approval";
    case "execute_auto":
      return "Execute automatically";
    default:
      return key || "-";
  }
}

export function autonomyTone(key: string): string {
  switch (key) {
    case "execute_auto":
      return "var(--tone-red-strong)";
    case "execute_with_approval":
      return "var(--tone-orange)";
    case "draft_only":
      return "var(--tone-blue-bright)";
    default:
      return "var(--text-muted)";
  }
}

export function permissionTitle(perm?: ControlPlaneAIPermission): string {
  if (!perm) return "Unknown AI permission";
  return `${perm.key} · ${perm.description}${perm.requires.length ? ` · requires operator tab: ${perm.requires.join(" or ")}` : ""}`;
}
