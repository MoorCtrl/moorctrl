"use client";

import { Panel } from "@/components/ui";

export function ConsentPolicy() {
  return (
    <Panel title="Consent & compliance" subtitle="How moorctrl keeps messaging consent-based">
      <div className="grid grid-cols-1 gap-1.5 text-xs leading-snug text-text-secondary sm:gap-2 sm:text-base sm:leading-relaxed md:grid-cols-2">
        <div>
          <strong className="text-text-primary">Subscribed only.</strong> Agents and manual replies can only message contacts with consent status <code>subscribed</code>. Pending and unsubscribed contacts are refused by the messaging service.
        </div>
        <div>
          <strong className="text-text-primary">STOP / START.</strong> Inbound <code>STOP</code>, <code>UNSUBSCRIBE</code>, <code>CANCEL</code>, <code>END</code> or <code>QUIT</code> marks the contact unsubscribed. <code>START</code>, <code>UNSTOP</code> or <code>YES</code> restores consent.
        </div>
        <div>
          <strong className="text-text-primary">Replies automatic, operations approved.</strong> Customer replies from agents with execution autonomy send automatically once consent and channel checks pass. Important operations (labels, packaging, pick &amp; pack tasks, inventory/return changes and integration writes) wait in <strong>Approvals</strong> until an operator approves them.
        </div>
        <div>
          <strong className="text-text-primary">Caps &amp; channels.</strong> Each send checks the agent&apos;s allowed channels (include <code>sms</code> for SMS/iMessage) and the daily action cap before queuing.
        </div>
      </div>
    </Panel>
  );
}
