"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { ConsoleContext } from "@/contexts/ConsoleContext";
import { ConsoleShell } from "@/components/ConsoleShell";
import { LoginForm } from "@/components/LoginForm";
import { PasswordSetupPrompt } from "@/components/PasswordSetupPrompt";
import { WelcomePage } from "@/components/welcome/WelcomePage";
import { adminAPI, ControlPlaneOverview } from "@/lib/api";
import { checkGetStartedComplete } from "@/lib/onboarding";
import { extractErr } from "@/components/ui";
import { Btn, Notice } from "@/components/control-plane/shared";

export function AppFrame({ children }: { children: ReactNode }) {
  const { user, org, orgs, loading, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [overview, setOverview] = useState<ControlPlaneOverview | null>(null);
  const [loadingOverview, setLoadingOverview] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState<{ id: number; text: string } | null>(null);
  const noticeSeq = useRef(0);
  const loadedFor = useRef<string | null>(null);
  const scopeKey = user && org ? `${user.id}:${org.id}` : null;

  const load = useCallback(async () => {
    setLoadingOverview(true);
    try {
      const r = await adminAPI.getAgentControlPlane();
      setOverview(r.data);
      setError("");
    } catch (e: unknown) {
      setError(extractErr(e));
    } finally {
      setLoadingOverview(false);
    }
  }, []);

  useEffect(() => {
    if (!scopeKey) {
      setOverview(null);
      loadedFor.current = null;
      return;
    }
    if (loadedFor.current === scopeKey) return;
    loadedFor.current = scopeKey;
    // Clear the previous organization's read model before loading the new one.
    setOverview(null);
    setError("");
    void load();
  }, [scopeKey, load]);

  useEffect(() => {
    setNotice(null);
  }, [pathname]);

  // The old /signup route now goes to sign in. Signed-in visitors who open
  // /login go straight to their intended destination (for example a workspace
  // link), or to Get started or the Command Centre based on the seven-step
  // Get started completion.
  useEffect(() => {
    if (pathname === "/signup") {
      router.replace("/login");
      return;
    }
    if (!user || pathname !== "/login") return;
    let cancelled = false;
    (async () => {
      const raw = typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("next") || "" : "";
      const next = raw.startsWith("/") && !raw.startsWith("//") ? raw : null;
      let destination = next;
      if (!destination) {
        const complete = org ? await checkGetStartedComplete(orgs.length) : false;
        destination = complete ? "/" : "/onboarding";
      }
      if (!cancelled) router.replace(destination);
    })();
    return () => {
      cancelled = true;
    };
  }, [user, org, orgs.length, pathname, router]);

  useEffect(() => {
    if (!notice) return;
    const id = notice.id;
    const timer = window.setTimeout(() => {
      setNotice(cur => (cur && cur.id === id ? null : cur));
    }, 5000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const reload = useCallback(async () => {
    await load();
  }, [load]);

  const notify = useCallback((msg: string) => {
    noticeSeq.current += 1;
    setNotice({ id: noticeSeq.current, text: msg });
  }, []);

  const cleanPath = (pathname || "/").replace(/\/+$/, "") || "/";
  // OAuth callbacks render standalone (they exchange a one-time code before
  // reloading into the console), regardless of any stale session state.
  if (cleanPath === "/auth/callback") {
    return <>{children}</>;
  }
  // Workspace links resolve the target organization and render their own
  // minimal chrome, including while signed out.
  if (cleanPath.startsWith("/w/")) {
    return <>{children}</>;
  }
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg-primary text-sm text-text-muted sm:text-base">
        Loading moorCtlr…
      </div>
    );
  }
  if (!user) {
    // Signed-out visitors land on the public welcome page; every other route
    // shows the sign-in form (including legacy /signup links).
    if (cleanPath === "/") return <WelcomePage />;
    return <LoginForm />;
  }

  if (cleanPath === "/login" || cleanPath === "/signup") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg-primary px-4 text-sm text-text-muted sm:text-base">
        Loading console…
      </div>
    );
  }

  if (!org) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-bg-primary px-4 text-center text-sm text-text-muted sm:text-base">
        <div>Preparing your workspace…</div>
        <Btn variant="secondary" onClick={logout}>
          Sign out
        </Btn>
      </div>
    );
  }

  if (!overview) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-bg-primary px-4 text-center">
        {error ? (
          <>
            <div className="w-full max-w-[520px] text-left">
              <Notice tone="error">{error}</Notice>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <Btn variant="secondary" onClick={() => void load()} disabled={loadingOverview}>
                {loadingOverview ? "Retrying…" : "Retry"}
              </Btn>
              <Btn variant="secondary" onClick={logout}>
                Sign out
              </Btn>
            </div>
          </>
        ) : (
          <div className="text-sm text-text-muted sm:text-base">Loading console…</div>
        )}
      </div>
    );
  }

  const hasTabs = overview.operator.is_super_admin || overview.operator.console_permissions.length > 0;

  return (
    <>
      <ConsoleContext.Provider value={{ overview, reload, notify }}>
        <ConsoleShell notice={notice ? <Notice tone="success">{notice.text}</Notice> : null}>
          {!hasTabs ? (
            <Notice tone="warning">
              Your operator account has no console tabs assigned. Ask a super admin to grant at least one console permission.
            </Notice>
          ) : (
            children
          )}
        </ConsoleShell>
      </ConsoleContext.Provider>
      {user.has_password === false && orgs.length > 1 && <PasswordSetupPrompt />}
    </>
  );
}
