export const ORDER_TONES: Record<string, string> = {
  delivered: "var(--tone-green)",
  in_transit: "var(--tone-blue)",
  out_for_delivery: "var(--tone-sky)",
  delayed: "var(--tone-amber)",
  processing: "var(--tone-iris)",
  returned: "var(--tone-red)",
  cancelled: "var(--tone-red)",
  pending: "var(--tone-neutral)",
};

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

export function moneyUSD(cents: number): string {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format((cents || 0) / 100);
  } catch {
    return `$${((cents || 0) / 100).toFixed(2)}`;
  }
}

export function channelCapLabel(cap: string): string {
  switch (cap) {
    case "imessage":
      return "iMessage";
    case "sms":
      return "SMS/RCS";
    case "whatsapp":
      return "WhatsApp";
    case "telegram":
      return "Telegram";
    case "email":
      return "Email";
    default:
      return cap;
  }
}
