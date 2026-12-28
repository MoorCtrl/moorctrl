export function statusTone(status: string): string {
  switch (status) {
    case "pending":
      return "var(--tone-amber-strong)";
    case "approved":
      return "var(--tone-blue-bright)";
    case "executed":
    case "sent":
      return "var(--tone-green-strong)";
    case "rejected":
    case "failed":
    case "cancelled":
      return "var(--tone-red-strong)";
    default:
      return "var(--tone-slate)";
  }
}

/** Static Tailwind rail class matching statusTone(status). */
export function statusRailClass(status: string): string {
  switch (status) {
    case "pending":
      return "border-l-[var(--tone-amber-strong)]";
    case "approved":
      return "border-l-[var(--tone-blue-bright)]";
    case "executed":
    case "sent":
      return "border-l-[var(--tone-green-strong)]";
    case "rejected":
    case "failed":
    case "cancelled":
      return "border-l-[var(--tone-red-strong)]";
    default:
      return "border-l-[var(--tone-slate)]";
  }
}

export function statusLabel(status: string): string {
  switch (status) {
    case "executed":
      return "executed";
    case "approved":
      return "running";
    default:
      return status;
  }
}

export function platformLabel(platform: string): string {
  switch (platform) {
    case "imessage":
      return "iMessage";
    case "sms":
      return "SMS";
    case "whatsapp":
      return "WhatsApp";
    case "telegram":
      return "Telegram";
    case "email":
      return "Email";
    default:
      return platform;
  }
}

export function prettyArgs(args?: Record<string, unknown>): string {
  if (!args || Object.keys(args).length === 0) return "";
  try {
    return JSON.stringify(args, null, 2);
  } catch {
    return String(args);
  }
}

export function prettyResult(result?: string): string {
  if (!result) return "";
  try {
    return JSON.stringify(JSON.parse(result), null, 2);
  } catch {
    return result;
  }
}
