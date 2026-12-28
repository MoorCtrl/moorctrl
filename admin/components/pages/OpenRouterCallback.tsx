"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { LogIn } from "lucide-react";
import { adminAPI } from "@/lib/api";
import { useConsole } from "@/contexts/ConsoleContext";
import { extractErr } from "@/components/ui";
import { toneTextClass } from "@/components/control-plane/shared";

const VERIFIER_KEY = "moorctl.openrouter.verifier";
const STATE_KEY = "moorctl.openrouter.state";

const STATUS_TEXT: Record<string, string> = {
  error: "var(--tone-red-strong)",
  done: "var(--tone-green-strong)",
  working: "var(--accent)",
};

const STATUS_BORDER: Record<string, string> = {
  error: "border-l-[color:var(--tone-red-strong)]",
  done: "border-l-[color:var(--tone-green-strong)]",
  working: "border-l-[color:var(--accent)]",
};

export function OpenRouterCallback() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { reload } = useConsole();
  const [status, setStatus] = useState<"working" | "done" | "error">("working");
  const [message, setMessage] = useState("Finishing OpenRouter sign-in…");
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    const code = searchParams.get("code") || "";
    const returnedState = searchParams.get("state") || "";
    const oauthError = searchParams.get("error") || "";
    const verifier = sessionStorage.getItem(VERIFIER_KEY) || "";
    const expectedState = sessionStorage.getItem(STATE_KEY) || "";
    sessionStorage.removeItem(VERIFIER_KEY);
    sessionStorage.removeItem(STATE_KEY);

    if (oauthError) {
      setStatus("error");
      setMessage(`OpenRouter authorization was cancelled or denied (${oauthError}).`);
      return;
    }
    if (!code) {
      setStatus("error");
      setMessage("OpenRouter did not return an authorization code. Start the sign-in again from Connect a model.");
      return;
    }
    if (!verifier) {
      setStatus("error");
      setMessage("The PKCE verifier for this sign-in is missing (it is kept in this tab's session storage). Start the sign-in again from Connect a model.");
      return;
    }
    if (expectedState && returnedState && expectedState !== returnedState) {
      setStatus("error");
      setMessage("The OAuth state did not match this sign-in attempt. Start the sign-in again from Connect a model.");
      return;
    }

    let redirectTimer: ReturnType<typeof setTimeout> | undefined;
    let cancelled = false;
    (async () => {
      try {
        const r = await adminAPI.exchangeOpenRouterCode({ code, code_verifier: verifier });
        if (cancelled) return;
        const p = r.data.provider;
        setStatus("done");
        setMessage(`${p.name} connected${p.default_model ? ` · ${p.default_model}` : ""}${p.is_default ? " (default)" : ""}. The worker is probing health now.`);
        await reload();
        redirectTimer = setTimeout(() => router.replace("/"), 1600);
      } catch (e: unknown) {
        if (cancelled) return;
        setStatus("error");
        setMessage(extractErr(e));
      }
    })();
    return () => {
      cancelled = true;
      if (redirectTimer) clearTimeout(redirectTimer);
    };
  }, [searchParams, router, reload]);

  return (
    <div className="mx-auto my-2 w-full max-w-[640px] px-3 sm:my-4 sm:px-0">
      <section
        className={`mb-2 border-b border-l-2 border-b-border bg-tint px-2 py-1.5 sm:mb-2.5 sm:px-3 sm:py-2.5 ${STATUS_BORDER[status]}`}
      >
        <div className="mb-1 flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-widest text-text-primary sm:mb-1.5 sm:text-base">
          <LogIn size={12} className={toneTextClass(STATUS_TEXT[status])} /> OpenRouter sign-in
        </div>
        <p className="mb-1.5 break-words text-xs leading-snug text-text-secondary sm:mb-2 sm:text-base sm:leading-normal">{message}</p>
        {status === "done" && (
          <p className="mb-1.5 text-[11px] text-text-muted sm:mb-2 sm:text-base">Redirecting to the Command Centre…</p>
        )}
        {status === "working" && (
          <p className="m-0 text-[11px] leading-snug text-text-muted sm:text-base sm:leading-normal">
            Exchanging the authorization code for an API key (encrypted on the server) and fetching models…
          </p>
        )}
        {status !== "working" && (
          <div className="flex flex-wrap gap-1.5">
            <Link
              href="/"
              className="inline-flex cursor-pointer items-center gap-1 whitespace-nowrap bg-bg-secondary px-2 py-1 text-[11px] font-medium leading-normal text-text-primary transition-colors hover:bg-bg-hover sm:px-2.5 sm:py-1.5 sm:text-base"
            >
              Open Command Centre
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
