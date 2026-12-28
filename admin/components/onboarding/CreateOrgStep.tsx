"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Loader2 } from "lucide-react";
import type { OnboardingStepView, OrgInfo } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { useConsole } from "@/contexts/ConsoleContext";
import { extractErr } from "@/components/ui";
import { Badge, Btn, TextInput } from "@/components/control-plane/shared";
import { StepCard } from "./StepCard";

const MUTED_LABEL_CLS =
  "font-mono text-[9px] font-medium uppercase tracking-wider text-text-muted sm:text-base";

export function CreateOrgStep({
  step,
  open,
  onToggle,
  onOrgChanged,
}: {
  step: OnboardingStepView;
  open: boolean;
  onToggle: () => void;
  onOrgChanged?: () => void | Promise<void>;
}) {
  const { notify } = useConsole();
  const { org, orgs, createOrg, switchOrg } = useAuth();

  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [created, setCreated] = useState<OrgInfo | null>(null);
  const [switchingID, setSwitchingID] = useState("");
  const [switchError, setSwitchError] = useState("");

  const create = async () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Enter a name for the new organization.");
      return;
    }
    setBusy(true);
    setError("");
    setSwitchError("");
    try {
      const session = await createOrg(trimmed);
      if (!session.org) throw new Error("Organization was created without a workspace record.");
      setCreated(session.org);
      setName("");
      notify(`Created ${session.org.name} and switched into it.`);
      await onOrgChanged?.();
    } catch (e: unknown) {
      setError(extractErr(e));
    } finally {
      setBusy(false);
    }
  };

  const reset = () => {
    setCreated(null);
    setError("");
    setSwitchError("");
  };

  const switchTo = async (orgID: string, orgName: string) => {
    setSwitchingID(orgID);
    setSwitchError("");
    try {
      await switchOrg(orgID);
      notify(`Switched to ${orgName}.`);
      await onOrgChanged?.();
    } catch (e: unknown) {
      setSwitchError(extractErr(e));
    } finally {
      setSwitchingID("");
    }
  };

  const activeOrgs = orgs.filter(w => w.is_active);
  const orgCreated = created !== null || orgs.length > 1;

  return (
    <StepCard
      n={step.n}
      open={open}
      onToggle={onToggle}
      title={step.title}
      done={orgCreated}
      doneLabel="created"
      description="Create a new organization with its own workflows, agents, model connections, channels and contacts. Everything here stays in its own workspace, and you can switch between organizations at any time from the sidebar."
    >
      {created ? (
        <div>
          <div className="mb-1.5 border-l-2 border-l-[var(--tone-green-strong)] bg-[var(--tint-neutral)] px-2 py-1.5 sm:mb-2 sm:px-3 sm:py-2.5">
            <div className="mb-1 flex flex-wrap items-center gap-1.5 sm:mb-1.5 sm:gap-2">
              <Badge tone="var(--tone-green-strong)">
                <Check size={10} /> Organization created
              </Badge>
              <strong className="text-xs font-semibold leading-snug text-text-primary sm:text-base">
                {created.name}
              </strong>
            </div>
            <p className="mb-1.5 mt-0 text-[11px] leading-snug text-text-secondary sm:mb-2 sm:text-base sm:leading-relaxed">
              You&apos;re now working in <strong>{created.name}</strong>. It is a fresh
              workspace owned by you with its own agents, workflows, model
              connections, channels and contacts. Your previous workspace stays
              exactly as it is.
            </p>
            <div className="mb-1.5 break-all font-mono text-[10px] text-text-muted sm:mb-2 sm:text-xs">
              Workspace link: <Link href={`/w/${created.slug}`} className="text-accent underline-offset-2 hover:underline">/w/{created.slug}</Link>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <Link
                href="/"
                className="inline-flex items-center gap-1 whitespace-nowrap bg-[var(--btn-primary-bg)] px-2 py-1 text-[11px] font-semibold leading-normal text-white no-underline transition-colors duration-150 hover:bg-[var(--btn-primary-hover)] sm:gap-1.5 sm:px-2.5 sm:py-1.5 sm:text-base"
              >
                Open Command Centre <ArrowRight size={12} />
              </Link>
              <Link
                href={`/w/${created.slug}`}
                className="inline-flex items-center gap-1 whitespace-nowrap bg-bg-secondary px-2 py-1 text-[11px] font-semibold leading-normal text-text-primary no-underline transition-colors duration-150 hover:bg-bg-hover sm:gap-1.5 sm:px-2.5 sm:py-1.5 sm:text-base"
              >
                Open workspace link
              </Link>
              <Btn onClick={reset}>Create another organization</Btn>
            </div>
          </div>

          {activeOrgs.length > 0 && (
            <div>
              <div className={`mb-1 sm:mb-1.5 ${MUTED_LABEL_CLS}`}>Your workspaces</div>
              <div className="grid gap-1 sm:gap-1.5">
                {activeOrgs.map(w => (
                  <div
                    key={w.id}
                    className="flex flex-wrap items-center justify-between gap-1.5 bg-[var(--tint-neutral-strong)] px-2 py-1 sm:gap-2 sm:px-2.5 sm:py-1.5"
                  >
                    <div className="flex min-w-0 flex-wrap items-center gap-1 sm:gap-1.5">
                      <strong className="text-xs font-semibold leading-snug text-text-primary sm:text-base">
                        {w.name}
                      </strong>
                      {created && w.id === created.id && (
                        <Badge tone="var(--tone-green-strong)">new</Badge>
                      )}
                      {w.id === org?.id && <Badge tone="var(--tone-slate)">current</Badge>}
                      <code className="break-all font-mono text-[10px] text-text-muted sm:text-base">
                        /w/{w.slug}
                      </code>
                    </div>
                    {w.id !== org?.id && (
                      <Btn
                        onClick={() => void switchTo(w.id, w.name)}
                        disabled={switchingID !== ""}
                      >
                        {switchingID === w.id ? "Switching…" : "Switch"}
                      </Btn>
                    )}
                  </div>
                ))}
              </div>
              {switchError && (
                <div
                  role="alert"
                  className="mt-1.5 text-[11px] text-[var(--tone-error)] sm:mt-2 sm:text-base"
                >
                  {switchError}
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        <div>
          <div className="grid max-w-[480px] gap-1 sm:gap-1.5">
            <label htmlFor="new-org-name" className={MUTED_LABEL_CLS}>
              Organization name
            </label>
            <TextInput
              id="new-org-name"
              value={name}
              onChange={e => {
                setName(e.target.value);
                setError("");
              }}
              onKeyDown={e => {
                if (e.key === "Enter" && !busy) void create();
              }}
              maxLength={80}
              placeholder="e.g. Northwind Goods"
              disabled={busy}
            />
            <div className="text-[10px] font-medium leading-snug text-text-muted sm:text-base sm:leading-normal">
              A new organization gets its own isolated data. You become its owner
              and are switched into it immediately.
            </div>
          </div>
          {error && (
            <div
              role="alert"
              className="mt-1.5 text-[11px] text-[var(--tone-error)] sm:mt-2 sm:text-base"
            >
              {error}
            </div>
          )}
          <div className="mt-2 flex flex-wrap items-center gap-1.5 sm:mt-2.5 sm:gap-2">
            <Btn
              variant="primary"
              onClick={() => void create()}
              disabled={busy || !name.trim()}
            >
              {busy ? "Creating organization…" : "Create organization"}{" "}
              {busy ? (
                <Loader2 size={12} className="animate-spin" aria-hidden="true" />
              ) : (
                <ArrowRight size={12} aria-hidden="true" />
              )}
            </Btn>
            <span className="text-[10px] text-text-muted sm:text-base">
              Ready in a click. Your current workspace is untouched.
            </span>
          </div>
        </div>
      )}
    </StepCard>
  );
}
