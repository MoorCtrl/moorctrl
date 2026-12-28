"use client";

import { useEffect, useState } from "react";
import { Check, Copy, Link2, ShieldCheck } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { Btn, TextInput } from "@/components/control-plane/shared";

// PasswordSetupPrompt is shown once an operator with a passwordless account has
// an organization. It points at the organization's dedicated workspace URL and
// asks them to create the password used for future sign-ins.
export function PasswordSetupPrompt() {
  const { user, org, setPassword: savePassword } = useAuth();
  const [origin, setOrigin] = useState("");
  const [password, setPasswordInput] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  if (!org || user?.has_password !== false || dismissed) return null;

  const link = `${origin}/w/${org.slug}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    setBusy(true);
    try {
      await savePassword(password);
    } catch (err: unknown) {
      const message = (err as { response?: { data?: { error?: string } } })?.response?.data?.error;
      setError(message || (err instanceof Error ? err.message : "Could not create your password."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/55 px-3 py-4 backdrop-blur-[2px] sm:px-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="password-setup-title"
        className="w-full max-w-[540px] border border-border bg-bg-secondary p-3 shadow-2xl sm:p-4"
      >
        <div className="mb-1.5 flex items-center gap-2">
          <ShieldCheck size={17} className="shrink-0 text-[var(--tone-green-strong)]" aria-hidden="true" />
          <h2 id="password-setup-title" className="m-0 text-base font-semibold leading-tight tracking-tight sm:text-xl">
            Create a password
          </h2>
        </div>
        <p className="mb-2 mt-0 text-xs leading-relaxed text-text-secondary sm:text-sm">
          <strong>{org.name}</strong> is ready. This is its dedicated workspace link. Set a password so you can sign in and open it from any browser.
        </p>

        <div className="mb-2 flex flex-wrap items-center gap-1.5 bg-tint-strong px-2 py-1.5 sm:gap-2">
          <Link2 size={13} className="shrink-0 text-accent" aria-hidden="true" />
          <code className="min-w-0 flex-1 basis-[220px] break-all font-mono text-[11px] text-text-primary sm:text-xs">
            {link || `/w/${org.slug}`}
          </code>
          <Btn onClick={() => void copy()}>
            {copied ? <Check size={12} /> : <Copy size={12} />} {copied ? "Copied" : "Copy link"}
          </Btn>
        </div>

        <form onSubmit={submit}>
          <label
            htmlFor="setup-password"
            className="mb-1 block font-mono text-[10px] font-medium uppercase tracking-wider text-text-muted sm:text-xs"
          >
            Password
          </label>
          <TextInput
            id="setup-password"
            type="password"
            value={password}
            onChange={e => {
              setPasswordInput(e.target.value);
              setError("");
            }}
            autoComplete="new-password"
            minLength={8}
            required
            disabled={busy}
            placeholder="At least 8 characters"
          />
          <label
            htmlFor="setup-password-confirm"
            className="mb-1 mt-2 block font-mono text-[10px] font-medium uppercase tracking-wider text-text-muted sm:text-xs"
          >
            Confirm password
          </label>
          <TextInput
            id="setup-password-confirm"
            type="password"
            value={confirm}
            onChange={e => {
              setConfirm(e.target.value);
              setError("");
            }}
            autoComplete="new-password"
            minLength={8}
            required
            disabled={busy}
            placeholder="Repeat password"
          />
          {error && (
            <div role="alert" className="mt-2 text-xs text-[var(--tone-error)] sm:text-sm">
              {error}
            </div>
          )}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <Btn variant="primary" type="submit" disabled={busy || !password || !confirm}>
              {busy ? "Saving…" : "Create password"}
            </Btn>
            <button
              type="button"
              onClick={() => setDismissed(true)}
              className="cursor-pointer border-0 bg-transparent p-0 text-xs text-text-muted underline-offset-2 hover:underline sm:text-sm"
            >
              Remind me later
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
