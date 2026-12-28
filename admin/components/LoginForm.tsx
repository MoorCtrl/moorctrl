"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { AuthShell } from "@/components/AuthChrome";
import { adminAPI, oauthStartURL, type OAuthProviders } from "@/lib/api";
import { checkGetStartedComplete } from "@/lib/onboarding";

const INPUT_CLS =
  "auth-input w-full min-w-0 border border-black/[0.16] bg-white/[0.86] px-2.5 py-1.5 font-sans text-[13px] text-lp-ink outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-[#a29b8f] focus:border-[#0891b2] focus:shadow-[0_0_0_4px_rgba(8,145,178,0.14)] dark:border-white/[0.14] dark:bg-[rgba(5,7,17,0.82)] dark:text-[#eeedf5] dark:placeholder:text-[#8b87a8] dark:focus:border-[#06b6d4] dark:focus:shadow-[0_0_0_4px_rgba(6,182,212,0.16)] sm:px-[13px] sm:py-[11px] sm:text-lg";
const LABEL_CLS = "auth-label mb-1 block text-[11px] font-medium text-lp-ink-soft sm:mb-[5px] sm:text-base";
const OAUTH_BTN_CLS =
  "auth-oauth-btn flex w-full items-center justify-center gap-2 border-0 bg-black/[0.045] px-3 py-2 font-sans text-[13px] font-medium text-lp-ink transition-[background,transform] duration-150 hover:-translate-y-px hover:bg-black/[0.075] dark:bg-white/[0.06] dark:hover:bg-white/[0.1] sm:gap-2.5 sm:px-4 sm:py-[11px] sm:text-lg";

function GoogleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z" fill="#4285F4" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.64 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
  );
}

function nextFromLocation(): string | null {
  if (typeof window === "undefined") return null;
  const raw = new URLSearchParams(window.location.search).get("next") || "";
  return raw.startsWith("/") && !raw.startsWith("//") ? raw : null;
}

