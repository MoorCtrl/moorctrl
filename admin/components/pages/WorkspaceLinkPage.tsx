"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Link2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { AuthShell } from "@/components/AuthChrome";

function WorkspaceLinkShell({ children }: { children: ReactNode }) {
  return <AuthShell cardClassName="max-w-[460px]">{children}</AuthShell>;
}

// WorkspaceLinkPage resolves an organization workspace link (/w/<slug>):
// visitors are sent to sign in first, then the console switches to the
// matching organization and opens the Command Centre.
export function WorkspaceLinkPage({ slug }: { slug: string }) {
  const router = useRouter();
  const { user, org, orgs, loading, switchOrg } = useAuth();
  const [error, setError] = useState("");
  const [status, setStatus] = useState("Opening workspace link…");
  const targetSlug = decodeURIComponent(slug || "").trim().toLowerCase();
  const handled = useRef("");

  useEffect(() => {
    if (loading) return;
    if (!user) {
      const next = `/w/${encodeURIComponent(targetSlug)}`;
      router.replace(`/login?next=${encodeURIComponent(next)}`);
      return;
    }
    const key = `${user.id}:${targetSlug}`;
    if (handled.current === key) return;
    handled.current = key;
    setError("");

    const membership = orgs.find(o => o.slug.toLowerCase() === targetSlug);
    if (!membership || !membership.is_active) {
      setError(
        orgs.some(o => o.slug.toLowerCase() === targetSlug)
          ? "Your membership in this organization is inactive."
          : "This workspace link isn’t available for your account."
      );
      return;
    }

    if (org?.id === membership.id) {
      setStatus("Opening Command Centre…");
      router.replace("/");
      return;
    }
    setStatus("Opening your organization…");
    switchOrg(membership.id)
      .then(() => router.replace("/"))
      .catch(err => {
        handled.current = "";
        setError(err instanceof Error ? err.message : "Could not open this workspace link.");
      });
  }, [loading, user, org, orgs, switchOrg, router, targetSlug]);

  if (error) {
    return (
      <WorkspaceLinkShell>
        <div className="mb-1.5 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-lp-muted sm:mb-2 sm:gap-2 sm:text-base">
          <Link2 size={12} className="h-3 w-3 sm:h-[13px] sm:w-[13px]" /> Workspace link
        </div>
        <h1 className="m-0 mb-1.5 text-lg font-semibold leading-tight tracking-tight sm:mb-2 sm:text-4xl">
          Link unavailable
        </h1>
        <p className="m-0 mb-3 text-xs leading-snug text-lp-muted sm:mb-4 sm:text-lg sm:leading-relaxed">{error}</p>
        <div className="flex flex-wrap gap-1.5 sm:gap-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 bg-[var(--btn-primary-bg)] px-3 py-2 text-xs font-semibold text-white no-underline transition-colors duration-150 hover:bg-[var(--btn-primary-hover)] sm:gap-2 sm:px-4 sm:py-2.5 sm:text-base"
          >
            Go to your console <ArrowRight size={14} className="h-3 w-3 sm:h-[14px] sm:w-[14px]" />
          </Link>
          {org && (
            <Link
              href={`/w/${org.slug}`}
              className="inline-flex items-center gap-1.5 border border-black/[0.14] px-3 py-2 text-xs font-semibold text-lp-ink no-underline dark:border-white/[0.16] sm:gap-2 sm:px-4 sm:py-2.5 sm:text-base"
            >
              Open {org.name}
            </Link>
          )}
        </div>
      </WorkspaceLinkShell>
    );
  }

  return (
    <WorkspaceLinkShell>
      <div className="flex flex-col items-center gap-2 text-center sm:gap-3">
        <span
          className="h-6 w-6 animate-[lp-spin_0.8s_linear_infinite] border-[2.5px] border-[rgba(106,85,242,0.2)] border-t-lp-iris sm:h-[26px] sm:w-[26px]"
          aria-hidden="true"
        />
        <div className="text-xs text-lp-muted sm:text-lg">{status}</div>
        <div className="break-all font-mono text-[11px] text-lp-muted sm:text-base">/w/{targetSlug || "workspace"}</div>
      </div>
    </WorkspaceLinkShell>
  );
}
