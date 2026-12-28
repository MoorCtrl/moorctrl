"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { adminAPI, api, clearToken, setToken } from "@/lib/api";
import { AUTH_SHELL_CLS, AuthShell } from "@/components/AuthChrome";
import { checkGetStartedComplete } from "@/lib/onboarding";

function CallbackHandler() {
  const params = useSearchParams();
  const handled = useRef(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("Completing sign-in…");

  useEffect(() => {
    if (handled.current) return;
    handled.current = true;

    const code = (params.get("code") || "").trim();
    const oauthError = (params.get("error") || "").trim();
    if (oauthError) {
      setError(oauthError === "access_denied" ? "Sign-in was cancelled." : "Sign-in could not be completed.");
      return;
    }
    if (!code) {
      setError("The sign-in link is missing its one-time code. Start again from the sign-in page.");
      return;
    }

    (async () => {
      try {
        // Drop any cached session before exchanging so an old token can never
        // race with the new one.
        clearToken();
        const response = await adminAPI.exchangeOAuthCode(code);
        const { token, user, org, new_account } = response.data;
        if (!token || !user?.id) {
          throw new Error("Sign-in response was incomplete.");
        }
        setToken(token);
        api.defaults.headers.common.Authorization = `Bearer ${token}`;
        let oauthNext = "";
        try {
          oauthNext = window.sessionStorage.getItem("moorctl_oauth_next") || "";
          window.sessionStorage.removeItem("moorctl_oauth_next");
        } catch {
          oauthNext = "";
        }
        if (!(oauthNext.startsWith("/") && !oauthNext.startsWith("//"))) oauthNext = "";
        let destination = oauthNext;
        if (!destination) {
          const complete =
            org && !new_account
              ? await checkGetStartedComplete(response.data.orgs?.length ?? 0)
              : false;
          destination = complete ? "/" : "/onboarding";
        }
        setStatus(
          oauthNext
            ? destination.startsWith("/w/")
              ? "Signed in, opening your workspace link…"
              : "Signed in, opening…"
            : destination === "/onboarding"
              ? "Signed in, opening Get started…"
              : "Signed in, opening the Command Centre…"
        );
        window.location.replace(destination);
      } catch (err: unknown) {
        clearToken();
        const message = (err as { response?: { data?: { error?: string } } })?.response?.data?.error;
        setError(message || (err instanceof Error ? err.message : "Sign-in could not be completed."));
      }
    })();
  }, [params]);

  return (
    <AuthShell cardClassName={`max-w-[420px] ${error ? "text-left" : "text-center"}`}>
      {error ? (
        <>
          <h1 className="m-0 mb-1 font-sans text-lg font-semibold normal-case leading-tight tracking-tight sm:mb-[7px] sm:text-4xl">
            Sign-in didn&apos;t finish
          </h1>
          <p className="auth-sub m-0 mb-3 text-xs leading-snug text-lp-muted sm:mb-4 sm:text-lg sm:leading-relaxed">
            The one-time sign-in code may have expired or already been used.
          </p>
          <div
            className="auth-error mb-2.5 whitespace-pre-wrap break-words border border-[#f7c9c5] bg-[#fff0ef] px-2.5 py-2 text-xs leading-normal text-[#9a2f26] dark:border-[rgba(248,113,113,0.3)] dark:bg-[rgba(248,113,113,0.1)] dark:text-[#fca5a5] sm:mb-3.5 sm:px-[13px] sm:py-2.5 sm:text-base"
            role="alert"
          >
            {error}
          </div>
          <Link
            href="/login"
            className="mt-1 flex w-full items-center justify-center gap-2 border-0 bg-[var(--btn-primary-bg)] px-3 py-2.5 font-sans text-sm font-semibold tracking-tight text-white shadow-[0_10px_28px_rgba(79,70,229,0.18)] transition-[transform,box-shadow,background-color,opacity] duration-150 enabled:hover:-translate-y-px enabled:hover:bg-[var(--btn-primary-hover)] disabled:cursor-wait disabled:opacity-60 dark:shadow-[0_12px_34px_rgba(99,102,241,0.26)] sm:px-4 sm:py-3 sm:text-lg"
          >
            <ArrowLeft size={15} className="h-3.5 w-3.5 sm:h-[15px] sm:w-[15px]" /> Back to sign in
          </Link>
        </>
      ) : (
        <div className="auth-loading flex flex-col items-center gap-2.5 text-xs text-lp-muted sm:gap-3.5 sm:text-lg">
          <span
            className="auth-spinner h-6 w-6 animate-[lp-spin_0.8s_linear_infinite] border-[2.5px] border-[rgba(106,85,242,0.2)] border-t-lp-iris sm:h-[26px] sm:w-[26px]"
            aria-hidden="true"
          />
          <span>{status}</span>
        </div>
      )}
    </AuthShell>
  );
}

export default function AuthCallbackPage() {
  return (
    <Suspense fallback={<div className={AUTH_SHELL_CLS} />}>
      <CallbackHandler />
    </Suspense>
  );
}