export function LoginForm() {
  const router = useRouter();
  const { login } = useAuth();
  const passwordRef = useRef<HTMLInputElement>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [providers, setProviders] = useState<OAuthProviders | null>(null);

  useEffect(() => {
    let cancelled = false;
    adminAPI.providers()
      .then(r => { if (!cancelled) setProviders(r.data); })
      .catch(() => { if (!cancelled) setProviders({ google: false, apple: false }); });
    return () => { cancelled = true; };
  }, []);

  const oauthEnabled = Boolean(providers && (providers.google || providers.apple));

  const startOAuth = (provider: "google" | "apple") => {
    const next = nextFromLocation();
    try {
      if (next) window.sessionStorage.setItem("moorctl_oauth_next", next);
      else window.sessionStorage.removeItem("moorctl_oauth_next");
    } catch {
      // Session storage may be unavailable; OAuth falls back to default routing.
    }
    window.location.href = oauthStartURL(provider);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const session = await login(email.trim(), password);
      const next = nextFromLocation();
      let destination = next;
      if (!destination) {
        // Incomplete Get started sends the operator to the wizard; once all
        // seven steps are done, sign-in opens the Command Centre.
        const complete =
          session.org && !session.new_account
            ? await checkGetStartedComplete(session.orgs?.length ?? 0)
            : false;
        destination = complete ? "/" : "/onboarding";
      }
      window.location.replace(destination);
    } catch (err: unknown) {
      const message = (err as { response?: { data?: { error?: string } } })?.response?.data?.error;
      const text = message || (err instanceof Error ? err.message : "Sign in failed");
      setError(text);
      if (text.toLowerCase().includes("password is required")) {
        passwordRef.current?.focus();
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      showTheme
      cardClassName="max-w-[460px]"
      footer={
        <div className="auth-foot flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1 px-3 pb-3 text-center text-[11px] leading-normal text-lp-muted sm:px-4 sm:pb-4 sm:text-base">
          <ShieldCheck size={12} className="shrink-0 sm:h-[13px] sm:w-[13px]" />
          <span>Scoped operator permissions · human approval built in</span>
        </div>
      }
    >
      <h1 className="m-0 mb-1 font-sans text-lg font-semibold normal-case leading-tight tracking-tight sm:mb-[7px] sm:text-4xl">
        Sign in
      </h1>
      <p className="auth-sub m-0 mb-3 text-xs leading-snug text-lp-muted sm:mb-4 sm:text-lg sm:leading-relaxed">
        Sign in to your moorCtlr agent console.
      </p>

      {error && (
        <div
          className="auth-error mb-2.5 whitespace-pre-wrap break-words border border-[#f7c9c5] bg-[#fff0ef] px-2.5 py-2 text-xs leading-normal text-[#9a2f26] dark:border-[rgba(248,113,113,0.3)] dark:bg-[rgba(248,113,113,0.1)] dark:text-[#fca5a5] sm:mb-3.5 sm:px-[13px] sm:py-2.5 sm:text-base"
          role="alert"
        >
          {error}
        </div>
      )}

      {oauthEnabled && (
        <>
          <div className="auth-oauth mb-3 grid gap-1.5 sm:mb-4 sm:gap-[9px]">
            {providers?.google && (
              <button type="button" className={OAUTH_BTN_CLS} onClick={() => startOAuth("google")}>
                <GoogleIcon /> Continue with Google
              </button>
            )}
            {providers?.apple && (
              <button type="button" className={OAUTH_BTN_CLS} onClick={() => startOAuth("apple")}>
                Continue with Apple
              </button>
            )}
          </div>
          <div className="auth-divider my-0.5 mb-3 flex items-center gap-2 text-[10px] text-lp-muted before:h-px before:flex-1 before:bg-black/10 before:content-[''] after:h-px after:flex-1 after:bg-black/10 after:content-[''] dark:before:bg-white/10 dark:after:bg-white/10 sm:my-1 sm:mb-4 sm:gap-3 sm:text-base">
            or continue with email
          </div>
        </>
      )}

      <form onSubmit={handleSubmit}>
        <div className="auth-field mb-2 sm:mb-[13px]">
          <label htmlFor="auth-email" className={LABEL_CLS}>
            Email or username
          </label>
          <input
            id="auth-email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            type="text"
            required
            autoComplete="username"
            placeholder="you@company.com or username"
            className={INPUT_CLS}
          />
        </div>
        <div className="auth-field mb-3 sm:mb-4">
          <div className="mb-1 flex flex-wrap items-baseline justify-between gap-x-2">
            <label htmlFor="auth-password" className={`${LABEL_CLS} mb-0`}>
              Password
            </label>
            <span className="text-[10px] text-lp-muted sm:text-xs">Leave blank if you don&apos;t have one</span>
          </div>
          <input
            ref={passwordRef}
            id="auth-password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            type="password"
            autoComplete="current-password"
            placeholder="Optional"
            className={INPUT_CLS}
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="mt-1 w-full border-0 bg-[var(--btn-primary-bg)] px-3 py-2.5 font-sans text-sm font-semibold tracking-tight text-white shadow-[0_10px_28px_rgba(79,70,229,0.18)] transition-[transform,box-shadow,background-color,opacity] duration-150 enabled:hover:-translate-y-px enabled:hover:bg-[var(--btn-primary-hover)] enabled:hover:shadow-[0_12px_24px_rgba(20,17,12,0.2)] disabled:cursor-wait disabled:opacity-60 dark:shadow-[0_12px_34px_rgba(99,102,241,0.26)] sm:px-4 sm:py-3 sm:text-lg"
        >
          {loading ? "Signing in…" : "Sign in"}
        </button>
      </form>

      <p className="auth-switch mt-3 border-t border-black/[0.08] pt-2.5 text-center text-[11px] leading-snug text-[var(--copper-text)] dark:border-white/[0.08] sm:mt-4 sm:pt-3.5 sm:text-base">
        New here? Enter your email or username and leave the password blank. You&apos;ll create your organization inside Get started.
      </p>
    </AuthShell>
  );
}
