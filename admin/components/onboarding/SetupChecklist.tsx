"use client";

import { Cloud, Contact as ContactIcon, GitBranch, MessageSquare, Play, Plug, RefreshCw, Users, Zap } from "lucide-react";
import type { OnboardingChecklistItem } from "@/lib/api";
import { Panel } from "@/components/ui";
import { Btn } from "@/components/control-plane/shared";

const CHECKLIST_ICONS: Record<string, typeof Plug> = {
  integrations: Plug,
  providers: Cloud,
  channels: MessageSquare,
  team: Users,
  contacts: ContactIcon,
  agents: Play,
  playbooks: Zap,
  workflows: GitBranch,
};

export function SetupChecklist({ items, refreshing, onRefresh }: {
  items: OnboardingChecklistItem[];
  refreshing: boolean;
  onRefresh: () => void;
}) {
  return (
    <Panel
      title="Setup checklist"
      subtitle="Live status from your organization"
      right={<Btn onClick={onRefresh} disabled={refreshing}><RefreshCw size={12} /> {refreshing ? "Refreshing…" : "Refresh"}</Btn>}
    >
      {/* Mobile: 2-column grid of short inline status rows (~170px total).
          sm+: original taller tiles with label above value. */}
      <div className="grid grid-cols-2 gap-1 sm:grid-cols-[repeat(auto-fit,minmax(150px,1fr))] sm:gap-1.5">
        {items.map(item => {
          const Icon = CHECKLIST_ICONS[item.icon] || Plug;
          const fullLabel = item.optional ? `${item.label} (optional)` : item.label;
          return (
            <div
              key={item.key}
              title={fullLabel}
              className="flex min-w-0 items-center justify-between gap-1 bg-tint-strong px-2 py-1 sm:block sm:px-2.5 sm:py-1.5"
            >
              <div className="flex min-w-0 items-center gap-1 font-mono text-[9px] font-medium uppercase tracking-wide text-text-muted sm:mb-0.5 sm:flex-wrap sm:gap-x-1 sm:text-base sm:tracking-wider">
                <Icon size={10} className="shrink-0" />
                <span className="min-w-0 truncate sm:whitespace-normal">{item.label}</span>
                {item.optional && (
                  <>
                    <span className="shrink-0 normal-case tracking-normal sm:hidden">opt</span>
                    <span className="hidden normal-case tracking-normal sm:inline">(optional)</span>
                  </>
                )}
              </div>
              <div className={`shrink-0 text-sm font-semibold leading-snug tabular-nums sm:text-2xl ${item.ok ? "text-[var(--tone-green-strong)]" : "text-text-primary"}`}>
                {item.value}
              </div>
            </div>
          );
        })}
      </div>
    </Panel>
  );
}
