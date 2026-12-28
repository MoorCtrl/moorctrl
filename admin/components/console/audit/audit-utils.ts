export function auditActionColor(action: string): string {
  const value = action.toLowerCase();
  if (/(delete|remove|revoke|reject|cancel)/.test(value)) return "var(--tone-red-strong)";
  if (/(publish|activate|enable|approve)/.test(value)) return "var(--tone-teal)";
  if (/(install|create|add|provision|claim)/.test(value)) return "var(--tone-green-strong)";
  if (/(update|patch|save|rotate|edit|set)/.test(value)) return "var(--tone-blue-bright)";
  if (/(pause|disable|waive|status)/.test(value)) return "var(--tone-amber-strong)";
  return "var(--accent)";
}
