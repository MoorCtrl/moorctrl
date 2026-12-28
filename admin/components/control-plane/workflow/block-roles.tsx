import { Bot, GitBranch, ShieldCheck, type LucideIcon } from "lucide-react";

export type BlockRole = "ai_agent" | "human_approval" | "pipeline";

export const ROLE_ORDER: BlockRole[] = ["ai_agent", "human_approval", "pipeline"];

export const BLOCK_ROLES: Record<
  BlockRole,
  {
    label: string;
    shortLabel: string;
    description: string;
    tone: string;
    textCls: string;
    bgCls: string;
    borderCls: string;
    icon: LucideIcon;
  }
> = {
  ai_agent: {
    label: "AI agent action",
    shortLabel: "AI agent",
    description: "Runs an AI agent or AI team on a stage.",
    tone: "var(--tone-green-strong)",
    textCls: "text-[var(--tone-green-strong)]",
    bgCls: "bg-[color-mix(in_srgb,var(--tone-green-strong)_12%,transparent)]",
    borderCls: "border-l-[var(--tone-green-strong)]",
    icon: Bot,
  },
  human_approval: {
    label: "Human approval action",
    shortLabel: "Human approval",
    description: "Pauses the sequence for a human to review before continuing.",
    tone: "var(--tone-amber-strong)",
    textCls: "text-[var(--tone-amber-strong)]",
    bgCls: "bg-[color-mix(in_srgb,var(--tone-amber-strong)_12%,transparent)]",
    borderCls: "border-l-[var(--tone-amber-strong)]",
    icon: ShieldCheck,
  },
  pipeline: {
    label: "Pipeline state / action",
    shortLabel: "Pipeline",
    description:
      "A workflow state or step: stage, condition, delay, webhook call, human handoff, integration or loop.",
    tone: "var(--tone-sky)",
    textCls: "text-[var(--tone-sky)]",
    bgCls: "bg-[color-mix(in_srgb,var(--tone-sky)_12%,transparent)]",
    borderCls: "border-l-[var(--tone-sky)]",
    icon: GitBranch,
  },
};

const TYPE_LABELS: Record<string, string> = {
  stage: "Stage",
  agent: "AI agent",
  team: "AI team",
  gate: "Approval gate",
  integration: "Integration call",
  condition: "Condition / branch",
  wait: "Delay / wait",
  webhook: "Webhook call",
  handoff: "Human handoff",
  loop: "Loop / retry",
};

export function blockRole(type: string): BlockRole {
  switch (type) {
    case "agent":
    case "team":
      return "ai_agent";
    case "gate":
      return "human_approval";
    default:
      return "pipeline";
  }
}

export function blockTypeLabel(type: string): string {
  return TYPE_LABELS[type] || type || "Block";
}

export function RolePill({
  role,
  compact = false,
  title,
  className = "",
}: {
  role: BlockRole;
  compact?: boolean;
  title?: string;
  className?: string;
}) {
  const meta = BLOCK_ROLES[role];
  const Icon = meta.icon;
  return (
    <span
      title={title || `${meta.label} · ${meta.description}`}
      className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap px-1 py-0.5 font-mono text-[9px] font-semibold uppercase leading-none tracking-[0.03em] sm:text-[10px] ${meta.bgCls} ${meta.textCls} ${className}`}
    >
      <Icon size={10} aria-hidden="true" className="shrink-0" />
      {compact ? meta.shortLabel : meta.label}
    </span>
  );
}
