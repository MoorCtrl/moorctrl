import type { Job } from "./jobs";
import { api, queryString } from "./http";

export type ConsentStatus = "subscribed" | "pending" | "unsubscribed";
export type MessagePlatform = "imessage" | "sms" | "whatsapp" | "telegram" | "email";

export interface Contact {
  id: string;
  name: string;
  phone: string;
  email: string;
  tags: string[];
  notes: string;
  consent_status: ConsentStatus;
  consent_source: string;
  consent_at: string | null;
  timezone: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ContactInput {
  name?: string;
  phone?: string;
  email?: string;
  tags?: string[];
  notes?: string;
  consent_status?: string;
  consent_source?: string;
  timezone?: string;
  is_active?: boolean;
}

export interface Conversation {
  id: string;
  contact_id: string;
  contact_name: string;
  contact_phone: string;
  channel_connection_id: string;
  channel_name: string;
  platform: MessagePlatform;
  external_space_id: string;
  provider_sender_id: string;
  status: "open" | "paused" | "closed";
  automation_paused: boolean;
  last_message_at: string | null;
  last_inbound_at: string | null;
  last_message_preview: string;
  last_message_direction: string;
  created_at: string;
  updated_at: string;
}

export interface Message {
  id: string;
  conversation_id: string;
  contact_id: string;
  channel_connection_id: string;
  direction: "inbound" | "outbound";
  status: string;
  body: string;
  platform: MessagePlatform;
  provider_message_id: string;
  from_handle: string;
  to_handle: string;
  agent_id: string;
  agent_name: string;
  trace_id: string;
  approval_id: string;
  error: string;
  sent_at: string | null;
  delivered_at: string | null;
  created_at: string;
  updated_at: string;
}

export type ApprovalKind = "message" | "action";

/** One row in the human approval queue. Kind "action" is an important
 * operation (label, packaging, pick & pack, inventory/return change,
 * integration write) waiting to run; kind "message" is a legacy message
 * approval. Routine customer replies send automatically. */
export interface MessageApproval {
  id: string;
  kind: ApprovalKind;
  conversation_id: string;
  contact_id: string;
  contact_name: string;
  contact_phone: string;
  channel_connection_id: string;
  agent_id: string;
  agent_name: string;
  trace_id: string;
  to_handle: string;
  platform: MessagePlatform;
  body: string;
  status: "pending" | "approved" | "executed" | "rejected" | "sent" | "failed" | "cancelled";
  reason: string;
  message_id: string;
  action_tool?: string;
  action_args?: Record<string, unknown>;
  action_summary?: string;
  action_result?: string;
  execution_error?: string;
  executed_at?: string | null;
  decided_by: string;
  decided_at: string | null;
  created_at: string;
  updated_at: string;
}

export const contactsAPI = {
  // Contacts, conversations (inbox) and message approvals
  listContacts: (q = "", limit = 200) => api.get<{ contacts: Contact[] }>(`/admin/agent/contacts${queryString({ q, limit })}`),
  createContact: (data: ContactInput) => api.post<{ contact: Contact }>("/admin/agent/contacts", data),
  updateContact: (id: string, data: ContactInput) => api.patch<{ contact: Contact }>(`/admin/agent/contacts/${id}`, data),
  deleteContact: (id: string) => api.delete<{ ok: boolean }>(`/admin/agent/contacts/${id}`),
  listConversations: (limit = 100) => api.get<{ conversations: Conversation[] }>(`/admin/agent/conversations${queryString({ limit })}`),
  getConversation: (id: string, limit = 200) =>
    api.get<{ conversation: Conversation; messages: Message[] }>(`/admin/agent/conversations/${id}${queryString({ limit })}`),
  updateConversation: (id: string, data: { status?: string; automation_paused?: boolean }) =>
    api.patch<{ conversation: Conversation }>(`/admin/agent/conversations/${id}`, data),
  sendConversationMessage: (id: string, body: string) =>
    api.post<{ message: Message }>(`/admin/agent/conversations/${id}/messages`, { body }),
  listApprovals: (status = "", limit = 100) => api.get<{ approvals: MessageApproval[] }>(`/admin/agent/approvals${queryString({ status, limit })}`),
  approveMessage: (id: string, body?: string) =>
    api.post<{ approval: MessageApproval; result?: string; error?: string; job?: Job | null }>(`/admin/agent/approvals/${id}/approve`, body ? { body } : {}),
  rejectMessage: (id: string, reason = "") => api.post<{ approval: MessageApproval }>(`/admin/agent/approvals/${id}/reject`, { reason }),
};
