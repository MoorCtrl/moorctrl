"use client";

import { useCallback, useEffect, useState } from "react";
import { adminAPI, MessageApproval } from "@/lib/api";
import { useConsole } from "@/contexts/ConsoleContext";
import { PageHeader } from "@/components/PageHeader";
import { Empty, Panel, extractErr } from "@/components/ui";
import { Badge, Select, Toolbar } from "@/components/control-plane/shared";
import { RefreshButton } from "@/components/console/kit/controls";
import { ApprovalCard } from "@/components/console/approvals/ApprovalCard";
import { ClipboardCheck } from "lucide-react";

export function ApprovalsPage() {
  const { overview, notify } = useConsole();
  const canMutate = overview.operator.can_mutate;

  const [approvals, setApprovals] = useState<MessageApproval[]>([]);
  const [statusFilter, setStatusFilter] = useState("pending");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [edits, setEdits] = useState<Record<string, string>>({});
  const [reasons, setReasons] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState("");

  const load = useCallback(async (spin = false) => {
    if (spin) setRefreshing(true);
    try {
      const r = await adminAPI.listApprovals(statusFilter === "all" ? "" : statusFilter, 150);
      setApprovals(r.data.approvals || []);
      setError("");
    } catch (e: unknown) {
      setError(extractErr(e));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    void load();
    const id = setInterval(() => void load(), 8000);
    return () => clearInterval(id);
  }, [load]);

  const pendingCount = approvals.filter(a => a.status === "pending").length;

  const approve = async (a: MessageApproval) => {
    const isAction = a.kind === "action";
    const edited = (edits[a.id] ?? a.body).trim();
    if (!isAction && !edited) {
      setError("Message body cannot be empty.");
      return;
    }
    setBusy(`${a.id}:approve`);
    setError("");
    try {
      const resp = await adminAPI.approveMessage(
        a.id,
        !isAction && edited !== a.body ? edited : undefined,
      );
      const outcome = resp.data.approval;
      if (outcome.kind === "action") {
        if (outcome.status === "executed") {
          notify(`Approved and ran: ${outcome.action_summary || outcome.action_tool || "operation"}.`);
        } else {
          setError(`Approved, but the operation failed: ${outcome.execution_error || resp.data.error || "unknown error"}`);
        }
      } else {
        notify(`Message to ${a.contact_name || a.to_handle} approved and queued for sending.`);
      }
      setEdits(cur => {
        const next = { ...cur };
        delete next[a.id];
        return next;
      });
      await load();
    } catch (e: unknown) {
      setError(extractErr(e));
    } finally {
      setBusy("");
    }
  };

  const reject = async (a: MessageApproval) => {
    setBusy(`${a.id}:reject`);
    setError("");
    try {
      await adminAPI.rejectMessage(a.id, (reasons[a.id] || "").trim());
      notify(
        a.kind === "action"
          ? "Operation rejected; nothing ran."
          : `Message to ${a.contact_name || a.to_handle} rejected.`,
      );
      setReasons(cur => {
        const next = { ...cur };
        delete next[a.id];
        return next;
      });
      await load();
    } catch (e: unknown) {
      setError(extractErr(e));
    } finally {
      setBusy("");
    }
  };

  return (
    <div>
      <PageHeader
        icon={<ClipboardCheck size={19} />}
        title="Approvals"
        subtitle="Human approval queue for agent-drafted messages. When an agent with guardrails requiring human approval (or autonomy other than execute_auto) uses send_message, the draft waits here. Review, edit the text if needed, approve to queue it for the worker, or reject with a reason."
        badge={
          <Badge tone={pendingCount > 0 ? "var(--tone-amber-strong)" : "var(--tone-green-strong)"}>
            {pendingCount} pending in this view
          </Badge>
        }
        onRefresh={() => load(true)}
        refreshing={refreshing}
        actions={
          <Toolbar>
            <div className="w-[130px] max-w-full sm:w-[150px]">
              <Select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
                aria-label="Filter approvals by status"
              >
                <option value="pending">Pending</option>
                <option value="all">All statuses</option>
                <option value="approved">Approved</option>
                <option value="sent">Sent</option>
                <option value="rejected">Rejected</option>
                <option value="failed">Failed</option>
              </Select>
            </div>
          </Toolbar>
        }
      />
      {error && <div className="mb-2 text-xs leading-snug text-[var(--tone-error)] sm:text-base sm:leading-normal">{error}</div>}
      {!canMutate && (
        <div className="mb-2 border border-border bg-tint-strong px-2 py-1.5 text-[11px] leading-snug text-text-muted sm:text-base sm:leading-normal">
          Read-only: approving or rejecting operations requires the Agent Operations console permission.
        </div>
      )}

      <Panel
        title="Message approvals"
        subtitle="Review, edit and approve or reject agent-drafted messages. Approved drafts are queued for the embedded worker; rejected drafts are never sent."
        right={
          <Toolbar>
            <RefreshButton onClick={() => { void load(true); }} busy={refreshing} />
          </Toolbar>
        }
      >
        {loading && approvals.length === 0 ? (
          <Empty>Loading approvals…</Empty>
        ) : approvals.length === 0 ? (
          <Empty>
            {statusFilter === "pending"
              ? "No message drafts are waiting for approval. When an agent drafts an outbound message that requires human approval it appears here."
              : "No approvals match this filter."}
          </Empty>
        ) : (
          <div className="grid gap-1.5 sm:gap-2">
            {approvals.map(a => (
              <ApprovalCard
                key={a.id}
                approval={a}
                canMutate={canMutate}
                busy={busy}
                editedBody={edits[a.id] ?? a.body}
                reason={reasons[a.id] || ""}
                onEditBody={value => setEdits(cur => ({ ...cur, [a.id]: value }))}
                onReason={value => setReasons(cur => ({ ...cur, [a.id]: value }))}
                onApprove={() => { void approve(a); }}
                onReject={() => { void reject(a); }}
              />
            ))}
          </div>
        )}
      </Panel>
    </div>
  );
}
