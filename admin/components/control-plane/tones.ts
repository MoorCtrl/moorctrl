// Maps dynamic color strings (CSS variables / common hexes) to static
// Tailwind text-color classes so components never need inline styles.

export const TONE_TEXT: Record<string, string> = {
  "var(--text-primary)": "text-text-primary",
  "var(--text-secondary)": "text-text-secondary",
  "var(--text-muted)": "text-text-muted",
  "var(--accent)": "text-accent",
  "var(--accent-hover)": "text-accent-hover",
  "var(--accent-strong)": "text-accent-strong",
  "var(--success)": "text-[var(--success)]",
  "var(--warning)": "text-[var(--warning)]",
  "var(--danger)": "text-[var(--danger)]",
  "var(--info)": "text-[var(--info)]",
  "var(--tone-green)": "text-[var(--tone-green)]",
  "var(--tone-green-strong)": "text-[var(--tone-green-strong)]",
  "var(--tone-amber)": "text-[var(--tone-amber)]",
  "var(--tone-amber-strong)": "text-[var(--tone-amber-strong)]",
  "var(--tone-red)": "text-[var(--tone-red)]",
  "var(--tone-red-strong)": "text-[var(--tone-red-strong)]",
  "var(--tone-error)": "text-[var(--tone-error)]",
  "var(--tone-iris)": "text-[var(--tone-iris)]",
  "var(--tone-blue)": "text-[var(--tone-blue)]",
  "var(--tone-blue-bright)": "text-[var(--tone-blue-bright)]",
  "var(--tone-teal)": "text-[var(--tone-teal)]",
  "var(--tone-sky)": "text-[var(--tone-sky)]",
  "var(--tone-neutral)": "text-[var(--tone-neutral)]",
  "var(--tone-slate)": "text-[var(--tone-slate)]",
  "var(--tone-orange)": "text-[var(--tone-orange)]",
  "var(--tone-lime)": "text-[var(--tone-lime)]",
  "var(--theme-cyan)": "text-[var(--theme-cyan)]",
  "var(--theme-accent)": "text-[var(--theme-accent)]",
  "var(--copper-text)": "text-[var(--copper-text)]",
  "var(--copper-text-strong)": "text-[var(--copper-text-strong)]",
  "var(--btn-primary-bg)": "text-[var(--btn-primary-bg)]",
  "var(--btn-primary-hover)": "text-[var(--btn-primary-hover)]",
  "#c084fc": "text-[#c084fc]",
  "#f472b6": "text-[#f472b6]",
  "#a78bfa": "text-[#a78bfa]",
  "#818cf8": "text-[#818cf8]",
  "#60a5fa": "text-[#60a5fa]",
  "#38bdf8": "text-[#38bdf8]",
  "#2dd4bf": "text-[#2dd4bf]",
  "#34d399": "text-[#34d399]",
  "#4ade80": "text-[#4ade80]",
  "#10b981": "text-[#10b981]",
  "#fbbf24": "text-[#fbbf24]",
  "#f59e0b": "text-[#f59e0b]",
  "#fb923c": "text-[#fb923c]",
  "#f87171": "text-[#f87171]",
  "#fb7185": "text-[#fb7185]",
  "#94a3b8": "text-[#94a3b8]",
  "#64748b": "text-[#64748b]",
  "#e2e8f0": "text-[#e2e8f0]",
  "#e0b894": "text-[#e0b894]",
  "#b87333": "text-[#b87333]",
  "#fff": "text-white",
  "#ffffff": "text-white",
  "#000": "text-black",
  "#111": "text-[#111]",
  "#111111": "text-[#111111]",
};

export function toneTextClass(tone?: string): string {
  if (!tone) return "text-text-muted";
  return TONE_TEXT[tone] || "text-text-primary";
}

export function riskTextClass(risk: string): string {
  switch (risk) {
    case "critical":
      return "text-[var(--tone-red-strong)]";
    case "high":
      return "text-[var(--tone-orange)]";
    case "medium":
      return "text-[var(--tone-amber-strong)]";
    case "low":
      return "text-[var(--tone-green-strong)]";
    default:
      return "text-text-muted";
  }
}
