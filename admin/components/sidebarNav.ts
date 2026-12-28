import {
  Activity,
  BarChart3,
  BookOpen,
  Bot,
  Brain,
  ClipboardCheck,
  Cloud,
  Contact as ContactIcon,
  Cpu,
  Database,
  GitBranch,
  GraduationCap,
  LayoutDashboard,
  MessageSquare,
  Play,
  Rocket,
  ScrollText,
  Settings,
  ShieldCheck,
  Users,
  Wrench,
  Zap,
  type LucideIcon,
} from "lucide-react";
import type { ControlPlaneOverview } from "@/lib/api";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  tab?: string;
  visible: (o: ControlPlaneOverview) => boolean;
};

export type NavGroup = { label: string; items: NavItem[] };

const ORCH_TABS = ["agents", "skills", "teams", "workflows"];

function allow(o: ControlPlaneOverview, key: string): boolean {
  return o.operator.is_super_admin || o.operator.console_permissions.includes(key);
}
const anyTab = (o: ControlPlaneOverview) =>
  o.operator.is_super_admin || o.operator.console_permissions.length > 0;
const canControlPlane = (o: ControlPlaneOverview) =>
  allow(o, "agent:/operations") || allow(o, "agent:/policies");
const canRunRead = (o: ControlPlaneOverview) =>
  allow(o, "agent:/operations") || allow(o, "agent:/runs");
const canAudit = (o: ControlPlaneOverview) =>
  allow(o, "agent:/operations") || allow(o, "agent:/audit");

export const NAV_GROUPS: NavGroup[] = [
  {
    label: "Command",
    items: [
      { href: "/", label: "Command Centre", icon: LayoutDashboard, visible: anyTab },
      { href: "/operations", label: "Agent Operations", icon: Cpu, visible: canControlPlane },
      { href: "/traces", label: "Execution Traces", icon: Activity, visible: canRunRead },
      { href: "/jobs", label: "Jobs & Events", icon: Database, visible: anyTab },
    ],
  },
  {
    label: "Messaging",
    items: [
      { href: "/contacts", label: "Contacts", icon: ContactIcon, visible: anyTab },
      { href: "/inbox", label: "Conversations", icon: MessageSquare, visible: canRunRead },
      { href: "/approvals", label: "Approvals", icon: ClipboardCheck, visible: canRunRead },
    ],
  },
  {
    label: "Intelligence",
    items: [
      { href: "/memory", label: "Memory Explorer", icon: Brain, visible: canRunRead },
      { href: "/tools", label: "Tool Registry", icon: Wrench, visible: anyTab },
    ],
  },
  {
    label: "Orchestration",
    items: [
      { href: "/operations?tab=agents", label: "AI Agents", icon: Bot, tab: "agents", visible: canControlPlane },
      { href: "/operations?tab=skills", label: "Skills Registry", icon: Wrench, tab: "skills", visible: canControlPlane },
      { href: "/operations?tab=teams", label: "AI Teams", icon: Users, tab: "teams", visible: canControlPlane },
      { href: "/operations?tab=workflows", label: "Workflows & Sequences", icon: GitBranch, tab: "workflows", visible: canControlPlane },
      { href: "/playbooks", label: "Playbooks", icon: Zap, visible: canControlPlane },
    ],
  },
  {
    label: "Execution",
    items: [
      { href: "/run", label: "Run Console", icon: Play, visible: canRunRead },
      { href: "/providers", label: "Model Providers", icon: Cloud, visible: anyTab },
    ],
  },
  {
    label: "Governance & Insights",
    items: [
      { href: "/policies", label: "Policies & Permissions", icon: ShieldCheck, visible: canControlPlane },
      { href: "/analytics", label: "Analytics & Outcomes", icon: BarChart3, visible: canRunRead },
      { href: "/audit", label: "Audit & Debug", icon: ScrollText, visible: canAudit },
      { href: "/config", label: "Configuration", icon: Settings, visible: anyTab },
    ],
  },
  {
    label: "Guides",
    items: [
      { href: "/onboarding", label: "Get started", icon: Rocket, visible: anyTab },
      { href: "/guide", label: "Framework Guide", icon: BookOpen, visible: anyTab },
      { href: "/how-to-use", label: "How to Use", icon: GraduationCap, visible: anyTab },
    ],
  },
];

export const NAV_GROUP_COLORS: Record<string, string> = {
  Command: "text-[var(--tone-amber)]",
  Messaging: "text-[var(--tone-blue)]",
  Intelligence: "text-[var(--tone-green)]",
  Orchestration: "text-[var(--tone-sky)]",
  Execution: "text-[var(--tone-orange)]",
  "Governance & Insights": "text-[var(--copper-text)]",
  Guides: "text-[var(--tone-slate)]",
};

export function visibleNavGroups(o: ControlPlaneOverview): NavGroup[] {
  return NAV_GROUPS.map(group => ({
    ...group,
    items: group.items.filter(item => item.visible(o)),
  })).filter(group => group.items.length > 0);
}

export function isNavItemActive(item: NavItem, cleanPath: string, tabParam: string): boolean {
  if (item.tab) return cleanPath === "/operations" && tabParam === item.tab;
  if (item.href === "/operations") {
    return cleanPath === "/operations" && !ORCH_TABS.includes(tabParam);
  }
  return cleanPath === item.href;
}
