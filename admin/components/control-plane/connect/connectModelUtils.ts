import type { LocalProviderCandidate, ProviderConnection } from "@/lib/api";

export type ConnectTab = "quick" | "manual";

export const OPENROUTER_VERIFIER_KEY = "moorctl.openrouter.verifier";
export const OPENROUTER_STATE_KEY = "moorctl.openrouter.state";
export const OLLAMA_COMMAND = "ollama pull qwen2.5:7b";

export const OLLAMA_FALLBACK: LocalProviderCandidate = {
  preset: "ollama",
  name: "Ollama (local)",
  kind: "openai-compatible",
  base_url: "http://127.0.0.1:11434",
  models: [],
  default_model: "",
  already_connected: false
};

export const FIELD_LABEL =
  "text-[10px] font-medium uppercase leading-snug tracking-wide text-text-secondary sm:text-base sm:normal-case sm:tracking-normal sm:leading-normal";
export const FIELD_INPUT =
  "w-full rounded-none border border-border bg-bg-primary px-2 py-1 text-xs leading-snug text-text-primary outline-none placeholder:text-text-muted disabled:cursor-not-allowed disabled:opacity-55 sm:px-2.5 sm:py-2 sm:text-base sm:leading-normal";

export function base64Url(bytes: Uint8Array): string {
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function uniqueName(base: string, existing: ProviderConnection[]): string {
  const taken = new Set(existing.map(p => p.name.trim().toLowerCase()));
  if (!taken.has(base.trim().toLowerCase())) return base;
  for (let i = 2; i < 1000; i++) {
    const candidate = `${base} ${i}`;
    if (!taken.has(candidate.toLowerCase())) return candidate;
  }
  return `${base} ${Date.now() % 10000}`;
}
