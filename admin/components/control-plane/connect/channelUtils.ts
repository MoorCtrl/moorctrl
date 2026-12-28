export const CAPABILITIES: Array<{ key: string; label: string }> = [
  { key: "imessage", label: "iMessage" },
  { key: "sms", label: "SMS / RCS" },
  { key: "whatsapp", label: "WhatsApp" },
  { key: "telegram", label: "Telegram" },
  { key: "email", label: "Email" }
];

export function capabilityLabel(key: string): string {
  return CAPABILITIES.find(c => c.key === key)?.label || key;
}

export function channelStatusTone(status: string): string {
  return status === "configured"
    ? "var(--tone-green-strong)"
    : "var(--tone-slate)";
}

export function timeAgo(iso: string | null | undefined): string {
  if (!iso) return "never";
  const t = new Date(iso).getTime();
  if (isNaN(t)) return "never";
  const sec = Math.max(0, Math.round((Date.now() - t) / 1000));
  if (sec < 60) return `${sec}s ago`;
  if (sec < 3600) return `${Math.round(sec / 60)}m ago`;
  if (sec < 86400) return `${Math.round(sec / 3600)}h ago`;
  return `${Math.round(sec / 86400)}d ago`;
}
