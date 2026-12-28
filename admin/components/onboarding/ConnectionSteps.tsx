"use client";

import { Cloud, MessageSquare } from "lucide-react";
import type { OnboardingConnectionStepView, OnboardingStepView } from "@/lib/api";
import { Badge, Btn } from "@/components/control-plane/shared";
import { StepCard } from "./StepCard";

export function ModelStepCard({ step, view, open, onToggle, canMutate, onOpen }: {
  step: OnboardingStepView;
  view: OnboardingConnectionStepView;
  open: boolean;
  onToggle: () => void;
  canMutate: boolean;
  onOpen: () => void;
}) {
  return (
    <StepCard
      n={step.n}
      open={open}
      onToggle={onToggle}
      title={step.title}
      done={step.done}
      description="Connect any OpenAI-compatible endpoint, Anthropic or OpenRouter right here on this page."
    >
      <div className="grid min-w-0 gap-1.5 sm:gap-2">
        <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[11px] text-text-muted sm:gap-x-1.5 sm:text-base">
          {view.count_label ? (
            <>
              <Badge tone="var(--tone-green-strong)"><Cloud size={10} /> {view.count_label}</Badge>
              <span className="min-w-0 break-words text-text-secondary">{view.detail}</span>
            </>
          ) : (
            <span className="min-w-0 break-words">{view.summary}</span>
          )}
        </div>
        {canMutate ? (
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <Btn variant="primary" onClick={onOpen}>
              <Cloud size={12} /> {view.action_label}
            </Btn>
          </div>
        ) : (
          <div className="text-xs text-text-muted sm:text-base">Connecting a model requires the Agent Operations console permission.</div>
        )}
      </div>
    </StepCard>
  );
}

export function ChannelStepCard({ step, view, open, onToggle, canMutate, managed = false, managedReady = false, onOpen }: {
  step: OnboardingStepView;
  view: OnboardingConnectionStepView;
  open: boolean;
  onToggle: () => void;
  canMutate: boolean;
  managed?: boolean;
  managedReady?: boolean;
  onOpen: () => void;
}) {
  return (
    <StepCard
      n={step.n}
      open={open}
      onToggle={onToggle}
      title={step.title}
      done={step.done}
      description={managed
        ? "Enable moorctrl-hosted SMS / iMessage so customers can text your AI agents and trigger playbooks. No provider API key needed. moorctrl runs the messaging bridge for you."
        : "Connect your Photon project right here: paste your project ID and project API key (plus the webhook signing secret if you have one). Copy the generated webhook URL into Photon so inbound texts arrive and trigger your playbooks."}
    >
      <div className="grid min-w-0 gap-1.5 sm:gap-2">
        {managed && view.shared_number && (
          <div className="min-w-0 border border-border bg-bg-primary px-2 py-1.5 sm:px-2.5 sm:py-2">
            <div className="font-mono text-[9px] font-medium uppercase tracking-wider text-text-muted sm:text-base">moorctrl SMS / iMessage line</div>
            <div className="mt-0.5 break-words font-mono text-xs font-semibold text-text-primary sm:text-base">{view.shared_number}</div>
            <div className="mt-0.5 text-[10px] font-medium leading-snug text-text-secondary sm:text-base sm:leading-normal">
              Text this number from your phone to reach your agents on the shared moorctrl line.
            </div>
          </div>
        )}
        <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[11px] text-text-muted sm:text-base">
          {view.count_label ? (
            <>
              <Badge tone="var(--tone-green-strong)"><MessageSquare size={10} /> {view.count_label}</Badge>
              <span className="min-w-0 break-words text-text-secondary">{view.detail}</span>
            </>
          ) : (
            <span className="min-w-0 break-words">{view.summary}</span>
          )}
        </div>
        {canMutate ? (
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <Btn variant="primary" onClick={onOpen}>
              <MessageSquare size={12} /> {view.action_label}
            </Btn>
            <span className="min-w-0 flex-1 basis-full text-[10px] font-medium leading-snug text-text-muted sm:basis-52 sm:text-base sm:font-normal sm:leading-normal">
              {managed
                ? managedReady
                  ? "No Photon API key needed. Enable SMS / iMessage in one click."
                  : "moorctrl-hosted SMS / iMessage is not configured on this server yet."
                : "Webhook URL, signing secret and channel status are handled in the dialog."}
            </span>
          </div>
        ) : (
          <div className="text-xs text-text-muted sm:text-base">Connecting SMS / iMessage requires the Agent Operations console permission.</div>
        )}
      </div>
    </StepCard>
  );
}
