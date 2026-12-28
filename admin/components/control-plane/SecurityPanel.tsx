"use client";

import type { ReactNode } from "react";
import type { ControlPlaneOverview } from "@/lib/api";
import { Panel } from "@/components/ui";
import { Badge, PermissionChips } from "./shared";
import { OperatorsPanel } from "./OperatorsPanel";
import { ShieldCheck } from "lucide-react";

type Props = {
  overview: ControlPlaneOverview;
  onOperatorCountChange?: (count: number) => void;
  openCreateSignal?: number;
};

const CELL = "min-w-0 border border-border bg-tint-strong px-2 py-1.5";

function Cell({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className={CELL}>
      <div className="mb-1 text-[11px] sm:text-base font-semibold sm:font-bold leading-snug text-text-primary">
        {title}
      </div>
      {children}
    </div>
  );
}

function FitItem({ lead, children }: { lead: string; children: ReactNode }) {
  return (
    <div>
      <strong className="text-text-primary">{lead}</strong> {children}
    </div>
  );
}

export function SecurityPanel({
  overview,
  onOperatorCountChange,
  openCreateSignal
}: Props) {
  const { catalog, operator, security } = overview;

  return (
    <div>
      {operator.is_super_admin && (
        <OperatorsPanel
          overview={overview}
          onCountChange={onOperatorCountChange}
          openCreateSignal={openCreateSignal}
        />
      )}

      <Panel
        title="Your operator authority"
        subtitle="Console tabs decide what people can do in moorCtlr. AI permissions are bounded by what your own console access can grant."
        right={
          <Badge
            tone={
              operator.is_super_admin
                ? "var(--tone-red-strong)"
                : "var(--tone-blue-bright)"
            }
          >
            {operator.is_super_admin ? "Super admin" : "Delegated operator"}
          </Badge>
        }
      >
        <div className="grid grid-cols-1 gap-1.5 sm:gap-2 lg:grid-cols-3">
          <Cell title="Account">
            <div className="break-all text-xs sm:text-base text-text-secondary">{operator.email}</div>
            <div className="mt-0.5 text-[11px] sm:mt-1 sm:text-base leading-snug sm:leading-normal text-text-muted">
              {operator.is_super_admin
                ? "Break-glass access: every console tab, every AI permission, and the only role that can waive human approval or enable execute_auto."
                : operator.can_mutate
                  ? "Can read and change the control plane through the Agent Operations tab."
                  : "Read-only for the control plane: your console tabs do not include Agent Operations."}
            </div>
          </Cell>
          <Cell title="Your console permissions">
            <div className="flex flex-wrap gap-1">
              {operator.console_permissions.length === 0 ? (
                <span className="text-xs sm:text-base text-text-muted">none</span>
              ) : (
                operator.console_permissions.map(key => (
                  <Badge key={key} tone="var(--tone-slate)">
                    {key}
                  </Badge>
                ))
              )}
            </div>
          </Cell>
          <Cell title="AI permissions you can grant">
            <PermissionChips
              keys={operator.grantable_ai_permissions}
              catalog={catalog.ai_permissions}
              max={8}
            />
            <div className="mt-1 text-[10px] sm:mt-1.5 sm:text-base leading-snug sm:leading-normal text-text-muted">
              {operator.grantable_ai_permissions.length} of{" "}
              {catalog.ai_permissions.length} capabilities. High-risk
              capabilities require matching console tabs.
            </div>
          </Cell>
        </div>
      </Panel>

      <div className="grid grid-cols-1 gap-2 lg:grid-cols-2">
        <Panel
          title="Security rules enforced by the control plane"
          subtitle="Implemented in the server, not just documented."
        >
          <div className="grid gap-1.5">
            {security.rules.map((rule, i) => (
              <div
                key={i}
                className="flex gap-1.5 text-xs sm:gap-2 sm:text-base leading-snug sm:leading-normal text-text-secondary"
              >
                <ShieldCheck
                  size={13}
                  aria-hidden="true"
                  className="mt-0.5 shrink-0 text-[var(--tone-green-strong)]"
                />
                <span>{rule}</span>
              </div>
            ))}
          </div>
        </Panel>

        <Panel
          title="How the pieces fit together"
          subtitle="One access model, one evaluation engine, one audit trail."
        >
          <div className="grid gap-1.5 text-xs sm:gap-2 sm:text-base leading-snug sm:leading-relaxed text-text-secondary">
            <FitItem lead="Human access → console tabs.">
              API routes are guarded by the console tab catalog. Control-plane
              mutations and runs require Agent Operations; Policies &amp;
              Permissions can read the control plane and manage operators; Runs
              &amp; Telemetry and Audit Log cover read-only inspection.
            </FitItem>
            <FitItem lead="AI permissions → agent definitions.">
              Agents only use a skill when it is attached, active and every
              required AI permission is granted. Team contexts intersect with
              the team ceiling, both in policy evaluation and at runtime.
            </FitItem>
            <FitItem lead="Runtime → permission-filtered tools.">
              A run is authorized again on every execution. The model only
              receives tool definitions the agent&apos;s effective permissions
              allow, and refused tool calls are recorded as failed spans.
            </FitItem>
            <FitItem lead="Approval & guardrails.">
              Autonomy, human approval, channel allowlists and daily caps are
              stored on every agent and team. External capabilities remain
              representational here — connect your own executor and approval
              gate to act on them.
            </FitItem>
            <FitItem lead="Telemetry → traces, spans, model calls.">
              The 11-stage workflow view and topology read recorded spans only;
              stages without recorded spans are shown as skipped, never
              inferred.
            </FitItem>
            <FitItem lead="Audit → agent_admin_audit.">
              Every create, update, status change, workflow version, block add,
              publish and operator change records actor, before/after snapshot
              and reason.
            </FitItem>
          </div>
        </Panel>
      </div>
    </div>
  );
}
