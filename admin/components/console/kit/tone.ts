// Static Tailwind background classes for the tone keys returned by the
// control-plane helpers (statusTone, riskTone, ...). Never build class names
// dynamically so the Tailwind scanner always sees them.

const TONE_BG: Record<string, string> = {
  "var(--tone-green-strong)": "bg-[var(--tone-green-strong)]",
  "var(--tone-green)": "bg-[var(--tone-green)]",
  "var(--tone-red-strong)": "bg-[var(--tone-red-strong)]",
  "var(--tone-red)": "bg-[var(--tone-red)]",
  "var(--tone-amber-strong)": "bg-[var(--tone-amber-strong)]",
  "var(--tone-amber)": "bg-[var(--tone-amber)]",
  "var(--tone-blue-bright)": "bg-[var(--tone-blue-bright)]",
  "var(--tone-blue)": "bg-[var(--tone-blue)]",
  "var(--tone-iris)": "bg-[var(--tone-iris)]",
  "var(--tone-teal)": "bg-[var(--tone-teal)]",
  "var(--tone-sky)": "bg-[var(--tone-sky)]",
  "var(--tone-orange)": "bg-[var(--tone-orange)]",
  "var(--tone-slate)": "bg-[var(--tone-slate)]",
  "var(--tone-neutral)": "bg-[var(--tone-neutral)]",
  "var(--accent)": "bg-accent",
};

export function toneBgClass(tone?: string): string {
  if (!tone) return "bg-text-muted";
  return TONE_BG[tone] || "bg-text-muted";
}
