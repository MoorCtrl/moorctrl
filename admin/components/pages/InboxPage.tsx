"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { adminAPI, Conversation, Message } from "@/lib/api";
import { useConsole } from "@/contexts/ConsoleContext";
import { PageHeader } from "@/components/PageHeader";
import { Empty, extractErr, fmtDate } from "@/components/ui";
import { Badge, Btn, InlineNote } from "@/components/control-plane/shared";
import { MessageSquare, Pause, Play, RefreshCw, Send } from "lucide-react";

function msgTone(status: string): string {
  switch (status) {
    case "sent": case "delivered": return "#4ade80";
    case "received": return "#94a3b8";
    case "queued": case "sending": return "#60a5fa";
    case "awaiting_approval": return "#fbbf24";
    case "failed": case "rejected": case "cancelled": return "#f87171";
    default: return "#94a3b8";
  }
}

function platformLabel(platform: string): string {
  switch (platform) {
    case "imessage": return "iMessage";
    case "sms": return "SMS";
    case "whatsapp": return "WhatsApp";
    case "telegram": return "Telegram";
    case "email": return "Email";
    default: return platform;
  }
}

function platformTone(platform: string): string {
  return platform === "imessage" ? "#60a5fa" : "#94a3b8";
}

function shortTime(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  const now = new Date();
  const sameDay = d.toDateString() === now.toDateString();
  return sameDay
    ? d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    : d.toLocaleDateString([], { month: "short", day: "numeric" });
}

const SECTION_CLS = "min-w-0 border-b border-border bg-tint px-2 py-1.5 sm:px-2.5 sm:py-2";
const PANEL_TITLE_CLS = "m-0 font-mono text-[11px] font-semibold uppercase leading-normal tracking-wider text-text-secondary sm:text-base sm:tracking-widest";
const LINK_CLS = "font-medium text-accent no-underline hover:underline";

