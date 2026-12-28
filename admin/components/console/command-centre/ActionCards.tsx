"use client";

import Link from "next/link";
import { Bot, Cloud, MessageSquare, Play, ScrollText, Star } from "lucide-react";
import type { ChannelConnection, ProviderConnection } from "@/lib/api";
import { Badge } from "@/components/control-plane/shared";
import { healthTone, kindLabel } from "@/components/control-plane/providerPresets";
import { channelCapLabel, timeAgo } from "./format";

const CARD_CLS =
  "flex w-full min-w-0 cursor-pointer items-start gap-1.5 border-l-2 bg-tint p-1.5 text-left text-xs text-inherit no-underline transition-colors duration-150 hover:bg-tint-strong sm:gap-2 sm:p-2 sm:text-base";
const LABEL_CLS =
  "block font-mono text-[9px] font-medium uppercase leading-none tracking-wide text-text-muted sm:text-base sm:leading-normal sm:tracking-[0.1em]";
const TITLE_CLS =
  "text-xs font-bold leading-tight text-text-primary sm:text-base sm:leading-normal";
const ICON_CLS = "mt-px shrink-0 sm:mt-0.5 sm:h-4 sm:w-4";

const ACTION_CARDS = [
  {
    href: "/run",
    title: "Run an agent",
    body: "Execute an active agent with any provider connection.",
    icon: Play,
    rail: "border-l-[#2dd4bf]",
    iconCls: "text-[#2dd4bf]",
  },
  {
    href: "/operations?tab=agents",
    title: "Inspect agents",
    body: "Skills, AI permissions, teams and workflow sequences.",
    icon: Bot,
    rail: "border-l-[var(--tone-amber-strong)]",
    iconCls: "text-[var(--tone-amber-strong)]",
  },
  {
    href: "/audit",
    title: "Review audit",
    body: "Operator changes with before/after snapshots.",
    icon: ScrollText,
    rail: "border-l-[var(--tone-blue-bright)]",
    iconCls: "text-[var(--tone-blue-bright)]",
  },
];

export function ActionCards({
  canMutate,
  providers,
  channels,
  connectedProvider,
  connectedChannel,
  onConnectModel,
  onConnectChannel,
}: {
  canMutate: boolean;
  providers: ProviderConnection[];
  channels: ChannelConnection[];
  connectedProvider?: ProviderConnection;
  connectedChannel?: ChannelConnection;
  onConnectModel: () => void;
  onConnectChannel: () => void;
}) {
  return (
    <div className="mb-2 grid grid-cols-3 gap-1.5 sm:mb-2.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      <button
        type="button"
        onClick={onConnectModel}
        className={`${CARD_CLS} col-span-3 border-l-[var(--tone-orange)] sm:col-span-1`}
        title={connectedProvider ? "Add another model or change the default" : "Connect a model provider"}
      >
        <Cloud size={14} className={`${ICON_CLS} text-[var(--tone-orange)]`} aria-hidden="true" />
        {connectedProvider ? (
          <span className="min-w-0 flex-1">
            <span className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 sm:block">
              <span className={LABEL_CLS}>Model connected</span>
              <span className="contents sm:mt-0.5 sm:flex sm:flex-wrap sm:items-center sm:gap-1">
                <span className={TITLE_CLS}>{connectedProvider.name}</span>
                {connectedProvider.is_default ? (
                  <Badge tone="var(--tone-blue-bright)"><Star size={9} /> default</Badge>
                ) : (
                  <Badge tone="var(--tone-amber-strong)">not default</Badge>
                )}
                <Badge tone={healthTone(connectedProvider.health_status)}>
                  {connectedProvider.health_status}
                </Badge>
              </span>
            </span>
            <span className="mt-0.5 block break-words font-mono text-[11px] leading-snug text-text-secondary sm:text-base">
              {connectedProvider.default_model || connectedProvider.models[0] || "no default model"} · {kindLabel(connectedProvider.kind)}
            </span>
            <span className="mt-0.5 hidden text-text-muted sm:block">
              {providers.length > 1 ? `${providers.length} connections · ` : ""}Click to connect another or change the default.
            </span>
          </span>
        ) : (
          <span className="min-w-0 flex-1">
            <span className="block text-xs font-bold leading-tight text-text-primary sm:text-base sm:leading-normal">Connect a model</span>
            <span className="mt-0.5 block text-[11px] leading-snug text-text-muted sm:text-base">
              {canMutate
                ? "OpenAI, Anthropic, Gemini, vLLM, Ollama or any endpoint: connect right here."
                : "No model connected yet. Connecting requires Agent Operations."}
            </span>
          </span>
        )}
      </button>

      <button
        type="button"
        onClick={onConnectChannel}
        className={`${CARD_CLS} col-span-3 border-l-[#a78bfa] sm:col-span-1`}
        title={connectedChannel ? "Manage the SMS / iMessage channel or connect another" : "Connect SMS / iMessage (Photon)"}
      >
        <MessageSquare size={14} className={`${ICON_CLS} text-[#a78bfa]`} aria-hidden="true" />
        {connectedChannel ? (
          <span className="min-w-0 flex-1">
            <span className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 sm:block">
              <span className={LABEL_CLS}>Channel connected</span>
              <span className="contents sm:mt-0.5 sm:flex sm:flex-wrap sm:items-center sm:gap-1">
                <span className={TITLE_CLS}>{connectedChannel.name}</span>
                {connectedChannel.is_default ? (
                  <Badge tone="var(--tone-blue-bright)"><Star size={9} /> default</Badge>
                ) : (
                  <Badge tone="var(--tone-amber-strong)">not default</Badge>
                )}
                <Badge tone="#a78bfa">Photon</Badge>
                {connectedChannel.status === "disabled" && <Badge tone="var(--tone-slate)">disabled</Badge>}
              </span>
            </span>
            <span className="mt-0.5 block break-words font-mono text-[11px] leading-snug text-text-secondary sm:text-base">
              {connectedChannel.capabilities.map(channelCapLabel).join(" · ") || "no capabilities selected"}
            </span>
            <span className="mt-0.5 hidden text-text-muted sm:block">
              {connectedChannel.last_event_at ? `Last webhook ${timeAgo(connectedChannel.last_event_at)} · ` : "No webhook events yet · "}
              {channels.length > 1 ? `${channels.length} channels · ` : ""}Click to manage.
            </span>
          </span>
        ) : (
          <span className="min-w-0 flex-1">
            <span className="block text-xs font-bold leading-tight text-text-primary sm:text-base sm:leading-normal">Connect SMS / iMessage</span>
            <span className="mt-0.5 block text-[11px] leading-snug text-text-muted sm:text-base">
              {canMutate
                ? "Photon for iMessage + SMS/RCS: set up the channel right here."
                : "No SMS / iMessage channel yet. Connecting requires Agent Operations."}
            </span>
          </span>
        )}
      </button>

      {ACTION_CARDS.map(card => {
        const Icon = card.icon;
        return (
          <Link key={card.href} href={card.href} className={`${CARD_CLS} ${card.rail}`}>
            <Icon size={14} className={`${ICON_CLS} ${card.iconCls}`} aria-hidden="true" />
            <span className="min-w-0 flex-1">
              <span className={`block ${TITLE_CLS}`}>{card.title}</span>
              <span className="mt-0.5 hidden text-text-muted sm:block">{card.body}</span>
            </span>
          </Link>
        );
      })}
    </div>
  );
}
