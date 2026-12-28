import type { ControlPlaneSkillView } from "@/lib/api";

export const DEFAULT_AUTONOMY = "draft_only";
export const AGENT_INPUT_CLS = "bg-bg-secondary text-xs! sm:text-base!";

export const MODEL_SUGGESTIONS = [
  "gpt-4o-mini",
  "gpt-4o",
  "claude-3-5-sonnet",
  "claude-sonnet-4-5",
  "qwen2.5:14b"
];

export const SKILL_GROUPS: Array<{ label: string; keys: string[] }> = [
  {
    label: "Intake & Analysis",
    keys: ["signal.collect", "identity.resolve", "signal.classify", "data.analyze"]
  },
  {
    label: "Research & Memory",
    keys: ["memory.recall", "web.research"]
  },
  {
    label: "Inventory & Logistics",
    keys: [
      "inventory.monitor",
      "promise.plan",
      "tracking.monitor",
      "delivery.proactive-update",
      "returns.desk"
    ]
  },
  {
    label: "Drafting & Review",
    keys: [
      "evidence.match",
      "value.evaluate",
      "response.draft",
      "draft.review",
      "approval.route"
    ]
  },
  {
    label: "Fulfillment & Operations",
    keys: [
      "packaging.recommend",
      "inventory.replenish",
      "pickpack.fulfil",
      "promise.manage",
      "message.send",
      "tms.book",
      "workflow.execute",
      "ops.fulfilment-review"
    ]
  },
  {
    label: "Customer Support",
    keys: ["wismo.order-reply", "returns.triage"]
  },
  {
    label: "Publishing & Learning",
    keys: ["content.publish", "memory.capture", "outcome.learn"]
  }
];

export const CHANNEL_LABELS: Record<string, string> = {
  email: "Email",
  chat: "Chat",
  slack: "Slack",
  sms: "SMS",
  social: "Social",
  webhook: "Webhook",
  system: "System"
};

export function buildSkillGroups(
  skills: ControlPlaneSkillView[],
  skillByKey: Map<string, ControlPlaneSkillView>
): Array<{ label: string; items: ControlPlaneSkillView[] }> {
  const used = new Set<string>();
  const groups: Array<{ label: string; items: ControlPlaneSkillView[] }> = [];
  for (const group of SKILL_GROUPS) {
    const items: ControlPlaneSkillView[] = [];
    for (const key of group.keys) {
      const sk = skillByKey.get(key);
      if (!sk) continue;
      items.push(sk);
      used.add(key);
    }
    if (items.length > 0) groups.push({ label: group.label, items });
  }
  const rest = skills.filter(sk => !used.has(sk.key));
  if (rest.length > 0) groups.push({ label: "Other Skills", items: rest });
  return groups;
}