export function InboxPage() {
  const { overview } = useConsole();
  const canMutate = overview.operator.can_mutate;

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedID, setSelectedID] = useState("");
  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [threadLoading, setThreadLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [threadError, setThreadError] = useState("");
  const [reply, setReply] = useState("");
  const [sending, setSending] = useState(false);
  const [updating, setUpdating] = useState(false);
  const selectedRef = useRef("");

  useEffect(() => { selectedRef.current = selectedID; }, [selectedID]);

  const loadConversations = useCallback(async (spin = false) => {
    if (spin) setRefreshing(true);
    try {
      const r = await adminAPI.listConversations(100);
      const list = r.data.conversations || [];
      setConversations(list);
      setError("");
      const current = selectedRef.current;
      if (current && list.some(c => c.id === current)) {
        // keep selection
      } else if (list.length > 0) {
        setSelectedID(list[0].id);
      } else {
        setSelectedID("");
        setConversation(null);
        setMessages([]);
      }
    } catch (e: unknown) {
      setError(extractErr(e));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  const loadThread = useCallback(async (id: string, silent = false) => {
    if (!id) { setConversation(null); setMessages([]); return; }
    if (!silent) setThreadLoading(true);
    try {
      const r = await adminAPI.getConversation(id, 250);
      setConversation(r.data.conversation);
      setMessages(r.data.messages || []);
      setThreadError("");
    } catch (e: unknown) {
      if (!silent) {
        setConversation(null);
        setMessages([]);
        setThreadError(extractErr(e));
      }
    } finally {
      if (!silent) setThreadLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadConversations();
    const listPoll = setInterval(() => void loadConversations(), 6000);
    return () => clearInterval(listPoll);
  }, [loadConversations]);

  useEffect(() => {
    if (!selectedID) { setConversation(null); setMessages([]); return; }
    void loadThread(selectedID);
    const threadPoll = setInterval(() => void loadThread(selectedID, true), 4000);
    return () => clearInterval(threadPoll);
  }, [selectedID, loadThread]);

  const refreshAll = async () => {
    setRefreshing(true);
    await loadConversations(true);
    if (selectedRef.current) await loadThread(selectedRef.current, true);
    setRefreshing(false);
  };

  const sendReply = async () => {
    if (!selectedID || !reply.trim() || sending) return;
    setSending(true); setThreadError("");
    try {
      await adminAPI.sendConversationMessage(selectedID, reply.trim());
      setReply("");
      await loadThread(selectedID, true);
      await loadConversations();
    } catch (e: unknown) {
      setThreadError(extractErr(e));
    } finally {
      setSending(false);
    }
  };

  const toggleAutomation = async () => {
    if (!selectedID || !conversation) return;
    setUpdating(true); setThreadError("");
    try {
      await adminAPI.updateConversation(selectedID, { automation_paused: !conversation.automation_paused });
      await loadThread(selectedID, true);
      await loadConversations();
    } catch (e: unknown) {
      setThreadError(extractErr(e));
    } finally {
      setUpdating(false);
    }
  };

  const setStatus = async (status: string) => {
    if (!selectedID) return;
    setUpdating(true); setThreadError("");
    try {
      await adminAPI.updateConversation(selectedID, { status });
      await loadThread(selectedID, true);
      await loadConversations();
    } catch (e: unknown) {
      setThreadError(extractErr(e));
    } finally {
      setUpdating(false);
    }
  };

  const pendingApproval = messages.some(m => m.status === "awaiting_approval");

  return (
    <div>
      <PageHeader
        icon={<MessageSquare size={19} />}
        title="Conversations"
        subtitle="Shared inbox for SMS, iMessage and other Photon channels. Inbound replies, agent drafts and manual replies live in one thread per contact; manual replies bypass the agent approval queue but consent and channel rules still apply."
        badge={<Badge tone="#60a5fa">{conversations.length} conversation{conversations.length === 1 ? "" : "s"}</Badge>}
        onRefresh={refreshAll}
        refreshing={refreshing}
      />
      {error && <div className="mb-2 text-xs leading-normal text-[var(--tone-error)] sm:text-base">{error}</div>}

      <div className="grid grid-cols-1 items-start gap-2 md:grid-cols-[260px_minmax(0,1fr)] lg:grid-cols-[300px_minmax(0,1fr)]">
        <section className={`${SECTION_CLS} p-1.5 sm:p-2`}>
          <div className={`${PANEL_TITLE_CLS} px-1.5 pb-1.5 pt-1`}>Threads</div>
          {loading ? <Empty>Loading conversations…</Empty> : conversations.length === 0 ? (
            <div className="px-1.5">
              <Empty>No conversations yet. Inbound messages from your connected channel appear here automatically once the Photon webhook URL is configured.</Empty>
              <div className="text-[11px] leading-snug text-text-muted sm:text-base">
                Add recipients in <Link href="/contacts" className={LINK_CLS}>Contacts</Link>, connect a channel in <Link href="/" className={LINK_CLS}>Command Centre → Connect SMS / iMessage</Link>, then run an agent with the <code>send_message</code> tool or reply here.
              </div>
            </div>
          ) : (
            <div className="grid gap-0.5">
              {conversations.map(c => {
                const active = c.id === selectedID;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setSelectedID(c.id)}
                    className={`w-full cursor-pointer border-0 border-l-2 px-1.5 py-1.5 text-left text-inherit transition-colors duration-150 sm:px-2 ${
                      active
                        ? "border-l-[var(--accent)] bg-[var(--tint-neutral-strong)]"
                        : "border-l-transparent bg-transparent hover:bg-[var(--tint-neutral)]"
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-1.5">
                      <strong className="min-w-0 truncate text-xs font-semibold leading-snug text-text-primary sm:text-base">
                        {c.contact_name || c.contact_phone}
                      </strong>
                      <span className="shrink-0 whitespace-nowrap font-mono text-[10px] text-text-muted sm:text-base">
                        {shortTime(c.last_message_at)}
                      </span>
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-1 sm:gap-1.5">
                      <Badge tone={platformTone(c.platform)}>{platformLabel(c.platform)}</Badge>
                      <span className="font-mono text-[10px] text-text-muted sm:text-base">{c.contact_phone}</span>
                      {c.automation_paused && <Badge tone="#fbbf24">paused</Badge>}
                      {c.status === "closed" && <Badge tone="#94a3b8">closed</Badge>}
                    </div>
                    <div className="mt-0.5 truncate text-[11px] leading-snug text-text-muted sm:text-base">
                      {c.last_message_direction === "outbound" ? "You / agent: " : ""}{c.last_message_preview || "No messages yet"}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        <section className={`${SECTION_CLS} min-h-[420px]`}>
          {!selectedID ? (
            <Empty>Select a conversation to read the thread and reply.</Empty>
          ) : !conversation ? (
            <Empty>{threadLoading ? "Loading thread…" : threadError || "Conversation not found."}</Empty>
          ) : (
            <div>
              <div className="mb-2 flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1 sm:gap-1.5">
                    <strong className="text-sm font-semibold leading-snug text-text-primary sm:text-base">
                      {conversation.contact_name || conversation.contact_phone}
                    </strong>
                    <Badge tone={platformTone(conversation.platform)}>{platformLabel(conversation.platform)}</Badge>
                    <span className="font-mono text-[10px] text-text-muted sm:text-base">{conversation.contact_phone}</span>
                    {conversation.automation_paused && <Badge tone="#fbbf24">automation paused</Badge>}
                    {conversation.status === "closed" && <Badge tone="#94a3b8">closed</Badge>}
                  </div>
                  <div className="mt-1 text-[11px] leading-snug text-text-muted sm:text-base">
                    Channel {conversation.channel_name || "not connected"}
                    {conversation.external_space_id ? ` · Photon space ${conversation.external_space_id}` : " · no Photon space yet (waiting for an inbound message)"}
                    {" · "}<Link href="/contacts" className={LINK_CLS}>Contact record</Link>
                  </div>
                </div>
                {canMutate && (
                  <div className="flex flex-wrap gap-1 sm:gap-1.5">
                    <Btn onClick={() => void toggleAutomation()} disabled={updating} title="Pause or resume agent automation for this thread (human takeover)">
                      {conversation.automation_paused ? <Play size={12} /> : <Pause size={12} />}
                      {updating ? "Saving…" : conversation.automation_paused ? "Resume automation" : "Pause automation"}
                    </Btn>
                    {conversation.status === "closed" ? (
                      <Btn onClick={() => void setStatus("open")} disabled={updating}>Reopen</Btn>
                    ) : (
                      <Btn onClick={() => void setStatus("closed")} disabled={updating}>Close thread</Btn>
                    )}
                    <Btn onClick={() => void refreshAll()} disabled={refreshing} title="Refresh thread" aria-label="Refresh thread"><RefreshCw size={12} /></Btn>
                  </div>
                )}
              </div>

              {pendingApproval && (
                <div className="mb-2 border-l-2 border-l-[var(--tone-amber-strong)] bg-[var(--tint-neutral)] px-2 py-1.5 text-[11px] leading-snug text-[var(--tone-amber-strong)] sm:text-base">
                  This thread has a draft waiting for human approval. <Link href="/approvals" className={LINK_CLS}>Open Approvals →</Link>
                </div>
              )}
              {threadError && <div className="mb-2 text-xs leading-normal text-[var(--tone-error)] sm:text-base">{threadError}</div>}

              <div className="mb-3 grid gap-2">
                {messages.length === 0 ? <Empty>No messages in this thread yet.</Empty> : messages.map(m => (
                  <div key={m.id} className={`flex flex-col ${m.direction === "outbound" ? "items-end" : "items-start"}`}>
                    <div
                      className={`max-w-[85%] whitespace-pre-wrap break-words border-l-2 bg-[var(--tint-neutral)] px-2 py-1.5 text-xs leading-snug text-text-primary sm:max-w-[82%] sm:px-2.5 sm:py-2 sm:text-base sm:leading-relaxed ${
                        m.direction === "outbound"
                          ? "border-l-[var(--accent)] bg-[var(--tint-neutral-strong)]"
                          : "border-l-[#a78bfa]"
                      }`}
                    >
                      {m.body}
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-1.5 font-mono text-[10px] text-text-muted sm:text-base">
                      <span>{m.direction === "outbound" ? (m.agent_name ? `agent · ${m.agent_name}` : "you") : "contact"}</span>
                      <Badge tone={msgTone(m.status)}>{m.status}</Badge>
                      <span>{fmtDate(m.created_at)}</span>
                      {m.direction === "outbound" && m.provider_message_id && <span>provider {m.provider_message_id}</span>}
                      {m.trace_id && <Link href={`/traces?trace=${encodeURIComponent(m.trace_id)}`} className={LINK_CLS}>trace</Link>}
                    </div>
                    {m.error && <div className="mt-0.5 max-w-[85%] text-[11px] leading-snug text-[var(--tone-error)] sm:text-base">{m.error}</div>}
                  </div>
                ))}
              </div>

              {canMutate ? (
                <div className="border-t border-border pt-2">
                  <textarea
                    value={reply}
                    onChange={e => setReply(e.target.value)}
                    rows={3}
                    maxLength={4000}
                    placeholder="Write a reply as a human… (queued immediately for the message.send worker)"
                    aria-label="Reply message"
                    className="w-full resize-y border border-border bg-bg-primary px-2 py-1.5 font-[inherit] text-xs leading-snug text-text-primary outline-none placeholder:text-text-muted sm:px-[9px] sm:py-[7px] sm:text-base sm:leading-normal"
                  />
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5 sm:gap-2">
                    <Btn variant="primary" onClick={() => void sendReply()} disabled={sending || !reply.trim()}>
                      <Send size={12} /> {sending ? "Queueing…" : "Send reply"}
                    </Btn>
                    <InlineNote>
                      Manual replies skip the agent approval queue; opt-out, channel rules and the worker send still apply. {conversation.external_space_id ? "" : "A Photon space is required before a message can be delivered — wait for the contact to message first."}
                    </InlineNote>
                  </div>
                </div>
              ) : (
                <InlineNote>Read-only: replying and changing conversation settings require the Agent Operations console permission.</InlineNote>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
