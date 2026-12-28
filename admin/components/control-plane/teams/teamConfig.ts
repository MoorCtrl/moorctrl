export const TEAM_INPUT_CLS = "bg-bg-secondary text-xs! sm:text-base!";

export const CHANNEL_LABELS: Record<string, string> = {
  email: "Email",
  chat: "Chat",
  slack: "Slack",
  sms: "SMS",
  social: "Social",
  webhook: "Webhook",
  system: "System"
};

export type MemberDraft = {
  agent_id: string;
  role: string;
  stage: string;
  handoff_rule: string;
};

export const EMPTY_MEMBER: MemberDraft = {
  agent_id: "",
  role: "specialist",
  stage: "research",
  handoff_rule: ""
};

export function partIntersect(primary: string[], others: string[][]): string[] {
  let result = [...primary];
  for (const other of others) {
    if (other.length > 0) result = result.filter(ch => other.includes(ch));
  }
  return result;
}
