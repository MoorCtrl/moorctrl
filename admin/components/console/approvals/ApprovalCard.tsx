"use client";

import Link from "next/link";
import { Check, X } from "lucide-react";
import type { MessageApproval } from "@/lib/api";
import { fmtDate } from "@/components/ui";
import { Badge, Btn, TextArea, TextInput } from "@/components/control-plane/shared";
import { timeAgo } from "@/components/console/command-centre/format";
import {
  platformLabel, prettyArgs, prettyResult, statusLabel, statusRailClass, statusTone,
} from "./approvals-utils";

const PRE_CLS =
  "m-0 overflow-auto whitespace-pre-wrap break-words border border-border bg-bg-secondary px-1.5 py-1 font-mono text-[11px] leading-snug text-text-secondary sm:px-2 sm:py-1.5 sm:text-base sm:leading-normal";
const META_CLS = "text-[11px] leading-snug text-text-muted sm:text-base sm:leading-normal";
const CAPTION_CLS =
  "mb-0.5 font-mono text-[10px] uppercase tracking-wide sm:text-base sm:normal-case sm:tracking-normal";

export function ApprovalCard({
  approval: a,
  canMutate,
  busy,
  editedBody,
  reason,
  onEditBody,
  onReason,
  onApprove,
  onReject,
}: {
  approval: MessageApproval;
  canMutate: boolean;
  busy: string;
  editedBody: string;
  reason: string;
  onEditBody: (value: string) => void;
  onReason: (value: string) => void;
  onApprove: () => void;
  onReject: () => void;
}) {
  const pending = a.status === "pending";
  const isAction = a.kind === "action";
  const argsText = prettyArgs(a.action_args);
  const resultText = prettyResult(a.action_result);
  const title = isAction
    ? (a.action_summary || a.body || a.action_tool || "Important operation")
    : (a.contact_name || a.to_handle || a.contact_phone || "Unknown recipient");
  const who = [a.contact_name, a.contact_phone].filter(Boolean).join(" · ");

  // Compact action bar: approve, reason input and reject share one row on
  // phones and expand on desktop.
  const decisionRow = canMutate ? (
    <div className="mt-1 flex flex-wrap items-center gap-1.5 sm:mt-1.5">
      <Btn
        variant="primary"
        onClick={onApprove}
        disabled={busy !== ""}
        title={isAction ? "Approve and run this operation once" : "Approve and queue the message for sending"}
      >
        <Check size={12} aria-hidden="true" />{" "}
        {busy === `${a.id}:approve`
          ? isAction ? "Running…" : "Approving…"
          : isAction ? "Approve & run" : "Approve & send"}
      </Btn>
      <div className="min-w-0 flex-1 basis-[120px]">
        <TextInput
          value={reason}
          onChange={e => onReason(e.target.value)}
          placeholder="Optional rejection reason…"
          maxLength={300}
          aria-label="Rejection reason"
        />
      </div>
      <Btn
        variant="danger"
        onClick={onReject}
        disabled={busy !== ""}
        title={isAction ? "Reject the operation; nothing runs" : "Reject the draft; nothing is sent"}
        className="shrink-0"
      >
        <X size={12} aria-hidden="true" /> {busy === `${a.id}:reject` ? "Rejecting…" : "Reject"}
      </Btn>
    </div>
  ) : null;

  return (
    <div className={`min-w-0 border border-l-2 border-border bg-tint-strong px-2 py-1.5 sm:px-2.5 sm:py-2 ${statusRailClass(a.status)}`}>
      <div className="mb-1 flex flex-wrap items-center gap-x-1.5 gap-y-1 sm:mb-1.5 sm:gap-1.5">
        <Badge tone={isAction ? "var(--tone-blue-bright)" : "var(--tone-slate)"}>
          {isAction ? "operation" : "message"}
        </Badge>
        <strong className="min-w-0 wrap-anywhere text-[13px] font-bold leading-tight text-text-primary sm:text-base sm:leading-normal">{title}</strong>
        {isAction && a.action_tool && (
          <span className="break-all font-mono text-[11px] leading-tight text-text-muted sm:text-base">{a.action_tool}</span>
        )}
        {isAction && who && <span className={`${META_CLS} break-words`}>for {who}</span>}
        {!isAction && (
          <span className="break-all font-mono text-[11px] leading-tight text-text-muted sm:text-base">{a.to_handle || a.contact_phone}</span>
        )}
        {!isAction && (
          <Badge tone={a.platform === "imessage" ? "var(--tone-blue-bright)" : "var(--tone-slate)"}>
            {platformLabel(a.platform)}
          </Badge>
        )}
        <Badge tone={statusTone(a.status)}>{statusLabel(a.status)}</Badge>
        {a.agent_name && <Badge tone="#a78bfa">agent · {a.agent_name}</Badge>}
        <span className={`${META_CLS} whitespace-nowrap`}>
          <span className="sm:hidden">requested {timeAgo(a.created_at)}</span>
          <span className="hidden sm:inline">requested {fmtDate(a.created_at)}</span>
        </span>
        <span className="flex-1" />
        {a.trace_id && (
          <Link
            href={`/traces?trace=${encodeURIComponent(a.trace_id)}`}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-accent no-underline hover:underline sm:text-base"
          >
            trace →
          </Link>
        )}
      </div>

      {isAction && (
        <div className="mt-1.5 grid gap-1.5">
          {pending && a.reason && <div className={`${META_CLS} break-words`}>{a.reason}</div>}
          {argsText && (
            <div>
              <div className={`${CAPTION_CLS} text-text-muted`}>Arguments</div>
              <pre className={PRE_CLS}>{argsText}</pre>
            </div>
          )}
          {pending ? (
            decisionRow
          ) : (
            <>
              {resultText && (
                <div>
                  <div className={`${CAPTION_CLS} text-[var(--tone-green-strong)]`}>
                    {a.status === "executed" ? "Result" : "Result before failure"}
                  </div>
                  <pre className={`${PRE_CLS} max-h-64`}>{resultText}</pre>
                </div>
              )}
              {a.execution_error && (
                <div className="break-words text-[11px] leading-snug text-[var(--tone-red-strong)] sm:text-base sm:leading-normal">
                  Error: {a.execution_error}
                </div>
              )}
              <div className={`flex flex-wrap gap-x-2 gap-y-0.5 ${META_CLS}`}>
                {a.status === "rejected" && a.reason && <span>Reason: {a.reason}</span>}
                {a.decided_at && (
                  <span>
                    {a.status === "rejected" ? "Rejected" : a.status === "failed" ? "Attempted" : "Ran"}{" "}
                    {fmtDate(a.executed_at || a.decided_at)}
                  </span>
                )}
              </div>
            </>
          )}
        </div>
      )}

      {!isAction && (
        pending ? (
          <>
            <TextArea
              value={editedBody}
              onChange={e => onEditBody(e.target.value)}
              rows={3}
              maxLength={8000}
              aria-label="Draft message body"
            />
            {editedBody !== a.body && (
              <div className="mt-1 text-[11px] leading-snug text-[var(--tone-blue)] sm:text-base sm:leading-normal">
                Edited: the approved text will replace the agent draft.
              </div>
            )}
            {decisionRow}
          </>
        ) : (
          <>
            <div className="mb-1 whitespace-pre-wrap border-l border-border bg-[var(--tint-neutral)] px-2 py-1 text-xs leading-snug text-text-primary sm:text-base sm:leading-normal">
              {a.body}
            </div>
            <div className={`flex flex-wrap gap-x-2 gap-y-0.5 ${META_CLS}`}>
              {a.reason && (
                <span>
                  {a.status === "rejected" ? "Reason" : "Why approval was required"}: {a.reason}
                </span>
              )}
              {a.decided_at && (
                <span>
                  {a.status === "rejected" ? "Rejected" : "Approved"} {fmtDate(a.decided_at)}
                </span>
              )}
            </div>
          </>
        )
      )}
    </div>
  );
}
